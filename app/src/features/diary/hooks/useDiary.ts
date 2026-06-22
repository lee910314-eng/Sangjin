'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchEntries, createEntry, updateEntry, deleteEntry } from '../api';
import type { DiaryEntry } from '../types';

export function useDiaryEntries() {
  return useQuery({
    queryKey: ['diary'],
    queryFn: fetchEntries,
  });
}

export function useCreateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createEntry,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['diary'] }),
  });
}

export function useUpdateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Pick<DiaryEntry, 'title' | 'content' | 'mood'>> }) =>
      updateEntry(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['diary'] }),
  });
}

export function useDeleteEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteEntry,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['diary'] }),
  });
}
