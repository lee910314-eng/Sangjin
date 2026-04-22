import { useQuery } from '@tanstack/react-query';
import { fetchCourses } from '../api';
import type { Domain } from '../types';

export function useCourses(domain?: Domain) {
  return useQuery({
    queryKey: ['courses', domain ?? 'all'],
    queryFn: () => fetchCourses(domain),
  });
}
