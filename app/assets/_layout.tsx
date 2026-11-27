import React from 'react';
import { Stack } from 'expo-router';

export default function AssetsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAF9F6' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="add" />
      <Stack.Screen name="detail" />
      <Stack.Screen name="vehicle" />
      <Stack.Screen name="maintenance" />
      <Stack.Screen name="repair-or-replace" />
    </Stack>
  );
}
