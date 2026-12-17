// src/app/(tabs)/journal.tsx
// Onglet « Journal » : charge les rêves et actualise la liste selon les filtres.

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";

import { DreamDetailModal } from "@/components/DreamDetailModal";
import DreamFilters from "@/components/DreamFilters";
import DreamList from "@/components/DreamList";
import { Screen } from "@/components/Screen";
import { Panel, SkiaButton, skiaStyles } from "@/components/Skia";
import {
  countDreams,
  deleteDream,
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
  const { query: requestedQuery } = useLocalSearchParams<{ query?: string }>();
  const [filters, setFilters] = useState<Filters>({});
  const [journalTotal, setJournalTotal] = useState<{ count: number; refreshVersion: number }>();
  const [search, setSearch] = useState<SearchResult>();
  const [selectedDream, setSelectedDream] = useState<Dream>();
  const [refreshVersion, setRefreshVersion] = useState(0);

  function refresh() {
    setRefreshVersion((version) => version + 1);
  }

  function resetFilters() {
    setFilters({});
  }

  function searchByTag(tag: Tag) {
    const query = `#${tag.label}`;
    setFilters((current) => ({
      ...current,
      query: current.query === query ? undefined : query,
    }));
  }

  function editDream(dream: Dream) {
    setSelectedDream(undefined);
    router.push({ pathname: "/dream/[id]", params: { id: dream.id } });
  }

  async function removeDream(dream: Dream) {
    await deleteDream(db, dream.id);
    setSelectedDream((current) => current?.id === dream.id ? undefined : current);
    refresh();
  }

  // Le tag choisi dans les statistiques devient un mot-clé dans le Journal.
  useFocusEffect(useCallback(() => {
    if (requestedQuery) {
      setFilters({ query: requestedQuery });
      router.setParams({ query: undefined });
    }
  }, [requestedQuery]));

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

  // Le compteur total dépend du journal complet, indépendamment du résultat courant.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      countDreams(db).then(
        (count) => {
          if (active) setJournalTotal({ count, refreshVersion });
        },
        (error) => {
          if (!active) return;
          console.error(error);
          setJournalTotal(undefined);
        },
      );
      return () => {
        active = false;
      };
    }, [db, refreshVersion]),
  );

  const current = search?.filters === filters ? search : undefined;
  const refreshing = !!current && current.refreshVersion !== refreshVersion;
  const totalCount = journalTotal?.refreshVersion === refreshVersion ? journalTotal.count : undefined;
  const hasFilters = !!(
    filters.query?.trim() ||
    filters.type ||
    filters.tone ||
    filters.types?.length ||
    filters.tones?.length ||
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
    <Panel style={styles.empty}>
      <Text accessibilityLiveRegion="polite" style={[skiaStyles.sectionTitle, { color: theme.text, textAlign: "center" }]}>
        {current.dreams === null
          ? "Impossible de charger le Journal."
          : hasFilters ? "0 résultat" : "Aucun rêve pour le moment."}
      </Text>
      {(current.dreams === null || hasFilters) && (
        <SkiaButton label={current.dreams === null ? "Réessayer" : "Réinitialiser la recherche"} icon="restart" onPress={current.dreams === null ? refresh : resetFilters} />
      )}
      {current.dreams?.length === 0 && !hasFilters && (
        <SkiaButton label="Nouveau rêve" icon="plus" variant="primary" onPress={() => router.navigate("/")} />
      )}
    </Panel>
  );

  return (
    <Screen>
      <DreamList
        header={
          <DreamFilters
            value={filters}
            resultCount={current?.dreams?.length}
            totalCount={totalCount}
            onChange={(changes) => setFilters((previous) => ({ ...previous, ...changes }))}
            onReset={hasFilters ? resetFilters : undefined}
          />
        }
        dreams={current?.dreams ?? []}
        query={filters.query}
        onReadDream={setSelectedDream}
        onPressDream={editDream}
        onDeleteDream={removeDream}
        onTagPress={searchByTag}
        refreshing={refreshing}
        onRefresh={refresh}
        emptyContent={emptyContent}
      />
      {selectedDream && (
        <DreamDetailModal
          dream={selectedDream}
          onClose={() => setSelectedDream(undefined)}
          onEdit={() => editDream(selectedDream)}
          onDelete={() => removeDream(selectedDream)}
          onTagPress={(tag) => { searchByTag(tag); setSelectedDream(undefined); }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", marginTop: 24, gap: 12 },
});
