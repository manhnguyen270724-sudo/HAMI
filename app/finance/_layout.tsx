import React from 'react';
import { Stack } from 'expo-router';

export default function FinanceLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAF9F6' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="transactions" />
      <Stack.Screen name="spending-categories" />
      <Stack.Screen name="next-month-forecast" />
      <Stack.Screen name="overspending-alert" />
      <Stack.Screen name="special-event" />
      <Stack.Screen name="savings-scenarios" />
      <Stack.Screen name="shared-goals" />
      <Stack.Screen name="goal-detail" />
      <Stack.Screen name="advice-impact" />
    </Stack>
  );
}
