# Journal de rêves

Journal de rêves individuel réalisé pour le projet évalué de Développement Environnement Mobile. L’application prolonge le TD avec une base SQLite relationnelle, la modification et la suppression des rêves, ainsi que la recherche et les filtres du Journal. Les rêves sont enregistrés localement sur l’appareil.

## Lancement

- **Node.js LTS et npm**. Le SDK Expo 58 demande au minimum Node.js 22.13. [Compatibilité du SDK 58](https://docs.expo.dev/versions/v58.0.0/#each-expo-sdk-version-depends-on-a-react-native-version)
- **Expo Go** compatible avec le SDK 58 pour l’essai sur téléphone.

```bash
git clone --branch dev https://github.com/AnthonyLaveau/Dream-journal.git
cd Dream-journal
npm install
npx expo start
```

Connecter le téléphone et l’ordinateur au même réseau, puis scanner le QR code. Sur un iPhone physique, se connecter au même compte Expo dans Expo Go et dans le terminal avec `npx expo login`. Pour ouvrir la version web, appuyer sur `w` dans le terminal ou lancer `npm run web`. [Lancement d’un projet Expo](https://docs.expo.dev/get-started/start-developing/)

Contrôles du projet

```bash
npx tsc --noEmit
npx expo lint
```

## Structure et architecture

L’application utilise Expo SDK 58, React Native 0.88, React 19.3 et TypeScript en mode strict.

### Dépendances ajoutées

- **Pendant le TD**, `expo-sqlite` assure le stockage local et `expo-crypto` génère les identifiants des rêves et des tags.
- **Pour le projet évalué**, `react-native-svg` dessine le ciel, les pictogrammes et les graphiques. `@expo/vector-icons` fournit les icônes de navigation et d’action. Les paquets `@expo-google-fonts/lato`, `@expo-google-fonts/newsreader` et `@expo-google-fonts/spline-sans-mono` fournissent les trois polices de l’interface.
- **Dans le socle Expo**, `react-native-reanimated` était déjà présent. L’application le réutilise pour animer le ciel et les graphiques.

Les commandes d’installation des dépendances ajoutées pendant le TD et le projet évalué utilisent `npx expo install`.

```bash
npx expo install expo-sqlite expo-crypto
npx expo install @expo/vector-icons
npx expo install react-native-svg @expo-google-fonts/lato @expo-google-fonts/newsreader @expo-google-fonts/spline-sans-mono
```

Pour lancer le projet après clonage, `npm install` récupère toutes les dépendances déclarées dans `package.json` et verrouillées par `package-lock.json`. ESLint et `eslint-config-expo` sont des dépendances de développement utilisées par `npx expo lint`.

### Organisation des dossiers

| Emplacement | Rôle |
| --- | --- |
| [`src/app/`](src/app/) | Navigation par fichiers avec Expo Router. La pile racine ouvre la base et regroupe les onglets **Nouveau rêve**, **Journal** et **Statistiques**, ainsi que la route de modification `/dream/[id]`. |
| [`src/components/`](src/components/) | Formulaire réutilisé pour la création et la modification, cartes du Journal, filtres, confirmation de suppression, graphiques et fond animé. |
| [`src/data/dream-repository.ts`](src/data/dream-repository.ts) | Couche d’accès aux données. Elle centralise les requêtes SQL des opérations sur les rêves, du filtrage et des statistiques. |
| [`src/data/database.ts`](src/data/database.ts) | Création de `journal.db`, activation des clés étrangères et migrations suivies avec `PRAGMA user_version`. |
| [`src/types/`](src/types/) et [`src/lib/`](src/lib/) | Modèle TypeScript du journal, normalisation des libellés, traitement des listes saisies et formatage des dates. |
| [`src/hooks/`](src/hooks/) et [`src/constants/`](src/constants/) | Accès au thème, palettes et typographie. |

### Schéma SQLite

```mermaid
erDiagram
    DREAMS ||--o{ DREAM_TAGS : possede
    TAGS ||--o{ DREAM_TAGS : identifie
    DREAMS {
        TEXT id PK
        TEXT text
        TEXT dream_date
        TEXT type
        TEXT tone
        INTEGER clarity
        TEXT characters "Liste JSON"
        TEXT search_text "Texte normalisé"
        TEXT created_at
        TEXT updated_at
    }
    TAGS {
        TEXT id PK
        TEXT label
        TEXT normalized UK
    }
    DREAM_TAGS {
        TEXT dream_id PK, FK
        TEXT tag_id PK, FK
    }
```

`dream_tags` relie plusieurs tags à un même rêve et permet à plusieurs rêves de partager un tag. La clé primaire composée garantit une seule liaison par couple rêve-tag. L’unicité de `tags.normalized` fait correspondre « Vol », « VOL » et « #vol » au même tag. À la suppression d’un rêve, SQLite supprime ses liaisons en cascade. Le sélecteur exclut les tags qui n’ont plus de rêve lié.

La première migration crée les trois tables et un index sur `dream_date`. Le passage du stockage clé-valeur du TD à la base relationnelle démarre avec un journal vide, conformément à la consigne.

## Fonctionnalités et choix de conception

### Enregistrer, consulter et modifier un rêve

Le formulaire saisit le récit, la date, le type, la tonalité, la clarté, les personnages et les tags. Il exige un récit et au moins deux tags distincts. Après enregistrement, le rêve apparaît dans le Journal. Toucher sa carte ou son crayon ouvre le formulaire prérempli sur la route `/dream/[id]`. Le Journal recharge la liste au retour.

La création et la modification enregistrent le rêve et ses liaisons de tags dans une même transaction. Une erreur pendant l’écriture laisse la base dans son état précédent. La corbeille du Journal et le bouton **Supprimer** dans le formulaire de modification ouvrent une confirmation avec **Annuler** et **Supprimer**.

### Rechercher et filtrer

La recherche s’applique au récit, aux personnages et aux tags. Elle ignore la casse et les accents, et chaque mot saisi doit correspondre. Le panneau latéral propose trois sélecteurs Expo UI à choix unique pour le type, la tonalité et le tag. **Tous** désactive le critère du sélecteur concerné. La jauge de clarté accepte une plage inclusive de 1 à 5. Les critères actifs se combinent avec la recherche et la liste se met à jour à chaque changement.

Le repository filtre les tags par identifiant dans la table de liaison. Tous les tags des rêves retournés restent visibles sur leurs cartes. Les paramètres SQL sont transmis séparément de la requête.

### Bonus réalisés

- **Statistiques.** L’onglet affiche les 30 derniers jours, les 60 derniers jours ou tout l’historique. Il présente le nombre de rêves, la clarté moyenne et son évolution, les répartitions par type et par tonalité, les tags fréquents et la part mensuelle des rêves lucides. Les agrégations sont calculées à partir de la base locale.
- **Interface et ergonomie.** Le Journal propose des cartes avec des icônes par type de rêve, des tags interactifs, un accès direct à la modification et des retours pendant les opérations. Le thème suit le système au premier lancement et le réglage choisi est mémorisé. Le ciel et les graphiques utilisent SVG et Reanimated. L’interface s’appuie sur les [maquettes Stitch](docs/maquette/maquette%20Stitch/) et le [prototype Google AI Studio](docs/maquette/maquette%20avec%20Gstudio/).

### Difficultés rencontrées

| Difficulté | Solution |
| --- | --- |
| Modifier les tags sans dupliquer les libellés ni laisser un rêve partiellement enregistré | Normaliser les libellés, partager les identifiants en base et regrouper les écritures dans une transaction. |
| Filtrer par tag sans perdre les autres tags du rêve à l’affichage | Filtrer les rêves avec une sous-requête sur `dream_tags`, puis charger toutes leurs associations. |
| Éviter qu’une recherche précédente remplace un résultat plus récent | Ignorer les réponses dont les critères ont changé pendant le chargement. |
| Adapter SQLite et la confirmation de suppression au web | Servir le module WebAssembly avec les en-têtes configurés dans Metro et utiliser une fenêtre de confirmation intégrée à l’application. |

## Captures d’écran

Captures de la version web de l’application, en vue mobile, avec des rêves fictifs.

| Nouveau rêve · clair | Journal · clair | Journal · sombre |
| :---: | :---: | :---: |
| <img src="docs/captures/nouveau-reve-clair.png" alt="Formulaire Nouveau rêve en mode clair" width="260"> | <img src="docs/captures/journal-clair.png" alt="Liste des rêves en mode clair" width="260"> | <img src="docs/captures/journal-sombre.png" alt="Liste des rêves en mode sombre" width="260"> |

| Filtres | Modification | Suppression depuis la modification |
| :---: | :---: | :---: |
| <img src="docs/captures/filtres-sombre.png" alt="Panneau des filtres avec les sélecteurs, la jauge de clarté et le bouton Terminé" width="260"> | <img src="docs/captures/modifier-reve-sombre.png" alt="Formulaire de modification prérempli" width="260"> | <img src="docs/captures/suppression-sombre.png" alt="Confirmation de suppression ouverte depuis l’écran Modifier le rêve, avec Annuler et Supprimer" width="260"> |

Les captures du Journal en modes clair et sombre montrent le bonus d’interface et d’ergonomie.

| Statistiques · Indicateurs et clarté | Statistiques · Tags, tonalités et lucidité |
| :---: | :---: |
| <img src="docs/captures/statistiques-sombre.png" alt="Indicateurs, évolution de la clarté et répartition par type" width="260"> | <img src="docs/captures/statistiques-repartitions-sombre.png" alt="Tags fréquents, répartition par tonalité et rêves lucides par mois" width="260"> |

## Vérifications

Les contrôles TypeScript et ESLint ont réussi.

L’application a été testée dans trois environnements.

- **Web** — Google Chrome sur ordinateur.
- **iOS** — iPhone 13 physique.
- **Android** — émulateur Android Studio, profil **Medium Phone**, **API 37.0**.

Les essais ont couvert l’ajout, la modification et la suppression de rêves, la recherche, les filtres du Journal et les modes clair et sombre. La persistance des rêves après fermeture complète et réouverture de l’application a aussi été vérifiée.

[Consigne du projet évalué](docs/consigne.md) · [Cahier des charges](docs/cahier%20des%20charges.md)
