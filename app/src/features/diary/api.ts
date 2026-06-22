import { DiaryEntry } from './types';

export async function fetchEntries(): Promise<DiaryEntry[]> {
  const res = await fetch('/api/diary');
  if (!res.ok) throw new Error('일기 목록을 불러오지 못했습니다.');
  return res.json();
}

export async function fetchEntry(id: string): Promise<DiaryEntry> {
  const res = await fetch(`/api/diary/${id}`);
  if (!res.ok) throw new Error('일기를 불러오지 못했습니다.');
  return res.json();
}

export async function createEntry(
  data: Pick<DiaryEntry, 'date' | 'title' | 'content' | 'mood'>
): Promise<DiaryEntry> {
  const res = await fetch('/api/diary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('일기를 저장하지 못했습니다.');
  return res.json();
}

export async function updateEntry(
  id: string,
  data: Partial<Pick<DiaryEntry, 'title' | 'content' | 'mood'>>
): Promise<DiaryEntry> {
  const res = await fetch(`/api/diary/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('일기를 수정하지 못했습니다.');
  return res.json();
}

export async function deleteEntry(id: string): Promise<void> {
  const res = await fetch(`/api/diary/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('일기를 삭제하지 못했습니다.');
}
