import { NextResponse } from 'next/server';
import { ensureHistoryTable, query } from '@/lib/db';

export async function GET() {
  await ensureHistoryTable();
  const result = await query<{ id: number; type: string; summary: string; detail: unknown; created_at: string }>(
    'SELECT id, type, summary, detail, created_at FROM calculations ORDER BY created_at DESC LIMIT 50',
  );
  return NextResponse.json(result.rows);
}

export async function POST(request: Request) {
  const payload = await request.json();
  const { type, summary, detail } = payload;
  if (typeof type !== 'string' || typeof summary !== 'string' || !detail) {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 });
  }
  await ensureHistoryTable();
  await query('INSERT INTO calculations (type, summary, detail) VALUES ($1, $2, $3)', [type, summary, detail]);
  return NextResponse.json({ success: true });
}
