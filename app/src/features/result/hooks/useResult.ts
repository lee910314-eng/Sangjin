import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ParticipantInput, SurveyInput, KeywordGroup } from '../types';

async function fetchParticipants(courseId: string) {
  const res = await fetch(`/api/participants?course_id=${courseId}`);
  return (await res.json()).data;
}
async function fetchSurveys(courseId: string) {
  const res = await fetch(`/api/surveys?course_id=${courseId}`);
  return (await res.json()).data;
}

export function useParticipants(courseId: string) {
  return useQuery({ queryKey: ['participants', courseId], queryFn: () => fetchParticipants(courseId), enabled: !!courseId });
}
export function useSurveys(courseId: string) {
  return useQuery({ queryKey: ['surveys', courseId], queryFn: () => fetchSurveys(courseId), enabled: !!courseId });
}

export function useAddParticipant(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ParticipantInput) => {
      const res = await fetch('/api/participants', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      return (await res.json()).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['participants', courseId] }),
  });
}

export function useDeleteParticipant(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => fetch(`/api/participants/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['participants', courseId] }),
  });
}

export function useAddSurvey(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: SurveyInput) => {
      const res = await fetch('/api/surveys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      return (await res.json()).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['surveys', courseId] }),
  });
}

export function useAnalyzeKeywords() {
  return useMutation({
    mutationFn: async (comments: string[]): Promise<KeywordGroup> => {
      const res = await fetch('/api/ai/analyze-keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comments }),
      });
      return (await res.json()).data;
    },
  });
}
