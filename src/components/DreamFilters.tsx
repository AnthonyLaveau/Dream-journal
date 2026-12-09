// Barre de recherche du Journal, filtre de tags et panneau latéral.

import { Host, Picker } from "@expo/ui";
import { useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { DreamFilters as Filters } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import {
  DREAM_TYPES,
  DREAM_TYPE_LABELS,
  TONES,
  TONE_LABELS,
  type DreamType,
  type Tag,
  type Tone,
} from "@/types/dream";

type Props = {
  value: Filters;
  tags: Tag[];
  resultCount?: number;
  onChange: (changes: Partial<Filters>) => void;
  onReset?: () => void;
};

const CLARITY_VALUES = [1, 2, 3, 4, 5];

/** Une jauge à cinq crans commune aux deux bornes. */
function ClarityRange({ value, onChange }: Pick<Props, "value" | "onChange">) {
  const theme = useTheme();
  const [bound, setBound] = useState<"min" | "max">("min");
  const minimum = value.minClarity ?? 1;
  const maximum = value.maxClarity ?? 5;

  function selectClarity(clarity: number) {
    if (bound === "min") {
      onChange({ minClarity: clarity === 1 ? undefined : clarity });
    } else {
      onChange({ maxClarity: clarity === 5 ? undefined : clarity });
    }
  }

  return (
    <View style={styles.group}>
      <Text style={[styles.label, { color: theme.text }]}>Clarté</Text>
      <View style={styles.row}>
        {([
          { key: "min", label: "Minimum", value: minimum },
          { key: "max", label: "Maximum", value: maximum },
        ] as const).map((option) => (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityState={{ selected: bound === option.key }}
            onPress={() => setBound(option.key)}
            style={[
              styles.button,
              styles.grow,
              {
                backgroundColor:
                  bound === option.key ? theme.text : theme.backgroundElement,
              },
            ]}
          >
            <Text
              style={{
                color: bound === option.key ? theme.background : theme.text,
              }}
            >
              {option.label} {option.value}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.gauge}>
        {CLARITY_VALUES.map((clarity) => {
          const inRange = clarity >= minimum && clarity <= maximum;
          const disabled = bound === "min" ? clarity > maximum : clarity < minimum;
          return (
            <Pressable
              key={clarity}
              accessibilityRole="button"
              accessibilityLabel={`Clarté ${bound === "min" ? "minimale" : "maximale"} ${clarity} sur 5`}
              accessibilityState={{
                disabled,
                selected: clarity === (bound === "min" ? minimum : maximum),
              }}
              disabled={disabled}
              onPress={() => selectClarity(clarity)}
              style={[
                styles.mark,
                { backgroundColor: inRange ? theme.text : theme.backgroundElement },
              ]}
            >
              <Text
                style={{
                  color: inRange ? theme.background : theme.textSecondary,
                  fontWeight: clarity === minimum || clarity === maximum ? "700" : "400",
                }}
              >
                {clarity}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function DreamFilters({ value, tags, resultCount, onChange, onReset }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <View style={styles.toolbar}>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Rechercher dans les rêves"
          autoCapitalize="none"
          value={value.query ?? ""}
          onChangeText={(query) => onChange({ query })}
          placeholder="Rechercher un rêve…"
          placeholderTextColor={theme.textSecondary}
          returnKeyType="search"
          style={[
            styles.search,
            { color: theme.text, backgroundColor: theme.backgroundElement },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => {
            Keyboard.dismiss();
            setOpen(true);
          }}
          style={[styles.button, { backgroundColor: theme.backgroundElement }]}
        >
          <Text style={[styles.label, { color: theme.text }]}>Filtres</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.text }]}>Tag</Text>
        <Host
          matchContents={{ vertical: true }}
          colorScheme={theme.scheme}
          style={styles.grow}
        >
          <Picker
            accessibilityLabel="Filtrer par tag"
            selectedValue={value.tagId ?? ""}
            onValueChange={(tagId) => onChange({ tagId: tagId || undefined })}
          >
            <Picker.Item label="Tous" value="" />
            {tags.map(({ id, label }) => (
              <Picker.Item key={id} label={label} value={id} />
            ))}
          </Picker>
        </Host>
      </View>

      {open && (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <View style={styles.overlay}>
            <Pressable
              accessible={false}
              onPress={close}
              style={StyleSheet.absoluteFill}
            />
            <SafeAreaView
              accessibilityViewIsModal
              edges={["top", "right", "bottom"]}
              style={[styles.panel, { backgroundColor: theme.background }]}
            >
              <ScrollView contentContainerStyle={styles.panelContent}>
                <View style={[styles.row, styles.panelHeader]}>
                  <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
                    Filtres
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={close}
                    style={[styles.button, { backgroundColor: theme.backgroundElement }]}
                  >
                    <Text style={{ color: theme.text }}>Fermer</Text>
                  </Pressable>
                </View>

                <View style={styles.group}>
                  <Text style={[styles.label, { color: theme.text }]}>Type</Text>
                  <Host matchContents={{ vertical: true }} colorScheme={theme.scheme}>
                    <Picker<DreamType | "">
                      accessibilityLabel="Filtrer par type"
                      selectedValue={value.type ?? ""}
                      onValueChange={(type) => onChange({ type: type || undefined })}
                    >
                      <Picker.Item label="Tous" value="" />
                      {DREAM_TYPES.map((type) => (
                        <Picker.Item key={type} label={DREAM_TYPE_LABELS[type]} value={type} />
                      ))}
                    </Picker>
                  </Host>
                </View>

                <View style={styles.group}>
                  <Text style={[styles.label, { color: theme.text }]}>Tonalité</Text>
                  <Host matchContents={{ vertical: true }} colorScheme={theme.scheme}>
                    <Picker<Tone | "">
                      accessibilityLabel="Filtrer par tonalité"
                      selectedValue={value.tone ?? ""}
                      onValueChange={(tone) => onChange({ tone: tone || undefined })}
                    >
                      <Picker.Item label="Tous" value="" />
                      {TONES.map((tone) => (
                        <Picker.Item key={tone} label={TONE_LABELS[tone]} value={tone} />
                      ))}
                    </Picker>
                  </Host>
                </View>

                <ClarityRange value={value} onChange={onChange} />
                <Text accessibilityLiveRegion="polite" style={{ color: theme.textSecondary }}>
                  {resultCount === undefined
                    ? ""
                    : `${resultCount} résultat${resultCount > 1 ? "s" : ""}`}
                </Text>
                {resultCount === 0 && onReset && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={onReset}
                    style={[styles.button, { backgroundColor: theme.backgroundElement }]}
                  >
                    <Text style={{ color: theme.text }}>Réinitialiser la recherche</Text>
                  </Pressable>
                )}
              </ScrollView>
            </SafeAreaView>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { paddingHorizontal: 16, paddingTop: 16, gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  group: { gap: 8 },
  grow: { flex: 1 },
  search: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  button: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  overlay: { flex: 1, alignItems: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.45)" },
  panel: { height: "100%", width: "88%", maxWidth: 400 },
  panelContent: { padding: 20, gap: 24 },
  panelHeader: { justifyContent: "space-between" },
  title: { fontSize: 22, fontWeight: "700" },
  label: { fontSize: 16, fontWeight: "600" },
  gauge: { flexDirection: "row", gap: 3 },
  mark: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
});
