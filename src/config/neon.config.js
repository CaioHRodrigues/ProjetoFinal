// Configuração do Neon (PostgreSQL na Nuvem)
// 
// IMPORTANTE: 
// - DESENVOLVIMENTO: Use IP local (ex: http://192.168.50.73:3001/api)
// - PRODUÇÃO: Use URL pública do backend hospedado (ex: https://seu-backend.railway.app/api)

export const NEON_CONFIG = {
  // URL da API REST
  // Em desenvolvimento: backend local
  // Em produção: backend hospedado (Railway, Render, Heroku, etc.)
  API_URL: __DEV__ 
    ? 'http://192.168.50.73:3001/api'  // DESENVOLVIMENTO: Seu IP local
    : 'https://seu-backend.railway.app/api', // PRODUÇÃO: URL do backend hospedado
  
  // Connection string do Neon (usada pelo backend)
  // Configure no arquivo backend-neon/.env (desenvolvimento)
  // Ou nas variáveis de ambiente do serviço de hospedagem (produção)
  CONNECTION_STRING: null,
  
  // Nome das tabelas
  TABLES: {
    CLIENTS: 'clients',
    EQUIPMENT: 'equipment',
  },
};
