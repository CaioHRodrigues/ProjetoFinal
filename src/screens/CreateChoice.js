import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';

export default function CreateChoice({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>O que deseja cadastrar?</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('ClientForm')}
        >
          <Text style={styles.buttonText}>Cadastrar Cliente</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('EquipmentForm')}
        >
          <Text style={styles.buttonText}>Cadastrar Equipamento</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buttonSecondary}
          onPress={() => navigation.navigate('ServiceForm')}
        >
          <Text style={styles.buttonTextSecondary}>Criar Serviço (vincular equipamento ao cliente)</Text>
        </TouchableOpacity>

        <View style={{height: 1, backgroundColor: '#EEE', marginVertical: 14}} />

        <Text style={{textAlign: 'center', color: '#666', marginBottom: 8}}>Ver cadastros</Text>

        <TouchableOpacity
          style={[styles.button, {backgroundColor: '#2196F3'}]}
          onPress={() => navigation.navigate('Home', { screen: 'ClientList' })}
        >
          <Text style={styles.buttonText}>Clientes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, {backgroundColor: '#FF9800'}]}
          onPress={() => navigation.navigate('Home', { screen: 'EquipmentList' })}
        >
          <Text style={styles.buttonText}>Equipamentos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, {backgroundColor: '#9C27B0'}]}
          onPress={() => navigation.navigate('Home', { screen: 'ServiceList' })}
        >
          <Text style={styles.buttonText}>Serviços</Text>
        </TouchableOpacity>

        <View style={{height: 1, backgroundColor: '#EEE', marginVertical: 14}} />

        <TouchableOpacity
          style={[styles.button, {backgroundColor: '#666'}]}
          onPress={() => navigation.navigate('Home', { screen: 'Settings' })}
        >
          <Text style={styles.buttonText}>⚙️ Configurações</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  card: { width: '90%', backgroundColor: '#FFF', padding: 20, borderRadius: 8, alignItems: 'stretch' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16, color: '#333', textAlign: 'center' },
  button: { backgroundColor: '#007AFF', padding: 14, borderRadius: 8, marginBottom: 12, alignItems: 'center' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  buttonSecondary: { backgroundColor: '#4CAF50', padding: 14, borderRadius: 8, marginTop: 6, alignItems: 'center' },
  buttonTextSecondary: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});
