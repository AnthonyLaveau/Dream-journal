// Fenêtre de lecture du rêve, avec accès à la modification et aux tags.
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import DeleteDreamButton from "@/components/DeleteDreamButton";
import { Chip, SkiaButton, skiaStyles } from "@/components/Skia";
import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/lib/text";
import { DREAM_TYPE_LABELS, TONE_LABELS, type Dream, type Tag } from "@/types/dream";

type Props = {
  dream: Dream;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onTagPress: (tag: Tag) => void;
};

export function DreamDetailModal({ dream, onClose, onEdit, onDelete, onTagPress }: Props) {
  const theme = useTheme();
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
        <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: theme.panel, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={styles.title}>
              <Text accessibilityRole="header" style={[skiaStyles.sectionTitle, { color: theme.text }]}>Récit du rêve</Text>
              <Text style={[skiaStyles.mono, { color: theme.textSecondary }]}>{formatDate(dream.dreamDate)}</Text>
            </View>
            <SkiaButton label="Fermer le récit" icon="close" iconOnly onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            <View style={skiaStyles.wrap}>
              <Chip type={dream.type} label={DREAM_TYPE_LABELS[dream.type]} />
              <Chip label={TONE_LABELS[dream.tone]} />
              <Chip label={`Clarté ${dream.clarity}/5`} />
            </View>
            <Text style={[skiaStyles.body, { color: theme.text }]} selectable>{dream.text}</Text>
            {dream.characters.length > 0 && (
              <View style={styles.group}>
                <Text style={[skiaStyles.label, { color: theme.text }]}>Personnages</Text>
                <Text style={[skiaStyles.body, { color: theme.textSecondary }]}>{dream.characters.join(", ")}</Text>
              </View>
            )}
            {dream.tags.length > 0 && (
              <View style={skiaStyles.wrap}>
                {dream.tags.map((tag) => <Chip key={tag.id} label={`#${tag.label}`} onPress={() => onTagPress(tag)} />)}
              </View>
            )}
            <View style={[styles.header, { flexWrap: "wrap" }]}>
              <SkiaButton label="Modifier" icon="pencil-outline" onPress={onEdit} />
              <DeleteDreamButton dreamText={dream.text} inline showLabel onConfirm={onDelete} />
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 16 },
  dialog: { width: "100%", maxWidth: 560, maxHeight: "90%", padding: 18, gap: 12, borderRadius: 22, borderWidth: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  title: { flex: 1, gap: 3 },
  body: { gap: 14 },
  group: { gap: 5 },
});
