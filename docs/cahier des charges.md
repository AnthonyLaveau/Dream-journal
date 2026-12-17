# Cahier des charges — Journal de rêves

Projet individuel évalué en Développement Environnement Mobile (B2DEV)  
Référence de l’évaluation — [Consignes de l’enseignant](consigne.md)

## 1. Contexte et objectif

L’application permet de consigner un rêve au réveil, puis de le retrouver pour repérer des thèmes, des personnages ou des émotions récurrents. Le projet prolonge le TD React Native et vise un journal personnel utilisable sur téléphone. L’utilisateur doit pouvoir enregistrer, consulter, modifier, supprimer et retrouver ses rêves. Les données du périmètre obligatoire sont stockées localement, sans compte utilisateur ni serveur.

Le périmètre évalué comprend le stockage relationnel SQLite, la modification et la suppression des rêves, ainsi que la recherche et les filtres. Le Journal ajoute un panneau latéral, un filtre par plage de clarté et une action de réinitialisation en cas de recherche sans résultat. Les modes clair et sombre, la cohérence de l’interface et les retours utilisateur font partie de l’évaluation.

### Maquettes et direction graphique

| Référence | Rôle dans le projet |
| --- | --- |
| [Maquettes Stitch](maquette/maquette%20Stitch/) | Exports HTML des écrans **Nouveau rêve**, **Journal**, **Journal avec filtres** et **Statistiques**, en versions claire et sombre. |
| [Prototype Google AI Studio](maquette/maquette%20avec%20Gstudio/) | Prototype interactif qui précise les parcours entre les écrans, la lecture d’un rêve, la jauge de clarté à deux poignées et l’animation du ciel. Les variantes HTML sont dans le [dossier design](maquette/maquette%20avec%20Gstudio/design/). |

L’interface reprend la direction visuelle **Skia** des maquettes. Les titres utilisent Newsreader, le texte courant Lato et les chiffres Spline Sans Mono. Les cartes et le panneau de filtres se détachent d’un ciel animé où les nuages dérivent et les étoiles scintillent. Le thème suit le système au premier lancement et l’application mémorise le choix manuel de l’utilisateur.

## 2. État du projet

| Partie | État observé dans le projet | Travail restant |
| --- | --- | --- |
| Navigation | Expo Router fournit les onglets **Nouveau rêve**, **Journal** et **Statistiques**. Le Journal affiche le récit complet au toucher d’une carte et ouvre la modification via le crayon sur la route dynamique `/dream/[id]`. | Vérifier les allers-retours sur appareil réel. |
| Formulaire | `DreamForm` sert à la création et à la modification, avec les valeurs du rêve préremplies en modification. | Vérifier l’enregistrement de chaque champ sur appareil réel. |
| Journal | `DreamList` affiche un extrait du récit, la date, le type et les tags. Le Journal propose la recherche, les filtres, le rafraîchissement manuel et les actions de modification et de suppression. | Vérifier le rechargement de la liste et des tags après modification ou suppression. |
| Stockage | Le layout racine initialise `journal.db` et appelle les migrations. La création et le Journal utilisent le repository SQLite. | Vérifier la persistance sur appareil réel. |
| Repository | Le repository assure la création, la lecture, la modification, la suppression, la recherche et la liste des tags utilisés. | Vérifier les opérations du Journal dans Expo Go. |
| Interface | Les écrans reprennent les maquettes Stitch et le prototype Google AI Studio. L’interface propose deux thèmes, un ciel animé et des sélecteurs de date adaptés au mobile et au web. | Vérifier les parcours dans les deux thèmes sur appareil réel. |
| Statistiques | L’onglet affiche les indicateurs calculés à partir des rêves enregistrés dans SQLite. Les graphiques s’animent quand la période change. | Vérifier les transitions et les résultats des trois périodes sur appareil réel. |
| Documentation | Le `README.md` est encore celui du modèle Expo. | Rédiger le rapport technique et y intégrer les captures du projet. |

Les contrôles `npx tsc --noEmit` et `npx expo lint` passent sur le socle. Le contrôle TypeScript cible `src/` et les déclarations générées par Expo. Le lint s’appuie sur la configuration ESLint d’Expo à la racine du projet.

## 3. Données et règles de saisie

| Donnée | Règle reprise du TD |
| --- | --- |
| Récit | Texte obligatoire. Une saisie composée uniquement d’espaces est refusée. |
| Date du rêve | Initialisée à la date du jour. Le sélecteur limite le choix à aujourd’hui ou à une date passée. |
| Type | Ordinaire, lucide, cauchemar ou récurrent. Valeur initiale « Ordinaire ». |
| Tonalité | Positive, neutre ou négative. Valeur initiale « Neutre ». |
| Clarté | Note entière de 1 à 5. Valeur initiale de 3. |
| Personnages | Liste facultative, saisie avec des virgules comme séparateurs. |
| Tags | Au moins deux tags distincts après normalisation, saisis avec des virgules comme séparateurs. |

Les éléments vides et les doublons sont écartés dans les listes de saisie. Les tags sont comparés après normalisation de la casse, des accents, du préfixe `#` et des espaces. Deux rêves qui utilisent « Vol » et « VOL » partagent donc le même tag en base. L’identifiant du rêve et ses dates de création et de modification sont gérés par l’application.

## 4. Exigences fonctionnelles

### F01 — Enregistrer et consulter les rêves dans SQLite

- À la validation du formulaire **Nouveau rêve**, enregistrer le rêve et ses tags via `createDream`. N’ouvrir le Journal qu’après la réussite de l’enregistrement.
- Charger le Journal avec `searchDreams`. Présenter les rêves de la date de rêve la plus récente à la plus ancienne, puis par date de création décroissante en cas d’égalité.
- Recharger le Journal lorsqu’il redevient visible et conserver le rafraîchissement manuel.
- Conserver les rêves après la fermeture et la réouverture de l’application. Lors du passage à SQLite, le Journal démarre vide, conformément à la consigne qui exclut le transfert des rêves du TD.

### F02 — Ouvrir et modifier un rêve

- Au toucher d’une entrée du Journal, afficher le récit complet. Le crayon **Modifier** de la carte et le bouton **Modifier** de la fenêtre de lecture ouvrent la route dynamique `/dream/[id]`, qui charge le rêve par son identifiant via `getDream`. Utiliser le pictogramme `pencil-outline` de MaterialCommunityIcons.
- Réutiliser `DreamForm` avec les valeurs converties par `dreamToInput`. Préremplir le récit, la date, le type, la tonalité, la clarté, les personnages et les tags.
- Enregistrer via `updateDream`, puis revenir au Journal. Le récit, les tags ajoutés ou retirés et les autres modifications doivent être pris en compte dès le retour. Les données de recherche sont actualisées avec le rêve.
- Afficher un message si le rêve est introuvable ou si son chargement échoue. En cas d’échec de l’enregistrement, garder le formulaire accessible et afficher un retour d’erreur.

### F03 — Supprimer un rêve

- Dans le Journal et dans l’écran de modification, proposer une corbeille avec le pictogramme `delete` d’AntDesign.
- Au toucher de la corbeille, afficher une fenêtre de confirmation utilisable sur mobile et sur le web. Présenter un extrait du récit et les actions **Annuler** et **Supprimer**. Seule la confirmation déclenche la suppression.
- Après confirmation, supprimer le rêve via `deleteDream`, puis revenir au Journal. Le rêve et ses liaisons avec les tags disparaissent. Les tags liés à d’autres rêves restent disponibles.

### F04 — Rechercher et filtrer le Journal

- Placer une barre de recherche au-dessus de la liste. Actualiser les résultats à chaque frappe et à chaque modification d’un filtre.
- Rechercher dans le récit, les personnages et les tags, indépendamment de la casse et des accents. Tous les mots saisis doivent être présents dans l’ensemble de ces champs. Une recherche « lycee » doit trouver un rêve contenant « lycée ».
- Ouvrir depuis le bouton **Filtres** un panneau latéral avec le **type**, la **tonalité** et la **clarté**. Les sélecteurs de type et de tonalité proposent une option qui affiche toutes les valeurs.
- Dans le panneau, permettre de définir une clarté minimale et maximale sur une jauge à deux poignées et cinq crans. Les deux bornes sont inclusives et le minimum reste inférieur ou égal au maximum. La plage de 1 à 5 correspond à toutes les valeurs.
- Afficher le filtre de **tag** dans une ligne repliable du panneau. L’alimenter via `listTags` avec une option **Tous** et les tags associés à au moins un rêve, par ordre alphabétique, indépendamment des résultats affichés.
- Combiner la recherche et tous les filtres actifs par un **ET logique**. Si aucun rêve ne correspond, afficher **0 résultat** et proposer **Réinitialiser la recherche**. Cette action efface le texte, réinitialise tous les filtres et recharge le Journal complet.

## 5. Exigences techniques et qualité

- Conserver le socle React Native, TypeScript, Expo SDK 58 et Expo Router. Placer l’écran dynamique dans `src/app/dream/[id].tsx` et le déclarer dans la pile racine avec le titre « Modifier le rêve ». Garder les composants, les types et l’accès aux données en dehors de `src/app/`.
- Ouvrir la base au démarrage via `SQLiteProvider`, appliquer les migrations selon `PRAGMA user_version` et récupérer la connexion avec `useSQLiteContext()` dans les écrans concernés.
- Centraliser les requêtes applicatives dans `src/data/dream-repository.ts`. Paramétrer les valeurs des requêtes. Le module `src/data/database.ts` porte le schéma et ses migrations.
- Regrouper la création et, séparément, la modification d’un rêve et de ses associations de tags dans une transaction. Mettre à jour le texte normalisé de recherche lors de ces opérations.
- Filtrer par tag via son identifiant (`tagId`) dans la table de liaison, en conservant l’affichage de tous les tags des rêves retournés.
- Utiliser des types explicites et commenter le rôle des fichiers, les fonctions du repository et les passages complexes. Les commandes `npx tsc --noEmit` et `npx expo lint` doivent réussir.
- Assurer la lisibilité en modes clair et sombre. Donner des retours compréhensibles pendant les opérations et en cas d’erreur.
- Vérifier chaque fonctionnalité obligatoire dans Expo Go sur un appareil réel. Toute dépendance ajoutée doit être compatible avec Expo Go et être installée via `npx expo install`.

### Rendu graphique et animations

Le projet utilise **React Native SVG** (`react-native-svg`) pour dessiner le ciel, les pictogrammes et les graphiques. **React Native Reanimated** (`react-native-reanimated`) anime les nuages, les étoiles et les transitions des graphiques dans l’onglet **Statistiques**. Pendant la lecture SQLite, les graphiques de la dernière période chargée restent visibles. Le tracé se met à jour par un fondu et les barres et l’anneau évoluent progressivement.

**React Native Skia** (`@shopify/react-native-skia`) est une bibliothèque de rendu 2D pour React Native qui prend en charge les formes, les tracés et leur animation avec Reanimated. Son intégration est envisagée pour faire évoluer le rendu du ciel et des graphiques. Les références techniques sont la [documentation Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/skia/) et le [guide de Shopify](https://shopify.engineering/getting-started-with-react-native-skia).

### Schéma de la base

| Table | Rôle et contraintes |
| --- | --- |
| `dreams` | Un rêve par ligne. Clé primaire `id`. Contient le récit, la date du rêve, le type, la tonalité, la clarté, les personnages sous forme de tableau JSON, le texte normalisé de recherche et les dates de création et de modification. |
| `tags` | Un tag par ligne. Clé primaire `id`, libellé affiché `label` et libellé normalisé `normalized` soumis à une contrainte d’unicité. |
| `dream_tags` | Relation plusieurs-à-plusieurs entre les rêves et les tags. Clé primaire composée de `dream_id` et `tag_id`. La suppression d’un rêve supprime ses liaisons en cascade. |

## 6. Recette fonctionnelle

| Réf. | Vérification | Résultat attendu |
| --- | --- | --- |
| F01 | À partir d’une base neuve, saisir un rêve valide, ouvrir le Journal, fermer l’application puis la relancer. | Le rêve s’affiche immédiatement et reste présent après la relance. |
| F01 | Tenter d’enregistrer un récit vide ou un rêve avec moins de deux tags distincts. | Un message indique le champ à corriger et aucun rêve n’est créé. |
| F01 | Créer deux rêves avec deux tags chacun, dont « Vol » sur l’un et « VOL » sur l’autre. Vérifier la base. | Un seul tag normalisé `vol` est relié aux deux rêves. |
| F02 | Ouvrir un rêve depuis le Journal. Changer sa date et son récit, ajouter un tag et en retirer un autre. | Tous les champs s’ouvrent préremplis. Au retour, le Journal et la recherche reflètent les nouvelles valeurs. |
| F03 | Appuyer sur la corbeille depuis le Journal, annuler, puis recommencer et confirmer depuis l’écran de modification. | La fenêtre identifie le rêve. L’annulation le conserve. Après confirmation, le rêve et ses liaisons sont supprimés. |
| F04 | Saisir tour à tour un terme propre au récit, à un personnage et à un tag. Tester « LYCEE » pour « lycée », puis une recherche de deux mots. | Chaque champ peut fournir un résultat. La casse et les accents sont ignorés et les deux mots doivent correspondre. |
| F04 | Ouvrir le panneau, combiner type et tonalité, puis régler la jauge de 2 à 4 en gardant un mot-clé et un tag actifs. | Les critères se combinent à chaque changement. Les rêves de clarté 2 et 4 sont inclus s’ils correspondent aux autres critères. |
| F04 | Saisir une recherche sans correspondance, puis choisir **Réinitialiser la recherche**. | Le Journal affiche **0 résultat**. La réinitialisation vide la barre, remet les sélecteurs à leur valeur par défaut et rétablit la plage de 1 à 5. |
| F04 | Retirer d’un rêve un tag qui n’est utilisé par aucun autre rêve, puis rouvrir le sélecteur. | Le tag n’est plus proposé. Les tags encore utilisés restent disponibles. |
| Qualité | Relire les écrans et le repository. Exécuter le lint et le contrôle TypeScript. Parcourir les fonctions obligatoires sur appareil réel en modes clair et sombre et vérifier la confirmation sur le web. | Le SQL est isolé dans la couche de données. Les commandes réussissent et les parcours restent utilisables. |

## 7. Livrables et modalités de rendu

- **Dépôt Git** GitHub ou GitLab, public ou partagé avec l’enseignant, avec un historique de commits régulier et explicite. Le dossier `node_modules/` doit être exclu. Après clonage, `npm install` puis `npx expo start` doivent suffire pour lancer l’application.
- **Rapport technique** dans le `README.md` à la racine. Il présente les prérequis, les commandes de lancement, l’organisation du code, le schéma SQLite, les fonctionnalités réalisées, les choix et leurs justifications, les difficultés rencontrées et les bonus réalisés.
- **Captures d’écran** dans `docs/captures/`, intégrées au README. Elles montrent le formulaire, le Journal, les filtres, la modification, la suppression, les deux thèmes et chaque bonus réalisé.
- **Envoi par e-mail** à `julien.couraud@reseau-cd.net`, avec pour objet `[B2DEV - DevMobile] NOM Prénom` et le lien du dépôt dans le message.
- **Date limite** à confirmer auprès de l’enseignant. Le champ est vide dans la consigne.

## 8. Barème

| Critère | Points |
| --- | ---: |
| Stockage SQLite | 3 |
| Modification et suppression | 4 |
| Recherche et filtres | 3 |
| Qualité du code et historique Git | 3 |
| Interface et expérience utilisateur | 2 |
| Rapport technique | 2 |
| Bonus | 3 |
| **Total** | **20** |

Les fonctionnalités impossibles à tester à cause d’un échec du lancement ne rapportent aucun point.

## 9. Bonus et pistes d’évolution

Le projet comprend deux bonus à présenter dans le README. Les **Statistiques** couvrent les 30 derniers jours, les 60 derniers jours ou tout l’historique. Elles affichent la clarté moyenne et son évolution, les répartitions par type et tonalité, les tags fréquents et la fréquence mensuelle des rêves lucides. Le bonus **Interface et ergonomie** s’appuie sur les maquettes, la fenêtre de lecture et les retours visuels.

| Bonus proposé | Résultat attendu si retenu |
| --- | --- |
| Rappels | Notification locale quotidienne à une heure réglable. |
| Export et partage | Export d’un rêve ou de l’ensemble du journal pour sauvegarde ou partage. |
| API publique | Ajout d’une donnée externe à un rêve, avec attribution à la source lorsque la licence l’exige. |
| Évolution du modèle | Ajout d’un champ par migration, avec conservation des données déjà enregistrées. |

Un bonus complet et soigné rapporte jusqu’à 1,5 point. Obtenir les trois points de bonus suppose au moins deux réalisations abouties, chacune présentée dans le README.
