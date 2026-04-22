'use client';

import type { Course } from '../types';
import { DOMAIN_COLORS } from '../types';
import { STATUS_LABELS } from '../utils';

interface Props {
  course: Course;
  left: number;
  width: number;
  lane: number;
  onClick: () => void;
}

const LANE_HEIGHT = 28;
const LANE_GAP = 4;
const TOP_OFFSET = 8;

export function CourseBlock({ course, left, width, lane, onClick }: Props) {
  const color = DOMAIN_COLORS[course.domain];
  const top = TOP_OFFSET + lane * (LANE_HEIGHT + LANE_GAP);

  return (
    <button
      onClick={onClick}
      title={`${course.course_name} (${STATUS_LABELS[course.status]})`}
      style={{
        position: 'absolute',
        left: `${left}%`,
        width: `${width}%`,
        top,
        height: LANE_HEIGHT,
        minWidth: '4px',
        background: color + 'CC',
        border: `1.5px solid ${color}`,
        borderRadius: '6px',
        cursor: 'pointer',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: '6px',
        paddingRight: '6px',
        textAlign: 'left',
        transition: 'filter 0.15s, transform 0.1s',
        zIndex: lane + 1,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.filter = 'brightness(1.1)';
        (e.currentTarget as HTMLElement).style.transform = 'scaleY(1.04)';
        (e.currentTarget as HTMLElement).style.zIndex = '20';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.filter = '';
        (e.currentTarget as HTMLElement).style.transform = '';
        (e.currentTarget as HTMLElement).style.zIndex = String(lane + 1);
      }}
    >
      <span
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#fff',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          textShadow: '0 1px 2px rgba(0,0,0,0.3)',
        }}
      >
        {course.course_name}
      </span>
    </button>
  );
}

export const LANE_HEIGHT_PX = LANE_HEIGHT;
export const LANE_GAP_PX = LANE_GAP;
export const TOP_OFFSET_PX = TOP_OFFSET;
