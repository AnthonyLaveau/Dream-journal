// Corbeille et confirmation de suppression, partagées par le Journal et le formulaire.

import AntDesign from "@expo/vector-icons/AntDesign";
import { useRef, useState } from "react";
import { Keyboard, Modal, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { sharedStyles } from "@/components/JournalUI";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  dreamText: string;
  onConfirm: () => Promise<void>;
  showLabel?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const deleteBackground = "rgb(167, 47, 73)";

export default function DeleteDreamButton({
  dreamText,
  onConfirm,
  showLabel = false,
  disabled = false,
  style,
}: Props) {
  const theme = useTheme();
  const triggerColor = showLabel ? "#FFFFFF" : theme.error;
  const [phase, setPhase] = useState<"closed" | "confirm" | "deleting" | "error">("closed");
  const busy = useRef(false);
  const deleting = phase === "deleting";

  function close() {
    if (!busy.current) setPhase("closed");
  }

  async function confirm() {
    if (busy.current) return;
    busy.current = true;
    setPhase("deleting");
    try {
      await onConfirm();
      setPhase("closed");
    } catch (error) {
      console.error(error);
      setPhase("error");
    } finally {
      busy.current = false;
    }
  }

  const dialog = (
    <View
      accessibilityViewIsModal
      style={[styles.dialog, { backgroundColor: theme.panel, borderColor: theme.border }]}
    >
      <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { color: theme.text }]}>Supprimer ce rêve ?</Text>
      <Text numberOfLines={2} style={[sharedStyles.body, { color: theme.text }]}>{dreamText}</Text>
      <Text style={[sharedStyles.body, { color: theme.textSecondary }]}>La suppression est définitive.</Text>
      {phase === "error" && (
        <Text accessibilityRole="alert" style={[sharedStyles.body, { color: theme.error }]}>La suppression a échoué. Réessaie.</Text>
      )}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={deleting}
          onPress={close}
          style={[styles.action, { backgroundColor: theme.backgroundElement }]}
        >
          <Text style={[sharedStyles.label, { color: theme.text }]}>Annuler</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: deleting }}
          disabled={deleting}
          onPress={confirm}
          style={[styles.action, { backgroundColor: theme.error }]}
        >
          <Text style={[sharedStyles.label, { color: theme.panel }]}>{deleting ? "Suppression…" : "Supprimer"}</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <>
      <Pressable
        accessibilityLabel="Supprimer le rêve"
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setPhase("confirm");
        }}
        style={({ pressed }) => [
          showLabel ? sharedStyles.button : styles.trigger,
          showLabel && styles.labeledTrigger,
          style,
          (pressed || disabled) && styles.dimmed,
        ]}
      >
        <AntDesign name="delete" size={22} color={triggerColor} />
        {showLabel && (
          <Text style={[sharedStyles.buttonLabel, { color: triggerColor }]}>Supprimer</Text>
        )}
      </Pressable>

      {phase !== "closed" && (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>{dialog}</View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 44,
    minWidth: 44,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  dimmed: { opacity: 0.6 },
  labeledTrigger: { backgroundColor: deleteBackground, borderColor: deleteBackground },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  dialog: { width: "100%", maxWidth: 380, borderRadius: 20, padding: 16, gap: 10, borderWidth: 1 },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 },
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 10 },
});
