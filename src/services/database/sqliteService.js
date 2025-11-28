import * as SQLite from 'expo-sqlite';

// Implementação para expo-sqlite ~16.0.9 usando a nova API
// Usa openDatabaseAsync, runAsync, getAllAsync, getFirstAsync

let db = null;

// Abrir banco de dados usando a nova API do expo-sqlite 16.x
const openDb = async (name = 'projetofinal.db') => {
  if (db) return db;
  
  try {
    // API moderna do expo-sqlite 16.x
    if (SQLite.openDatabaseAsync) {
      db = await SQLite.openDatabaseAsync(name);
      console.log('Banco SQLite aberto com openDatabaseAsync');
    } else {
      throw new Error('expo-sqlite não tem openDatabaseAsync. Verifique a versão.');
    }
    
    if (!db) {
      throw new Error('Falha ao abrir banco de dados - retornou null/undefined');
    }
    
    return db;
  } catch (error) {
    console.error('Erro ao abrir banco SQLite:', error);
    throw error;
  }
};

// Executar SQL sem retorno (CREATE, UPDATE, DELETE)
const execAsync = async (sql, params = []) => {
  try {
    const database = await openDb();
    
    // Se não tem parâmetros, usar execAsync (mais rápido para DDL)
    if (!params || params.length === 0) {
      await database.execAsync(sql);
      return { rowsAffected: 0, insertId: null };
    }
    
    // Se tem parâmetros, usar runAsync
    const result = await database.runAsync(sql, params);
    return {
      rowsAffected: result.changes || 0,
      insertId: result.lastInsertRowId || null,
    };
  } catch (error) {
    console.error('Erro ao executar SQL:', sql.substring(0, 50) + '...', 'Params:', params, 'Erro:', error);
    throw error;
  }
};

// Buscar todos os registros
const getAllAsync = async (sql, params = []) => {
  try {
    const database = await openDb();
    
    if (!params || params.length === 0) {
      return await database.getAllAsync(sql);
    }
    
    return await database.getAllAsync(sql, params);
  } catch (error) {
    console.error('Erro ao buscar registros:', error);
    throw error;
  }
};

// Buscar primeiro registro
const getFirstAsync = async (sql, params = []) => {
  try {
    const database = await openDb();
    
    if (!params || params.length === 0) {
      return await database.getFirstAsync(sql);
    }
    
    return await database.getFirstAsync(sql, params);
  } catch (error) {
    console.error('Erro ao buscar primeiro registro:', error);
    throw error;
  }
};

export const SQLiteService = {
  // Inicializar banco de dados
  async init() {
    try {
      console.log('Inicializando SQLite...');
      
      // Abrir banco
      await openDb();

      // Criar tabelas usando execAsync (sem parâmetros)
      await execAsync(`CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );`);

      await execAsync(`CREATE TABLE IF NOT EXISTS equipment (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER,
        brand TEXT,
        model TEXT,
        power TEXT,
        date TEXT,
        image_uri TEXT,
        status TEXT DEFAULT 'ativo',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );`);

      await execAsync(`CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER,
        equipment_id INTEGER,
        type TEXT,
        date TEXT,
        notes TEXT,
        status TEXT DEFAULT 'agendado',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );`);

      // Migração: corrigir constraint NOT NULL em client_id da tabela equipment
      // SQLite não suporta ALTER TABLE para remover NOT NULL, então recriamos a tabela
      try {
        // Verificar se a tabela existe e tem dados
        const tableInfo = await getAllAsync("SELECT name FROM sqlite_master WHERE type='table' AND name='equipment';");
        if (tableInfo && tableInfo.length > 0) {
          // Verificar se a coluna client_id tem constraint NOT NULL
          const columns = await getAllAsync("PRAGMA table_info(equipment);");
          const clientIdColumn = columns.find(col => col.name === 'client_id');
          
          // Se client_id existe e tem NOT NULL, precisamos recriar a tabela
          if (clientIdColumn && clientIdColumn.notnull === 1) {
            console.log('Migrando tabela equipment para permitir NULL em client_id...');
            
            // Criar tabela temporária com a estrutura correta
            await execAsync(`CREATE TABLE IF NOT EXISTS equipment_new (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              client_id INTEGER,
              brand TEXT,
              model TEXT,
              power TEXT,
              date TEXT,
              image_uri TEXT,
              status TEXT DEFAULT 'ativo',
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );`);
            
            // Copiar dados da tabela antiga para a nova
            await execAsync(`INSERT INTO equipment_new (id, client_id, brand, model, power, date, image_uri, status, created_at)
              SELECT id, client_id, brand, model, power, date, image_uri, status, created_at FROM equipment;`);
            
            // Dropar tabela antiga
            await execAsync('DROP TABLE equipment;');
            
            // Renomear tabela nova
            await execAsync('ALTER TABLE equipment_new RENAME TO equipment;');
            
            console.log('Migração da tabela equipment concluída');
          }
        }
      } catch (migErr) {
        console.warn('Migração de tabela equipment ignorada:', migErr.message);
      }

      // Migração de statuses (inglês -> português)
      try {
        await execAsync("UPDATE equipment SET status = 'ativo' WHERE status = 'active';");
        await execAsync("UPDATE equipment SET status = 'manutencao' WHERE status = 'maintenance';");
        await execAsync("UPDATE equipment SET status = 'inativo' WHERE status = 'inactive';");
        await execAsync("UPDATE services SET status = 'agendado' WHERE status = 'scheduled';");
        await execAsync("UPDATE services SET status = 'concluido' WHERE status = 'completed';");
        await execAsync("UPDATE services SET status = 'cancelado' WHERE status = 'cancelled';");
      } catch (migErr) {
        // Ignorar erros de migração (pode ser que não existam dados para migrar)
        console.warn('Migração de statuses ignorada:', migErr.message);
      }

      console.log('SQLite inicializado com sucesso');
      return true;
    } catch (error) {
      console.error('Erro ao inicializar SQLite:', error);
      return false;
    }
  },

  // ========== CLIENTES ==========
  async createClient(client) {
    try {
      const name = client && client.name ? String(client.name).trim() : '';
      if (!name) {
        return { 
          success: false, 
          error: { message: 'Nome do cliente é obrigatório', code: 'VALIDATION_ERROR' } 
        };
      }

      const result = await execAsync(
        'INSERT INTO clients (name, phone, address, notes) VALUES (?, ?, ?, ?)',
        [name, client.phone || '', client.address || '', client.notes || '']
      );

      return { success: true, id: result.insertId || null };
    } catch (error) {
      console.error('Erro ao criar cliente:', error);
      return { success: false, error };
    }
  },

  async getAllClients() {
    try {
      const clients = await getAllAsync(
        'SELECT c.*, COUNT(e.id) as equipment_count FROM clients c LEFT JOIN equipment e ON c.id = e.client_id GROUP BY c.id ORDER BY c.name'
      );
      return { success: true, data: clients || [] };
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      return { success: false, error, data: [] };
    }
  },

  async getClientById(id) {
    try {
      const client = await getFirstAsync('SELECT * FROM clients WHERE id = ?', [id]);
      return { success: true, data: client };
    } catch (error) {
      console.error('Erro ao buscar cliente:', error);
      return { success: false, error };
    }
  },

  async updateClient(id, client) {
    try {
      await execAsync(
        'UPDATE clients SET name = ?, phone = ?, address = ?, notes = ? WHERE id = ?',
        [client.name, client.phone || '', client.address || '', client.notes || '', id]
      );
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      return { success: false, error };
    }
  },

  async deleteClient(id) {
    try {
      await execAsync('DELETE FROM clients WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar cliente:', error);
      return { success: false, error };
    }
  },

  // ========== EQUIPAMENTOS ==========
  async createEquipment(equipment) {
    try {
      // Se client_id não for fornecido ou for inválido, não incluir na inserção
      const hasClientId = equipment.client_id !== undefined && equipment.client_id !== null && equipment.client_id !== '';
      const clientId = hasClientId ? equipment.client_id : null;
      
      const result = await execAsync(
        'INSERT INTO equipment (client_id, brand, model, power, date, image_uri, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          clientId,
          equipment.brand || '',
          equipment.model || '',
          equipment.power || '',
          equipment.date || '',
          equipment.image_uri || '',
          equipment.status || 'ativo',
        ]
      );
      return { success: true, id: result.insertId || null };
    } catch (error) {
      console.error('Erro ao criar equipamento:', error);
      return { success: false, error };
    }
  },

  async getAllEquipment(clientId = null, status = null) {
    try {
      let query = `
        SELECT e.*, c.name as client_name 
        FROM equipment e 
        LEFT JOIN clients c ON e.client_id = c.id
        WHERE 1=1
      `;
      const params = [];

      if (clientId) {
        query += ' AND e.client_id = ?';
        params.push(clientId);
      }

      if (status) {
        query += ' AND e.status = ?';
        params.push(status);
      }

      query += ' ORDER BY e.created_at DESC';

      const equipment = await getAllAsync(query, params);
      return { success: true, data: equipment || [] };
    } catch (error) {
      console.error('Erro ao buscar equipamentos:', error);
      return { success: false, error, data: [] };
    }
  },

  async getEquipmentById(id) {
    try {
      const equipment = await getFirstAsync(
        'SELECT e.*, c.name as client_name FROM equipment e LEFT JOIN clients c ON e.client_id = c.id WHERE e.id = ?',
        [id]
      );
      return { success: true, data: equipment };
    } catch (error) {
      console.error('Erro ao buscar equipamento:', error);
      return { success: false, error };
    }
  },

  async updateEquipment(id, equipment) {
    try {
      await execAsync(
        'UPDATE equipment SET client_id = ?, brand = ?, model = ?, power = ?, date = ?, image_uri = ?, status = ? WHERE id = ?',
        [
          equipment.client_id || null,
          equipment.brand || '',
          equipment.model || '',
          equipment.power || '',
          equipment.date || '',
          equipment.image_uri || '',
          equipment.status || 'ativo',
          id,
        ]
      );
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar equipamento:', error);
      return { success: false, error };
    }
  },

  async deleteEquipment(id) {
    try {
      await execAsync('DELETE FROM equipment WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar equipamento:', error);
      return { success: false, error };
    }
  },

  // ========== SERVICES ==========
  async createService(service) {
    try {
      const result = await execAsync(
        'INSERT INTO services (client_id, equipment_id, type, date, notes, status) VALUES (?, ?, ?, ?, ?, ?)',
        [
          service.client_id || null,
          service.equipment_id || null,
          service.type || '',
          service.date || '',
          service.notes || '',
          service.status || 'agendado',
        ]
      );
      return { success: true, id: result.insertId || null };
    } catch (error) {
      console.error('Erro ao criar service:', error);
      return { success: false, error };
    }
  },

  async getAllServices(clientId = null, equipmentId = null, status = null) {
    try {
      let query = `
        SELECT s.*, c.name as client_name, e.brand as equipment_brand, e.model as equipment_model
        FROM services s
        LEFT JOIN clients c ON s.client_id = c.id
        LEFT JOIN equipment e ON s.equipment_id = e.id
        WHERE 1=1
      `;
      const params = [];

      if (clientId) {
        query += ' AND s.client_id = ?';
        params.push(clientId);
      }

      if (equipmentId) {
        query += ' AND s.equipment_id = ?';
        params.push(equipmentId);
      }

      if (status) {
        query += ' AND s.status = ?';
        params.push(status);
      }

      query += ' ORDER BY s.created_at DESC';

      const services = await getAllAsync(query, params);
      return { success: true, data: services || [] };
    } catch (error) {
      console.error('Erro ao buscar services:', error);
      return { success: false, error, data: [] };
    }
  },

  async getServiceById(id) {
    try {
      const service = await getFirstAsync(
        'SELECT s.*, c.name as client_name, e.brand as equipment_brand, e.model as equipment_model FROM services s LEFT JOIN clients c ON s.client_id = c.id LEFT JOIN equipment e ON s.equipment_id = e.id WHERE s.id = ?',
        [id]
      );
      return { success: true, data: service };
    } catch (error) {
      console.error('Erro ao buscar service:', error);
      return { success: false, error };
    }
  },

  async updateService(id, service) {
    try {
      await execAsync(
        'UPDATE services SET client_id = ?, equipment_id = ?, type = ?, date = ?, notes = ?, status = ? WHERE id = ?',
        [
          service.client_id || null,
          service.equipment_id || null,
          service.type || '',
          service.date || '',
          service.notes || '',
          service.status || 'agendado',
          id,
        ]
      );
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar service:', error);
      return { success: false, error };
    }
  },

  async deleteService(id) {
    try {
      await execAsync('DELETE FROM services WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar service:', error);
      return { success: false, error };
    }
  },
};

export default SQLiteService;
