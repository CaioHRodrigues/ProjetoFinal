import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import { SearchBar } from '../components/SearchBar';
import { DatabaseService } from '../services/database/databaseService';

export default function EquipmentList({ navigation }) {
  const [equipment, setEquipment] = useState([]);
  const [filteredEquipment, setFilteredEquipment] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEquipment();
    loadClients();
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadEquipment();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    applyFilters();
  }, [searchText, selectedClient, selectedStatus, equipment]);

  const loadEquipment = async () => {
    try {
      const result = await DatabaseService.getAllEquipment();
      if (result.success) {
        setEquipment(result.data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar equipamentos:', error);
    }
  };

  const loadClients = async () => {
    try {
      const result = await DatabaseService.getAllClients();
      if (result.success) {
        setClients(result.data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...equipment];

    // Filtro por cliente
    if (selectedClient) {
      filtered = filtered.filter((item) => item.client_id === selectedClient);
    }

    // Filtro por status
    if (selectedStatus) {
      filtered = filtered.filter((item) => item.status === selectedStatus);
    }

    // Filtro por pesquisa
    if (searchText.trim() !== '') {
      filtered = filtered.filter(
        (item) =>
          item.brand.toLowerCase().includes(searchText.toLowerCase()) ||
          item.model.toLowerCase().includes(searchText.toLowerCase()) ||
          (item.client_name && item.client_name.toLowerCase().includes(searchText.toLowerCase()))
      );
    }

    setFilteredEquipment(filtered);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEquipment();
    setRefreshing(false);
  }, []);

  const handleDelete = (id, model) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja realmente excluir o equipamento "${model}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const result = await DatabaseService.deleteEquipment(id);
            if (result.success) {
              loadEquipment();
            } else {
              Alert.alert('Erro', 'Não foi possível excluir o equipamento');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ativo':
        return '#4CAF50';
      case 'manutencao':
        return '#FF9800';
      case 'inativo':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'ativo':
        return 'Ativo';
      case 'manutencao':
        return 'Manutenção';
      case 'inativo':
        return 'Inativo';
      default:
        return status;
    }
  };

  const renderEquipment = ({ item }) => (
    <TouchableOpacity
      style={styles.equipmentCard}
      onPress={() => navigation.navigate('EquipmentForm', { equipmentId: item.id })}
    >
      {item.image_uri && (
        <Image source={{ uri: item.image_uri }} style={styles.equipmentImage} />
      )}
      <View style={styles.equipmentInfo}>
        <Text style={styles.equipmentBrand}>{item.brand}</Text>
        <Text style={styles.equipmentModel}>{item.model}</Text>
        <Text style={styles.equipmentClient}>
          Cliente: {item.client_name || 'N/A'}
        </Text>
        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            navigation.navigate('EquipmentForm', { equipmentId: item.id })
          }
        >
          <Text style={styles.editButtonText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id, item.model)}
        >
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <SearchBar
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Pesquisar equipamentos..."
      />
      
      <View style={styles.filtersContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            selectedClient && styles.filterButtonActive,
          ]}
          onPress={() => {
            if (selectedClient) {
              setSelectedClient(null);
            } else {
              // Mostrar lista de clientes para seleção
              Alert.alert(
                'Filtrar por Cliente',
                'Selecione um cliente',
                [
                  { text: 'Todos', onPress: () => setSelectedClient(null) },
                  ...clients.map((client) => ({
                    text: client.name,
                    onPress: () => setSelectedClient(client.id),
                  })),
                  { text: 'Cancelar', style: 'cancel' },
                ]
              );
            }
          }}
        >
          <Text style={styles.filterButtonText}>
            {selectedClient
              ? `Cliente: ${clients.find((c) => c.id === selectedClient)?.name || 'Selecionado'}`
              : 'Filtrar por Cliente'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            selectedStatus && styles.filterButtonActive,
          ]}
          onPress={() => {
            Alert.alert(
              'Filtrar por Status',
              'Selecione um status',
              [
                { text: 'Todos', onPress: () => setSelectedStatus(null) },
                    { text: 'Ativo', onPress: () => setSelectedStatus('ativo') },
                    {
                      text: 'Manutenção',
                      onPress: () => setSelectedStatus('manutencao'),
                    },
                    {
                      text: 'Inativo',
                      onPress: () => setSelectedStatus('inativo'),
                    },
                { text: 'Cancelar', style: 'cancel' },
              ]
            );
          }}
        >
          <Text style={styles.filterButtonText}>
            {selectedStatus
              ? `Status: ${getStatusLabel(selectedStatus)}`
              : 'Filtrar por Status'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredEquipment}
        renderItem={renderEquipment}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum equipamento encontrado</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  filtersContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#333',
  },
  list: {
    padding: 16,
  },
  equipmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  equipmentImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#F0F0F0',
  },
  equipmentInfo: {
    flex: 1,
  },
  equipmentBrand: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  equipmentModel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  equipmentClient: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    fontSize: 20,
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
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

