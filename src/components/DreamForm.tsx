// Formulaire partagé entre la création et la modification d’un rêve.
import { useRef, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";

import { DateField } from "@/components/DateField";
import { Chip, PageHeading, Panel, AppButton, sharedStyles } from "@/components/JournalUI";
import { useTheme } from "@/hooks/use-theme";
import { splitList } from "@/lib/text";
import { DREAM_TYPE_LABELS, DREAM_TYPES, emptyDreamInput, TONE_LABELS, TONES, type DreamInput } from "@/types/dream";

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  onSubmit: (input: DreamInput) => Promise<void>;
  onCancel?: () => void;
  renderTrailingAction?: (saving: boolean, style: StyleProp<ViewStyle>) => ReactNode;
};

export default function DreamForm({
  initialValue, submitLabel = "Enregistrer le rêve", onSubmit, onCancel, renderTrailingAction,
}: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [values, setValues] = useState(() => initialValue ?? emptyDreamInput());
  const [characters, setCharacters] = useState(() => values.characters.join(", "));
  const [tags, setTags] = useState(() => values.tags.join(", "));
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const tagLabels = splitList(tags);
  const fieldStyle = [styles.input, sharedStyles.body, { color: theme.text, backgroundColor: theme.input, borderColor: theme.border }];
  const labelStyle = [sharedStyles.label, { color: theme.text }];
  const actionStyle = renderTrailingAction
    ? [styles.editAction, width < 730 && styles.growAction]
    : undefined;

  function setField<K extends keyof DreamInput>(key: K, value: DreamInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit() {
    if (submitting.current) return;
    const input = {
      ...values,
      text: values.text.trim(),
      characters: splitList(characters),
      tags: tagLabels,
    };
    if (!input.text) return setError("Décris ton rêve avant de l’enregistrer.");
    if (input.tags.length < 2) return setError("Ajoute au moins 2 tags, séparés par des virgules.");

    submitting.current = true;
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit(input);
      if (!initialValue) {
        setValues(emptyDreamInput());
        setCharacters("");
        setTags("");
      }
    } catch (error) {
      console.error(error);
      setError("L’enregistrement a échoué. Réessaie.");
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {!initialValue && <PageHeading title="Nouveau rêve" />}
      <View style={styles.grid}>
        <Panel style={styles.column}>
          <DateField value={values.dreamDate} onChange={(value) => setField("dreamDate", value)} />
          <View style={styles.field}>
            <Text style={labelStyle}>Récit</Text>
            <TextInput
              accessibilityLabel="Récit du rêve"
              placeholder="Décris ton rêve dès le réveil…"
              placeholderTextColor={theme.textSecondary}
              value={values.text}
              onChangeText={(text) => setField("text", text)}
              multiline
              style={[fieldStyle, styles.story]}
            />
          </View>
          <View style={styles.field}>
            <Text style={labelStyle}>Personnages</Text>
            <TextInput
              accessibilityLabel="Personnages"
              placeholder="Ex. Claire, Thomas"
              placeholderTextColor={theme.textSecondary}
              value={characters}
              onChangeText={setCharacters}
              style={fieldStyle}
            />
          </View>
          <View style={styles.field}>
            <Text style={labelStyle}>Tags</Text>
            <TextInput
              accessibilityLabel="Tags"
              placeholder="Ex. vol, forêt, océan"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              value={tags}
              onChangeText={setTags}
              style={fieldStyle}
            />
            <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>Au moins 2 tags, séparés par des virgules.</Text>
            {tagLabels.length > 0 && (
              <View style={sharedStyles.wrap}>
                {tagLabels.map((tag) => <Chip key={tag} label={`#${tag}`} />)}
              </View>
            )}
          </View>
        </Panel>
        <Panel style={styles.column}>
          <View style={styles.field}>
            <Text style={labelStyle}>Type de rêve</Text>
            <View style={sharedStyles.wrap}>
              {DREAM_TYPES.map((type) => (
                <Chip key={type} label={DREAM_TYPE_LABELS[type]} type={type} selected={type === values.type} onPress={() => setField("type", type)} />
              ))}
            </View>
          </View>
          <View style={styles.field}>
            <Text style={labelStyle}>Tonalité</Text>
            <View style={sharedStyles.wrap}>
              {TONES.map((tone) => (
                <Chip key={tone} label={TONE_LABELS[tone]} selected={tone === values.tone} onPress={() => setField("tone", tone)} />
              ))}
            </View>
          </View>
          <View style={styles.field}>
            <View style={styles.row}>
              <Text style={labelStyle}>Clarté</Text>
              <Text style={[sharedStyles.mono, { color: theme.accent }]}>{values.clarity} / 5</Text>
            </View>
            <View style={sharedStyles.wrap}>
              {[1, 2, 3, 4, 5].map((level) => (
                <Chip key={level} label={String(level)} selected={level === values.clarity} onPress={() => setField("clarity", level)} />
              ))}
            </View>
            <View style={styles.row}>
              <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>Flou</Text>
              <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>Très net</Text>
            </View>
          </View>
        </Panel>
      </View>
      {error && <Text accessibilityRole="alert" style={[sharedStyles.label, { color: theme.error }]}>{error}</Text>}
      <View style={[sharedStyles.wrap, styles.actions, renderTrailingAction && styles.editActions]}>
        {onCancel && <AppButton label="Annuler" disabled={saving} onPress={onCancel} style={actionStyle} />}
        <AppButton
          label={saving ? "Enregistrement…" : submitLabel}
          icon="check"
          variant="primary"
          disabled={saving}
          onPress={handleSubmit}
          style={actionStyle}
        />
        {renderTrailingAction?.(saving, actionStyle)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 8, paddingBottom: 28, gap: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 12 },
  column: { flexGrow: 1, flexBasis: 320, maxWidth: "100%", gap: 18 },
  field: { gap: 7 },
  input: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, borderWidth: 1 },
  story: { minHeight: 132, textAlignVertical: "top" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  actions: { justifyContent: "flex-end" },
  editActions: { flexWrap: "nowrap", alignItems: "stretch", gap: 6 },
  editAction: { flexShrink: 1, paddingHorizontal: 12, gap: 4 },
  growAction: { flexGrow: 1 },
});
