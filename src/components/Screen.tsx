// Fond et en-tête partagés par les écrans des onglets.

import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/JournalUI";
import { SkyBackground } from "@/components/SkyBackground";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function Screen({
  children,
  detail = false,
}: {
  children: ReactNode;
  detail?: boolean;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <SkyBackground />
      <SafeAreaView
        edges={
          detail ? ["top", "bottom", "left", "right"] : ["top", "left", "right"]
        }
        style={styles.content}
      >
        {!detail && (
          <View style={styles.brandRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dream Journal, ouvrir le Journal"
              onPress={() => router.navigate("/journal")}
              style={styles.brand}
            >
              <Text
                style={{
                  color: theme.text,
                  fontSize: 24,
                  fontFamily: Fonts.display,
                }}
              >
                Dream Journal
              </Text>
            </Pressable>
            <AppButton
              label={
                theme.scheme === "dark"
                  ? "Passer au thème clair"
                  : "Passer au thème sombre"
              }
              icon={
                theme.scheme === "dark"
                  ? "white-balance-sunny"
                  : "weather-night"
              }
              iconOnly
              onPress={theme.toggleTheme}
            />
          </View>
        )}
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, width: "100%", maxWidth: 920, alignSelf: "center" },
  brandRow: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { minHeight: 44, minWidth: 44, justifyContent: "center" },
});
