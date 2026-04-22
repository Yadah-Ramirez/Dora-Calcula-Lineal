import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function query<T>(text: string, params?: unknown[]): Promise<{ rows: T[] }> {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL no está configurada');
  }
  const client = await pool.connect();
  try {
    const result = await client.query<T>(text, params);
    return result;
  } finally {
    client.release();
  }
}

export async function ensureHistoryTable(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS calculations (
      id SERIAL PRIMARY KEY,
      type VARCHAR(64) NOT NULL,
      summary TEXT NOT NULL,
      detail JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now()
    )`,
  );
}
