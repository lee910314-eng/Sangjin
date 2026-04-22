'use client';

import type { Course } from '../types';
import { DOMAIN_COLORS } from '../types';
import { formatKoreanDate, STATUS_LABELS, STATUS_COLORS } from '../utils';

interface Props {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function CourseDetailPanel({ course, onEdit, onDelete, onClose }: Props) {
  const domainColor = DOMAIN_COLORS[course.domain];
  const statusColor = STATUS_COLORS[course.status];

  const handleDelete = () => {
    if (window.confirm(`"${course.course_name}" 과정을 삭제하시겠습니까?`)) {
      onDelete();
    }
  };

  return (
    <div
      style={{
        width: 320,
        flexShrink: 0,
        background: 'var(--surface)',
        borderLeft: '1px solid rgba(112,115,124,0.16)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 16px 12px',
          borderBottom: '1px solid rgba(112,115,124,0.12)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: domainColor + '18',
                color: domainColor,
                border: `1px solid ${domainColor}40`,
              }}
            >
              {course.domain}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: statusColor + '18',
                color: statusColor,
                border: `1px solid ${statusColor}40`,
              }}
            >
              {STATUS_LABELS[course.status]}
            </span>
          </div>
          <h3
            style={{
              margin: 0,
              fontSize: '15px',
              fontWeight: 700,
              color: 'var(--color-gray-900)',
              lineHeight: '1.4',
            }}
          >
            {course.course_name}
          </h3>
        </div>
        <button onClick={onClose} style={iconBtnStyle} title="닫기">
          <CloseIcon />
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        <InfoRow label="일정">
          {formatKoreanDate(course.start_date)} – {formatKoreanDate(course.end_date)}
        </InfoRow>
        <InfoRow label="시간">
          {course.start_time} – {course.end_time}
        </InfoRow>
        <InfoRow label="장소">{course.venue}</InfoRow>
        <InfoRow label="예상 인원">{course.expected_participants}명</InfoRow>
        {course.description && (
          <div style={{ marginTop: '12px' }}>
            <span style={labelStyle}>설명</span>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '13px',
                color: 'var(--color-gray-700)',
                lineHeight: '1.6',
              }}
            >
              {course.description}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(112,115,124,0.12)',
          display: 'flex',
          gap: '8px',
        }}
      >
        <button
          onClick={onEdit}
          style={{
            flex: 1,
            padding: '9px',
            background: 'var(--color-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          수정
        </button>
        <button
          onClick={handleDelete}
          style={{
            padding: '9px 14px',
            background: 'transparent',
            color: '#FF4D4D',
            border: '1px solid #FF4D4D40',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          삭제
        </button>
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', alignItems: 'flex-start' }}>
      <span style={{ ...labelStyle, flexShrink: 0, paddingTop: '1px' }}>{label}</span>
      <span style={{ fontSize: '13px', color: 'var(--color-gray-900)', lineHeight: '1.5' }}>
        {children}
      </span>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 600,
  color: 'var(--color-gray-500)',
  minWidth: '48px',
  display: 'inline-block',
};

const iconBtnStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid rgba(112,115,124,0.16)',
  borderRadius: '6px',
  background: 'transparent',
  cursor: 'pointer',
  color: 'var(--color-gray-500)',
};

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
