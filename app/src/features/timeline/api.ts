import type { Course, CourseCreateInput, CourseUpdateInput, Domain } from './types';

const BASE = '/api/courses';

export async function fetchCourses(domain?: Domain): Promise<Course[]> {
  const url = domain ? `${BASE}?domain=${encodeURIComponent(domain)}` : BASE;
  const res = await fetch(url);
  if (!res.ok) throw new Error('과정 목록 조회 실패');
  const json = await res.json();
  return json.data;
}

export async function fetchCourse(id: string): Promise<Course> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error('과정 조회 실패');
  const json = await res.json();
  return json.data;
}

export async function createCourse(input: CourseCreateInput): Promise<Course> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('과정 생성 실패');
  const json = await res.json();
  return json.data;
}

export async function updateCourse(id: string, input: CourseUpdateInput): Promise<Course> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('과정 수정 실패');
  const json = await res.json();
  return json.data;
}

export async function deleteCourse(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('과정 삭제 실패');
}
