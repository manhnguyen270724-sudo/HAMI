import React from 'react';
import { Stack } from 'expo-router';

export default function AskHamiLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAF9F6' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="voice-listening" />
      <Stack.Screen name="text-chat" />
      <Stack.Screen name="purchase-advice-input" />
      <Stack.Screen name="ai-analyzing" />
      <Stack.Screen name="advice-result" />
      <Stack.Screen name="clarification" />
      <Stack.Screen name="evidence-confidence" />
      <Stack.Screen name="action-approval" />
    </Stack>
  );
}
