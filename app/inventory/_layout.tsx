import React from 'react';
import { Stack } from 'expo-router';

export default function InventoryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAF9F6' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="add-methods" />
      <Stack.Screen name="receipt-scanner" />
      <Stack.Screen name="receipt-review" />
      <Stack.Screen name="barcode-scanner" />
      <Stack.Screen name="image-recognition" />
      <Stack.Screen name="voice-input" />
      <Stack.Screen name="manual-entry" />
    </Stack>
  );
}
