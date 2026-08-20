import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ToastProvider } from './src/context/ToastContext';
import { AppDataProvider } from './src/context/AppDataContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { InAppUpdate } from './src/components/InAppUpdate';
import { colors } from './src/theme/theme';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ToastProvider>
          <AppDataProvider>
            <NavigationContainer>
              <StatusBar style="dark" backgroundColor={colors.background} />
              <AppNavigator />
            </NavigationContainer>
            <InAppUpdate />
          </AppDataProvider>
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
