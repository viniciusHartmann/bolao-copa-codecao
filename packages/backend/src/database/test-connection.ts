import { sqlite } from './db';

function testConnection() {
  console.log('Testando banco SQLite...');
  try {
    const row = sqlite.prepare("SELECT datetime('now') AS now, sqlite_version() AS version").get() as any;
    console.log('✅ Banco SQLite funcionando!');
    console.log(`   Hora    : ${row.now}`);
    console.log(`   Versão  : SQLite ${row.version}`);

    const tables = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
      .all() as { name: string }[];
    console.log(`   Tabelas : ${tables.map((t) => t.name).join(', ') || '(nenhuma)'}`);
  } catch (err) {
    console.error('❌ Falha:', (err as Error).message);
  }
}

testConnection();
