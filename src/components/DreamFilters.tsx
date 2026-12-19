// Recherche du Journal et panneau latéral à filtres combinables.
import { Host, Picker } from "@expo/ui";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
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

import { ClarityRange } from "@/components/ClarityRange";
import { Chip, PageHeading, AppButton, sharedStyles } from "@/components/JournalUI";
import { Fonts } from "@/constants/theme";
import type { DreamFilters as Filters } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import {
  DREAM_TYPE_LABELS,
  TONES,
  TONE_LABELS,
  type DreamType,
  type Tag,
} from "@/types/dream";

type Props = {
  value: Filters;
  tags: Tag[];
  resultCount?: number;
  totalCount?: number;
  onChange: (changes: Partial<Filters>) => void;
  onReset?: () => void;
};

const drawerTypes = [
  "ordinaire",
  "lucide",
  "recurrent",
  "cauchemar",
] as const satisfies readonly DreamType[];

const typeOptions = drawerTypes.map((value) => ({ value, label: DREAM_TYPE_LABELS[value] }));
const toneOptions = TONES.map((value) => ({ value, label: TONE_LABELS[value] }));

/** Sélecteur à choix unique dont la valeur vide désactive le critère. */
function FilterPicker<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: { value: T; label: string }[];
  value?: T;
  onChange: (value: T | undefined) => void;
}) {
  const theme = useTheme();

  return (
    <View style={styles.group}>
      <Text style={[sharedStyles.label, { color: theme.text }]}>{title}</Text>
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={styles.pickerHost}>
        <Picker<T | "">
          accessibilityLabel={title}
          selectedValue={value ?? ""}
          onValueChange={(selected) => onChange(selected === "" ? undefined : selected)}
        >
          <Picker.Item label="Tous" value="" />
          {options.map((option) => (
            <Picker.Item key={option.value} label={option.label} value={option.value} />
          ))}
        </Picker>
      </Host>
    </View>
  );
}

export default function DreamFilters({
  value,
  tags,
  resultCount,
  totalCount,
  onChange,
  onReset,
}: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const { type, tone, tagId } = value;
  const activeTag = tags.find((tag) => tag.id === tagId);
  const tagOptions = tags.map((tag) => ({ value: tag.id, label: `#${tag.label}` }));
  const min = value.minClarity ?? 1;
  const max = value.maxClarity ?? 5;
  const clarityActive = min !== 1 || max !== 5;
  const filterCount =
    Number(!!type) + Number(!!tone) + Number(!!tagId) + Number(clarityActive);
  const resultLabel =
    resultCount === undefined
      ? undefined
      : `${resultCount} résultat${resultCount > 1 ? "s" : ""}`;
  const countLabel =
    resultCount === undefined
      ? undefined
      : onReset
        ? `${resultLabel}${totalCount !== undefined ? ` sur ${totalCount}` : ""}`
        : `${resultCount} rêve${resultCount === 1 ? "" : "s"} enregistré${resultCount === 1 ? "" : "s"}`;
  const dark = theme.scheme === "dark";
  const drawerBorder = dark ? "#FFFFFF26" : "#FFFFFF";
  const separator = dark ? "#FFFFFF26" : "#C5C6D099";

  function closeDrawer() {
    setOpen(false);
  }

  return (
    <View style={styles.filters}>
      <PageHeading
        title="Journal"
        subtitle={countLabel}
        action={
          <View style={sharedStyles.wrap}>
            <AppButton
              label="Réinitialiser la recherche et les filtres"
              icon="restart"
              iconOnly
              onPress={() => onReset?.()}
              disabled={!onReset}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                filterCount ? `Filtres (${filterCount})` : "Filtres"
              }
              onPress={() => {
                Keyboard.dismiss();
                setOpen(true);
              }}
              style={({ pressed }) => [
                styles.filterButton,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="tune-variant"
                color={theme.text}
                size={19}
              />
              <Text style={[sharedStyles.label, { color: theme.text }]}>
                Filtres
              </Text>
              {filterCount > 0 && (
                <Text
                  style={[
                    styles.badge,
                    {
                      backgroundColor: dark ? theme.accent : "#4D60C8",
                      color: theme.onPrimary,
                    },
                  ]}
                >
                  {filterCount}
                </Text>
              )}
            </Pressable>
          </View>
        }
      />
      <View
        style={[
          styles.search,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <MaterialCommunityIcons
          name="magnify"
          color={theme.textSecondary}
          size={22}
        />
        <TextInput
          accessibilityLabel="Rechercher par récit, personnage ou tag"
          placeholder="Rechercher par récit, personnage, tag…"
          placeholderTextColor={theme.textSecondary}
          value={value.query ?? ""}
          onChangeText={(query) => onChange({ query })}
          autoCapitalize="none"
          returnKeyType="search"
          style={[styles.searchInput, sharedStyles.body, { color: theme.text }]}
        />
        {!!value.query && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Effacer le mot-clé"
            onPress={() => onChange({ query: "" })}
            style={styles.clear}
          >
            <MaterialCommunityIcons
              name="close"
              color={theme.textSecondary}
              size={20}
            />
          </Pressable>
        )}
      </View>
      {filterCount > 0 && (
        <View style={sharedStyles.wrap}>
          {type && (
            <Chip
              label={DREAM_TYPE_LABELS[type]}
              onRemove={() => onChange({ type: undefined })}
            />
          )}
          {tone && (
            <Chip
              label={TONE_LABELS[tone]}
              onRemove={() => onChange({ tone: undefined })}
            />
          )}
          {activeTag && (
            <Chip
              label={`#${activeTag.label}`}
              onRemove={() => onChange({ tagId: undefined })}
            />
          )}
          {clarityActive && (
            <Chip
              label={`Clarté ${min}–${max}/5`}
              onRemove={() =>
                onChange({ minClarity: undefined, maxClarity: undefined })
              }
            />
          )}
        </View>
      )}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={closeDrawer}
      >
        <View
          style={[
            styles.overlay,
            { backgroundColor: dark ? "#0000008C" : "#1723574D" },
          ]}
        >
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={closeDrawer}
          />
          <SafeAreaView
            aria-label="Filtres des rêves"
            accessibilityViewIsModal
            edges={["top", "bottom", "right"]}
            style={[
              styles.drawer,
              {
                backgroundColor: dark ? "#151726F2" : "#FAF8FEF5",
                borderColor: drawerBorder,
              },
            ]}
          >
            <View style={styles.between}>
              <View style={styles.drawerHeading}>
                <Text
                  accessibilityRole="header"
                  style={[styles.drawerTitle, { color: theme.text }]}
                >
                  Filtres
                </Text>
                <Text
                  accessibilityLiveRegion="polite"
                  style={[sharedStyles.mono, { color: theme.textSecondary }]}
                >
                  {resultLabel ?? "Recherche…"}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer les filtres"
                onPress={closeDrawer}
                style={({ pressed }) => [
                  styles.close,
                  pressed && { backgroundColor: theme.backgroundElement },
                ]}
              >
                <MaterialCommunityIcons
                  name="close"
                  color={theme.textSecondary}
                  size={22}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.drawerBody}
              keyboardShouldPersistTaps="handled"
            >
              <FilterPicker
                title="Type de rêve"
                options={typeOptions}
                value={type}
                onChange={(type) => onChange({ type })}
              />
              <FilterPicker
                title="Tonalité"
                options={toneOptions}
                value={tone}
                onChange={(tone) => onChange({ tone })}
              />
              <FilterPicker
                title="Tag"
                options={tagOptions}
                value={activeTag?.id}
                onChange={(tagId) => onChange({ tagId })}
              />
              <ClarityRange
                min={min}
                max={max}
                onChange={(minimum, maximum) =>
                  onChange({
                    minClarity: minimum === 1 ? undefined : minimum,
                    maxClarity: maximum === 5 ? undefined : maximum,
                  })
                }
              />

            </ScrollView>

            <View style={[styles.footer, { borderTopColor: separator }]}>
              <AppButton
                label="Réinitialiser"
                onPress={() => onReset?.()}
                disabled={!onReset}
                style={[styles.footerButton, { borderColor: separator }]}
              />
              <AppButton
                label="Terminé"
                variant="primary"
                onPress={closeDrawer}
                style={styles.footerButton}
              />
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 12, marginBottom: 14 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  filterButton: {
    minHeight: 44,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 22,
    borderWidth: 1,
  },
  badge: {
    minWidth: 19,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 10,
    textAlign: "center",
    fontFamily: Fonts.mono,
    fontSize: 11,
  },
  search: {
    minHeight: 49,
    paddingLeft: 13,
    paddingRight: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 9 },
  clear: {
    height: 44,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: { flex: 1, alignItems: "flex-end" },
  drawer: {
    flex: 1,
    width: 320,
    maxWidth: "86%",
    paddingHorizontal: 22,
    paddingVertical: 16,
    gap: 12,
    borderLeftWidth: 1,
    boxShadow: "-10px 0 34px #00000038",
  },
  drawerHeading: { gap: 2 },
  drawerTitle: { fontFamily: Fonts.display, fontSize: 23, lineHeight: 27 },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerBody: { flexGrow: 1, paddingTop: 6, paddingBottom: 12, gap: 22 },
  group: { gap: 7 },
  pickerHost: { width: "100%" },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  footerButton: { flexGrow: 1 },
});
