import { NextRequest, NextResponse } from 'next/server';
import { findById, update, remove } from '@/lib/db';
import type { DiaryEntry } from '@/features/diary/types';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = findById<DiaryEntry>('diary', id);
  if (!entry) return NextResponse.json({ error: '일기를 찾을 수 없습니다.' }, { status: 404 });
  return NextResponse.json(entry);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const updated = update<DiaryEntry>('diary', id, {
    ...body,
    updatedAt: new Date().toISOString(),
  });
  if (!updated) return NextResponse.json({ error: '일기를 찾을 수 없습니다.' }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = remove('diary', id);
  if (!ok) return NextResponse.json({ error: '일기를 찾을 수 없습니다.' }, { status: 404 });
  return NextResponse.json({ success: true });
}
