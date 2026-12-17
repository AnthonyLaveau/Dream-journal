// Formulaire partagé entre la création et la modification d’un rêve.
import { useRef, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { DateField } from "@/components/DateField";
import { Chip, PageHeading, Panel, SkiaButton, skiaStyles } from "@/components/Skia";
import { useTheme } from "@/hooks/use-theme";
import { splitList } from "@/lib/text";
import { DREAM_TYPE_LABELS, DREAM_TYPES, emptyDreamInput, TONE_LABELS, TONES, type DreamInput } from "@/types/dream";

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  onSubmit: (input: DreamInput) => Promise<void>;
  onCancel?: () => void;
  renderFooter?: (saving: boolean) => ReactNode;
};

export default function DreamForm({
  initialValue, submitLabel = "Enregistrer le rêve", onSubmit, onCancel, renderFooter,
}: Props) {
  const theme = useTheme();
  const [values, setValues] = useState(() => initialValue ?? emptyDreamInput());
  const [characters, setCharacters] = useState(() => values.characters.join(", "));
  const [tags, setTags] = useState(() => values.tags.join(", "));
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const tagLabels = splitList(tags);
  const fieldStyle = [styles.input, skiaStyles.body, { color: theme.text, backgroundColor: theme.input, borderColor: theme.border }];
  const labelStyle = [skiaStyles.label, { color: theme.text }];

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
            <Text style={[skiaStyles.mono, { color: theme.textSecondary }]}>Au moins 2 tags, séparés par des virgules.</Text>
            {tagLabels.length > 0 && (
              <View style={skiaStyles.wrap}>
                {tagLabels.map((tag) => <Chip key={tag} label={`#${tag}`} />)}
              </View>
            )}
          </View>
        </Panel>
        <Panel style={styles.column}>
          <View style={styles.field}>
            <Text style={labelStyle}>Type de rêve</Text>
            <View style={skiaStyles.wrap}>
              {DREAM_TYPES.map((type) => (
                <Chip key={type} label={DREAM_TYPE_LABELS[type]} type={type} selected={type === values.type} onPress={() => setField("type", type)} />
              ))}
            </View>
          </View>
          <View style={styles.field}>
            <Text style={labelStyle}>Tonalité</Text>
            <View style={skiaStyles.wrap}>
              {TONES.map((tone) => (
                <Chip key={tone} label={TONE_LABELS[tone]} selected={tone === values.tone} onPress={() => setField("tone", tone)} />
              ))}
            </View>
          </View>
          <View style={styles.field}>
            <View style={styles.row}>
              <Text style={labelStyle}>Clarté</Text>
              <Text style={[skiaStyles.mono, { color: theme.accent }]}>{values.clarity} / 5</Text>
            </View>
            <View style={skiaStyles.wrap}>
              {[1, 2, 3, 4, 5].map((level) => (
                <Chip key={level} label={String(level)} selected={level === values.clarity} onPress={() => setField("clarity", level)} />
              ))}
            </View>
            <View style={styles.row}>
              <Text style={[skiaStyles.mono, { color: theme.textSecondary }]}>Flou</Text>
              <Text style={[skiaStyles.mono, { color: theme.textSecondary }]}>Très net</Text>
            </View>
          </View>
        </Panel>
      </View>
      {error && <Text accessibilityRole="alert" style={[skiaStyles.label, { color: theme.error }]}>{error}</Text>}
      <View style={[skiaStyles.wrap, styles.actions]}>
        {onCancel && <SkiaButton label="Annuler" disabled={saving} onPress={onCancel} />}
        <SkiaButton label={saving ? "Enregistrement…" : submitLabel} icon="check" variant="primary" disabled={saving} onPress={handleSubmit} />
      </View>
      {renderFooter?.(saving)}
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
});
