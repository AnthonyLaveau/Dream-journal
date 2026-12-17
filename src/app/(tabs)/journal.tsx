// src/app/(tabs)/journal.tsx
// Onglet « Journal » : charge les rêves et actualise la liste selon les filtres.

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { DreamDetailModal } from "@/components/DreamDetailModal";
import DreamFilters from "@/components/DreamFilters";
import DreamList from "@/components/DreamList";
import { Screen } from "@/components/Screen";
import { Panel, SkiaButton, skiaStyles } from "@/components/Skia";
import {
  countDreams,
  deleteDream,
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
  const { tagId: requestedTag } = useLocalSearchParams<{ tagId?: string }>();
  const [filters, setFilters] = useState<Filters>({});
  const [tags, setTags] = useState<{ items: Tag[]; total?: number; failedAt?: number }>({ items: [] });
  const [search, setSearch] = useState<SearchResult>();
  const [selectedDream, setSelectedDream] = useState<Dream>();
  const [refreshVersion, setRefreshVersion] = useState(0);

  function refresh() {
    setRefreshVersion((version) => version + 1);
  }

  function resetFilters() {
    setFilters({});
  }

  function filterByTag(tag: Tag) {
    setFilters((current) => ({ ...current, tagId: current.tagId === tag.id ? undefined : tag.id }));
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

  // Un tag choisi dans les statistiques ouvre le journal avec ce seul filtre.
  useFocusEffect(useCallback(() => {
    if (requestedTag) {
      setFilters({ tagId: requestedTag });
      router.setParams({ tagId: undefined });
    }
  }, [requestedTag]));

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
      Promise.all([listTags(db), countDreams(db)]).then(
        ([usedTags, total]) => {
          if (!active) return;
          setTags({ items: usedTags, total });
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
    filters.types?.length ||
    filters.tones?.length ||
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
          <View>
            <DreamFilters
              value={filters}
              tags={tags.items}
              resultCount={current?.dreams?.length}
              totalCount={tags.total}
              onChange={(changes) => setFilters((previous) => ({ ...previous, ...changes }))}
              onReset={hasFilters ? resetFilters : undefined}
            />
            {tags.failedAt === refreshVersion && (
              <Text style={[skiaStyles.body, { color: theme.error }]}>
                Impossible de charger les tags. Rafraîchis le Journal pour réessayer.
              </Text>
            )}
          </View>
        }
        dreams={current?.dreams ?? []}
        activeTagId={filters.tagId}
        onReadDream={setSelectedDream}
        onPressDream={editDream}
        onDeleteDream={removeDream}
        onTagPress={filterByTag}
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
          onTagPress={(tag) => { filterByTag(tag); setSelectedDream(undefined); }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", marginTop: 24, gap: 12 },
});
