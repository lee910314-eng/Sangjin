import { NextRequest, NextResponse } from 'next/server';
import { findById, update, remove } from '@/lib/db';
import type { Course, CourseUpdateInput } from '@/features/timeline/types';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const course = findById<Course>('courses', id);
  if (!course) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ data: course });
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body: CourseUpdateInput = await request.json();

  const updated = update<Course>('courses', id, {
    ...body,
    updated_at: new Date().toISOString(),
  });

  if (!updated) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ data: updated });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const deleted = remove('courses', id);
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ data: { id } });
}
