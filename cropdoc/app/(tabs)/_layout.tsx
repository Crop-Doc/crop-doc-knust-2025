import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: '#fff' },
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#4CAF50',       
        tabBarInactiveTintColor: '#000000',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          height: 90,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          headerShown: true,
          headerTitle: 'CropDoc',
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={28}
              color={focused ? '#4CAF50' : '#000000'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          headerShown: true,
          headerTitle: 'Scan Your Crop',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'camera' : 'camera-outline'}
              size={30}
              color={focused ? '#4CAF50' : '#000000'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          headerShown: true,
          headerTitle: 'More',
        
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={
                focused
                  ? 'ellipsis-horizontal'
                  : 'ellipsis-horizontal-outline'
              }
              size={32}
              color={focused ? '#4CAF50' : '#000000'}
            />
          ),
        }}
      />
    </Tabs>
  );
}
