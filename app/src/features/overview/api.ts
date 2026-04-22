import type { CourseOverview, OverviewUpsertInput } from './types';

const BASE = '/api/overviews';

export async function fetchOverviewByCourseId(courseId: string): Promise<CourseOverview | null> {
  const res = await fetch(`${BASE}/${courseId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('개요 조회 실패');
  return (await res.json()).data;
}

export async function createOverview(input: OverviewUpsertInput): Promise<CourseOverview> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('개요 생성 실패');
  return (await res.json()).data;
}

export async function updateOverview(id: string, input: OverviewUpsertInput): Promise<CourseOverview> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('개요 수정 실패');
  return (await res.json()).data;
}
