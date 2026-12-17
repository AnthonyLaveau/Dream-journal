// Cartes du Journal avec lecture, tags interactifs, modification et suppression.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ReactElement } from "react";
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import DeleteDreamButton from "@/components/DeleteDreamButton";
import { Chip, Panel, skiaStyles } from "@/components/Skia";
import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/lib/text";
import { DREAM_TYPE_LABELS, type Dream, type Tag } from "@/types/dream";

type Props = {
  dreams: Dream[];
  header: ReactElement;
  emptyContent: ReactElement;
  query?: string;
  refreshing: boolean;
  onRefresh: () => void;
  onReadDream: (dream: Dream) => void;
  onPressDream: (dream: Dream) => void;
  onDeleteDream: (dream: Dream) => Promise<void>;
  onTagPress: (tag: Tag) => void;
};

export default function DreamList({
  dreams, header, emptyContent, query, refreshing, onRefresh,
  onReadDream, onPressDream, onDeleteDream, onTagPress,
}: Props) {
  const theme = useTheme();
  const columns = useWindowDimensions().width >= 730 ? 2 : 1;
  return (
    <FlatList
      key={columns}
      numColumns={columns}
      columnWrapperStyle={columns === 2 ? styles.columns : undefined}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={dreams}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={header}
      ListEmptyComponent={emptyContent}
      refreshing={refreshing}
      onRefresh={onRefresh}
      renderItem={({ item }) => (
        <Panel style={styles.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Ouvre le récit complet"
            onPress={() => onReadDream(item)}
            style={({ pressed }) => [styles.story, { opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.metadata}>
              <View style={skiaStyles.wrap}>
                <Text style={[skiaStyles.mono, { color: theme.textSecondary }]}>{formatDate(item.dreamDate)}</Text>
                <Chip type={item.type} label={DREAM_TYPE_LABELS[item.type]} />
              </View>
              <Text style={[skiaStyles.mono, { color: theme.accent }]}>Clarté {item.clarity}/5</Text>
            </View>
            <Text numberOfLines={2} style={[skiaStyles.body, { color: theme.text }]}>{item.text}</Text>
          </Pressable>
          <View style={styles.footer}>
            <View style={[skiaStyles.wrap, styles.tags]}>
              {item.tags.map((tag) => (
                <Chip
                  key={tag.id}
                  label={`#${tag.label}`}
                  selected={query === `#${tag.label}`}
                  onPress={() => onTagPress(tag)}
                />
              ))}
            </View>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Modifier le rêve"
                onPress={() => onPressDream(item)}
                style={({ pressed }) => [styles.edit, { opacity: pressed ? 0.6 : 1 }]}
              >
                <MaterialCommunityIcons name="pencil-outline" size={21} color={theme.textSecondary} />
              </Pressable>
              <DeleteDreamButton dreamText={item.text} onConfirm={() => onDeleteDream(item)} />
            </View>
          </View>
        </Panel>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 8, paddingBottom: 28 },
  columns: { gap: 12 },
  card: { flex: 1, marginBottom: 12, justifyContent: "space-between", paddingBottom: 10 },
  story: { gap: 10 },
  metadata: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6 },
  footer: { flexDirection: "row", alignItems: "center", gap: 4 },
  tags: { flex: 1 },
  actions: { flexDirection: "row", alignItems: "center" },
  edit: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
