import { NextRequest, NextResponse } from 'next/server';
import { findById, update, remove, findAll } from '@/lib/db';
import type { CourseOverview, OverviewUpsertInput } from '@/features/overview/types';

type P = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: P) {
  const { id } = await params;
  // id can be overview id OR course_id
  const all = findAll<CourseOverview>('overviews');
  const item = all.find((o) => o.id === id || o.course_id === id);
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data: item });
}

export async function PUT(req: NextRequest, { params }: P) {
  const { id } = await params;
  const body: OverviewUpsertInput = await req.json();
  const updated = update<CourseOverview>('overviews', id, { ...body, updated_at: new Date().toISOString() });
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data: updated });
}

export async function DELETE(_req: NextRequest, { params }: P) {
  const { id } = await params;
  if (!remove('overviews', id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data: { id } });
}
