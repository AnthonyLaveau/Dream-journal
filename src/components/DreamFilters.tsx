// Recherche du Journal et panneau latéral à filtres combinables.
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
import { Chip, PageHeading, SkiaButton, skiaStyles } from "@/components/Skia";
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

function toggle<T>(values: T[], item: T): T[] {
  return values.includes(item)
    ? values.filter((value) => value !== item)
    : [...values, item];
}

/** Pastilles sobres et sélection bleue des groupes du panneau. */
function FilterGroup<T extends string>({
  title,
  options,
  labels,
  selected,
  onChange,
}: {
  title: string;
  options: readonly T[];
  labels: Record<T, string>;
  selected: T[];
  onChange: (items: T[]) => void;
}) {
  const theme = useTheme();
  const dark = theme.scheme === "dark";
  const accent = dark ? theme.accent : "#4D60C8";
  const outline = dark ? "#45464F" : "#C5C6D0";
  return (
    <View style={styles.group}>
      <View style={styles.between}>
        <Text style={[skiaStyles.label, { color: theme.text }]}>{title}</Text>
        {selected.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${title}, effacer la sélection et afficher tous les résultats`}
            onPress={() => onChange([])}
            style={styles.textAction}
          >
            <Text style={[styles.smallAction, { color: theme.accent }]}>
              Effacer
            </Text>
          </Pressable>
        )}
      </View>
      <View style={styles.pills}>
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(toggle(selected, option))}
              style={({ pressed }) => [
                styles.pill,
                {
                  borderColor: active ? accent : outline,
                  backgroundColor: active
                    ? accent
                    : dark
                      ? "#1F1F23"
                      : "#F2F0F6",
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillLabel,
                  { color: active ? theme.onPrimary : theme.textSecondary },
                ]}
              >
                {labels[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
  const [tagsOpen, setTagsOpen] = useState(false);
  const types = value.types ?? [];
  const tones = value.tones ?? [];
  const activeTag = tags.find((tag) => tag.id === value.tagId);
  const min = value.minClarity ?? 1;
  const max = value.maxClarity ?? 5;
  const clarityActive = min !== 1 || max !== 5;
  const filterCount =
    types.length + tones.length + Number(!!value.tagId) + Number(clarityActive);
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
  const changeTypes = (values: typeof types) => onChange({ types: values });
  const changeTones = (values: typeof tones) => onChange({ tones: values });

  function closeDrawer() {
    setOpen(false);
    setTagsOpen(false);
  }

  return (
    <View style={styles.filters}>
      <PageHeading
        title="Journal"
        subtitle={countLabel}
        action={
          <View style={skiaStyles.wrap}>
            <SkiaButton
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
              <Text style={[skiaStyles.label, { color: theme.text }]}>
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
          style={[styles.searchInput, skiaStyles.body, { color: theme.text }]}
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
        <View style={skiaStyles.wrap}>
          {types.map((type) => (
            <Chip
              key={type}
              label={DREAM_TYPE_LABELS[type]}
              onRemove={() => changeTypes(toggle(types, type))}
            />
          ))}
          {tones.map((tone) => (
            <Chip
              key={tone}
              label={TONE_LABELS[tone]}
              onRemove={() => changeTones(toggle(tones, tone))}
            />
          ))}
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
                  style={[skiaStyles.mono, { color: theme.textSecondary }]}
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
              <FilterGroup
                title="Type de rêve"
                options={drawerTypes}
                labels={DREAM_TYPE_LABELS}
                selected={types}
                onChange={changeTypes}
              />
              <FilterGroup
                title="Tonalité"
                options={TONES}
                labels={TONE_LABELS}
                selected={tones}
                onChange={changeTones}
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

              <View style={[styles.tags, { borderTopColor: separator }]}>
                <View style={styles.between}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: tagsOpen }}
                    accessibilityLabel="Filtrer par tag"
                    onPress={() => setTagsOpen((previous) => !previous)}
                    style={styles.tagToggle}
                  >
                    <Text
                      style={[skiaStyles.label, { color: theme.textSecondary }]}
                    >
                      {activeTag ? "Tag actif : " : "Tag : "}
                      <Text style={{ color: theme.text }}>
                        {activeTag ? `#${activeTag.label}` : "Tous"}
                      </Text>
                    </Text>
                    <MaterialCommunityIcons
                      name={tagsOpen ? "chevron-up" : "chevron-down"}
                      color={theme.textSecondary}
                      size={18}
                    />
                  </Pressable>
                  {activeTag && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => onChange({ tagId: undefined })}
                      style={styles.textAction}
                    >
                      <Text
                        style={[styles.smallAction, { color: theme.accent }]}
                      >
                        Retirer
                      </Text>
                    </Pressable>
                  )}
                </View>
                {tagsOpen && (
                  <View style={skiaStyles.wrap}>
                    <Chip
                      label="Tous"
                      selected={!value.tagId}
                      onPress={() => {
                        onChange({ tagId: undefined });
                        setTagsOpen(false);
                      }}
                    />
                    {tags.map((tag) => (
                      <Chip
                        key={tag.id}
                        label={`#${tag.label}`}
                        selected={value.tagId === tag.id}
                        onPress={() => {
                          onChange({ tagId: tag.id });
                          setTagsOpen(false);
                        }}
                      />
                    ))}
                    {tags.length === 0 && (
                      <Text
                        style={[
                          skiaStyles.mono,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Aucun tag utilisé.
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: separator }]}>
              <SkiaButton
                label="Réinitialiser"
                onPress={() => onReset?.()}
                disabled={!onReset}
                style={[styles.footerButton, { borderColor: separator }]}
              />
              <SkiaButton
                label="Appliquer"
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
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 7,
  },
  pill: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 22,
  },
  pillLabel: { fontFamily: Fonts.bold, fontSize: 12 },
  textAction: { paddingVertical: 6 },
  smallAction: { fontFamily: Fonts.bold, fontSize: 12 },
  tags: { borderTopWidth: 1, paddingTop: 4, gap: 4 },
  tagToggle: {
    flexDirection: "row",
    flexShrink: 1,
    alignItems: "center",
    gap: 6,
    minHeight: 40,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  footerButton: { flexGrow: 1 },
});
