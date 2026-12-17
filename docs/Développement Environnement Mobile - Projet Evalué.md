# Développement Environnement Mobile - Projet Evalué

## Présentation

Les rêves sont depuis toujours une source d'inspiration, de mystère et de curiosité. Les consigner permet de repérer des motifs récurrents, des émotions sous-jacentes et des liens avec la vie quotidienne. C'est aussi la première étape du travail sur le **rêve lucide**. Mais avec les rythmes de vie actuels, il est difficile de noter ces souvenirs fugaces et, surtout, de les retrouver.

Ce projet prolonge le TD. Il transforme le socle obtenu en un véritable **journal de rêves** : les données sont stockées dans une base relationnelle, et chaque rêve peut être modifié, supprimé et retrouvé grâce à une recherche et à des filtres.

**Le projet est individuel.**

### Compétences évaluées

- Structurer des données dans une **base SQLite** locale et les manipuler en SQL.
- Isoler l'accès aux données dans une couche dédiée (**repository**).
- Mettre en œuvre un parcours complet de **création, lecture, modification et suppression** (CRUD).
- Concevoir une **navigation avec paramètres** (écran de détail d'un élément).
- Réutiliser et adapter des composants et des exemples existants à un nouveau contexte.
- Produire un code **typé, lisible et commenté**, et le documenter.

---

## 1. Point de départ

Le projet part du socle construit à la fin du TD. Ce socle doit fonctionner, et `npx tsc --noEmit` comme `npx expo lint` ne doivent signaler aucune erreur avant de commencer.

Quatre fichiers sont fournis comme **exemples de référence**. Certains sont complets, d'autres partiels : les parties marquées « À compléter » sont à écrire en s'inspirant du code qui les entoure.

| Fichier | Statut | Rôle |
| --- | --- | --- |
| `src/data/database.ts` | Complet | Schéma de la base et migrations |
| `src/app/_layout.tsx` | Partiel | Ouverture de la base au démarrage de l'application |
| `src/data/dream-repository.ts` | Partiel | Opérations sur les rêves : création, lecture, recherche… |
| `src/components/DreamFilters.tsx` | Partiel | Barre de recherche et filtres du Journal |

Ces fichiers s'ajoutent au projet sans casser l'application : elle continue à fonctionner comme à la fin du TD, tant que les écrans ne sont pas branchés sur la nouvelle base.

> **Point d'attention.** Les rêves enregistrés pendant le TD (dans `kv-store`) ne sont pas transférés dans la base SQLite. Le journal repart vide.
> 

---

## 2. Cahier des charges

Les trois fonctionnalités suivantes sont **obligatoires**.

### 2.1 Stockage dans une base SQLite

#### Notions

- **Base relationnelle.** Les données sont réparties dans des **tables**, reliées entre elles par des identifiants. Le schéma fourni compte trois tables :
    - `dreams` : un rêve par ligne ;
    - `tags` : un tag par ligne, avec un libellé normalisé **unique** ;
    - `dream_tags` : une **table de liaison**. Un rêve possède plusieurs tags et un tag concerne plusieurs rêves (relation *plusieurs à plusieurs*).
- **Contraintes.** Elles sont garanties par la base elle-même :
    - `UNIQUE` interdit deux tags de même libellé normalisé ;
    - `REFERENCES … ON DELETE CASCADE` supprime automatiquement les liens d'un rêve quand ce rêve est supprimé.
- **Migrations.** `PRAGMA user_version` mémorise la version du schéma installée sur le téléphone. Au démarrage, seules les étapes manquantes sont exécutées. C'est ainsi qu'on fait évoluer une base déjà remplie, sans perdre les données.
- **`SQLiteProvider` et `useSQLiteContext()`.** Le provider ouvre la base et applique les migrations avant d'afficher l'application. Chaque composant récupère ensuite la base ouverte avec le hook `useSQLiteContext()`.
- **Repository.** Toutes les requêtes SQL sont regroupées dans `dream-repository.ts`. Les écrans appellent des fonctions (`createDream`, `searchDreams`…) et n'écrivent jamais de SQL. Le stockage peut ainsi changer sans modifier l'interface.
- **Requêtes paramétrées.** Les valeurs sont transmises séparément de la requête, via les `?`, et jamais concaténées dans le texte SQL. Cette règle protège contre les **injections SQL**.
- **Transactions.** `withTransactionAsync` regroupe plusieurs requêtes : soit toutes réussissent, soit aucune n'est appliquée. Un rêve n'est donc jamais enregistré sans ses tags.

#### Fichiers fournis

**`src/data/database.ts`**

```tsx
// src/data/database.ts
// Création et évolution du schéma SQLite. La base est un fichier stocké dans le
// téléphone (dossier privé de l'application) : aucun serveur n'est nécessaire.

import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'journal.db';

/**
 * Appelée une fois au démarrage par <SQLiteProvider onInit={migrateDatabase}>.
 * `PRAGMA user_version` mémorise la version du schéma déjà installée :
 * on n'exécute que les étapes manquantes.
 */
export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      CREATE TABLE dreams (
        id          TEXT PRIMARY KEY NOT NULL,
        text        TEXT NOT NULL,
        dream_date  TEXT NOT NULL,
        type        TEXT NOT NULL,
        tone        TEXT NOT NULL,
        clarity     INTEGER NOT NULL,
        characters  TEXT NOT NULL,          -- tableau JSON : ["Ma sœur","Un chat"]
        search_text TEXT NOT NULL,          -- texte normalisé pour la recherche
        created_at  TEXT NOT NULL,
        updated_at  TEXT NOT NULL
      );

      CREATE TABLE tags (
        id         TEXT PRIMARY KEY NOT NULL,
        label      TEXT NOT NULL,
        normalized TEXT NOT NULL UNIQUE     -- « Rêve », « #reve » → « reve » : un seul tag
      );

      -- Table de liaison : un rêve a plusieurs tags, un tag sert à plusieurs rêves
      CREATE TABLE dream_tags (
        dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
        tag_id   TEXT NOT NULL REFERENCES tags(id),
        PRIMARY KEY (dream_id, tag_id)
      );

      CREATE INDEX idx_dreams_date ON dreams(dream_date);
    `);
    version = 1;
  }

  // Pour faire évoluer le schéma plus tard :
  // if (version < 2) { await db.execAsync('ALTER TABLE dreams ADD COLUMN ...'); version = 2; }

  await db.execAsync(`PRAGMA user_version = ${version}`);
}
```

**`src/app/_layout.tsx`**

```tsx
// src/app/_layout.tsx
// Layout racine : ouvre la base SQLite puis affiche la pile de navigation.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { DATABASE_NAME, migrateDatabase } from '@/data/database';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    // SQLiteProvider ouvre la base et exécute les migrations avant d'afficher l'app.
    // Chaque écran récupère ensuite la base avec useSQLiteContext().
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* À compléter : déclarer ici l'écran de modification d'un rêve. */}
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
```

**`src/data/dream-repository.ts`**

```tsx
// src/data/dream-repository.ts
// Toutes les opérations sur les rêves : création, lecture, modification,
// suppression et recherche. Les écrans n'écrivent jamais de SQL eux-mêmes.
// Fichier fourni partiellement : les parties « À compléter » sont à écrire.

import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { normalizeLabel } from '@/lib/text';
import type { Dream, DreamInput, DreamType, Tag, Tone } from '@/types/dream';

/** Critères de recherche ; un critère absent n'est pas filtré. */
export type DreamFilters = {
  query?: string; // mots-clés : cherchés dans le récit, les personnages et les tags
  // À compléter : filtres par type de rêve, par tonalité et par tag.
};

/** Une ligne de la table `dreams`, avec ses tags agrégés en JSON. */
type DreamRow = {
  id: string;
  text: string;
  dream_date: string;
  type: DreamType;
  tone: Tone;
  clarity: number;
  characters: string;
  tags: string;
  created_at: string;
  updated_at: string;
};

function rowToDream(row: DreamRow): Dream {
  return {
    id: row.id,
    text: row.text,
    dreamDate: row.dream_date,
    type: row.type,
    tone: row.tone,
    clarity: row.clarity,
    characters: JSON.parse(row.characters) as string[],
    // LEFT JOIN : un rêve sans tag renvoie [{ id: null }] → on le filtre, puis on trie
    tags: (JSON.parse(row.tags) as (Tag | { id: null })[])
      .filter((tag): tag is Tag => tag.id !== null)
      .sort((a, b) => a.label.localeCompare(b.label, 'fr')),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Texte « à plat » utilisé par la recherche par mots-clés. */
function buildSearchText(input: DreamInput): string {
  return normalizeLabel([input.text, ...input.characters, ...input.tags].join(' '));
}

/**
 * Retrouve ou crée chaque tag. La colonne `normalized` est UNIQUE :
 * c'est la base de données qui garantit qu'un même tag n'existe qu'une fois.
 */
async function findOrCreateTags(db: SQLiteDatabase, labels: string[]): Promise<Tag[]> {
  const tags: Tag[] = [];
  for (const label of labels) {
    const normalized = normalizeLabel(label);
    if (!normalized) continue;

    // INSERT … ON CONFLICT DO NOTHING : n'insère que si le tag n'existe pas encore
    await db.runAsync(
      'INSERT INTO tags (id, label, normalized) VALUES (?, ?, ?) ON CONFLICT(normalized) DO NOTHING',
      randomUUID(),
      label.trim(),
      normalized,
    );
    const tag = await db.getFirstAsync<Tag>(
      'SELECT id, label FROM tags WHERE normalized = ?',
      normalized,
    );
    if (tag && !tags.some((t) => t.id === tag.id)) tags.push(tag);
  }
  return tags;
}

async function linkTags(db: SQLiteDatabase, dreamId: string, labels: string[]): Promise<void> {
  await db.runAsync('DELETE FROM dream_tags WHERE dream_id = ?', dreamId);
  for (const tag of await findOrCreateTags(db, labels)) {
    await db.runAsync('INSERT INTO dream_tags (dream_id, tag_id) VALUES (?, ?)', dreamId, tag.id);
  }
}

const SELECT_DREAMS = `
  SELECT d.*,
         json_group_array(json_object('id', t.id, 'label', t.label)) AS tags
  FROM dreams d
  LEFT JOIN dream_tags dt ON dt.dream_id = d.id
  LEFT JOIN tags t ON t.id = dt.tag_id`;

/** Recherche les rêves selon les filtres, du plus récent au plus ancien. */
export async function searchDreams(db: SQLiteDatabase, filters: DreamFilters = {}): Promise<Dream[]> {
  const where: string[] = [];
  const params: string[] = [];

  // Chaque mot saisi doit apparaître (ET logique), sans tenir compte des accents
  for (const word of normalizeLabel(filters.query ?? '').split(' ').filter(Boolean)) {
    where.push('d.search_text LIKE ?');
    params.push(`%${word}%`);
  }
  // À compléter : ajouter une condition par filtre (type, tonalité, tag).

  const sql = `${SELECT_DREAMS}
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    GROUP BY d.id
    ORDER BY d.dream_date DESC, d.created_at DESC`;

  const rows = await db.getAllAsync<DreamRow>(sql, params);
  return rows.map(rowToDream);
}

// À compléter : listTags(db) — les tags utilisés par au moins un rêve, triés par libellé.

export async function getDream(db: SQLiteDatabase, id: string): Promise<Dream | null> {
  const row = await db.getFirstAsync<DreamRow>(`${SELECT_DREAMS} WHERE d.id = ? GROUP BY d.id`, id);
  return row ? rowToDream(row) : null;
}

export async function createDream(db: SQLiteDatabase, input: DreamInput): Promise<string> {
  const id = randomUUID();
  const now = new Date().toISOString();
  // Transaction : soit tout est enregistré (rêve + tags), soit rien.
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO dreams (id, text, dream_date, type, tone, clarity, characters, search_text, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.text,
      input.dreamDate,
      input.type,
      input.tone,
      input.clarity,
      JSON.stringify(input.characters),
      buildSearchText(input),
      now,
      now,
    );
    await linkTags(db, id, input.tags);
  });
  return id;
}

// À compléter :
// - updateDream(db, id, input) : modifie un rêve et ses tags (dans une transaction) ;
// - deleteDream(db, id) : supprime un rêve ;
// - dreamToInput(dream) : convertit un Dream en DreamInput pour pré-remplir le formulaire.
```

#### Travail demandé

1. Remplacer `src/app/_layout.tsx` par la version fournie.
2. Brancher l'écran **Nouveau rêve** sur `createDream`, à la place de `addDream`.
3. Brancher l'écran **Journal** sur `searchDreams`, à la place de `listDreams`.
4. Supprimer `src/storage/dream-storage.ts` lorsqu'il n'est plus utilisé.

#### Critères d'acceptation

- Un rêve saisi apparaît dans le Journal et y reste après la fermeture de l'application.
- Deux rêves qui partagent un tag écrit différemment (« Vol », « VOL ») partagent le même tag en base.
- Aucun écran ne contient de requête SQL.

### 2.2 Modification et suppression d'un rêve

#### Notions

- **Route dynamique.** Un fichier nommé `src/app/dream/[id].tsx` correspond à toutes les routes de la forme `/dream/<identifiant>`. L'écran lit la partie variable avec `useLocalSearchParams()`.
- **Navigation avec paramètres.** `router.push` ouvre un écran par-dessus le précédent, dans la pile. `router.back()` revient à l'écran précédent.
- **Réutilisation de composants.** `DreamForm` accepte des valeurs initiales (`initialValue`) et un libellé de bouton (`submitLabel`). Le même formulaire sert donc à la création et à la modification. De même, `DreamList` accepte une fonction `onPressDream`, appelée au toucher d'un rêve.

#### Éléments de syntaxe

```tsx
// Lire le paramètre d'une route dynamique (src/app/dream/[id].tsx)
const { id } = useLocalSearchParams<{ id: string }>();

// Ouvrir l'écran d'un rêve depuis une liste
router.push({ pathname: '/dream/[id]', params: { id: dream.id } });

// Déclarer un écran dans la pile, avec le titre de son en-tête (_layout.tsx)
<Stack.Screen name="dream/[id]" options={{ title: 'Modifier le rêve' }} />
```

#### Travail demandé

1. Dans `dream-repository.ts`, écrire `updateDream`, `deleteDream` et `dreamToInput`, en s'inspirant de `createDream` et de `getDream`. La modification doit mettre à jour le rêve **et** ses tags, dans une transaction.
2. Créer l'écran `src/app/dream/[id].tsx`. Il charge le rêve, affiche `DreamForm` pré-rempli, enregistre les modifications puis revient au Journal.
3. Ouvrir cet écran au toucher d'un rêve dans le Journal.
4. Déclarer l'écran dans `src/app/_layout.tsx`, avec un titre.
5. Proposer la suppression du rêve depuis cet écran, avec une **confirmation** avant la suppression définitive.

#### Critères d'acceptation

- Le formulaire de modification affiche toutes les valeurs du rêve, y compris la date, les personnages et les tags.
- Les modifications, notamment l'ajout ou le retrait de tags, sont visibles dans le Journal dès le retour sur cet écran.
- Une suppression demande une confirmation, puis le rêve disparaît du Journal.

> **Point d'attention.** `Alert.alert` (boîte de dialogue de React Native) n'a pas d'effet sur la version web. Une confirmation affichée dans l'écran lui-même, par exemple un bouton qui demande un second appui, fonctionne sur toutes les plateformes.
> 

### 2.3 Recherche et filtres

#### Notions

- **Recherche par mots-clés.** `searchDreams` gère déjà le critère `query`. Chaque rêve possède une colonne `search_text` qui réunit son récit, ses personnages et ses tags, sous forme normalisée (minuscules, sans accents). Chaque mot saisi doit y apparaître (`LIKE '%mot%'`). La recherche trouve donc « lycée » quand on tape « lycee ».
- **Construction dynamique d'une requête.** Chaque filtre actif ajoute une condition à la liste `where` et sa valeur à la liste `params`. Les conditions sont ensuite reliées par `AND`. Un filtre absent n'ajoute rien.
- **Sous-requête.** Pour filtrer par tag, on cherche les rêves présents dans la table de liaison pour ce tag :
    
    ```sql
    SELECT * FROM table_a
    WHERE id IN (SELECT a_id FROM table_liaison WHERE b_id = ?)
    ```
    
- **Rechargement.** Le Journal doit relancer la recherche quand un filtre change. Les filtres font donc partie des dépendances du `useCallback` passé à `useFocusEffect`.

#### Fichier fourni

**`src/components/DreamFilters.tsx`**

```tsx
// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal.
// Fichier fourni partiellement : la recherche par mots-clés est fournie,
// les filtres par type, par tonalité et par tag sont à ajouter.

import { Column, Host, TextInput, useNativeState } from '@expo/ui';

import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  value: Filters;
  onChange: (filters: Filters) => void;
};

export default function DreamFilters({ value, onChange }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? '');

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={theme.scheme}
      style={{ width: '100%', padding: 16 }}>
      <Column spacing={8} style={{ width: '100%' }}>
        {/* Chaque frappe met à jour les filtres : le Journal relance alors la recherche. */}
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />

        {/* À compléter : un Picker par filtre (type, tonalité, tag), avec une option « Tous ». */}
      </Column>
    </Host>
  );
}
```

#### Travail demandé

1. Afficher `DreamFilters` au-dessus de la liste du Journal, et relancer la recherche à chaque changement de filtre.
2. Ajouter les filtres **par type de rêve** et **par tonalité**, en reprenant les `Picker` du formulaire (`DreamForm`).
3. Ajouter le filtre **par tag** :
    - écrire `listTags` dans le repository ;
    - ajouter le critère `tagId` à `searchDreams` (sous-requête sur `dream_tags`) ;
    - proposer les tags existants dans un `Picker`.
4. Chaque filtre propose une option « Tous », qui le désactive.

#### Critères d'acceptation

- La recherche par mots-clés trouve un rêve par son récit, un personnage ou un tag, sans tenir compte des accents ni de la casse.
- Les filtres se combinent avec la recherche et entre eux.
- Le filtre par tag ne propose que des tags utilisés par au moins un rêve.

### 2.4 Exigences transversales

- `npx tsc --noEmit` et `npx expo lint` ne signalent aucune erreur.
- Le code est commenté : rôle de chaque fichier, de chaque fonction du repository et des passages non évidents.
- L'application reste lisible en mode clair et en mode sombre.
- Chaque fonctionnalité est vérifiée sur un **appareil réel**, avec Expo Go.
- Toute bibliothèque ajoutée est installée avec `npx expo install` et fonctionne dans Expo Go.

---

## 3. Bonus

Les bonus valent **3 points** dans le barème. Un bonus complet et soigné rapporte jusqu'à 1,5 point : la note maximale suppose donc au moins deux bonus aboutis. Chaque bonus réalisé est présenté dans le rapport.

| Bonus | Description | Pistes techniques |
| --- | --- | --- |
| **Statistiques** | Un écran récapitulatif : répartition par type et par tonalité, tags les plus fréquents, fréquence des rêves lucides dans le temps | Requêtes SQL avec `GROUP BY` et `COUNT` ; nouvel onglet ; graphiques simples construits avec des `View` proportionnées |
| **Rappels** | Une notification quotidienne invitant l'utilisateur à noter ses rêves au réveil, à une heure réglable | `expo-notifications` : notifications **locales** planifiées. Les notifications *push* ne sont pas disponibles dans Expo Go |
| **Export et partage** | Exporter un rêve ou tout le journal pour le partager ou le sauvegarder | API `Share` de React Native (texte) ; `expo-file-system` et `expo-sharing` (fichier JSON) |
| **API publique** | Enrichir un rêve avec des données externes, par exemple la météo de la nuit du rêve | [Open-Meteo](https://open-meteo.com/) : API gratuite sans clé, avec un historique météo. Mentionner la source des données (licence CC BY 4.0) |
| **Évolution du modèle** | Ajouter un champ (lieu, qualité du sommeil, signification personnelle…) sans perdre les données existantes | Nouvelle étape de migration (`version < 2`) dans `database.ts` ; mise à jour du type, du formulaire, du repository et de l'affichage |
| **Interface et ergonomie** | Améliorer nettement l'expérience : écran de lecture d'un rêve, mise en page, icônes par type de rêve, retours visuels ou haptiques | Composants Expo UI, `expo-symbols`, `expo-haptics` |

> **Point d'attention.** Avant d'adopter une bibliothèque, vérifiez dans sa documentation qu'elle fonctionne dans **Expo Go**. Certaines exigent une compilation de l'application (*development build*), qui sort du cadre de ce projet.
> 

---

## 4. Livrables

### Code source

- Un **dépôt Git** (GitHub ou GitLab), public ou partagé avec l'enseignant.
- Un historique de commits régulier et explicite.
- Le dossier `node_modules` exclu du dépôt (le fichier `.gitignore` du projet le prévoit déjà).
- Après un clonage, `npm install` puis `npx expo start` doivent suffire à lancer l'application.

### Rapport

Le rapport prend la forme d'une documentation technique : le fichier **`README.md`**, à la racine du dépôt. Il contient :

1. **Lancement** : prérequis et commandes pour installer et lancer l'application.
2. **Structure et architecture** : l'organisation des dossiers, le rôle de chaque partie (écrans, composants, repository, base) et le schéma de la base.
3. **Choix de conception et fonctionnalités** : les fonctionnalités obligatoires et les bonus réalisés, les choix techniques et leurs justifications, les difficultés rencontrées.
4. **Captures d'écran** : enregistrées dans `docs/captures/` et intégrées au README. Elles montrent le formulaire, le Journal, les filtres, la modification, la suppression, chaque bonus, ainsi que le mode clair et le mode sombre.

### Modalités de rendu

- **Date limite :** <u>Dimanche 20 Décembre 23h59 (corrections lundi matin)</u>
- **Envoi :** par e-mail à julien.couraud@reseau-cd.net
- **Objet du message :** `[B2DEV - DevMobile] NOM Prénom`
- **Contenu :** le lien du dépôt Git

---

## 5. Barème

| Critère | Points | Attendus |
| --- | --- | --- |
| Stockage SQLite | 3 | Écrans branchés sur le repository ; données conservées ; tags partagés en base ; aucun SQL dans les écrans |
| Modification et suppression | 4 | Repository complété (`updateDream`, `deleteDream`, `dreamToInput`) ; route dynamique ; formulaire pré-rempli et réutilisé ; mise à jour des tags ; suppression avec confirmation |
| Recherche et filtres | 3 | Recherche intégrée au Journal ; filtres par type, tonalité et tag ; filtres combinables ; option « Tous » |
| Qualité du code | 3 | Aucune erreur `tsc` ni `lint` ; typage rigoureux ; organisation claire ; commentaires utiles ; historique Git |
| Interface et expérience utilisateur | 2 | Lisibilité en mode clair et sombre ; cohérence visuelle ; messages d'erreur et retours utilisateur ; fonctionnement sur appareil réel |
| Rapport | 2 | README complet : lancement, architecture, choix de conception, captures |
| Bonus | 3 | Jusqu'à 1,5 point par bonus complet et soigné, dans la limite de 3 points |
| **Total** | **20** |  |

Une fonctionnalité qui ne peut pas être testée, parce que l'application ne démarre pas après `npm install` et `npx expo start`, ne rapporte aucun point.