'use client';

import type { Course, Domain, TimelineFilter } from '../types';
import { ALL_DOMAINS } from '../types';
import { getViewRange, getHeaderLabels, getCoursePosition } from '../utils';
import { DomainRow, DOMAIN_LABEL_WIDTH } from './DomainRow';

interface Props {
  courses: Course[];
  filter: TimelineFilter;
  onCourseClick: (course: Course) => void;
}

export function TimelineChart({ courses, filter, onCourseClick }: Props) {
  const { start, totalDays } = getViewRange(filter.view, filter.referenceDate);
  const headers = getHeaderLabels(filter.view, start, totalDays);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOffset = Math.round((today.getTime() - start.getTime()) / 86400000);
  const todayLeftPct = todayOffset >= 0 && todayOffset < totalDays
    ? (todayOffset / totalDays) * 100
    : null;

  const visibleDomains = filter.domains;

  return (
    <div style={{ flex: 1, overflow: 'auto', background: 'var(--background)' }}>
      <div style={{ minWidth: '700px' }}>
        {/* Header row */}
        <div
          style={{
            display: 'flex',
            position: 'sticky',
            top: 0,
            zIndex: 10,
            background: 'var(--surface)',
            borderBottom: '1px solid rgba(112,115,124,0.16)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Label spacer */}
          <div
            style={{
              width: DOMAIN_LABEL_WIDTH,
              flexShrink: 0,
              borderRight: '1px solid rgba(112,115,124,0.16)',
              padding: '8px',
              fontSize: '11px',
              color: 'var(--color-gray-500)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            도메인
          </div>

          {/* Month/day labels */}
          <div style={{ flex: 1, display: 'flex', position: 'relative' }}>
            {headers.map((h, i) => (
              <div
                key={i}
                style={{
                  width: `${h.widthPct}%`,
                  padding: '8px 4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: 'var(--color-gray-700)',
                  borderRight: '1px solid rgba(112,115,124,0.08)',
                  textAlign: 'center',
                  whiteSpace: 'pre-line',
                  lineHeight: '1.3',
                }}
              >
                {h.label}
              </div>
            ))}

            {/* Today marker in header */}
            {todayLeftPct !== null && (
              <div
                style={{
                  position: 'absolute',
                  left: `${todayLeftPct}%`,
                  top: 0,
                  bottom: 0,
                  width: '2px',
                  background: '#FF4D4D',
                  opacity: 0.7,
                  pointerEvents: 'none',
                }}
              />
            )}
          </div>
        </div>

        {/* Domain rows */}
        {ALL_DOMAINS.filter((d) => visibleDomains.includes(d)).map((domain) => {
          const domainCourses = courses.filter((c) => c.domain === domain);
          return (
            <DomainRow
              key={domain}
              domain={domain as Domain}
              courses={domainCourses}
              viewStart={start}
              totalDays={totalDays}
              todayLeftPct={todayLeftPct}
              onCourseClick={onCourseClick}
            />
          );
        })}

        {/* Empty state */}
        {courses.length === 0 && (
          <div
            style={{
              padding: '60px 20px',
              textAlign: 'center',
              color: 'var(--color-gray-500)',
              fontSize: '14px',
            }}
          >
            등록된 과정이 없습니다. 과정 추가 버튼을 눌러 시작하세요.
          </div>
        )}
      </div>
    </div>
  );
}
