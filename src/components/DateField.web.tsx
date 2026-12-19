// src/components/DateField.web.tsx
// Version web du sélecteur de date : le champ <input type="date"> du navigateur.

import { StyleSheet, Text, View } from "react-native";

import { sharedStyles } from "@/components/JournalUI";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

/** Le calendrier HTML attend le jour local au format AAAA-MM-JJ. */
function toLocalDateInputValue(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DateField({ value, onChange }: Props) {
  const theme = useTheme();
  const today = toLocalDateInputValue(new Date());

  return (
    <View style={styles.row}>
      <Text style={[sharedStyles.label, { color: theme.text }]}>Date du rêve</Text>
      <input
        type="date"
        aria-label="Date du rêve"
        value={toLocalDateInputValue(new Date(value))}
        max={today}
        onChange={(event) => {
          const date = event.currentTarget.value;
          if (date && event.currentTarget.validity.valid) {
            onChange(new Date(`${date}T00:00:00`).toISOString());
          }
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
