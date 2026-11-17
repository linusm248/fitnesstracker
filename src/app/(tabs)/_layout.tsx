import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { colors } from '@/theme';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

function tabIcon(name: SymbolName) {
  return function TabIcon({ color }: { color: ColorValue }) {
    return <SymbolView name={name} size={24} tintColor={color} />;
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Training', tabBarIcon: tabIcon('figure.strengthtraining.traditional') }}
      />
      <Tabs.Screen name="calendar" options={{ title: 'Kalender', tabBarIcon: tabIcon('calendar') }} />
      <Tabs.Screen name="stats" options={{ title: 'Statistik', tabBarIcon: tabIcon('chart.xyaxis.line') }} />
      <Tabs.Screen name="more" options={{ title: 'Mehr', tabBarIcon: tabIcon('ellipsis.circle') }} />
    </Tabs>
  );
}
