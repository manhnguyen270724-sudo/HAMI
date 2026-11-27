import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { HouseholdProvider } from '../src/context/HouseholdContext';
import { InventoryProvider } from '../src/context/InventoryContext';
import { AskHamiProvider } from '../src/context/AskHamiContext';
import { FinanceProvider } from '../src/context/FinanceContext';
import { NotificationProvider } from '../src/context/NotificationContext';
import { AssetProvider } from '../src/context/AssetContext';
import { SubscriptionProvider } from '../src/context/SubscriptionContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <HouseholdProvider>
        <InventoryProvider>
          <AskHamiProvider>
            <FinanceProvider>
              <NotificationProvider>
                <AssetProvider>
                  <SubscriptionProvider>
                    <StatusBar style="dark" />
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: '#FAF9F6' },
                        animation: 'slide_from_right',
                      }}
                    >
                      <Stack.Screen name="index" />
                      <Stack.Screen name="(onboarding)" />
                      <Stack.Screen name="(tabs)" />
                      <Stack.Screen name="inventory" />
                      <Stack.Screen name="ask-hami" />
                      <Stack.Screen name="finance" />
                      <Stack.Screen name="notifications" />
                      <Stack.Screen name="legal" />
                      <Stack.Screen name="assets" />
                      <Stack.Screen name="subscription" />
                    </Stack>
                  </SubscriptionProvider>
                </AssetProvider>
              </NotificationProvider>
            </FinanceProvider>
          </AskHamiProvider>
        </InventoryProvider>
      </HouseholdProvider>
    </SafeAreaProvider>
  );
}
