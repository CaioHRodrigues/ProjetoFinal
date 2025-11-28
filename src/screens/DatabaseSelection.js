import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { DatabaseService } from '../services/database/databaseService';
import { StorageService } from '../services/storage';

export default function DatabaseSelection({ navigation }) {
  const [loading, setLoading] = useState(false);

  const selectDatabase = async (type) => {
    setLoading(true);
    try {
      // Salvar escolha
      await StorageService.saveDatabaseType(type);
      
      // Inicializar banco
      const success = await DatabaseService.switchDatabase(type);
      
      if (success) {
        navigation.replace('CreateChoice');
      } else {
        Alert.alert('Erro', 'Não foi possível inicializar o banco de dados');
      }
    } catch (error) {
      console.error('Erro ao selecionar banco:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao configurar o banco de dados');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Escolha o Banco de Dados</Text>
        <Text style={styles.subtitle}>
          Selecione como deseja armazenar seus dados
        </Text>

        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={[styles.option, styles.sqliteOption]}
            onPress={() => selectDatabase('sqlite')}
            disabled={loading}
          >
            <Text style={styles.optionIcon}>💾</Text>
            <Text style={styles.optionTitle}>SQLite (Local)</Text>
            <Text style={styles.optionDescription}>
              Dados armazenados localmente no dispositivo. Rápido e funciona
              offline.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.option, styles.neonOption]}
            onPress={() => selectDatabase('neon')}
            disabled={loading}
          >
            <Text style={styles.optionIcon}>☁️</Text>
            <Text style={styles.optionTitle}>Neon (Nuvem)</Text>
            <Text style={styles.optionDescription}>
              PostgreSQL na nuvem. Dados armazenados na nuvem. Acesse de qualquer dispositivo e
              sincronize automaticamente.
            </Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <Text style={styles.loadingText}>Configurando...</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  optionsContainer: {
    gap: 20,
  },
  option: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  sqliteOption: {
    borderColor: '#4CAF50',
  },
  neonOption: {
    borderColor: '#2196F3',
  },
  optionIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#007AFF',
    fontSize: 16,
  },
});

