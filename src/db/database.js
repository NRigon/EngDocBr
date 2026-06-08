import * as SQLite from "expo-sqlite";
import { SEED_OBRAS, TORRES, PAVIMENTOS } from "../config";

// API assíncrona do expo-sqlite (SDK 52+).
let dbPromise = null;

function getDb() {
  if (!dbPromise) dbPromise = SQLite.openDatabaseAsync("obrafoto.db");
  return dbPromise;
}

export async function initDatabase() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS obras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS fotos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      obra TEXT NOT NULL,
      torre TEXT,
      pavimento TEXT,
      ambiente TEXT,
      etapa TEXT,
      legenda TEXT,
      localUri TEXT NOT NULL,
      fileName TEXT,
      driveFileId TEXT,
      driveLink TEXT,
      lat REAL,
      lng REAL,
      createdAt INTEGER NOT NULL,
      synced INTEGER DEFAULT 0
    );
  `);

  // Migração: garante colunas status/torres/pavimentos na tabela obras.
  const cols = await db.getAllAsync("PRAGMA table_info(obras)");
  const names = cols.map((c) => c.name);
  if (!names.includes("status")) await db.execAsync("ALTER TABLE obras ADD COLUMN status TEXT DEFAULT 'Ativa'");
  if (!names.includes("torres")) {
    await db.execAsync("ALTER TABLE obras ADD COLUMN torres TEXT DEFAULT '[]'");
    // backfill: obras que já existiam recebem as listas padrão
    await db.runAsync("UPDATE obras SET torres = ? WHERE torres IS NULL OR torres = '[]'", [JSON.stringify(TORRES)]);
  }
  if (!names.includes("pavimentos")) {
    await db.execAsync("ALTER TABLE obras ADD COLUMN pavimentos TEXT DEFAULT '[]'");
    await db.runAsync("UPDATE obras SET pavimentos = ? WHERE pavimentos IS NULL OR pavimentos = '[]'", [JSON.stringify(PAVIMENTOS)]);
  }

  // Semente de obras (só insere o que não existe), já com listas padrão.
  for (const nome of SEED_OBRAS) {
    await db.runAsync(
      "INSERT OR IGNORE INTO obras (nome, status, torres, pavimentos) VALUES (?, 'Ativa', ?, ?)",
      [nome, JSON.stringify(TORRES), JSON.stringify(PAVIMENTOS)]
    );
  }
}

// -------------------- OBRAS --------------------
function parseObra(row) {
  if (!row) return null;
  const safe = (s, fb) => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : fb; } catch { return fb; } };
  return {
    id: row.id,
    nome: row.nome,
    status: row.status || "Ativa",
    torres: safe(row.torres, []),
    pavimentos: safe(row.pavimentos, []),
  };
}

export async function listObras() {
  const db = await getDb();
  const rows = await db.getAllAsync("SELECT * FROM obras ORDER BY nome");
  return rows.map(parseObra);
}

export async function getObra(nome) {
  const db = await getDb();
  const row = await db.getFirstAsync("SELECT * FROM obras WHERE nome = ?", [nome]);
  return parseObra(row);
}

export async function addObra({ nome, status = "Ativa", torres = [], pavimentos = [] }) {
  const db = await getDb();
  await db.runAsync(
    "INSERT OR IGNORE INTO obras (nome, status, torres, pavimentos) VALUES (?, ?, ?, ?)",
    [nome, status, JSON.stringify(torres), JSON.stringify(pavimentos)]
  );
}

export async function updateObra(nomeOriginal, { nome, status, torres = [], pavimentos = [] }) {
  const db = await getDb();
  await db.runAsync(
    "UPDATE obras SET nome = ?, status = ?, torres = ?, pavimentos = ? WHERE nome = ?",
    [nome, status, JSON.stringify(torres), JSON.stringify(pavimentos), nomeOriginal]
  );
  // mantém as fotos vinculadas se o nome mudou
  if (nome !== nomeOriginal) {
    await db.runAsync("UPDATE fotos SET obra = ? WHERE obra = ?", [nome, nomeOriginal]);
  }
}

export async function deleteObra(nome) {
  const db = await getDb();
  await db.runAsync("DELETE FROM obras WHERE nome = ?", [nome]);
}

// Quantidade de fotos por obra (para exibir e avisar antes de excluir).
export async function countFotosByObra(nome) {
  const db = await getDb();
  const row = await db.getFirstAsync("SELECT COUNT(*) AS c FROM fotos WHERE obra = ?", [nome]);
  return row?.c ?? 0;
}

export async function getFotoById(id) {
  const db = await getDb();
  return db.getFirstAsync("SELECT * FROM fotos WHERE id = ?", [id]);
}

// -------------------- FOTOS --------------------
export async function insertFoto(foto) {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO fotos
      (obra, torre, pavimento, ambiente, etapa, legenda, localUri, fileName, lat, lng, createdAt, synced)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [
      foto.obra,
      foto.torre ?? null,
      foto.pavimento ?? null,
      foto.ambiente ?? null,
      foto.etapa ?? null,
      foto.legenda ?? null,
      foto.localUri,
      foto.fileName ?? null,
      foto.lat ?? null,
      foto.lng ?? null,
      foto.createdAt ?? Date.now(),
    ]
  );
  return result.lastInsertRowId;
}

export async function markSynced(id, driveFileId, driveLink) {
  const db = await getDb();
  await db.runAsync(
    "UPDATE fotos SET synced = 1, driveFileId = ?, driveLink = ? WHERE id = ?",
    [driveFileId ?? null, driveLink ?? null, id]
  );
}

export async function getPendingFotos() {
  const db = await getDb();
  return db.getAllAsync("SELECT * FROM fotos WHERE synced = 0 ORDER BY createdAt");
}

export async function countPending() {
  const db = await getDb();
  const row = await db.getFirstAsync("SELECT COUNT(*) AS c FROM fotos WHERE synced = 0");
  return row?.c ?? 0;
}

// Busca com filtros opcionais. `filters` aceita: obra, torre, pavimento, etapa,
// palavra (texto na legenda), desde/ate (timestamps), period ('today'|'week'|'month').
export async function queryFotos(filters = {}) {
  const db = await getDb();
  const where = [];
  const params = [];

  if (filters.obra) { where.push("obra = ?"); params.push(filters.obra); }
  if (filters.torre) { where.push("torre = ?"); params.push(filters.torre); }
  if (filters.pavimento) { where.push("pavimento = ?"); params.push(filters.pavimento); }
  if (filters.etapa) { where.push("etapa = ?"); params.push(filters.etapa); }
  if (filters.palavra) {
    where.push("(legenda LIKE ? OR etapa LIKE ?)");
    params.push(`%${filters.palavra}%`, `%${filters.palavra}%`);
  }
  if (filters.desde) { where.push("createdAt >= ?"); params.push(filters.desde); }
  if (filters.ate) { where.push("createdAt <= ?"); params.push(filters.ate); }

  if (filters.period) {
    const now = new Date();
    let start;
    if (filters.period === "today") {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    } else if (filters.period === "week") {
      start = now.getTime() - 7 * 86400000;
    } else if (filters.period === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    }
    if (start) { where.push("createdAt >= ?"); params.push(start); }
  }

  const sql =
    "SELECT * FROM fotos" +
    (where.length ? ` WHERE ${where.join(" AND ")}` : "") +
    " ORDER BY createdAt DESC";
  return db.getAllAsync(sql, params);
}

export async function deleteFoto(id) {
  const db = await getDb();
  await db.runAsync("DELETE FROM fotos WHERE id = ?", [id]);
}

// -------------------- PASTAS (Obra / Dia) --------------------
// Lista as pastas (uma por obra+dia) com contagem total e quantas já foram
// compartilhadas. `synced=1` agora significa "já compartilhada".
export async function listFolders() {
  const db = await getDb();
  return db.getAllAsync(`
    SELECT
      obra,
      strftime('%Y-%m-%d', createdAt / 1000, 'unixepoch', 'localtime') AS dia,
      COUNT(*) AS total,
      SUM(CASE WHEN synced = 1 THEN 1 ELSE 0 END) AS compartilhadas,
      MAX(createdAt) AS lastAt
    FROM fotos
    GROUP BY obra, dia
    ORDER BY dia DESC, obra ASC
  `);
}

// Fotos de uma pasta específica (obra + dia AAAA-MM-DD).
export async function getFotosOfFolder(obra, dia) {
  const db = await getDb();
  return db.getAllAsync(
    `SELECT * FROM fotos
      WHERE obra = ?
        AND strftime('%Y-%m-%d', createdAt / 1000, 'unixepoch', 'localtime') = ?
      ORDER BY createdAt`,
    [obra, dia]
  );
}

// Marca um conjunto de fotos como já compartilhadas.
export async function markFotosShared(ids) {
  const db = await getDb();
  if (!ids || ids.length === 0) return;
  const placeholders = ids.map(() => "?").join(",");
  await db.runAsync(`UPDATE fotos SET synced = 1 WHERE id IN (${placeholders})`, ids);
}
