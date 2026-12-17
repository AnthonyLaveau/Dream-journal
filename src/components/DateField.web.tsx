// src/components/DateField.web.tsx
// Version web du sélecteur de date : le champ <input type="date"> du navigateur.

import { StyleSheet, Text, View } from "react-native";

import { skiaStyles } from "@/components/Skia";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

export function DateField({ value, onChange }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[skiaStyles.label, { color: theme.text }]}>Date du rêve</Text>
      <input
        type="date"
        aria-label="Date du rêve"
        value={value.slice(0, 10)}
        max={new Date().toISOString().slice(0, 10)}
        onChange={(event) => {
          if (event.target.value)
            onChange(new Date(event.target.value).toISOString());
        }}
        style={{ fontFamily: Fonts.body, fontSize: 15, padding: "8px 12px", minHeight: 40, borderRadius: 16, border: `1px solid ${theme.border}`, background: theme.input, color: theme.text, colorScheme: theme.scheme }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
});
