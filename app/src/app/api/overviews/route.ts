import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { findAll, insert } from '@/lib/db';
import type { CourseOverview, OverviewUpsertInput } from '@/features/overview/types';

export async function GET() {
  return NextResponse.json({ data: findAll<CourseOverview>('overviews') });
}

export async function POST(req: NextRequest) {
  const body: OverviewUpsertInput = await req.json();
  const now = new Date().toISOString();
  const item: CourseOverview = { ...body, id: uuidv4(), created_at: now, updated_at: now };
  return NextResponse.json({ data: insert('overviews', item) }, { status: 201 });
}
