import React from 'react';
import { Stack } from 'expo-router';

export default function SubscriptionLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAF9F6' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="upgrade" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="success" />
      <Stack.Screen name="manage" />
    </Stack>
  );
}
