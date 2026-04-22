import { NextRequest, NextResponse } from 'next/server';
import { update, remove } from '@/lib/db';
import type { Participant } from '@/features/result/types';

type P = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: P) {
  const { id } = await params;
  const body = await req.json();
  const updated = update<Participant>('participants', id, body);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data: updated });
}

export async function DELETE(_req: NextRequest, { params }: P) {
  const { id } = await params;
  if (!remove('participants', id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data: { id } });
}
