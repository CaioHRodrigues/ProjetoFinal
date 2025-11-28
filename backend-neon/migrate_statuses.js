const { Pool } = require('pg');
require('dotenv').config();

(async () => {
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
      rejectUnauthorized: false,
    },
  });

  try {
    console.log('Conectando ao banco...');
    // Equipamento: active -> ativo, maintenance -> manutencao, inactive -> inativo
    const r1 = await pool.query("UPDATE equipment SET status = 'ativo' WHERE status = 'active'");
    console.log(`Equipments updated: ${r1.rowCount}`);

    const r2 = await pool.query("UPDATE equipment SET status = 'manutencao' WHERE status = 'maintenance'");
    console.log(`Equipments updated (maintenance): ${r2.rowCount}`);

    const r3 = await pool.query("UPDATE equipment SET status = 'inativo' WHERE status = 'inactive'");
    console.log(`Equipments updated (inactive): ${r3.rowCount}`);

    // Services: scheduled -> agendado, completed -> concluido, cancelled -> cancelado
    const s1 = await pool.query("UPDATE services SET status = 'agendado' WHERE status = 'scheduled'");
    console.log(`Services updated (scheduled): ${s1.rowCount}`);

    const s2 = await pool.query("UPDATE services SET status = 'concluido' WHERE status = 'completed'");
    console.log(`Services updated (completed): ${s2.rowCount}`);

    const s3 = await pool.query("UPDATE services SET status = 'cancelado' WHERE status = 'cancelled'");
    console.log(`Services updated (cancelled): ${s3.rowCount}`);

    console.log('Migração de statuses (Postgres) concluída.');
  } catch (err) {
    console.error('Erro durante migração:', err);
  } finally {
    await pool.end();
    process.exit(0);
  }
})();
