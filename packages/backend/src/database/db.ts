import BetterSqlite3 from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '..', '..', 'bolao.db');

export const sqlite = new BetterSqlite3(DB_PATH);

sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

// Cria tabelas automaticamente na primeira execução
const sqlPath = path.join(__dirname, '..', '..', 'sql', 'create_tables.sql');
if (fs.existsSync(sqlPath)) {
  const schema = fs.readFileSync(sqlPath, 'utf-8');
  sqlite.exec(schema);
  console.log('[DB] Tabelas verificadas/criadas. Banco:', DB_PATH);
}

// Seed: insere partidas da fase de grupos se não existirem
const matchCount = sqlite.prepare('SELECT COUNT(*) AS cnt FROM matches WHERE stage = ?').get('Fase de Grupos') as { cnt: number };
if (matchCount.cnt === 0) {
  const seedPath = path.join(__dirname, '..', '..', 'sql', 'seed_group_stage.sql');
  if (fs.existsSync(seedPath)) {
    const seed = fs.readFileSync(seedPath, 'utf-8');
    sqlite.exec(seed);
    console.log('[DB] Seed: partidas da fase de grupos inseridas.');
  }
}

/** Converte placeholders PostgreSQL ($1, $2...) para SQLite (?) e expande params para repetições */
function toPositional(sql: string, params: any[]): { sql: string; expandedParams: any[] } {
  const expandedParams: any[] = [];
  const converted = sql.replace(/\$(\d+)/g, (_match, num) => {
    const idx = parseInt(num, 10) - 1; // $1 -> index 0
    expandedParams.push(params[idx]);
    return '?';
  });
  return { sql: converted, expandedParams };
}

type QueryResult<T = any> = { rows: T[]; rowCount: number };

/**
 * Interface compatível com o padrão pg: db.query(sql, params)
 * Retorna Promise para manter a assinatura async dos controllers.
 */
const db = {
  query: <T = any>(text: string, params: any[] = []): Promise<QueryResult<T>> => {
    const { sql, expandedParams } = toPositional(text, params);
    try {
      const stmt = sqlite.prepare(sql);
      const isRead = /^\s*(SELECT|WITH)/i.test(sql.trim()) || /\bRETURNING\b/i.test(sql);
      if (isRead) {
        const rows = stmt.all(...expandedParams) as T[];
        return Promise.resolve({ rows, rowCount: rows.length });
      }
      const info = stmt.run(...expandedParams);
      return Promise.resolve({ rows: [], rowCount: info.changes });
    } catch (err) {
      return Promise.reject(err);
    }
  },
};

export default db;
