import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchOverviewByCourseId, createOverview, updateOverview } from '../api';
import type { OverviewUpsertInput } from '../types';

export function useOverview(courseId: string) {
  return useQuery({
    queryKey: ['overview', courseId],
    queryFn: () => fetchOverviewByCourseId(courseId),
    enabled: !!courseId,
  });
}

export function useUpsertOverview(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: OverviewUpsertInput }) => {
      if (id) return updateOverview(id, input);
      return createOverview(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['overview', courseId] }),
  });
}
