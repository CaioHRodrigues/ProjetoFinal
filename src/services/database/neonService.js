import { NEON_CONFIG } from '../../config/neon.config';
import axios from 'axios';

// Neon Service - PostgreSQL na nuvem
// Usando HTTP API do Neon (mais simples para React Native)
// Alternativa: usar @neondatabase/serverless se preferir

let isInitialized = false;
let apiClient = null;

// Criar cliente HTTP para Neon
const createApiClient = () => {
  // Nota: Neon não tem API HTTP direta como MongoDB Atlas
  // Você precisa de um backend intermediário OU usar @neondatabase/serverless
  // Por enquanto, vamos criar uma estrutura que pode usar um backend
  
  const client = axios.create({
    baseURL: NEON_CONFIG.API_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error('Erro na requisição Neon:', error.message);
      return Promise.reject(error);
    }
  );

  return client;
};

export const NeonService = {
  // Inicializar conexão Neon
  async init() {
    try {
      // Verificar se tem API URL configurada
      if (!NEON_CONFIG.API_URL || NEON_CONFIG.API_URL.includes('SEU_IP_LOCAL')) {
        console.warn('⚠️ Neon não configurado. Configure o arquivo src/config/neon.config.js com seu IP local');
        return false;
      }

      // Criar cliente API para backend intermediário
      apiClient = createApiClient();
      
      // Testar conexão
      try {
        const testResponse = await apiClient.get('/test');
        if (testResponse && testResponse.status >= 200 && testResponse.status < 300) {
          console.log('✅ Neon inicializado:', testResponse.data?.message || 'OK');
          isInitialized = true;
          return true;
        }
        console.warn('⚠️ Rota /test retornou status inválido:', testResponse.status);
        return false;
      } catch (error) {
        console.warn('⚠️ Backend Neon pode não estar rodando ou retornou erro:', error?.response?.status || error.message);
        return false;
      }
    } catch (error) {
      console.error('❌ Erro ao inicializar Neon:', error);
      return false;
    }
  },

  // ========== CLIENTES ==========
  async createClient(client) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.post('/clients', client);
        return {
          success: true,
          id: response.data.id || response.data._id,
        };
      }

      // Fallback: usar backend padrão
      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao criar cliente:', error);
      return {
        success: false,
        error: error.response ? { status: error.response.status, data: error.response.data } : error.message,
      };
    }
  },

  async getAllClients() {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.get('/clients');
        
        // Adicionar contagem de equipamentos
        const clients = await Promise.all(
          (response.data || []).map(async (client) => {
            const equipmentResult = await this.getAllEquipment(client.id, null);
            return {
              ...client,
              equipment_count: equipmentResult.data?.length || 0,
            };
          })
        );

        return { success: true, data: clients };
      }

      return { success: false, error: 'Backend não configurado', data: [] };
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message, data: [] };
    }
  },

  async getClientById(id) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.get(`/clients/${id}`);
        return { success: true, data: response.data };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao buscar cliente:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async updateClient(id, client) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        await apiClient.put(`/clients/${id}`, client);
        return { success: true };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async deleteClient(id) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        await apiClient.delete(`/clients/${id}`);
        return { success: true };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao deletar cliente:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  // ========== EQUIPAMENTOS ==========
  async createEquipment(equipment) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.post('/equipment', equipment);
        return {
          success: true,
          id: response.data.id || response.data._id,
        };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao criar equipamento:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async getAllEquipment(clientId = null, status = null) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      const params = {};
      if (clientId) params.clientId = clientId;
      if (status) params.status = status;

      if (apiClient) {
        const response = await apiClient.get('/equipment', { params });
        
        // Adicionar nomes dos clientes
        const equipment = await Promise.all(
          (response.data || []).map(async (item) => {
            let clientName = 'N/A';
            if (item.client_id) {
              const clientResult = await this.getClientById(item.client_id);
              clientName = clientResult.data?.name || 'N/A';
            }
            return {
              ...item,
              client_name: clientName,
            };
          })
        );

        return { success: true, data: equipment };
      }

      return { success: false, error: 'Backend não configurado', data: [] };
    } catch (error) {
      console.error('Erro ao buscar equipamentos:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message, data: [] };
    }
  },

  async getEquipmentById(id) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.get(`/equipment/${id}`);
        
        let clientName = 'N/A';
        if (response.data?.client_id) {
          const clientResult = await this.getClientById(response.data.client_id);
          clientName = clientResult.data?.name || 'N/A';
        }
        
        return {
          success: true,
          data: { ...response.data, client_name: clientName },
        };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao buscar equipamento:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async updateEquipment(id, equipment) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        await apiClient.put(`/equipment/${id}`, equipment);
        return { success: true };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao atualizar equipamento:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async deleteEquipment(id) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        await apiClient.delete(`/equipment/${id}`);
        return { success: true };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao deletar equipamento:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },
  // ========== SERVICES ==========
  async createService(service) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.post('/services', service);
        return { success: true, id: response.data.id || response.data._id };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao criar service:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async getAllServices(clientId = null, equipmentId = null, status = null) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      const params = {};
      if (clientId) params.clientId = clientId;
      if (equipmentId) params.equipmentId = equipmentId;
      if (status) params.status = status;

      if (apiClient) {
        const response = await apiClient.get('/services', { params });
        return { success: true, data: response.data || [] };
      }

      return { success: false, error: 'Backend não configurado', data: [] };
    } catch (error) {
      console.error('Erro ao buscar services:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message, data: [] };
    }
  },

  async getServiceById(id) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        const response = await apiClient.get(`/services/${id}`);
        return { success: true, data: response.data };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao buscar service:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async updateService(id, service) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        await apiClient.put(`/services/${id}`, service);
        return { success: true };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao atualizar service:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },

  async deleteService(id) {
    try {
      if (!isInitialized) {
        await this.init();
      }

      if (apiClient) {
        await apiClient.delete(`/services/${id}`);
        return { success: true };
      }

      return { success: false, error: 'Backend não configurado' };
    } catch (error) {
      console.error('Erro ao deletar service:', error);
      return { success: false, error: error.response ? { status: error.response.status, data: error.response.data } : error.message };
    }
  },
};

