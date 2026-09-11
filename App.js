import React from 'react';
import { LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';

// Ignorar advertencias no críticas de desconexión momentánea de Metro CLI
LogBox.ignoreLogs(['Cannot connect to Expo CLI']);

/**
 * Punto de entrada principal de la aplicación
 * Generador de Carátulas - Agencia Nacional de Tránsito
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}
