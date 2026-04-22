import { useState, useCallback } from 'react';
import type { TimelineView, Domain, TimelineFilter } from '../types';
import { ALL_DOMAINS } from '../types';

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useTimelineView() {
  const [filter, setFilter] = useState<TimelineFilter>({
    domains: [...ALL_DOMAINS],
    view: 'annual',
    referenceDate: todayString(),
  });

  const setView = useCallback((view: TimelineView) => {
    setFilter((prev) => ({ ...prev, view }));
  }, []);

  const setReferenceDate = useCallback((date: string) => {
    setFilter((prev) => ({ ...prev, referenceDate: date }));
  }, []);

  const toggleDomain = useCallback((domain: Domain) => {
    setFilter((prev) => {
      const active = prev.domains.includes(domain)
        ? prev.domains.filter((d) => d !== domain)
        : [...prev.domains, domain];
      return { ...prev, domains: active };
    });
  }, []);

  const resetDomains = useCallback(() => {
    setFilter((prev) => ({ ...prev, domains: [...ALL_DOMAINS] }));
  }, []);

  return { filter, setView, setReferenceDate, toggleDomain, resetDomains };
}
