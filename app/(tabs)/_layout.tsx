import { Tabs } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { COLORS, PIXEL_FONT } from '../../src/constants/theme';

interface TabIconProps {
  label: string;
  focused: boolean;
}

function TabIcon({ label, focused }: TabIconProps) {
  return (
    <View style={styles.tabIconContainer}>
      <Text style={[styles.tabIconText, focused && styles.tabIconFocused]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.accent.orange,
        tabBarInactiveTintColor: COLORS.text.dim,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="⏱" focused={focused} />
          ),
          tabBarLabel: 'タイマー',
        }}
      />
      <Tabs.Screen
        name="town"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="🏘" focused={focused} />
          ),
          tabBarLabel: '街',
        }}
      />
      <Tabs.Screen
        name="character"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="👤" focused={focused} />
          ),
          tabBarLabel: 'キャラ',
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="🛒" focused={focused} />
          ),
          tabBarLabel: 'ショップ',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.bg.secondary,
    borderTopColor: COLORS.bg.tertiary,
    borderTopWidth: 2,
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconText: {
    fontSize: 22,
    opacity: 0.5,
  },
  tabIconFocused: {
    opacity: 1,
  },
});
