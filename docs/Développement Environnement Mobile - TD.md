# Développement Environnement Mobile - TD

## Présentation

Ce TD consiste à construire, étape par étape, le socle d'une application mobile **« Journal de rêves »**. L'utilisateur y consigne ses rêves pour mieux les comprendre et travailler leur contrôle lucide. À l'issue du TD, l'application permet de :

- saisir un rêve dans un formulaire natif (récit, date, type, tonalité, clarté, personnages, tags) ;
- enregistrer ce rêve dans le téléphone, sans serveur ;
- consulter la liste des rêves enregistrés dans un second onglet.

Ce socle sert de base au **projet évalué**, qui l'enrichira (base de données relationnelle, modification, suppression, recherche).

### Objectifs pédagogiques

- Créer et lancer un projet **Expo / React Native** sur un appareil réel, un émulateur et un navigateur.
- Comprendre le **routage par fichiers** d'Expo Router : layouts, pile de navigation, onglets natifs.
- Gérer un **thème clair / sombre**.
- Définir un **modèle de données typé** avec TypeScript.
- Construire un formulaire avec les **composants natifs d'Expo UI**.
- **Persister** des données localement.
- Afficher une **liste performante** et la tenir à jour.

### Technologies utilisées

| Besoin | Technologie |
| --- | --- |
| Framework | Expo SDK 58 (React Native 0.88, React 19.3) |
| Langage | TypeScript (mode strict) |
| Navigation | Expo Router : `Stack` et `NativeTabs` |
| Interface | Expo UI (`@expo/ui`) : Jetpack Compose sur Android, SwiftUI sur iOS |
| Icônes | SF Symbols (iOS) et Material Symbols (Android) |
| Stockage local | `expo-sqlite/kv-store` |
| Identifiants uniques | `expo-crypto` |

### Organisation du document

Chaque étape suit le même déroulé :

1. **Notions** : ce qui est nouveau et doit être compris.
2. **Fichiers** : chaque fichier à créer ou à modifier est donné **en entier**. Il suffit de remplacer le contenu existant. Les commentaires du code expliquent son fonctionnement.
3. **Vérification** : ce que l'application doit afficher à la fin de l'étape.

---

## 0. Prérequis

- **Node.js**, version LTS : 22.13 ou plus, 24.3 ou plus, ou 26 et plus. Les versions impaires (23, 25…) ne sont pas prises en charge par Expo.
- Un éditeur de code, par exemple **Visual Studio Code**.
- Un smartphone avec l'application **Expo Go** à jour (App Store ou Google Play). Expo Go exécute le projet sans compilation.
- Un **compte Expo gratuit**, créé sur [expo.dev/signup](https://expo.dev/signup).
- Facultatif : **Android Studio** et un émulateur Android ([guide d'installation](https://docs.expo.dev/workflow/android-studio-emulator/)).

> **Point d'attention — iPhone.** Sur un iPhone physique, Expo Go n'ouvre un projet que si l'ordinateur (Expo CLI) et l'application Expo Go sont connectés **au même compte Expo**. Sinon, le message « You need to be signed in to Expo Go and Expo CLI » s'affiche. Cette contrainte ne concerne ni Android, ni les simulateurs.
> 

> **Point d'attention — `sudo`.** Les commandes `npx` et `npm` ne doivent jamais être lancées avec `sudo`. Une session ouverte avec `sudo` n'est pas vue par Expo CLI, et les fichiers créés appartiennent à l'administrateur, ce qui provoque ensuite des erreurs de permission.
> 

---

## 1. Mise en place du projet

### Notions

- **`create-expo-app`** génère un projet Expo complet. Le modèle par défaut contient des écrans de démonstration.
- **`npm run reset-project`** supprime ces exemples et laisse un projet minimal, prêt à être construit.
- **Expo Go** charge le code JavaScript servi par l'ordinateur. Chaque modification enregistrée est appliquée immédiatement sur le téléphone (*Fast Refresh*).
- Le dossier **`src/app`** contient les écrans : chaque fichier correspond à une route de l'application. Le reste du code (composants, logique, types) se place ailleurs dans `src/`.

### Création du projet

```bash
npx create-expo-app@latest journal-reves
cd journal-reves
npm run reset-project
```

À la question posée par `reset-project`, répondez **`n`** : les fichiers d'exemple sont supprimés. Le projet contient alors :

```
journal-reves/
├── app.json          configuration de l'application
├── package.json      dépendances et scripts
├── tsconfig.json     configuration TypeScript (alias @/ → src/)
├── assets/           icônes et images
└── src/
    └── app/
        ├── _layout.tsx   layout racine
        └── index.tsx     écran d'accueil
```

### Configuration de la version web

Expo peut aussi afficher l'application dans un navigateur, ce qui est pratique pour un aperçu rapide. Dans `app.json`, la propriété `web.output` passe de `"server"` (rendu côté serveur) à `"single"` (application monopage), la valeur adaptée à une application mobile.

**`app.json`**

```json
{
  "expo": {
    "name": "journal-reves",
    "slug": "journal-reves",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "journalreves",
    "userInterfaceStyle": "automatic",
    "ios": {
      "icon": "./assets/expo.icon"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "single",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#208AEF",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 76
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}
```

### Lancement

```bash
npx expo login     # une seule fois : même compte que dans Expo Go
npx expo start
```

Le terminal affiche un QR code et un menu :

| Action | Résultat |
| --- | --- |
| Scanner le QR code | Ouvre l'application dans Expo Go (appareil photo sur iPhone, application Expo Go sur Android) |
| Touche `a` | Ouvre l'émulateur Android |
| Touche `w` | Ouvre la version web |
| Touche `r` | Recharge l'application |

### Vérifications de qualité

Trois commandes seront utilisées tout au long du TD :

```bash
npx tsc --noEmit   # vérifie le typage TypeScript
npx expo lint      # analyse le code (ESLint est installé automatiquement au premier lancement)
npx expo-doctor    # vérifie la cohérence des dépendances et de la configuration
```

### Vérification

L'application affiche « Edit src/app/index.tsx to edit this screen. » sur le téléphone et dans le navigateur.

> **Point d'attention — web et mobile.** La version web est une aide au développement. Les composants natifs (onglets, sélecteurs, boîtes de dialogue) y sont imités en HTML et peuvent se comporter différemment. Le comportement de référence est toujours celui observé **sur un appareil réel**.
> 

---

## 2. Navigation : pile et onglets natifs

### Notions

- **Routage par fichiers.** Expo Router déduit la navigation de l'arborescence de `src/app` :
    - `src/app/(tabs)/index.tsx` correspond à la route `/` ;
    - `src/app/(tabs)/journal.tsx` correspond à la route `/journal`.
- **Groupes.** Un dossier entre parenthèses, comme `(tabs)`, regroupe des écrans sans apparaître dans l'URL.
- **Layouts.** Un fichier `_layout.tsx` définit le navigateur qui affiche les écrans de son dossier :
    - à la racine, une **pile** (`Stack`) : les écrans s'empilent, avec un bouton retour ;
    - dans `(tabs)`, des **onglets natifs** (`NativeTabs`) : la barre d'onglets du système, en Material 3 sur Android et en barre native sur iOS.
- **Icônes.** Chaque onglet déclare une icône **SF Symbols** pour iOS (`sf`) et une icône **Material Symbols** pour Android (`md`). Les noms se trouvent dans l'application SF Symbols d'Apple et sur [fonts.google.com/icons](https://fonts.google.com/icons).
- **Thème de navigation.** `ThemeProvider` adapte les couleurs des éléments de navigation (en-têtes, fonds) au mode clair ou sombre du téléphone.

### Fichiers

Supprimez le fichier `src/app/index.tsx`, puis créez ou remplacez les fichiers suivants.

**`src/app/_layout.tsx`**

```tsx
// src/app/_layout.tsx
// Layout racine : une pile de navigation (Stack) qui contient les onglets.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
```

**`src/app/(tabs)/_layout.tsx`**

```tsx
// src/app/(tabs)/_layout.tsx
// Barre d'onglets native : Material 3 sur Android, barre système sur iOS.
// Chaque <NativeTabs.Trigger name="..."> correspond à un fichier du dossier (tabs).

import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Nouveau rêve</NativeTabs.Trigger.Label>
        {/* sf = SF Symbols (iOS), md = Material Symbols (Android) */}
        <NativeTabs.Trigger.Icon sf="square.and.pencil" md="edit_note" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="journal">
        <NativeTabs.Trigger.Label>Journal</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book" md="auto_stories" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
```

Les deux écrans suivants sont provisoires. Ils seront remplacés aux étapes 5 et 7.

**`src/app/(tabs)/index.tsx`**

```tsx
// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » (contenu provisoire, remplacé à l'étape 5).

import { StyleSheet, Text, View } from 'react-native';

export default function NewDreamScreen() {
  return (
    <View style={styles.container}>
      <Text>Nouveau rêve</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
```

**`src/app/(tabs)/journal.tsx`**

```tsx
// src/app/(tabs)/journal.tsx
// Onglet « Journal » (contenu provisoire, remplacé à l'étape 7).

import { StyleSheet, Text, View } from 'react-native';

export default function JournalScreen() {
  return (
    <View style={styles.container}>
      <Text>Journal</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
```

### Vérification

- Une barre d'onglets native affiche « Nouveau rêve » et « Journal », avec leurs icônes.
- Toucher un onglet affiche l'écran correspondant.

> **Point d'attention.** Un nom déclaré dans `<NativeTabs.Trigger name="...">` doit correspondre exactement à un fichier du dossier `(tabs)`, sans l'extension.
> 

---

## 3. Thème clair / sombre

### Notions

- **`useColorScheme()`** renvoie le mode d'affichage actif sur le téléphone : `"light"` ou `"dark"`. La valeur change automatiquement si l'utilisateur change de mode.
- **Palette centralisée.** Toutes les couleurs de l'application sont définies dans un seul fichier, `constants/theme.ts`, avec une variante claire et une variante sombre. Les composants ne contiennent plus de couleurs « en dur ».
- **Hook personnalisé.** `useTheme()` combine les deux : il renvoie les couleurs du mode actif et son nom (`scheme`). Un hook est une fonction dont le nom commence par `use` et qui peut utiliser d'autres hooks React.
- **Zone sûre.** `SafeAreaView` ajoute les marges nécessaires pour ne pas afficher de contenu sous l'encoche ou la barre d'état.
- **Code spécifique à une plateforme.** `Platform.OS` vaut `"ios"`, `"android"` ou `"web"`. Il permet d'adapter un détail à une plateforme.
- **Composant conteneur.** `Screen` regroupe ces réglages communs à tous les écrans : zone sûre, couleur de fond, marge sur le web.

### Fichiers

**`src/constants/theme.ts`**

```tsx
/**
 * Couleurs de l'application en mode clair et en mode sombre (reprises du starter Expo).
 */

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    error: '#C62828',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    error: '#FF6B6B',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
```

**`src/hooks/use-color-scheme.ts`**

```tsx
export { useColorScheme } from 'react-native';
```

**`src/hooks/use-theme.ts`**

```tsx
/**
 * Renvoie les couleurs du thème courant (clair ou sombre) et le nom du thème.
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const scheme: 'light' | 'dark' = useColorScheme() === 'dark' ? 'dark' : 'light';

  return { ...Colors[scheme], scheme };
}
```

**`src/components/Screen.tsx`**

```tsx
// src/components/Screen.tsx
// Conteneur commun aux écrans des onglets.
// - Sur mobile : respecte la zone sûre (encoche, barre d'état).
// - Sur le web : la barre d'onglets flotte en haut de la page, on laisse donc de la place.

import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

export function Screen({ children }: { children: ReactNode }) {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: Platform.OS === 'web' ? 72 : 0,
      }}>
      {children}
    </SafeAreaView>
  );
}
```

Les écrans provisoires utilisent maintenant `Screen` et la couleur de texte du thème.

**`src/app/(tabs)/index.tsx`**

```tsx
// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » (contenu provisoire, remplacé à l'étape 5).

import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { useTheme } from '@/hooks/use-theme';

export default function NewDreamScreen() {
  const theme = useTheme();

  return (
    <Screen>
      <Text style={{ color: theme.text, padding: 16, fontSize: 20 }}>Nouveau rêve</Text>
    </Screen>
  );
}
```

**`src/app/(tabs)/journal.tsx`**

```tsx
// src/app/(tabs)/journal.tsx
// Onglet « Journal » (contenu provisoire, remplacé à l'étape 7).

import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { useTheme } from '@/hooks/use-theme';

export default function JournalScreen() {
  const theme = useTheme();

  return (
    <Screen>
      <Text style={{ color: theme.text, padding: 16, fontSize: 20 }}>Journal</Text>
    </Screen>
  );
}
```

### Vérification

Passez le téléphone en mode sombre (réglages d'affichage) : le fond devient noir et les textes deviennent blancs, sans relancer l'application.

---

## 4. Modèle de données

### Notions

- **Type.** Un type TypeScript décrit la forme exacte d'une donnée. L'éditeur et la commande `tsc` signalent toute incohérence avant même l'exécution.
- **Listes de valeurs avec `as const`.** `DREAM_TYPES` est à la fois un tableau utilisable dans le code (pour remplir un sélecteur) et la source du type `DreamType`. L'écriture `(typeof DREAM_TYPES)[number]` signifie « l'une des valeurs du tableau ».
- **`Record<K, V>`** associe une valeur à chaque clé. Ici, il associe un libellé lisible à chaque type de rêve.
- **`Omit<T, K>`** crée un type à partir d'un autre en retirant certaines propriétés. `DreamInput` (ce que l'utilisateur saisit) est ainsi dérivé de `Dream` (ce qui est stocké).
- **Normalisation de texte.** Pour comparer des saisies libres, on les ramène à une forme commune : minuscules, sans accents, sans espaces superflus. `normalize('NFD')` sépare chaque lettre de son accent, que l'expression régulière supprime ensuite.

### Fichiers

**`src/types/dream.ts`**

```tsx
// src/types/dream.ts
// Modèle de données du journal de rêves, partagé par toute l'application.

/** Types de rêve possibles. `as const` permet d'en déduire un type TypeScript. */
export const DREAM_TYPES = ['ordinaire', 'lucide', 'cauchemar', 'recurrent'] as const;
export type DreamType = (typeof DREAM_TYPES)[number];

export const DREAM_TYPE_LABELS: Record<DreamType, string> = {
  ordinaire: 'Ordinaire',
  lucide: 'Lucide',
  cauchemar: 'Cauchemar',
  recurrent: 'Récurrent',
};

/** Tonalité globale du rêve. */
export const TONES = ['positive', 'neutre', 'negative'] as const;
export type Tone = (typeof TONES)[number];

export const TONE_LABELS: Record<Tone, string> = {
  positive: 'Positive',
  neutre: 'Neutre',
  negative: 'Négative',
};

/** Un tag (mot-clé) possède un identifiant stable, réutilisé d'un rêve à l'autre. */
export type Tag = {
  id: string;
  label: string;
};

/** Un rêve tel qu'il est stocké et affiché. */
export type Dream = {
  id: string;
  text: string; // récit du rêve
  dreamDate: string; // date de la nuit du rêve (format ISO)
  type: DreamType;
  tone: Tone;
  clarity: number; // clarté de 1 (flou) à 5 (très net)
  characters: string[]; // personnages présents
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
};

/** Ce que l'utilisateur saisit dans le formulaire : les tags sont de simples textes. */
export type DreamInput = Omit<Dream, 'id' | 'tags' | 'createdAt' | 'updatedAt'> & {
  tags: string[];
};

/** Valeurs par défaut d'un nouveau rêve. */
export function emptyDreamInput(): DreamInput {
  return {
    text: '',
    dreamDate: new Date().toISOString(),
    type: 'ordinaire',
    tone: 'neutre',
    clarity: 3,
    characters: [],
    tags: [],
  };
}
```

**`src/lib/text.ts`**

```tsx
// src/lib/text.ts
// Petites fonctions utilitaires sur les textes saisis par l'utilisateur.

/**
 * Normalise un libellé pour pouvoir le comparer :
 * « #Rêve  Lucide » → « reve lucide »
 * - supprime le # initial et les espaces en trop
 * - met en minuscules
 * - retire les accents
 */
export function normalizeLabel(label: string): string {
  return label
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * Transforme « vol, ville , ,nuit » en ['vol', 'ville', 'nuit'] :
 * découpe sur les virgules, retire les éléments vides et les doublons.
 */
export function splitList(input: string): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const raw of input.split(',')) {
    const label = raw.trim().replace(/^#+/, '');
    const key = normalizeLabel(label);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(label);
    }
  }
  return result;
}

/** Affiche une date ISO au format français : « 2 déc. 2026 ». */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
```

### Vérification

L'application est inchangée à l'écran. La commande `npx tsc --noEmit` ne signale aucune erreur.

---

## 5. Formulaire avec Expo UI

### Notions

- **Expo UI** affiche de vrais composants natifs : Jetpack Compose sur Android, SwiftUI sur iOS. Ses **composants universels**, importés depuis `@expo/ui`, s'écrivent une seule fois pour les trois plateformes.
- **`Host`** est le point de passage entre React Native et l'interface native. Tout composant Expo UI doit se trouver à l'intérieur d'un `Host` :
    - `matchContents={{ vertical: true }}` ajuste la hauteur du `Host` à son contenu ;
    - `colorScheme` transmet le mode clair ou sombre aux composants natifs.
- **Mise en page.** `Column` empile ses enfants verticalement et `Row` les aligne horizontalement. `spacing` fixe l'espacement entre eux.
- **`useNativeState`.** Les champs `TextInput` d'Expo UI ne reçoivent pas une simple chaîne, mais un **état natif** partagé avec le composant natif. On le lit avec `.get()` et on le modifie avec `.set()`. Les autres champs (`Picker`, `Slider`) utilisent un `useState` classique, avec `selectedValue` / `value` et `onValueChange`.
- **Fichiers spécifiques à une plateforme.** Pour un même import, Metro choisit `DateField.web.tsx` sur le web et `DateField.tsx` ailleurs. Le sélecteur de date s'adapte ainsi à chaque plateforme : boîte de dialogue sur Android, sélecteur compact sur iOS, champ HTML sur le web.
- **Composant réutilisable.** `DreamForm` ne sait pas où les données sont enregistrées : il reçoit une fonction `onSubmit` en *prop* et l'appelle avec des données validées. Il pourra servir à la création comme à la modification d'un rêve.
- **Validation.** Avant l'envoi, le formulaire vérifie que le récit n'est pas vide et qu'au moins deux tags sont saisis. Le cas échéant, il affiche un message d'erreur.

### Fichiers

**`src/components/DateField.tsx`**

```tsx
// src/components/DateField.tsx
// Sélecteur de date natif : boîte de dialogue Material 3 sur Android,
// sélecteur compact sur iOS. La version web est dans DateField.web.tsx :
// Metro choisit automatiquement le bon fichier selon la plateforme.

import { Button, Host } from '@expo/ui';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/text';

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

export function DateField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const date = new Date(value);
  const theme = useTheme();

  if (Platform.OS === 'ios') {
    return (
      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.text }]}>Date du rêve</Text>
        <DateTimePicker
          value={date}
          mode="date"
          display="compact"
          themeVariant={theme.scheme}
          maximumDate={new Date()}
          onValueChange={(_event, picked) => onChange(picked.toISOString())}
        />
      </View>
    );
  }

  // Android : un bouton ouvre la boîte de dialogue.
  return (
    <>
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Button
          variant="outlined"
          label={`Date du rêve : ${formatDate(value)}`}
          onPress={() => setOpen(true)}
        />
      </Host>
      {open && (
        <DateTimePicker
          value={date}
          mode="date"
          themeVariant={theme.scheme}
          maximumDate={new Date()}
          onChange={(event, picked) => {
            setOpen(false);
            if (event.type === 'set' && picked) onChange(picked.toISOString());
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 16 },
});
```

**`src/components/DateField.web.tsx`**

```tsx
// src/components/DateField.web.tsx
// Version web du sélecteur de date : le champ <input type="date"> du navigateur.

import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

export function DateField({ value, onChange }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.text }]}>Date du rêve</Text>
      <input
        type="date"
        aria-label="Date du rêve"
        value={value.slice(0, 10)}
        max={new Date().toISOString().slice(0, 10)}
        onChange={(event) => {
          if (event.target.value) onChange(new Date(event.target.value).toISOString());
        }}
        style={{ fontSize: 16, padding: 6, colorScheme: theme.scheme }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 16 },
});
```

**`src/components/DreamForm.tsx`**

```tsx
// src/components/DreamForm.tsx
// Formulaire de saisie d'un rêve, construit avec les composants universels d'Expo UI
// (Jetpack Compose sur Android, SwiftUI sur iOS, HTML sur le web).
// Réutilisable : création (valeurs vides) et modification (valeurs initiales).

import {
  Button,
  Column,
  Host,
  Picker,
  Row,
  Slider,
  Text,
  TextInput,
  useNativeState,
} from '@expo/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { DateField } from '@/components/DateField';
import { useTheme } from '@/hooks/use-theme';
import { splitList } from '@/lib/text';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamInput,
  type DreamType,
  emptyDreamInput,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  /** Appelé avec les données validées. Le formulaire attend la fin de l'enregistrement. */
  onSubmit: (input: DreamInput) => Promise<void>;
};

export default function DreamForm({
  initialValue = emptyDreamInput(),
  submitLabel = 'Enregistrer',
  onSubmit,
}: Props) {
  const theme = useTheme();

  // Les champs texte d'Expo UI utilisent un « état natif » créé avec useNativeState.
  const text = useNativeState(initialValue.text);
  const characters = useNativeState(initialValue.characters.join(', '));
  const tags = useNativeState(initialValue.tags.join(', '));

  // Les autres champs utilisent un useState classique.
  const [dreamDate, setDreamDate] = useState(initialValue.dreamDate);
  const [type, setType] = useState<DreamType>(initialValue.type);
  const [tone, setTone] = useState<Tone>(initialValue.tone);
  const [clarity, setClarity] = useState(initialValue.clarity);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    const empty = emptyDreamInput();
    text.set(empty.text);
    characters.set('');
    tags.set('');
    setDreamDate(empty.dreamDate);
    setType(empty.type);
    setTone(empty.tone);
    setClarity(empty.clarity);
  };

  const handleSubmit = async () => {
    const input: DreamInput = {
      text: text.get().trim(),
      dreamDate,
      type,
      tone,
      clarity,
      characters: splitList(characters.get()),
      tags: splitList(tags.get()),
    };

    // Validation simple avant l'enregistrement
    if (!input.text) return setError('Décris ton rêve avant de l’enregistrer.');
    if (input.tags.length < 2) return setError('Ajoute au moins 2 tags, séparés par des virgules.');

    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
      if (!initialValue.text) reset(); // en création, on vide le formulaire
    } catch (e) {
      console.error(e);
      setError('L’enregistrement a échoué. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Column spacing={12} style={{ width: '100%' }}>
          <Text textStyle={{ fontWeight: 'bold' }}>Récit</Text>
          <TextInput
            value={text}
            placeholder="Je me trouvais dans…"
            accessibilityLabel="Récit du rêve"
            multiline
            numberOfLines={5}
            style={{ width: '100%' }}
          />
        </Column>
      </Host>

      {/* Le sélecteur de date gère son propre Host (voir DateField.tsx). */}
      <DateField value={dreamDate} onChange={setDreamDate} />

      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Column spacing={16} style={{ width: '100%' }}>
          <Row alignment="center" spacing={12}>
            <Text>Type</Text>
            <Picker selectedValue={type} onValueChange={setType} accessibilityLabel="Type de rêve">
              {DREAM_TYPES.map((value) => (
                <Picker.Item key={value} label={DREAM_TYPE_LABELS[value]} value={value} />
              ))}
            </Picker>
          </Row>

          <Row alignment="center" spacing={12}>
            <Text>Tonalité</Text>
            <Picker selectedValue={tone} onValueChange={setTone} accessibilityLabel="Tonalité">
              {TONES.map((value) => (
                <Picker.Item key={value} label={TONE_LABELS[value]} value={value} />
              ))}
            </Picker>
          </Row>

          <Column spacing={4}>
            <Text>{`Clarté : ${clarity} / 5`}</Text>
            <Slider
              value={clarity}
              min={1}
              max={5}
              step={1}
              onValueChange={(value) => setClarity(Math.round(value))}
            />
          </Column>

          <TextInput
            value={characters}
            placeholder="Personnages (séparés par des virgules)"
            accessibilityLabel="Personnages"
            style={{ width: '100%' }}
          />
          <TextInput
            value={tags}
            placeholder="Tags : vol, océan, école… (au moins 2)"
            accessibilityLabel="Tags"
            autoCapitalize="none"
            style={{ width: '100%' }}
          />

          {error ? <Text textStyle={{ color: theme.error }}>{error}</Text> : null}

          <Button
            label={saving ? 'Enregistrement…' : submitLabel}
            onPress={handleSubmit}
            disabled={saving}
          />
        </Column>
      </Host>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
});
```

Provisoirement, l'écran « Nouveau rêve » affiche les données validées dans le terminal.

**`src/app/(tabs)/index.tsx`**

```tsx
// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » : le formulaire de saisie.
// Provisoire : les données validées sont seulement affichées dans le terminal.

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';

export default function NewDreamScreen() {
  return (
    <Screen>
      <DreamForm
        onSubmit={async (input) => {
          console.log('Rêve saisi :', input);
        }}
      />
    </Screen>
  );
}
```

### Vérification

- Le formulaire s'affiche avec des composants natifs au style de la plateforme.
- Avec un seul tag, « Enregistrer » affiche le message « Ajoute au moins 2 tags… ».
- Avec un récit et deux tags, les données apparaissent dans le terminal (`Rêve saisi : {...}`) et le formulaire se vide.

> **Point d'attention — `colorScheme`.** Sans `colorScheme={theme.scheme}`, les composants natifs d'un `Host` peuvent rester en mode clair alors que l'écran est sombre : le texte noir devient alors illisible sur fond noir.
> 

> **Point d'attention — largeur.** Avec `matchContents`, un `Host` prend la taille de son contenu. `style={{ width: '100%' }}` sur le `Host` et sur la `Column` permet aux champs d'occuper toute la largeur de l'écran.
> 

---

## 6. Persistance locale

### Notions

- **Stockage clé-valeur.** `expo-sqlite/kv-store` enregistre des paires *clé → texte* dans une petite base SQLite privée de l'application. Son API est identique à celle de la bibliothèque historique AsyncStorage : `getItem(clé)` et `setItem(clé, valeur)`. Les données sont conservées après la fermeture de l'application et restent dans le téléphone.
- **Pourquoi pas AsyncStorage ?** La version actuelle d'AsyncStorage (v3) nécessite un module natif absent d'Expo Go. `kv-store` offre la même API et fonctionne dans Expo Go.
- **JSON.** Le stockage n'accepte que du texte. Les objets sont convertis avec `JSON.stringify` avant l'écriture, puis reconstitués avec `JSON.parse` après la lecture.
- **Asynchronisme.** Les lectures et écritures renvoient des promesses. `async` / `await` permet d'écrire ce code dans l'ordre d'exécution.
- **Identifiants uniques.** `randomUUID()` (de `expo-crypto`) génère un identifiant unique pour chaque rêve et chaque tag.
- **Recherche des tags.** Un même tag doit garder le même identifiant d'un rêve à l'autre. Pour cela, les tags sont rangés dans un **index** dont la clé est le libellé normalisé :
    - « Vol », « #vol » et « VOL » désignent le même tag ;
    - les libellés vides et les doublons sont ignorés ;
    - la recherche est directe, sans parcourir tous les rêves.
- **Navigation par le code.** `router.navigate('/journal')` affiche l'onglet Journal après l'enregistrement.

### Installation

```bash
npx expo install expo-sqlite expo-crypto
```

`npx expo install` choisit les versions compatibles avec le SDK du projet et ajoute automatiquement le plugin `expo-sqlite` dans `app.json` :

**`app.json`**

```json
{
  "expo": {
    "name": "journal-reves",
    "slug": "journal-reves",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "journalreves",
    "userInterfaceStyle": "automatic",
    "ios": {
      "icon": "./assets/expo.icon"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "single",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#208AEF",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 76
        }
      ],
      "expo-sqlite"
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}
```

Sur le web, SQLite fonctionne grâce à WebAssembly. Le fichier `metro.config.js`, à la racine du projet, active les réglages nécessaires :

**`metro.config.js`**

```jsx
// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// expo-sqlite sur le web : SQLite est compilé en WebAssembly (.wasm)
config.resolver.assetExts.push('wasm');

// expo-sqlite sur le web a besoin de SharedArrayBuffer, qui exige ces en-têtes.
// (Inutile sur Android / iOS.)
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
```

### Fichiers

**`src/storage/dream-storage.ts`**

```tsx
// src/storage/dream-storage.ts
// Stockage local des rêves avec expo-sqlite/kv-store.
// kv-store a la même API qu'AsyncStorage (getItem / setItem) mais il est
// inclus dans Expo Go. Les données restent dans le téléphone (pas de serveur).

import Storage from 'expo-sqlite/kv-store';
import { randomUUID } from 'expo-crypto';

import { normalizeLabel } from '@/lib/text';
import type { Dream, DreamInput, Tag } from '@/types/dream';

const DREAMS_KEY = 'dreams';
const TAGS_KEY = 'tags';

/** Index des tags : libellé normalisé → tag. Ex. { "reve lucide": { id, label } } */
type TagIndex = Record<string, Tag>;

/** Lit une valeur JSON ; renvoie `fallback` si la clé n'existe pas encore. */
async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await Storage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await Storage.setItem(key, JSON.stringify(value));
}

/**
 * Retrouve les tags existants ou les crée.
 * - « Rêve », « #reve » et « REVE » désignent le même tag (comparaison normalisée).
 * - Les libellés vides sont ignorés, les doublons fusionnés.
 * - Recherche directe dans un index au lieu de parcourir tous les rêves.
 */
export async function findOrCreateTags(labels: string[]): Promise<Tag[]> {
  const index = await readJson<TagIndex>(TAGS_KEY, {});
  const result: Tag[] = [];
  let changed = false;

  for (const label of labels) {
    const key = normalizeLabel(label);
    if (!key) continue; // libellé vide → ignoré
    if (result.some((tag) => normalizeLabel(tag.label) === key)) continue; // doublon

    let tag = index[key];
    if (!tag) {
      tag = { id: randomUUID(), label: label.trim().replace(/^#+/, '') };
      index[key] = tag;
      changed = true;
    }
    result.push(tag);
  }

  if (changed) await writeJson(TAGS_KEY, index);
  return result;
}

/** Tous les rêves, du plus récent au plus ancien. */
export async function listDreams(): Promise<Dream[]> {
  const dreams = await readJson<Dream[]>(DREAMS_KEY, []);
  return dreams.sort((a, b) => b.dreamDate.localeCompare(a.dreamDate));
}

/** Enregistre un nouveau rêve et le renvoie. */
export async function addDream(input: DreamInput): Promise<Dream> {
  const now = new Date().toISOString();
  const dream: Dream = {
    ...input,
    id: randomUUID(),
    tags: await findOrCreateTags(input.tags),
    createdAt: now,
    updatedAt: now,
  };
  const dreams = await readJson<Dream[]>(DREAMS_KEY, []);
  await writeJson(DREAMS_KEY, [...dreams, dream]);
  return dream;
}
```

**`src/app/(tabs)/index.tsx`**

```tsx
// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » : le formulaire de saisie.

import { router } from 'expo-router';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { addDream } from '@/storage/dream-storage';

export default function NewDreamScreen() {
  return (
    <Screen>
      <DreamForm
        onSubmit={async (input) => {
          await addDream(input);
          router.navigate('/journal'); // affiche le journal après l'enregistrement
        }}
      />
    </Screen>
  );
}
```

### Vérification

Après la modification de `metro.config.js`, arrêtez le serveur (`Ctrl+C`) puis relancez `npx expo start`. Ensuite :

- Après « Enregistrer », l'application affiche l'onglet Journal (encore provisoire).
- Aucune erreur n'apparaît dans le terminal.

---

## 7. Liste des rêves

### Notions

- **`FlatList`** est le composant de liste de React Native. Il n'affiche que les lignes visibles à l'écran (**virtualisation**), ce qui le rend performant même avec beaucoup d'éléments. Ses principales props :
    
    
    | Prop | Rôle |
    | --- | --- |
    | `data` | Les éléments à afficher |
    | `keyExtractor` | Renvoie une clé unique par élément (ici l'identifiant du rêve) |
    | `renderItem` | Décrit l'affichage d'une ligne |
    | `ListEmptyComponent` | Ce qui s'affiche si la liste est vide |
    | `refreshing` / `onRefresh` | Le geste « tirer pour rafraîchir » |
- **`Pressable`** rend une ligne cliquable. Son style peut dépendre de l'état `pressed`, pour signaler le toucher.
- **`useFocusEffect`** exécute du code chaque fois que l'écran devient visible. Le Journal recharge ainsi la liste après l'ajout d'un rêve dans l'autre onglet.
- **`useCallback`** conserve la même fonction d'un rendu à l'autre. `useFocusEffect` l'exige pour ne pas relancer le chargement à chaque rendu.

### Fichiers

**`src/components/DreamList.tsx`**

```tsx
// src/components/DreamList.tsx
// Liste des rêves avec FlatList, le composant de liste de React Native :
// il n'affiche que les lignes visibles et gère le « tirer pour rafraîchir ».

import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/text';
import { DREAM_TYPE_LABELS, type Dream } from '@/types/dream';

type Props = {
  dreams: Dream[];
  /** Optionnel : action au toucher d'un rêve (ex. ouvrir l'écran de modification). */
  onPressDream?: (dream: Dream) => void;
  /** Optionnel : « tirer pour rafraîchir ». */
  refreshing?: boolean;
  onRefresh?: () => void;
};

/** Résumé affiché sous le récit : « 2 déc. 2026 · Lucide · #vol #ville » */
function summary(dream: Dream): string {
  const tags = dream.tags.map((tag) => `#${tag.label}`).join(' ');
  return `${formatDate(dream.dreamDate)} · ${DREAM_TYPE_LABELS[dream.type]} · ${tags}`;
}

export default function DreamList({ dreams, onPressDream, refreshing = false, onRefresh }: Props) {
  const theme = useTheme();

  return (
    <FlatList
      data={dreams}
      keyExtractor={(dream) => dream.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          Aucun rêve pour le moment.
        </Text>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={onPressDream ? () => onPressDream(item) : undefined}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
          ]}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {item.text}
          </Text>
          <Text style={[styles.summary, { color: theme.textSecondary }]}>{summary(item)}</Text>
        </Pressable>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  row: { padding: 12, borderRadius: 12, gap: 4 },
  title: { fontSize: 16, fontWeight: '500' },
  summary: { fontSize: 13 },
  separator: { height: 8 },
  empty: { textAlign: 'center', marginTop: 32 },
});
```

**`src/app/(tabs)/journal.tsx`**

```tsx
// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves enregistrés.

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import { listDreams } from '@/storage/dream-storage';
import type { Dream } from '@/types/dream';

export default function JournalScreen() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setDreams(await listDreams());
    } catch (error) {
      console.error(error);
    }
  }, []);

  // useFocusEffect : recharge la liste à chaque fois que l'onglet redevient visible
  // (par exemple après l'ajout d'un rêve dans l'autre onglet).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <DreamList
        dreams={dreams}
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await load();
          setRefreshing(false);
        }}
      />
    </Screen>
  );
}
```

### Vérification

- Enregistrez un rêve avec les tags « Vol, ville ». Il apparaît dans le Journal, avec sa date, son type et ses tags.
- Enregistrez un second rêve avec le tag « VOL ». Le tag affiché est « #Vol » : le tag existant a été réutilisé.
- Fermez complètement l'application puis rouvrez-la : les rêves sont toujours présents.
- Tirez la liste vers le bas : elle se recharge.

> **Point d'attention — tester sur appareil réel.** Une interface peut fonctionner sur le web et se comporter autrement sur iOS ou sur Android, notamment avec des composants natifs récents. Chaque fonctionnalité doit être vérifiée sur au moins un appareil réel. En cas de comportement inattendu, les *issues* GitHub de la bibliothèque concernée sont la première source à consulter.
> 

---

## 8. Bilan

### Structure finale du projet

```
src/
├── app/
│   ├── _layout.tsx            pile de navigation racine
│   └── (tabs)/
│       ├── _layout.tsx        onglets natifs
│       ├── index.tsx          écran « Nouveau rêve »
│       └── journal.tsx        écran « Journal »
├── components/
│   ├── DateField.tsx          sélecteur de date (Android, iOS)
│   ├── DateField.web.tsx      sélecteur de date (web)
│   ├── DreamForm.tsx          formulaire réutilisable
│   ├── DreamList.tsx          liste des rêves
│   └── Screen.tsx             conteneur commun des écrans
├── constants/theme.ts         palette clair / sombre
├── hooks/
│   ├── use-color-scheme.ts
│   └── use-theme.ts
├── lib/text.ts                normalisation et mise en forme des textes
├── storage/dream-storage.ts   persistance locale
└── types/dream.ts             modèle de données
```

Ce socle est le point de départ du **projet évalué**.