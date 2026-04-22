'use client';

import type { TimelineView, Domain, TimelineFilter } from '../types';
import { ALL_DOMAINS, DOMAIN_COLORS } from '../types';
import { navigateDate, formatRangeLabel } from '../utils';

interface Props {
  filter: TimelineFilter;
  onViewChange: (view: TimelineView) => void;
  onDateChange: (date: string) => void;
  onToggleDomain: (domain: Domain) => void;
  onAddCourse: () => void;
}

const VIEW_LABELS: Record<TimelineView, string> = {
  annual: '연간',
  monthly: '월간',
  weekly: '주간',
};

export function TimelineToolbar({
  filter,
  onViewChange,
  onDateChange,
  onToggleDomain,
  onAddCourse,
}: Props) {
  const handlePrev = () => onDateChange(navigateDate(filter.referenceDate, filter.view, -1));
  const handleNext = () => onDateChange(navigateDate(filter.referenceDate, filter.view, 1));
  const handleToday = () => onDateChange(new Date().toISOString().slice(0, 10));

  return (
    <div
      style={{
        background: 'var(--surface)',
        borderBottom: '1px solid rgba(112,115,124,0.16)',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
      }}
    >
      {/* View switcher */}
      <div
        style={{
          display: 'flex',
          background: 'var(--color-gray-100)',
          borderRadius: 'var(--radius-sm)',
          padding: '2px',
          gap: '2px',
        }}
      >
        {(Object.keys(VIEW_LABELS) as TimelineView[]).map((v) => (
          <button
            key={v}
            onClick={() => onViewChange(v)}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              background: filter.view === v ? 'var(--surface)' : 'transparent',
              color: filter.view === v ? 'var(--color-primary)' : 'var(--color-gray-700)',
              boxShadow: filter.view === v ? 'var(--shadow-card)' : 'none',
              transition: 'all 0.15s',
            }}
          >
            {VIEW_LABELS[v]}
          </button>
        ))}
      </div>

      {/* Date navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <button onClick={handlePrev} style={navBtnStyle}>
          <ChevronLeft />
        </button>
        <span style={{ fontSize: '14px', fontWeight: 600, minWidth: '140px', textAlign: 'center' }}>
          {formatRangeLabel(filter.referenceDate, filter.view)}
        </span>
        <button onClick={handleNext} style={navBtnStyle}>
          <ChevronRight />
        </button>
        <button
          onClick={handleToday}
          style={{
            ...navBtnStyle,
            marginLeft: '4px',
            padding: '5px 10px',
            fontSize: '12px',
            color: 'var(--color-primary)',
            fontWeight: 500,
          }}
        >
          오늘
        </button>
      </div>

      {/* Domain filter */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
        {ALL_DOMAINS.map((domain) => {
          const active = filter.domains.includes(domain);
          return (
            <button
              key={domain}
              onClick={() => onToggleDomain(domain)}
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '12px',
                fontWeight: 500,
                border: `1.5px solid ${active ? DOMAIN_COLORS[domain] : 'var(--color-gray-300)'}`,
                background: active ? DOMAIN_COLORS[domain] + '18' : 'transparent',
                color: active ? DOMAIN_COLORS[domain] : 'var(--color-gray-500)',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {domain}
            </button>
          );
        })}
      </div>

      {/* Add button */}
      <button
        onClick={onAddCourse}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 16px',
          background: 'var(--color-primary)',
          color: '#fff',
          border: 'none',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
      >
        <PlusIcon />
        과정 추가
      </button>
    </div>
  );
}

const navBtnStyle: React.CSSProperties = {
  width: '28px',
  height: '28px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid rgba(112,115,124,0.16)',
  borderRadius: '6px',
  background: 'var(--surface)',
  cursor: 'pointer',
  color: 'var(--color-gray-700)',
};

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
