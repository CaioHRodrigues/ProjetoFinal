import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Linking, Image } from 'react-native';
import { LoadingAnimation } from '../components/LoadingAnimation';
import { DatabaseService } from '../services/database/databaseService';
import { StorageService } from '../services/storage';

export default function SplashScreen({ navigation }) {
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    // Animação de fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Inicializar app
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Aguardar um pouco para mostrar a animação
      await new Promise(resolve => setTimeout(resolve, 2000));
      // Inicializar serviço de banco (tenta carregar preferência salva)
      try {
        await DatabaseService.init();
      } catch (e) {
        console.warn('DatabaseService.init falhou no splash:', e);
      }

      // Sempre direcionar para seleção de banco ao abrir o app
      navigation.replace('DatabaseSelection');
    } catch (error) {
      console.error('Erro ao inicializar app:', error);
      navigation.replace('DatabaseSelection');
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim }]}>
        <Image source={require('../../assets/icon.png')} style={styles.icon} resizeMode="contain" />
        <Text style={styles.title}>Projeto Final</Text>
        <Text style={styles.subtitle}>Gestão de Equipamentos</Text>
      </Animated.View>
      <LoadingAnimation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
  },
  icon: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
});

