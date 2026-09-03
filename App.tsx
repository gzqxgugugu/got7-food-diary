import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ToastProvider } from './src/context/ToastContext';
import { AppDataProvider } from './src/context/AppDataContext';
import { UpdateProvider } from './src/context/UpdateContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { colors } from './src/theme/theme';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ToastProvider>
          <UpdateProvider>
            <AppDataProvider>
              <NavigationContainer>
                <StatusBar style="dark" backgroundColor={colors.background} />
                <AppNavigator />
              </NavigationContainer>
            </AppDataProvider>
          </UpdateProvider>
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
