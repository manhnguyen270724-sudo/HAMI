import React from 'react';
import { Tabs } from 'expo-router';
import CustomTabBar from '../../src/components/navigation/CustomTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang chủ',
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Kho nhà',
        }}
      />
      <Tabs.Screen
        name="ask-hami"
        options={{
          title: 'Hỏi HAMI',
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{
          title: 'Tài chính',
        }}
      />
      <Tabs.Screen
        name="family"
        options={{
          title: 'Gia đình',
        }}
      />
    </Tabs>
  );
}
