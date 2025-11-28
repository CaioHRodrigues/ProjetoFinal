const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001; // Usa porta do ambiente (produção) ou 3001 (desenvolvimento)

// Configuração do Neon PostgreSQL
// Connection string deve estar no arquivo .env (NEON_CONNECTION_STRING)
// NUNCA coloque a connection string diretamente no código!
if (!process.env.NEON_CONNECTION_STRING) {
  console.error('❌ ERRO: NEON_CONNECTION_STRING não encontrada no arquivo .env');
  console.error('💡 Crie o arquivo .env na pasta backend-neon com:');
  console.error('   NEON_CONNECTION_STRING=postgresql://usuario:senha@host.neon.tech/database?sslmode=require');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.NEON_CONNECTION_STRING,
  ssl: {
    rejectUnauthorized: false
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Testar conexão
pool.on('connect', () => {
  console.log('✅ Conectado ao Neon PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Erro na conexão com Neon:', err);
});

// Criar tabelas se não existirem
async function createTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        address TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS equipment (
        id SERIAL PRIMARY KEY,
        client_id INTEGER,
        brand VARCHAR(255) NOT NULL,
        model VARCHAR(255) NOT NULL,
        power VARCHAR(50),
        date VARCHAR(50),
        image_uri TEXT,
        status VARCHAR(50) DEFAULT 'ativo',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
      );
    `);
    
    // Migração: alterar constraint NOT NULL se a tabela já existir
    try {
      await pool.query(`
        DO $$ 
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'equipment' 
            AND column_name = 'client_id' 
            AND is_nullable = 'NO'
          ) THEN
            ALTER TABLE equipment ALTER COLUMN client_id DROP NOT NULL;
          END IF;
        END $$;
      `);
      console.log('✅ Migração: client_id em equipment agora permite NULL');
    } catch (migErr) {
      console.warn('⚠️ Migração de client_id ignorada (pode ser que já esteja correta):', migErr.message);
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL,
        equipment_id INTEGER NOT NULL,
        type VARCHAR(50) NOT NULL,
        date VARCHAR(50),
        notes TEXT,
        status VARCHAR(50) DEFAULT 'agendado',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
        FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
      );
    `);

    console.log('📊 Tabelas criadas/verificadas com sucesso');
  } catch (error) {
    console.error('Erro ao criar tabelas:', error);
  }
}

// Inicializar tabelas
createTables();

// ========== ROTAS DE CLIENTES ==========

// Listar todos os clientes
app.get('/api/clients', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, COUNT(e.id) as equipment_count 
      FROM clients c 
      LEFT JOIN equipment e ON c.id = e.client_id 
      GROUP BY c.id 
      ORDER BY c.name
    `);
    
    const clients = result.rows.map(row => ({
      ...row,
      id: row.id.toString(),
      equipment_count: parseInt(row.equipment_count) || 0,
    }));
    
    res.json(clients);
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});

// Buscar cliente por ID
app.get('/api/clients/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    const client = result.rows[0];
    res.json({ ...client, id: client.id.toString() });
  } catch (error) {
    console.error('Erro ao buscar cliente:', error);
    res.status(500).json({ error: 'Erro ao buscar cliente' });
  }
});

// Criar cliente
app.post('/api/clients', async (req, res) => {
  try {
    const { name, phone, address, notes } = req.body;
    
    const result = await pool.query(
      'INSERT INTO clients (name, phone, address, notes) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, phone, address || '', notes || '']
    );
    
    const client = result.rows[0];
    res.json({ ...client, id: client.id.toString() });
  } catch (error) {
    console.error('Erro ao criar cliente:', error);
    res.status(500).json({ error: 'Erro ao criar cliente' });
  }
});

// Atualizar cliente
app.put('/api/clients/:id', async (req, res) => {
  try {
    const { name, phone, address, notes } = req.body;
    
    const result = await pool.query(
      'UPDATE clients SET name = $1, phone = $2, address = $3, notes = $4 WHERE id = $5 RETURNING *',
      [name, phone, address || '', notes || '', req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);
    res.status(500).json({ error: 'Erro ao atualizar cliente' });
  }
});

// Deletar cliente
app.delete('/api/clients/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM clients WHERE id = $1', [req.params.id]);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar cliente:', error);
    res.status(500).json({ error: 'Erro ao deletar cliente' });
  }
});

// ========== ROTAS DE EQUIPAMENTOS ==========

// Listar equipamentos (com filtros opcionais)
app.get('/api/equipment', async (req, res) => {
  try {
    const { clientId, status } = req.query;
    
    let query = `
      SELECT e.*, c.name as client_name 
      FROM equipment e 
      LEFT JOIN clients c ON e.client_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (clientId) {
      query += ` AND e.client_id = $${paramCount}`;
      params.push(clientId);
      paramCount++;
    }

    if (status) {
      query += ` AND e.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ' ORDER BY e.created_at DESC';

    const result = await pool.query(query, params);
    
    const equipment = result.rows.map(row => ({
      ...row,
      id: row.id.toString(),
      client_id: row.client_id ? row.client_id.toString() : null,
    }));
    
    res.json(equipment);
  } catch (error) {
    console.error('Erro ao buscar equipamentos:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar equipamentos', 
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Buscar equipamento por ID
app.get('/api/equipment/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT e.*, c.name as client_name FROM equipment e LEFT JOIN clients c ON e.client_id = c.id WHERE e.id = $1',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Equipamento não encontrado' });
    }
    
    const equipment = result.rows[0];
    res.json({
      ...equipment,
      id: equipment.id.toString(),
      client_id: equipment.client_id ? equipment.client_id.toString() : null,
    });
  } catch (error) {
    console.error('Erro ao buscar equipamento:', error);
    res.status(500).json({ error: 'Erro ao buscar equipamento' });
  }
});

// Criar equipamento
app.post('/api/equipment', async (req, res) => {
  try {
    const { client_id, brand, model, power, date, image_uri, status } = req.body;
    
    // Validar campos obrigatórios
    if (!brand || !model) {
      return res.status(400).json({ error: 'Brand e Model são obrigatórios' });
    }
    
    // Permitir client_id null
    const clientIdValue = client_id && client_id !== '' && client_id !== 'null' ? parseInt(client_id) : null;
    
    const result = await pool.query(
      'INSERT INTO equipment (client_id, brand, model, power, date, image_uri, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [clientIdValue, brand, model, power || '', date || '', image_uri || '', status || 'ativo']
    );
    
    const equipment = result.rows[0];
    res.json({ 
      ...equipment, 
      id: equipment.id.toString(),
      client_id: equipment.client_id ? equipment.client_id.toString() : null
    });
  } catch (error) {
    console.error('Erro ao criar equipamento:', error);
    res.status(500).json({ 
      error: 'Erro ao criar equipamento', 
      details: error.message 
    });
  }
});

// Atualizar equipamento
app.put('/api/equipment/:id', async (req, res) => {
  try {
    const { client_id, brand, model, power, date, image_uri, status } = req.body;
    
    // Permitir client_id null
    const clientIdValue = client_id && client_id !== '' && client_id !== 'null' ? parseInt(client_id) : null;
    
    const result = await pool.query(
      'UPDATE equipment SET client_id = $1, brand = $2, model = $3, power = $4, date = $5, image_uri = $6, status = $7 WHERE id = $8 RETURNING *',
      [clientIdValue, brand, model, power || '', date || '', image_uri || '', status || 'ativo', req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Equipamento não encontrado' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar equipamento:', error);
    res.status(500).json({ error: 'Erro ao atualizar equipamento', details: error.message });
  }
});

// Deletar equipamento
app.delete('/api/equipment/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM equipment WHERE id = $1', [req.params.id]);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Equipamento não encontrado' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar equipamento:', error);
    res.status(500).json({ error: 'Erro ao deletar equipamento' });
  }
});

// ========== ROTAS DE SERVICES ==========

// Listar services (com filtros opcionais)
app.get('/api/services', async (req, res) => {
  try {
    const { clientId, equipmentId, status } = req.query;

    let query = `
      SELECT s.*, c.name as client_name, e.brand as equipment_brand, e.model as equipment_model
      FROM services s
      LEFT JOIN clients c ON s.client_id = c.id
      LEFT JOIN equipment e ON s.equipment_id = e.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (clientId) {
      query += ` AND s.client_id = $${paramCount}`;
      params.push(clientId);
      paramCount++;
    }

    if (equipmentId) {
      query += ` AND s.equipment_id = $${paramCount}`;
      params.push(equipmentId);
      paramCount++;
    }

    if (status) {
      query += ` AND s.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ' ORDER BY s.created_at DESC';

    const result = await pool.query(query, params);

    const services = result.rows.map(row => ({
      ...row,
      id: row.id.toString(),
      client_id: row.client_id ? row.client_id.toString() : null,
      equipment_id: row.equipment_id ? row.equipment_id.toString() : null,
    }));

    res.json(services);
  } catch (error) {
    console.error('Erro ao buscar services:', error);
    res.status(500).json({ error: 'Erro ao buscar services' });
  }
});

// Buscar service por ID
app.get('/api/services/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, c.name as client_name, e.brand as equipment_brand, e.model as equipment_model
       FROM services s
       LEFT JOIN clients c ON s.client_id = c.id
       LEFT JOIN equipment e ON s.equipment_id = e.id
       WHERE s.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service não encontrado' });
    }

    const s = result.rows[0];
    res.json({ ...s, id: s.id.toString() });
  } catch (error) {
    console.error('Erro ao buscar service:', error);
    res.status(500).json({ error: 'Erro ao buscar service' });
  }
});

// Criar service
app.post('/api/services', async (req, res) => {
  try {
    const { client_id, equipment_id, type, date, notes, status } = req.body;

    const result = await pool.query(
      'INSERT INTO services (client_id, equipment_id, type, date, notes, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [client_id, equipment_id, type || 'installation', date || '', notes || '', status || 'agendado']
    );

    const created = result.rows[0];
    res.json({ ...created, id: created.id.toString() });
  } catch (error) {
    console.error('Erro ao criar service:', error);
    res.status(500).json({ error: 'Erro ao criar service' });
  }
});

// Atualizar service
app.put('/api/services/:id', async (req, res) => {
  try {
    const { client_id, equipment_id, type, date, notes, status } = req.body;

    const result = await pool.query(
      'UPDATE services SET client_id = $1, equipment_id = $2, type = $3, date = $4, notes = $5, status = $6 WHERE id = $7 RETURNING *',
      [client_id, equipment_id, type || 'installation', date || '', notes || '', status || 'agendado', req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar service:', error);
    res.status(500).json({ error: 'Erro ao atualizar service' });
  }
});

// Deletar service
app.delete('/api/services/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM services WHERE id = $1', [req.params.id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Service não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar service:', error);
    res.status(500).json({ error: 'Erro ao deletar service' });
  }
});

// Rota de teste
app.get('/test', (req, res) => {
  res.json({ 
    message: 'Backend Neon funcionando!', 
    timestamp: new Date().toISOString(),
    database: 'Neon PostgreSQL'
  });
});

// Rota de teste alternativa (com /api)
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend Neon funcionando!', 
    timestamp: new Date().toISOString(),
    database: 'Neon PostgreSQL'
  });
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor Neon rodando em http://localhost:${PORT}`);
  console.log(`📱 Configure o app para usar: http://SEU_IP_LOCAL:${PORT}/api`);
  console.log(`\n💡 Para descobrir seu IP local:`);
  console.log(`   Windows: ipconfig`);
  console.log(`   Mac/Linux: ifconfig ou ip addr show\n`);
});

