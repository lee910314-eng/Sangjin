import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { findAll, insert } from '@/lib/db';
import type { Participant, ParticipantInput } from '@/features/result/types';

export async function GET(req: NextRequest) {
  const courseId = new URL(req.url).searchParams.get('course_id');
  let data = findAll<Participant>('participants');
  if (courseId) data = data.filter((p) => p.course_id === courseId);
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const body: ParticipantInput = await req.json();
  const item: Participant = { ...body, id: uuidv4(), created_at: new Date().toISOString() };
  return NextResponse.json({ data: insert('participants', item) }, { status: 201 });
}
