import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useStore } from '../../lib/store';
import { colors, fonts } from '../../lib/theme';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (on: IconName, off: IconName) => ({ color, focused }: { color: ColorValue; focused: boolean }) => (
  <Ionicons name={focused ? on : off} color={color as string} size={23} />
);

export default function TabLayout() {
  const { cartCount } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.faint,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line, height: 64, paddingTop: 6 },
        sceneStyle: { backgroundColor: colors.paper },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Menu', tabBarIcon: icon('cafe', 'cafe-outline') }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Bag',
          tabBarIcon: icon('bag-handle', 'bag-handle-outline'),
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.chili, fontFamily: fonts.semibold, fontSize: 10 },
        }}
      />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: icon('receipt', 'receipt-outline') }} />
      <Tabs.Screen name="assistant" options={{ title: 'Ask Kiah', tabBarIcon: icon('chatbubble-ellipses', 'chatbubble-ellipses-outline') }} />
    </Tabs>
  );
}
