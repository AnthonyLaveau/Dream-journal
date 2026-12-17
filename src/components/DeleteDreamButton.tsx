// Corbeille et confirmation de suppression, partagées par le Journal et le formulaire.

import AntDesign from "@expo/vector-icons/AntDesign";
import { useRef, useState } from "react";
import { Keyboard, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { skiaStyles } from "@/components/Skia";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  dreamText: string;
  onConfirm: () => Promise<void>;
  showLabel?: boolean;
  disabled?: boolean;
  inline?: boolean;
};

export default function DeleteDreamButton({
  dreamText,
  onConfirm,
  showLabel = false,
  disabled = false,
  inline = false,
}: Props) {
  const theme = useTheme();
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
      accessibilityViewIsModal={!inline}
      style={[styles.dialog, { backgroundColor: theme.panel, borderColor: theme.border }, inline && styles.inline]}
    >
      <Text accessibilityRole="header" style={[skiaStyles.sectionTitle, { color: theme.text }]}>Supprimer ce rêve ?</Text>
      <Text numberOfLines={2} style={[skiaStyles.body, { color: theme.text }]}>{dreamText}</Text>
      <Text style={[skiaStyles.body, { color: theme.textSecondary }]}>La suppression est définitive.</Text>
      {phase === "error" && (
        <Text accessibilityRole="alert" style={[skiaStyles.body, { color: theme.error }]}>La suppression a échoué. Réessaie.</Text>
      )}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={deleting}
          onPress={close}
          style={[styles.action, { backgroundColor: theme.backgroundElement }]}
        >
          <Text style={[skiaStyles.label, { color: theme.text }]}>Annuler</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: deleting }}
          disabled={deleting}
          onPress={confirm}
          style={[styles.action, { backgroundColor: theme.error }]}
        >
          <Text style={[skiaStyles.label, { color: theme.panel }]}>{deleting ? "Suppression…" : "Supprimer"}</Text>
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
          styles.trigger,
          (pressed || disabled) && styles.dimmed,
        ]}
      >
        <AntDesign name="delete" size={22} color={theme.error} />
        {showLabel && <Text style={[skiaStyles.label, { color: theme.error }]}>Supprimer le rêve</Text>}
      </Pressable>

      {phase !== "closed" && (inline ? dialog : (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>{dialog}</View>
        </Modal>
      ))}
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
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  dialog: { width: "100%", maxWidth: 380, borderRadius: 20, padding: 16, gap: 10, borderWidth: 1 },
  inline: { maxWidth: "100%" },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 },
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 10 },
});
