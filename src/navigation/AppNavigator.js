import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PantallaInicio from '../screens/PantallaInicio';
import PantallaFormulario from '../screens/PantallaFormulario';
import PantallaLote from '../screens/PantallaLote';
import PantallaHistorial from '../screens/PantallaHistorial';
import { COLORES } from '../utils/constantes';

const Stack = createNativeStackNavigator();

/**
 * Configuración de navegación principal de la app.
 */
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Inicio"
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORES.fondo,
          },
          headerTintColor: COLORES.textoBlanco,
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 17,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: COLORES.fondo,
          },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Inicio"
          component={PantallaInicio}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Formulario"
          component={PantallaFormulario}
          options={{
            title: 'Nueva Carátula',
            headerBackTitle: 'Inicio',
          }}
        />
        <Stack.Screen
          name="Lote"
          component={PantallaLote}
          options={{
            title: 'Generación por Lote',
            headerBackTitle: 'Inicio',
          }}
        />
        <Stack.Screen
          name="Historial"
          component={PantallaHistorial}
          options={{
            title: 'Historial',
            headerBackTitle: 'Inicio',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
