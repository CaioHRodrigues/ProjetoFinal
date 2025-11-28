import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { DatabaseService } from '../services/database/databaseService';
import { validateEquipment } from '../utils/validations';

export default function EquipmentForm({ route, navigation }) {
  const { equipmentId } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    client_id: null,
    brand: '',
    model: '',
    power: '',
    date: '',
    status: 'ativo',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (equipmentId) {
      loadClients();
      loadEquipment();
    }
  }, [equipmentId]);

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

  const loadEquipment = async () => {
    try {
      const result = await DatabaseService.getEquipmentById(equipmentId);
      if (result.success && result.data) {
        setFormData({
          client_id: result.data.client_id,
          brand: result.data.brand || '',
          model: result.data.model || '',
          power: result.data.power || '',
          date: result.data.date || '',
          status: result.data.status || 'ativo',
        });
      }
    } catch (error) {
      console.error('Erro ao carregar equipamento:', error);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const handleSelectClient = () => {
    if (clients.length === 0) {
      Alert.alert('Aviso', 'Não há clientes cadastrados. Cadastre um cliente primeiro.');
      return;
    }

    Alert.alert(
      'Selecionar Cliente',
      'Escolha um cliente',
      [
        ...clients.map((client) => ({
          text: client.name,
          onPress: () => handleChange('client_id', client.id),
        })),
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const handleSubmit = async () => {
    const validation = validateEquipment(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      let result;
      if (equipmentId) {
        result = await DatabaseService.updateEquipment(equipmentId, formData);
      } else {
        result = await DatabaseService.createEquipment(formData);
      }

      if (result.success) {
        Alert.alert('Sucesso', equipmentId ? 'Equipamento atualizado!' : 'Equipamento criado!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Erro', 'Não foi possível salvar o equipamento');
      }
    } catch (error) {
      console.error('Erro ao salvar equipamento:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao salvar o equipamento');
    } finally {
      setLoading(false);
    }
  };

  const selectedClientName = clients.find((c) => c.id === formData.client_id)?.name || 'Nenhum cliente selecionado';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.form}>
          {equipmentId && (
            <View style={styles.field}>
              <Text style={styles.label}>
                Cliente <Text style={styles.required}>*</Text>
              </Text>
              <TouchableOpacity
                style={[styles.selectButton, errors.client_id && styles.inputError]}
                onPress={handleSelectClient}
              >
                <Text style={[styles.selectButtonText, !formData.client_id && styles.placeholder]}>
                  {selectedClientName}
                </Text>
              </TouchableOpacity>
              {errors.client_id && <Text style={styles.errorText}>{errors.client_id}</Text>}
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>
              Marca <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.brand && styles.inputError]}
              value={formData.brand}
              onChangeText={(value) => handleChange('brand', value)}
              placeholder="Marca do equipamento"
            />
            {errors.brand && <Text style={styles.errorText}>{errors.brand}</Text>}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              Modelo <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.model && styles.inputError]}
              value={formData.model}
              onChangeText={(value) => handleChange('model', value)}
              placeholder="Modelo do equipamento"
            />
            {errors.model && <Text style={styles.errorText}>{errors.model}</Text>}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Potência</Text>
            <TextInput
              style={styles.input}
              value={formData.power}
              onChangeText={(value) => handleChange('power', value)}
              placeholder="Potência (ex: 1000W)"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Data</Text>
            <TextInput
              style={styles.input}
              value={formData.date}
              onChangeText={(value) => handleChange('date', value)}
              placeholder="Data (ex: 01/01/2024)"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.statusContainer}>
              {['ativo', 'manutencao', 'inativo'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusButton,
                    formData.status === status && styles.statusButtonActive,
                  ]}
                  onPress={() => handleChange('status', status)}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      formData.status === status && styles.statusButtonTextActive,
                    ]}
                  >
                    {status === 'ativo' ? 'Ativo' : status === 'manutencao' ? 'Manutenção' : 'Inativo'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Salvando...' : equipmentId ? 'Atualizar' : 'Criar Equipamento'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  selectButton: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  selectButtonText: {
    fontSize: 16,
    color: '#333',
  },
  placeholder: {
    color: '#999',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  statusButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  statusButtonText: {
    fontSize: 14,
    color: '#333',
  },
  statusButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

