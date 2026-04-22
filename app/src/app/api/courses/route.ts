import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { findAll, insert } from '@/lib/db';
import type { Course, CourseCreateInput } from '@/features/timeline/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain');

  let courses = findAll<Course>('courses');

  if (domain) {
    courses = courses.filter((c) => c.domain === domain);
  }

  return NextResponse.json({ data: courses });
}

export async function POST(request: NextRequest) {
  const body: CourseCreateInput = await request.json();

  const now = new Date().toISOString();
  const course: Course = {
    ...body,
    id: uuidv4(),
    created_at: now,
    updated_at: now,
  };

  const created = insert<Course>('courses', course);
  return NextResponse.json({ data: created }, { status: 201 });
}
