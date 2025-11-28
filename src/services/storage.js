import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  DATABASE_TYPE: '@database_type',
};

export const StorageService = {
  // Salvar tipo de banco escolhido
  async saveDatabaseType(type) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DATABASE_TYPE, type);
      return true;
    } catch (error) {
      console.error('Erro ao salvar tipo de banco:', error);
      return false;
    }
  },

  // Obter tipo de banco salvo
  async getDatabaseType() {
    try {
      const type = await AsyncStorage.getItem(STORAGE_KEYS.DATABASE_TYPE);
      return type;
    } catch (error) {
      console.error('Erro ao obter tipo de banco:', error);
      return null;
    }
  },

  // Limpar tipo de banco (para reset)
  async clearDatabaseType() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.DATABASE_TYPE);
      return true;
    } catch (error) {
      console.error('Erro ao limpar tipo de banco:', error);
      return false;
    }
  },
};

