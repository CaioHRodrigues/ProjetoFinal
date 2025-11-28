import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import DatabaseSelection from '../screens/DatabaseSelection';
import Home from '../screens/Home';
import ClientList from '../screens/ClientList';
import EquipmentList from '../screens/EquipmentList';
import ClientForm from '../screens/ClientForm';
import EquipmentForm from '../screens/EquipmentForm';
import ServiceForm from '../screens/ServiceForm';
import CreateChoice from '../screens/CreateChoice';
import ServiceList from '../screens/ServiceList';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen
          name="DatabaseSelection"
          component={DatabaseSelection}
          options={{ headerShown: true, title: 'Seleção de Banco' }}
        />
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ headerShown: false }}
        />
        {/* ClientList and EquipmentList moved into Tab navigator in Home.js */}
        <Stack.Screen
          name="ClientForm"
          component={ClientForm}
          options={{ headerShown: true, title: 'Cliente' }}
        />
        <Stack.Screen
          name="EquipmentForm"
          component={EquipmentForm}
          options={{ headerShown: true, title: 'Equipamento' }}
        />
        <Stack.Screen
          name="ServiceForm"
          component={ServiceForm}
          options={{ headerShown: true, title: 'Serviço' }}
        />
        {/* ServiceList moved into Tab navigator in Home.js */}
        <Stack.Screen
          name="CreateChoice"
          component={CreateChoice}
          options={{ headerShown: true, title: 'Novo' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

