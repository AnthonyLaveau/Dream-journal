// src/app/_layout.tsx
// Layout racine : ouvre la base SQLite puis affiche la pile de navigation.

import { Lato_400Regular } from "@expo-google-fonts/lato/400Regular";
import { Lato_700Bold } from "@expo-google-fonts/lato/700Bold";
import { Newsreader_600SemiBold } from "@expo-google-fonts/newsreader/600SemiBold";
import { SplineSansMono_500Medium } from "@expo-google-fonts/spline-sans-mono/500Medium";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { JournalThemeProvider } from "@/components/JournalThemeProvider";
import { Colors } from "@/constants/theme";
import { DATABASE_NAME, migrateDatabase } from "@/data/database";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";

function Navigation() {
  const { scheme, background, panel, text, accent, line } = useTheme();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: { ...base.colors, background, card: panel, text, primary: accent, border: line },
  };
  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="dream/[id]" options={{ title: "Modifier le rêve", headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Lato_400Regular, Lato_700Bold, Newsreader_600SemiBold, SplineSansMono_500Medium });
  if (!fontsLoaded && !fontError) return null;
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <JournalThemeProvider>
        <Navigation />
      </JournalThemeProvider>
    </SQLiteProvider>
  );
}

// Sur le web, un autre onglet peut détenir l’accès exclusif au fichier SQLite.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const colors = Colors[useColorScheme() === "dark" ? "dark" : "light"];
  const locked = Platform.OS === "web" && error.message.includes("createSyncAccessHandle");
  return (
    <View style={[styles.error, { backgroundColor: colors.background }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>Impossible d’ouvrir le Journal</Text>
      <Text style={{ color: colors.textSecondary, textAlign: "center" }}>
        {locked ? "SQLite est déjà utilisé. Ferme les autres onglets du Journal, puis réessaie." : "Réessaie de lancer le Journal."}
      </Text>
      <Pressable accessibilityRole="button" onPress={retry} style={[styles.retry, { backgroundColor: colors.primary }]}>
        <Text style={{ color: colors.onPrimary }}>Réessayer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12, padding: 24 },
  title: { fontSize: 24, fontWeight: "600", textAlign: "center" },
  retry: { minHeight: 44, justifyContent: "center", paddingHorizontal: 18, borderRadius: 22 },
});
