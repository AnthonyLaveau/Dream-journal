// src/data/dream-repository.ts
// Toutes les opérations sur les rêves : création, lecture, modification,
// suppression et recherche. Les écrans n'écrivent jamais de SQL eux-mêmes.

import { randomUUID } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";

import { normalizeLabel } from "@/lib/text";
import type { Dream, DreamInput, DreamType, Tag, Tone } from "@/types/dream";

const pendingWrites = new WeakMap<SQLiteDatabase, Promise<unknown>>();

/** Évite que deux écritures se mêlent dans une transaction sur la même connexion. */
function queueWrite<T>(db: SQLiteDatabase, write: () => Promise<T>): Promise<T> {
  const previous = pendingWrites.get(db) ?? Promise.resolve();
  const result = previous.then(write, write);
  pendingWrites.set(db, result);
  return result;
}

/** Critères de recherche ; un critère absent n'est pas filtré. */
export type DreamFilters = {
  query?: string; // mots-clés : cherchés dans le récit, les personnages et les tags
  type?: DreamType;
  tone?: Tone;
  types?: DreamType[];
  tones?: Tone[];
  tagId?: string;
  minClarity?: number;
  maxClarity?: number;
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

/** Convertit une ligne SQL et les champs JSON en rêve utilisable par les écrans. */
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
      .sort((a, b) => a.label.localeCompare(b.label, "fr")),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Texte « à plat » utilisé par la recherche par mots-clés. */
function buildSearchText(input: DreamInput): string {
  return normalizeLabel(
    [input.text, ...input.characters, ...input.tags].join(" "),
  );
}

/**
 * Retrouve ou crée chaque tag. La colonne `normalized` est UNIQUE :
 * c'est la base de données qui garantit qu'un même tag n'existe qu'une fois.
 */
async function findOrCreateTags(
  db: SQLiteDatabase,
  labels: string[],
): Promise<Tag[]> {
  const tags: Tag[] = [];
  for (const label of labels) {
    const normalized = normalizeLabel(label);
    if (!normalized) continue;

    // INSERT … ON CONFLICT DO NOTHING : n'insère que si le tag n'existe pas encore
    await db.runAsync(
      "INSERT INTO tags (id, label, normalized) VALUES (?, ?, ?) ON CONFLICT(normalized) DO NOTHING",
      randomUUID(),
      label.trim(),
      normalized,
    );
    const tag = await db.getFirstAsync<Tag>(
      "SELECT id, label FROM tags WHERE normalized = ?",
      normalized,
    );
    if (tag && !tags.some((t) => t.id === tag.id)) tags.push(tag);
  }
  return tags;
}

/** Remplace les liaisons d’un rêve avec ses tags normalisés. */
async function linkTags(
  db: SQLiteDatabase,
  dreamId: string,
  labels: string[],
): Promise<void> {
  await db.runAsync("DELETE FROM dream_tags WHERE dream_id = ?", dreamId);
  for (const tag of await findOrCreateTags(db, labels)) {
    await db.runAsync(
      "INSERT INTO dream_tags (dream_id, tag_id) VALUES (?, ?)",
      dreamId,
      tag.id,
    );
  }
}

const SELECT_DREAMS = `
  SELECT d.*,
         json_group_array(json_object('id', t.id, 'label', t.label)) AS tags
  FROM dreams d
  LEFT JOIN dream_tags dt ON dt.dream_id = d.id
  LEFT JOIN tags t ON t.id = dt.tag_id`;

/** Recherche les rêves selon les filtres, du plus récent au plus ancien. */
export async function searchDreams(
  db: SQLiteDatabase,
  filters: DreamFilters = {},
): Promise<Dream[]> {
  const where: string[] = [];
  const params: (string | number)[] = [];

  // instr cherche chaque mot littéralement, y compris les caractères « % » et « _ ».
  const words = (filters.query ?? "").split(/\s+/).map(normalizeLabel).filter(Boolean);
  for (const word of words) {
    where.push("instr(d.search_text, ?) > 0");
    params.push(word);
  }
  const types = filters.types ?? (filters.type ? [filters.type] : []);
  if (types.length) {
    where.push(`d.type IN (${types.map(() => "?").join(", ")})`);
    params.push(...types);
  }
  const tones = filters.tones ?? (filters.tone ? [filters.tone] : []);
  if (tones.length) {
    where.push(`d.tone IN (${tones.map(() => "?").join(", ")})`);
    params.push(...tones);
  }
  if (filters.tagId) {
    // Filtrer via la liaison laisse le LEFT JOIN récupérer tous les tags à afficher.
    where.push("d.id IN (SELECT dream_id FROM dream_tags WHERE tag_id = ?)");
    params.push(filters.tagId);
  }
  if (filters.minClarity !== undefined) {
    where.push("d.clarity >= ?");
    params.push(filters.minClarity);
  }
  if (filters.maxClarity !== undefined) {
    where.push("d.clarity <= ?");
    params.push(filters.maxClarity);
  }

  const sql = `${SELECT_DREAMS}
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    GROUP BY d.id
    ORDER BY d.dream_date DESC, d.created_at DESC`;

  const rows = await db.getAllAsync<DreamRow>(sql, params);
  return rows.map(rowToDream);
}

/** Renvoie les tags associés à au moins un rêve, triés par libellé. */
export async function listTags(db: SQLiteDatabase): Promise<Tag[]> {
  const tags = await db.getAllAsync<Tag>(`
    SELECT t.id, t.label
    FROM tags t
    WHERE EXISTS (SELECT 1 FROM dream_tags dt WHERE dt.tag_id = t.id)
  `);
  return tags.sort((a, b) => a.label.localeCompare(b.label, "fr"));
}

/** Compte les rêves du journal indépendamment des filtres actifs. */
export async function countDreams(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ total: number }>("SELECT COUNT(*) AS total FROM dreams");
  return row?.total ?? 0;
}

export type StatisticsPeriod = 30 | 60 | "all";

export type DreamStatistics = {
  total: number;
  averageClarity: number | null;
  lucidCount: number;
  types: { value: DreamType; count: number }[];
  tones: { value: Tone; count: number }[];
  tags: (Tag & { count: number })[];
  days: { date: string; clarity: number; count: number; lucidCount: number }[];
};

/** Calcule les indicateurs et les séries sur la même période, dans une seule lecture SQLite. */
export async function getDreamStatistics(
  db: SQLiteDatabase,
  period: StatisticsPeriod,
): Promise<DreamStatistics> {
  const cutoff = new Date();
  // Inclut aujourd’hui et commence à minuit local pour respecter la date du rêve.
  if (period !== "all") {
    cutoff.setDate(cutoff.getDate() - period + 1);
    cutoff.setHours(0, 0, 0, 0);
  }
  const from = period === "all" ? null : cutoff.toISOString();
  type StatisticsRow = Pick<DreamStatistics, "total" | "averageClarity" | "lucidCount"> & {
    types: string;
    tones: string;
    tags: string;
    days: string;
  };
  const row = await db.getFirstAsync<StatisticsRow>(
    `WITH period AS (
       SELECT id, DATE(dream_date, 'localtime') AS day, type, tone, clarity
       FROM dreams
       WHERE ? IS NULL OR dream_date >= ?
     )
     SELECT
       (SELECT COUNT(*) FROM period) AS total,
       (SELECT AVG(clarity) FROM period) AS averageClarity,
       (SELECT COUNT(*) FROM period WHERE type = 'lucide') AS lucidCount,
       (SELECT json_group_array(json_object('value', type, 'count', count))
        FROM (SELECT type, COUNT(*) AS count FROM period GROUP BY type)) AS types,
       (SELECT json_group_array(json_object('value', tone, 'count', count))
        FROM (SELECT tone, COUNT(*) AS count FROM period GROUP BY tone)) AS tones,
       (SELECT json_group_array(json_object('id', id, 'label', label, 'count', count))
        FROM (
          SELECT t.id, t.label, COUNT(*) AS count
          FROM period p
          JOIN dream_tags dt ON dt.dream_id = p.id
          JOIN tags t ON t.id = dt.tag_id
          GROUP BY t.id
          ORDER BY count DESC, t.normalized
          LIMIT 6
        )) AS tags,
       (SELECT json_group_array(json_object('date', day, 'clarity', clarity, 'count', count, 'lucidCount', lucid))
        FROM (
          SELECT day, AVG(clarity) AS clarity, COUNT(*) AS count, SUM(type = 'lucide') AS lucid
          FROM period GROUP BY day ORDER BY day
        )) AS days`,
    from,
    from,
  );
  if (!row) throw new Error("Impossible de calculer les statistiques du journal.");
  return {
    total: row.total,
    averageClarity: row.averageClarity,
    lucidCount: row.lucidCount,
    types: JSON.parse(row.types) as DreamStatistics["types"],
    tones: JSON.parse(row.tones) as DreamStatistics["tones"],
    tags: JSON.parse(row.tags) as DreamStatistics["tags"],
    days: JSON.parse(row.days) as DreamStatistics["days"],
  };
}

/** Charge un rêve et ses tags par identifiant. */
export async function getDream(
  db: SQLiteDatabase,
  id: string,
): Promise<Dream | null> {
  const row = await db.getFirstAsync<DreamRow>(
    `${SELECT_DREAMS} WHERE d.id = ? GROUP BY d.id`,
    id,
  );
  return row ? rowToDream(row) : null;
}

/** Enregistre un nouveau rêve avec ses tags et renvoie son identifiant. */
export async function createDream(
  db: SQLiteDatabase,
  input: DreamInput,
): Promise<string> {
  const id = randomUUID();
  const now = new Date().toISOString();
  // Transaction : soit tout est enregistré (rêve + tags), soit rien.
  await queueWrite(db, () => db.withTransactionAsync(async () => {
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
  }));
  return id;
}

/** Modifie un rêve, son texte de recherche et ses liaisons de tags en une transaction. */
export function updateDream(
  db: SQLiteDatabase,
  id: string,
  input: DreamInput,
): Promise<void> {
  return queueWrite(db, () => db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `UPDATE dreams
       SET text = ?, dream_date = ?, type = ?, tone = ?, clarity = ?,
           characters = ?, search_text = ?, updated_at = ?
       WHERE id = ?`,
      input.text,
      input.dreamDate,
      input.type,
      input.tone,
      input.clarity,
      JSON.stringify(input.characters),
      buildSearchText(input),
      new Date().toISOString(),
      id,
    );
    if (result.changes === 0) throw new Error("Ce rêve n’existe plus.");
    await linkTags(db, id, input.tags);
  }));
}

/** Supprime le rêve. SQLite supprime ses liaisons de tags en cascade. */
export function deleteDream(db: SQLiteDatabase, id: string): Promise<void> {
  return queueWrite(db, async () => {
    await db.runAsync("DELETE FROM dreams WHERE id = ?", id);
  });
}

/** Prépare les valeurs du formulaire à partir d’un rêve enregistré. */
export function dreamToInput(dream: Dream): DreamInput {
  return {
    text: dream.text,
    dreamDate: dream.dreamDate,
    type: dream.type,
    tone: dream.tone,
    clarity: dream.clarity,
    characters: [...dream.characters],
    tags: dream.tags.map((tag) => tag.label),
  };
}
