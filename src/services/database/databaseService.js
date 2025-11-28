import { SQLiteService } from './sqliteService';
import { NeonService } from './neonService';
import { validateClient } from '../../utils/validations';
import { StorageService } from '../storage';

let currentDatabase = null;
let currentDatabaseType = null;

export const DatabaseService = {
  // Inicializar banco de dados baseado no tipo salvo
  async init() {
    try {
      const savedType = await StorageService.getDatabaseType();
      
      if (savedType === 'neon') {
        currentDatabase = NeonService;
        currentDatabaseType = 'neon';
        const ok = await NeonService.init();
        if (!ok) {
          console.warn('Neon não inicializou — revertendo para SQLite');
          currentDatabase = SQLiteService;
          currentDatabaseType = 'sqlite';
          await SQLiteService.init();
        }
      } else {
        // Default para SQLite
        currentDatabase = SQLiteService;
        currentDatabaseType = 'sqlite';
        await SQLiteService.init();
      }
      
      return true;
    } catch (error) {
      console.error('Erro ao inicializar banco:', error);
      return false;
    }
  },

  // Trocar tipo de banco
  async switchDatabase(type) {
    try {
      await StorageService.saveDatabaseType(type);
      
      if (type === 'neon') {
        currentDatabase = NeonService;
        currentDatabaseType = 'neon';
        const ok = await NeonService.init();
        if (!ok) {
          // Se Neon falhar, voltar para SQLite automaticamente
          console.warn('Falha ao inicializar Neon — usando SQLite local como fallback');
          currentDatabase = SQLiteService;
          currentDatabaseType = 'sqlite';
          await SQLiteService.init();
        }
      } else {
        currentDatabase = SQLiteService;
        currentDatabaseType = 'sqlite';
        await SQLiteService.init();
      }
      
      return true;
    } catch (error) {
      console.error('Erro ao trocar banco:', error);
      return false;
    }
  },

  // Obter tipo atual
  getCurrentDatabaseType() {
    return currentDatabaseType || 'sqlite';
  },

  // Métodos de clientes
  async createClient(client) {
    // Garantir inicialização do serviço de banco
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }

    // Validação básica no serviço central para evitar inserts inválidos em qualquer backend
    try {
      const validation = validateClient(client || {});
      if (!validation.isValid) {
        return { success: false, error: { validation: validation.errors } };
      }
    } catch (e) {
      // se a validação falhar por algum motivo, continuamos para o backend e deixamos ele tratar
      console.warn('validateClient falhou:', e);
    }

    return await currentDatabase.createClient(client);
  },

  async getAllClients() {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado', data: [] };
    }
    return await currentDatabase.getAllClients();
  },

  async getClientById(id) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.getClientById(id);
  },

  async updateClient(id, client) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.updateClient(id, client);
  },

  async deleteClient(id) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.deleteClient(id);
  },

  // Métodos de equipamentos
  async createEquipment(equipment) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.createEquipment(equipment);
  },

  async getAllEquipment(clientId = null, status = null) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado', data: [] };
    }
    return await currentDatabase.getAllEquipment(clientId, status);
  },

  async getEquipmentById(id) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.getEquipmentById(id);
  },

  async updateEquipment(id, equipment) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.updateEquipment(id, equipment);
  },

  async deleteEquipment(id) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.deleteEquipment(id);
  },

  // Métodos de services
  async createService(service) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.createService(service);
  },

  async getAllServices(clientId = null, equipmentId = null, status = null) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado', data: [] };
    }
    return await currentDatabase.getAllServices(clientId, equipmentId, status);
  },

  async getServiceById(id) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.getServiceById(id);
  },

  async updateService(id, service) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.updateService(id, service);
  },

  async deleteService(id) {
    if (!currentDatabase) {
      await this.init();
    }
    if (!currentDatabase) {
      return { success: false, error: 'Banco de dados não inicializado' };
    }
    return await currentDatabase.deleteService(id);
  },
};

