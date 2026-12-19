// Écran de modification et de suppression d’un rêve chargé par son identifiant.

import { router, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import DeleteDreamButton from "@/components/DeleteDreamButton";
import DreamForm from "@/components/DreamForm";
import { Screen } from "@/components/Screen";
import { PageHeading, AppButton } from "@/components/JournalUI";
import { deleteDream, dreamToInput, getDream, updateDream } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import type { Dream } from "@/types/dream";

type LoadResult = {
  id: string;
  attempt: number;
  dream: Dream | null;
  failed: boolean;
};

function returnToJournal() {
  router.dismissTo("/journal");
}

export default function EditDreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult>();

  useEffect(() => {
    let active = true;
    getDream(db, id).then(
      (dream) => {
        if (active) setResult({ id, attempt, dream, failed: false });
      },
      (error) => {
        if (!active) return;
        console.error(error);
        setResult({ id, attempt, dream: null, failed: true });
      },
    );
    return () => {
      active = false;
    };
  }, [db, id, attempt]);

  // Le formulaire se monte une fois les valeurs chargées pour ce rêve.
  const current = result?.id === id && result?.attempt === attempt ? result : undefined;
  const dream = current?.dream;

  return (
    <Screen detail>
      <View style={styles.header}>
        <AppButton label="Retour au Journal" icon="arrow-left" iconOnly onPress={returnToJournal} />
        <View style={styles.title}>
          <PageHeading title="Modifier le rêve" />
        </View>
      </View>
      {dream ? (
        <DreamForm
          key={dream.id}
          initialValue={dreamToInput(dream)}
          submitLabel="Enregistrer"
          onCancel={returnToJournal}
          onSubmit={async (input) => {
            await updateDream(db, dream.id, input);
            returnToJournal();
          }}
          renderTrailingAction={(saving, style) => (
            <DeleteDreamButton
              dreamText={dream.text}
              disabled={saving}
              showLabel
              style={style}
              onConfirm={async () => {
                await deleteDream(db, dream.id);
                returnToJournal();
              }}
            />
          )}
        />
      ) : (
        <View style={styles.status}>
          {current ? (
            <>
              <Text accessibilityLiveRegion="polite" style={{ color: theme.text }}>
                {current.failed ? "Impossible de charger ce rêve." : "Ce rêve est introuvable."}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={current.failed ? () => setAttempt((value) => value + 1) : returnToJournal}
                style={[styles.button, { backgroundColor: theme.backgroundElement }]}
              >
                <Text style={{ color: theme.text }}>
                  {current.failed ? "Réessayer" : "Retour au Journal"}
                </Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator accessibilityLabel="Chargement du rêve" color={theme.text} />
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 6 },
  title: { flex: 1 },
  status: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, gap: 12 },
  button: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 12 },
});
