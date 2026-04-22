'use client';

import type { Course, Domain } from '../types';
import { DOMAIN_COLORS, DOMAIN_BG_COLORS } from '../types';
import { getCoursePosition, stackCourses } from '../utils';
import { CourseBlock, LANE_HEIGHT_PX, LANE_GAP_PX, TOP_OFFSET_PX } from './CourseBlock';

interface Props {
  domain: Domain;
  courses: Course[];
  viewStart: Date;
  totalDays: number;
  todayLeftPct: number | null;
  onCourseClick: (course: Course) => void;
}

const LABEL_WIDTH = 80;

export function DomainRow({ domain, courses, viewStart, totalDays, todayLeftPct, onCourseClick }: Props) {
  const stacked = stackCourses(courses, viewStart, totalDays);
  const maxLane = stacked.reduce((max, { lane }) => Math.max(max, lane), 0);
  const rowHeight = TOP_OFFSET_PX + (maxLane + 1) * (LANE_HEIGHT_PX + LANE_GAP_PX) + 8;

  return (
    <div
      style={{
        display: 'flex',
        borderBottom: '1px solid rgba(112,115,124,0.10)',
      }}
    >
      {/* Domain label */}
      <div
        style={{
          width: LABEL_WIDTH,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: DOMAIN_BG_COLORS[domain],
          borderRight: `3px solid ${DOMAIN_COLORS[domain]}`,
        }}
      >
        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: DOMAIN_COLORS[domain],
            letterSpacing: '0.02em',
          }}
        >
          {domain}
        </span>
      </div>

      {/* Timeline area */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          height: Math.max(rowHeight, 52),
          background: 'var(--surface)',
        }}
      >
        {/* Today line */}
        {todayLeftPct !== null && todayLeftPct >= 0 && todayLeftPct <= 100 && (
          <div
            style={{
              position: 'absolute',
              left: `${todayLeftPct}%`,
              top: 0,
              bottom: 0,
              width: '2px',
              background: '#FF4D4D',
              opacity: 0.6,
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Course blocks */}
        {stacked.map(({ course, lane }) => {
          const pos = getCoursePosition(course, viewStart, totalDays);
          if (!pos) return null;
          return (
            <CourseBlock
              key={course.id}
              course={course}
              left={pos.left}
              width={pos.width}
              lane={lane}
              onClick={() => onCourseClick(course)}
            />
          );
        })}
      </div>
    </div>
  );
}

export const DOMAIN_LABEL_WIDTH = LABEL_WIDTH;
