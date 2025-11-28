import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { DatabaseService } from '../services/database/databaseService';

export default function ServiceList({ navigation }) {
  const [services, setServices] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadServices();
    const unsubscribe = navigation.addListener('focus', () => {
      loadServices();
    });
    return unsubscribe;
  }, [navigation]);

  const loadServices = async () => {
    try {
      const res = await DatabaseService.getAllServices();
      if (res.success) setServices(res.data || []);
    } catch (err) {
      console.error('Erro ao carregar services:', err);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadServices();
    setRefreshing(false);
  }, []);

  const handleDelete = (id) => {
    Alert.alert('Confirmar exclusão', 'Deseja realmente excluir este serviço?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          const res = await DatabaseService.deleteService(id);
          if (res.success) loadServices();
          else Alert.alert('Erro', 'Não foi possível excluir o serviço');
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.title}>{item.type === 'installation' ? 'Instalação' : 'Manutenção'}</Text>
        <Text style={styles.subtitle}>{item.client_name || 'Cliente N/A'} • {item.equipment_brand ? `${item.equipment_brand} ${item.equipment_model || ''}` : 'Equipamento N/A'}</Text>
        <Text style={styles.meta}>{item.date || ''} • {item.status}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('ServiceForm', { serviceId: item.id })}>
          <Text style={styles.actionText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
          <Text style={styles.actionText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}><Text style={styles.emptyText}>Nenhum serviço encontrado</Text></View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  list: { padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 8, padding: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: '#333' },
  subtitle: { fontSize: 13, color: '#666', marginTop: 4 },
  meta: { fontSize: 12, color: '#999', marginTop: 6 },
  actions: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  editButton: { padding: 8 },
  deleteButton: { padding: 8 },
  actionText: { fontSize: 20 },
  empty: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#999' },
  topBar: {
    padding: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
});
