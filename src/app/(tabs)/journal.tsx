// src/app/(tabs)/journal.tsx
// Onglet « Journal » : charge les rêves et actualise la liste selon les filtres.

import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import DreamFilters from "@/components/DreamFilters";
import DreamList from "@/components/DreamList";
import { Screen } from "@/components/Screen";
import {
  listTags,
  searchDreams,
  type DreamFilters as Filters,
} from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import type { Dream, Tag } from "@/types/dream";

type SearchResult = {
  filters: Filters;
  refreshVersion: number;
  dreams: Dream[] | null;
};

export default function JournalScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [filters, setFilters] = useState<Filters>({});
  const [tags, setTags] = useState<{ items: Tag[]; failedAt?: number }>({ items: [] });
  const [search, setSearch] = useState<SearchResult>();
  const [refreshVersion, setRefreshVersion] = useState(0);

  function refresh() {
    setRefreshVersion((version) => version + 1);
  }

  function resetFilters() {
    setFilters({});
  }

  // Chaque nouveau critère invalide la recherche précédente, même si elle termine plus tard.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      searchDreams(db, filters).then(
        (dreams) => {
          if (active) setSearch({ filters, refreshVersion, dreams });
        },
        (error) => {
          if (!active) return;
          console.error(error);
          setSearch({ filters, refreshVersion, dreams: null });
        },
      );
      return () => {
        active = false;
      };
    }, [db, filters, refreshVersion]),
  );

  // La liste des tags dépend du journal complet, indépendamment du résultat courant.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      listTags(db).then(
        (usedTags) => {
          if (!active) return;
          setTags({ items: usedTags });
          setFilters((current) =>
            current.tagId && !usedTags.some((tag) => tag.id === current.tagId)
              ? { ...current, tagId: undefined }
              : current,
          );
        },
        (error) => {
          if (!active) return;
          console.error(error);
          setTags((current) => ({ ...current, failedAt: refreshVersion }));
        },
      );
      return () => {
        active = false;
      };
    }, [db, refreshVersion]),
  );

  const current = search?.filters === filters ? search : undefined;
  const refreshing = !!current && current.refreshVersion !== refreshVersion;
  const hasFilters = !!(
    filters.query?.trim() ||
    filters.type ||
    filters.tone ||
    filters.tagId ||
    filters.minClarity !== undefined ||
    filters.maxClarity !== undefined
  );

  const emptyContent = !current || refreshing ? (
    <ActivityIndicator
      accessibilityLabel="Recherche en cours"
      color={theme.text}
      style={styles.empty}
    />
  ) : (
    <View style={styles.empty}>
      <Text accessibilityLiveRegion="polite" style={{ color: theme.text }}>
        {current.dreams === null
          ? "Impossible de charger le Journal."
          : hasFilters ? "0 résultat" : "Aucun rêve pour le moment."}
      </Text>
      {(current.dreams === null || hasFilters) && (
        <Pressable
          accessibilityRole="button"
          onPress={current.dreams === null ? refresh : resetFilters}
          style={[styles.button, { backgroundColor: theme.backgroundElement }]}
        >
          <Text style={{ color: theme.text }}>
            {current.dreams === null ? "Réessayer" : "Réinitialiser la recherche"}
          </Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <Screen>
      <DreamFilters
        value={filters}
        tags={tags.items}
        resultCount={current?.dreams?.length}
        onChange={(changes) => setFilters((previous) => ({ ...previous, ...changes }))}
        onReset={hasFilters ? resetFilters : undefined}
      />
      {tags.failedAt === refreshVersion && (
        <Text style={[styles.error, { color: theme.error }]}>
          Impossible de charger les tags. Rafraîchis le Journal pour réessayer.
        </Text>
      )}
      <DreamList
        dreams={search?.dreams ?? []}
        refreshing={refreshing}
        onRefresh={refresh}
        emptyContent={emptyContent}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", marginTop: 32, gap: 12 },
  button: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 12 },
  error: { paddingHorizontal: 16, paddingTop: 8 },
});
