import React, { useState, useEffect } from 'react';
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

export default function Settings({ navigation }) {
  const [currentDatabase, setCurrentDatabase] = useState('sqlite');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCurrentDatabase();
  }, []);

  const loadCurrentDatabase = async () => {
    const type = await StorageService.getDatabaseType();
    const dbType = DatabaseService.getCurrentDatabaseType();
    setCurrentDatabase(type || dbType || 'sqlite');
  };

  const handleSwitchDatabase = () => {
    Alert.alert(
      'Trocar Banco de Dados',
      'Ao trocar o banco de dados, você precisará recadastrar seus dados. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          onPress: async () => {
            setLoading(true);
            try {
              const newType = currentDatabase === 'sqlite' ? 'neon' : 'sqlite';
              const success = await DatabaseService.switchDatabase(newType);
              
              if (success) {
                setCurrentDatabase(newType);
                Alert.alert(
                  'Sucesso',
                  `Banco de dados alterado para ${newType === 'sqlite' ? 'SQLite (Local)' : 'Neon (Nuvem)'}`,
                  [
                    {
                      text: 'OK',
                      onPress: () => navigation.navigate('Home'),
                    },
                  ]
                );
              } else {
                Alert.alert('Erro', 'Não foi possível trocar o banco de dados');
              }
            } catch (error) {
              console.error('Erro ao trocar banco:', error);
              Alert.alert('Erro', 'Ocorreu um erro ao trocar o banco de dados');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const getDatabaseLabel = (type) => {
    return type === 'sqlite' ? 'SQLite (Local)' : 'Neon (Nuvem)';
  };

  const getDatabaseIcon = (type) => {
    return type === 'sqlite' ? '💾' : '☁️';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Configurações</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Banco de Dados</Text>
          
          <View style={styles.databaseInfo}>
            <Text style={styles.databaseIcon}>
              {getDatabaseIcon(currentDatabase)}
            </Text>
            <View style={styles.databaseDetails}>
              <Text style={styles.databaseLabel}>Modo Atual</Text>
              <Text style={styles.databaseValue}>
                {getDatabaseLabel(currentDatabase)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.button, styles.switchButton, loading && styles.buttonDisabled]}
            onPress={handleSwitchDatabase}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Trocando...' : 'Trocar Banco de Dados'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            {currentDatabase === 'sqlite'
              ? 'Seus dados estão armazenados localmente no dispositivo. Eles não serão sincronizados com outros dispositivos.'
              : 'Seus dados estão armazenados na nuvem. Eles serão sincronizados automaticamente entre seus dispositivos.'}
          </Text>
        </View>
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
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  databaseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
  },
  databaseIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  databaseDetails: {
    flex: 1,
  },
  databaseLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  databaseValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  button: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  switchButton: {
    backgroundColor: '#FF9800',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoSection: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
});

