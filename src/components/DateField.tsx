// src/components/DateField.tsx
// Sélecteur de date natif : boîte de dialogue Material 3 sur Android,
// sélecteur compact sur iOS. La version web est dans DateField.web.tsx :
// Metro choisit automatiquement le bon fichier selon la plateforme.

import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

import { AppButton, sharedStyles } from "@/components/JournalUI";
import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/lib/text";

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

export function DateField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const date = new Date(value);
  const theme = useTheme();

  if (Platform.OS === "ios") {
    return (
      <View style={styles.row}>
        <Text style={[sharedStyles.label, { color: theme.text }]}>Date du rêve</Text>
        <DateTimePicker
          value={date}
          mode="date"
          display="compact"
          themeVariant={theme.scheme}
          maximumDate={new Date()}
          onValueChange={(_event, picked) => onChange(picked.toISOString())}
        />
      </View>
    );
  }

  // Android : un bouton ouvre la boîte de dialogue.
  return (
    <>
      <View style={styles.row}>
        <Text style={[sharedStyles.label, { color: theme.text }]}>Date du rêve</Text>
        <AppButton label={formatDate(value)} icon="calendar-blank-outline" onPress={() => setOpen(true)} />
      </View>
      {open && (
        <DateTimePicker
          value={date}
          mode="date"
          themeVariant={theme.scheme}
          maximumDate={new Date()}
          onChange={(event, picked) => {
            setOpen(false);
            if (event.type === "set" && picked) onChange(picked.toISOString());
          }}
        />
      )}
    </>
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
