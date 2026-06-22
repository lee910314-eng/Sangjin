import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { findAll, insert } from '@/lib/db';
import type { DiaryEntry } from '@/features/diary/types';

export async function GET() {
  const entries = findAll<DiaryEntry>('diary');
  const sorted = [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { date, title, content, mood } = body;

  if (!date || !content) {
    return NextResponse.json({ error: '날짜와 내용은 필수입니다.' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const entry: DiaryEntry = {
    id: uuidv4(),
    date,
    title: title || '',
    content,
    mood: mood || 'neutral',
    createdAt: now,
    updatedAt: now,
  };

  insert('diary', entry);
  return NextResponse.json(entry, { status: 201 });
}
