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

export default function ServiceForm({ route, navigation }) {
  const { serviceId, clientId, equipmentId } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [formData, setFormData] = useState({
    client_id: clientId || null,
    equipment_id: equipmentId || null,
    type: 'installation',
    date: '',
    notes: '',
    status: 'agendado',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadClients();
    loadEquipment();
    if (serviceId) loadService();
  }, [serviceId]);

  const loadClients = async () => {
    try {
      const res = await DatabaseService.getAllClients();
      if (res.success) setClients(res.data || []);
    } catch (err) {
      console.error('Erro ao carregar clientes:', err);
    }
  };

  const loadEquipment = async () => {
    try {
      const res = await DatabaseService.getAllEquipment();
      if (res.success) setEquipment(res.data || []);
    } catch (err) {
      console.error('Erro ao carregar equipamentos:', err);
    }
  };

  const loadService = async () => {
    try {
      const res = await DatabaseService.getServiceById(serviceId);
      if (res.success && res.data) {
        setFormData({
          client_id: res.data.client_id,
          equipment_id: res.data.equipment_id,
          type: res.data.type || 'installation',
          date: res.data.date || '',
          notes: res.data.notes || '',
          status: res.data.status || 'agendado',
        });
      }
    } catch (err) {
      console.error('Erro ao carregar service:', err);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: null });
  };

  const handleSelectClient = () => {
    if (clients.length === 0) return Alert.alert('Aviso', 'Nenhum cliente cadastrado');
    Alert.alert(
      'Selecionar Cliente',
      null,
      [
        ...clients.map((c) => ({ text: c.name, onPress: () => handleChange('client_id', c.id) })),
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const handleSelectEquipment = () => {
    if (equipment.length === 0) return Alert.alert('Aviso', 'Nenhum equipamento cadastrado');
    Alert.alert(
      'Selecionar Equipamento',
      null,
      [
        ...equipment.map((e) => ({ text: `${e.brand} ${e.model}`, onPress: () => handleChange('equipment_id', e.id) })),
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const handleSubmit = async () => {
    // validações simples
    if (!formData.client_id) return Alert.alert('Erro', 'Selecione um cliente');
    if (!formData.equipment_id) return Alert.alert('Erro', 'Selecione um equipamento');
    if (!formData.type) return Alert.alert('Erro', 'Selecione o tipo de serviço');

    setLoading(true);
    try {
      let res;
      if (serviceId) {
        res = await DatabaseService.updateService(serviceId, formData);
      } else {
        res = await DatabaseService.createService(formData);
      }

      if (res.success) {
        Alert.alert('Sucesso', serviceId ? 'Serviço atualizado' : 'Serviço criado', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Erro', 'Não foi possível salvar o serviço');
      }
    } catch (err) {
      console.error('Erro ao salvar service:', err);
      Alert.alert('Erro', 'Ocorreu um erro ao salvar o serviço');
    } finally {
      setLoading(false);
    }
  };

  const selectedClient = clients.find((c) => String(c.id) === String(formData.client_id));
  const selectedClientName = selectedClient?.name || 'Nenhum cliente selecionado';

  const selectedEquip = equipment.find((e) => String(e.id) === String(formData.equipment_id));
  const selectedEquipmentName = selectedEquip ? `${selectedEquip.brand} ${selectedEquip.model || ''}` : 'Nenhum equipamento selecionado';

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Cliente <Text style={styles.required}>*</Text></Text>
            <TouchableOpacity style={styles.selectButton} onPress={handleSelectClient}>
              <Text style={styles.selectButtonText}>{selectedClientName}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Equipamento <Text style={styles.required}>*</Text></Text>
            <TouchableOpacity style={styles.selectButton} onPress={handleSelectEquipment}>
              <Text style={styles.selectButtonText}>{selectedEquipmentName}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Tipo <Text style={styles.required}>*</Text></Text>
            <View style={styles.typeContainer}>
              {['installation', 'maintenance'].map((t) => (
                <TouchableOpacity key={t} style={[styles.typeButton, formData.type === t && styles.typeButtonActive]} onPress={() => handleChange('type', t)}>
                  <Text style={[styles.typeButtonText, formData.type === t && styles.typeButtonTextActive]}>{t === 'installation' ? 'Instalação' : 'Manutenção'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Data</Text>
            <TextInput style={styles.input} value={formData.date} onChangeText={(v) => handleChange('date', v)} placeholder="Data (ex: 01/01/2025)" />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Observações</Text>
            <TextInput style={[styles.input, styles.textArea]} value={formData.notes} onChangeText={(v) => handleChange('notes', v)} placeholder="Notas" multiline numberOfLines={4} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.typeContainer}>
              {['agendado', 'concluido', 'cancelado'].map((s) => (
                <TouchableOpacity key={s} style={[styles.typeButton, formData.status === s && styles.typeButtonActive]} onPress={() => handleChange('status', s)}>
                  <Text style={[styles.typeButtonText, formData.status === s && styles.typeButtonTextActive]}>{s === 'agendado' ? 'Agendado' : s === 'concluido' ? 'Concluído' : 'Cancelado'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Salvando...' : serviceId ? 'Atualizar Serviço' : 'Criar Serviço'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  scrollView: { flex: 1 },
  content: { padding: 16 },
  form: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 16 },
  field: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 8 },
  required: { color: '#FF3B30' },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#FFFFFF' },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  selectButton: { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 12, backgroundColor: '#FFFFFF' },
  selectButtonText: { fontSize: 16, color: '#333' },
  typeContainer: { flexDirection: 'row', gap: 8 },
  typeButton: { flex: 1, borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 12, alignItems: 'center', backgroundColor: '#FFFFFF' },
  typeButtonActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  typeButtonText: { fontSize: 14, color: '#333' },
  typeButtonTextActive: { color: '#FFFFFF', fontWeight: 'bold' },
  button: { backgroundColor: '#007AFF', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 20 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
