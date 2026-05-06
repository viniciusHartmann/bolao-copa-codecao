-- =============================================================
-- Bolão Copa do Mundo — SQLite (banco em arquivo local)
-- Executado automaticamente ao iniciar o servidor.
-- =============================================================

-- Usuários
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  nickname    TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Grupos
CREATE TABLE IF NOT EXISTS groups (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  code        TEXT NOT NULL UNIQUE,
  owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Membros dos grupos
CREATE TABLE IF NOT EXISTS group_members (
  id               TEXT PRIMARY KEY,
  user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  group_id         TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  total_points     INTEGER NOT NULL DEFAULT 0,
  used_double_card INTEGER NOT NULL DEFAULT 0,
  used_pass_card   INTEGER NOT NULL DEFAULT 0,
  used_follow_card INTEGER NOT NULL DEFAULT 0,
  joined_at        TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, group_id)
);

-- Partidas
CREATE TABLE IF NOT EXISTS matches (
  id         TEXT PRIMARY KEY,
  team1      TEXT NOT NULL,
  team2      TEXT NOT NULL,
  flag1      TEXT,
  flag2      TEXT,
  match_date TEXT NOT NULL,
  stage      TEXT NOT NULL DEFAULT 'Fase de grupos',
  result     TEXT CHECK (result IN ('TEAM1', 'TEAM2', 'DRAW')),
  status     TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'IN_PROGRESS', 'FINISHED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Apostas
CREATE TABLE IF NOT EXISTS bets (
  id             TEXT PRIMARY KEY,
  user_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_id       TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  group_id       TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  prediction     TEXT NOT NULL CHECK (prediction IN ('TEAM1', 'TEAM2', 'DRAW')),
  special_card   TEXT CHECK (special_card IN ('DOUBLE', 'PASS', 'FOLLOW')),
  follow_user_id TEXT REFERENCES users(id),
  points         INTEGER,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, match_id, group_id)
);

-- Índices úteis
CREATE INDEX IF NOT EXISTS idx_bets_match_group   ON bets (match_id, group_id);
CREATE INDEX IF NOT EXISTS idx_bets_user          ON bets (user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user ON group_members (user_id);
