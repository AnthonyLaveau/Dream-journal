// Les trois onglets Skia utilisent la même barre de navigation sur chaque plateforme.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function TabsLayout() {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarHideOnKeyboard: true,
      tabBarLabelPosition: "below-icon",
      tabBarActiveTintColor: theme.accent,
      tabBarInactiveTintColor: theme.textSecondary,
      tabBarLabelStyle: { fontFamily: Fonts.bold, fontSize: 12, lineHeight: 16, flexShrink: 0 },
      tabBarStyle: { backgroundColor: theme.panel, borderTopColor: theme.line, height: 62 + bottom },
    }}>
      <Tabs.Screen name="index" options={{
        title: "Nouveau rêve",
        tabBarAccessibilityLabel: "Nouveau rêve",
        tabBarIcon: ({ size, focused }) => <MaterialCommunityIcons name={focused ? "plus-circle" : "plus-circle-outline"} size={size} color={focused ? theme.accent : theme.textSecondary} />,
      }} />
      <Tabs.Screen name="journal" options={{
        title: "Journal",
        tabBarAccessibilityLabel: "Journal",
        tabBarIcon: ({ size, focused }) => <MaterialCommunityIcons name={focused ? "book-open-variant" : "book-open-outline"} size={size} color={focused ? theme.accent : theme.textSecondary} />,
      }} />
      <Tabs.Screen name="statistiques" options={{
        title: "Statistiques",
        tabBarAccessibilityLabel: "Statistiques",
        tabBarIcon: ({ size, focused }) => <MaterialCommunityIcons name="chart-bar" size={size} color={focused ? theme.accent : theme.textSecondary} />,
      }} />
    </Tabs>
  );
}
