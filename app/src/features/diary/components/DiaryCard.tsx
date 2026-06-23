'use client';

import { useState } from 'react';
import { useDeleteEntry } from '../hooks/useDiary';
import type { DiaryEntry } from '../types';
import { MOOD_LABELS, MOOD_COLORS } from '../types';

interface Props {
  entry: DiaryEntry;
  onEdit: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일`;
}

export function DiaryCard({ entry, onEdit }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { mutate: deleteEntry, isPending } = useDeleteEntry();
  const moodColor = MOOD_COLORS[entry.mood];

  return (
    <div
      style={{ background: 'white', borderRadius: 16, border: '1px solid rgba(112,115,124,0.16)', overflow: 'hidden' }}
    >
      <div
        onClick={() => setExpanded((v) => !v)}
        style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 12 }}
      >
        {/* Mood dot */}
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: moodColor, marginTop: 6, flexShrink: 0 }} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: '#70737C', letterSpacing: '0.019em' }}>
              {formatDate(entry.date)}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, color: moodColor, background: `${moodColor}18`, padding: '2px 8px', borderRadius: 9999 }}>
              {MOOD_LABELS[entry.mood]}
            </span>
          </div>
          {entry.title && (
            <div style={{ fontSize: 15, fontWeight: 700, color: '#171719', marginBottom: 4, letterSpacing: '-0.01em' }}>
              {entry.title}
            </div>
          )}
          <div style={{ fontSize: 14, fontWeight: 500, color: '#2E2F33', lineHeight: 1.6, display: expanded ? 'block' : '-webkit-box', WebkitLineClamp: expanded ? undefined : 2, WebkitBoxOrient: 'vertical' as const, overflow: expanded ? 'visible' : 'hidden' }}>
            {entry.content}
          </div>
        </div>

        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: 0.4, flexShrink: 0, marginTop: 2, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M4 6l4 4 4-4" stroke="#37383C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {expanded && (
        <div style={{ borderTop: '1px solid rgba(112,115,124,0.10)', padding: '12px 20px', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            onClick={onEdit}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 10, border: '1px solid rgba(112,115,124,0.22)', background: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: '#37383C' }}
          >
            <img src="/icons/write.svg" width={13} height={13} alt="" style={{ opacity: 0.6 }} />
            수정
          </button>
          <button
            onClick={() => {
              if (confirm('이 일기를 삭제할까요?')) deleteEntry(entry.id);
            }}
            disabled={isPending}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 10, border: '1px solid rgba(255,66,66,0.3)', background: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: '#FF4242' }}
          >
            <img src="/icons/trash.svg" width={13} height={13} alt="" style={{ filter: 'invert(36%) sepia(90%) saturate(900%) hue-rotate(330deg)' }} />
            삭제
          </button>
        </div>
      )}
    </div>
  );
}
