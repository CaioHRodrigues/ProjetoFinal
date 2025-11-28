import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CreateChoice from './CreateChoice';
import Settings from './Settings';
import ClientList from './ClientList';
import EquipmentList from './EquipmentList';
import ServiceList from './ServiceList';

const Tab = createBottomTabNavigator();

export default function Home() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
      }}
    >
      <Tab.Screen
        name="HomeMain"
        component={CreateChoice}
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>🏠</Text>,
          headerTitle: 'Novo',
        }}
      />

      {/* listas como telas do Tab Navigator, mas sem botão no tabBar (oculto) */}
      <Tab.Screen
        name="ClientList"
        component={ClientList}
        options={{
          headerTitle: 'Clientes',
          tabBarButton: () => null,
        }}
      />
      <Tab.Screen
        name="EquipmentList"
        component={EquipmentList}
        options={{
          headerTitle: 'Equipamentos',
          tabBarButton: () => null,
        }}
      />
      <Tab.Screen
        name="ServiceList"
        component={ServiceList}
        options={{
          headerTitle: 'Serviços',
          tabBarButton: () => null,
        }}
      />

      <Tab.Screen
        name="Settings"
        component={Settings}
        options={{
          title: 'Configurações',
          tabBarLabel: 'Configurações',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>⚙️</Text>,
          headerTitle: 'Configurações',
        }}
      />
    </Tab.Navigator>
  );
}

