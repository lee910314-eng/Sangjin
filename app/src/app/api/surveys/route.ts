import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { findAll, insert } from '@/lib/db';
import type { Survey, SurveyInput } from '@/features/result/types';

export async function GET(req: NextRequest) {
  const courseId = new URL(req.url).searchParams.get('course_id');
  let data = findAll<Survey>('surveys');
  if (courseId) data = data.filter((s) => s.course_id === courseId);
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const body: SurveyInput = await req.json();
  const item: Survey = { ...body, id: uuidv4(), created_at: new Date().toISOString() };
  return NextResponse.json({ data: insert('surveys', item) }, { status: 201 });
}
