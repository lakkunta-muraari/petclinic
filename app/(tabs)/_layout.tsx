import { View, StyleSheet, Platform, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { useUnreadChatCount } from '../../src/hooks/useData';

const TAB_CONFIG = [
  { name: 'home', label: 'Home', icon: 'home' },
  { name: 'chat', label: 'Chat', icon: 'chatbubbles' },
  { name: 'profile', label: 'Profile', icon: 'person' },
];

export default function TabsLayout() {
  const colors = useTheme();
  const unreadChats = useUnreadChatCount();

  const getBadgeValue = (count: number) => {
    if (count === 0) return null;
    if (count <= 3) return String(count);
    return '3+';
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.2,
          marginTop: -2,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          ...Shadows.lg,
        },
      }}
    >
      {TAB_CONFIG.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.label,
            tabBarIcon: ({ focused, color }) => (
              <View style={focused ? [styles.activeIconWrap, { backgroundColor: colors.primary + '15' }] : undefined}>
                <Ionicons
                  name={focused ? (tab.icon as any) : (`${tab.icon}-outline` as any)}
                  size={focused ? 22 : 24}
                  color={color}
                />
                {tab.name === 'chat' && unreadChats > 0 && (
                  <View style={[styles.badge, { backgroundColor: colors.error }]}>
                    <Text style={styles.badgeText}>{getBadgeValue(unreadChats)}</Text>
                  </View>
                )}
              </View>
            ),
          }}
        />
      ))}
      {/* Hidden structurally but accessible via navigation */}
      <Tabs.Screen name="search" options={{ href: null }} />
      <Tabs.Screen name="bookings" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  activeIconWrap: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
  },
});
