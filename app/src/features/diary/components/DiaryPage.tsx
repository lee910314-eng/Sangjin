'use client';

import { useState } from 'react';
import { useDiaryEntries } from '../hooks/useDiary';
import { useDailyAlarm } from '../hooks/useDailyAlarm';
import { DiaryEditor } from './DiaryEditor';
import { DiaryCard } from './DiaryCard';
import type { DiaryEntry } from '../types';

export function DiaryPage() {
  const { data: entries = [], isLoading } = useDiaryEntries();
  const { permission, requestPermission } = useDailyAlarm();
  const [editing, setEditing] = useState<DiaryEntry | null | 'new'>(null);

  const today = new Date().toISOString().split('T')[0];
  const todayEntry = entries.find((e) => e.date === today);

  const groupedEntries = entries.reduce<Record<string, DiaryEntry[]>>((acc, entry) => {
    const [year, month] = entry.date.split('-');
    const key = `${year}년 ${parseInt(month)}월`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  return (
    <div style={{ height: '100vh', overflow: 'auto', background: '#F7F7F8' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid rgba(112,115,124,0.16)', padding: '16px 24px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/icons/book-fill.svg" width={22} height={22} alt="" style={{ opacity: 0.8 }} />
            <span style={{ fontSize: 18, fontWeight: 700, color: '#171719', letterSpacing: '-0.01em' }}>나의 일기</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {permission !== 'granted' && (
              <button
                onClick={requestPermission}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, border: '1px solid rgba(112,115,124,0.22)', background: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: '#37383C' }}
              >
                <img src="/icons/bell.svg" width={15} height={15} alt="" />
                매일 10시 알림 받기
              </button>
            )}
            {permission === 'granted' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 10, background: '#EAF2FE', fontSize: 12, fontWeight: 500, color: '#0066FF' }}>
                <img src="/icons/bell-fill.svg" width={13} height={13} alt="" style={{ filter: 'invert(30%) sepia(100%) saturate(800%) hue-rotate(200deg)' }} />
                매일 10시 알림 ON
              </div>
            )}
            <button
              onClick={() => setEditing('new')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#0066FF', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 700, color: 'white' }}
            >
              <img src="/icons/write.svg" width={14} height={14} alt="" style={{ filter: 'brightness(0) invert(1)' }} />
              일기 쓰기
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 24px 48px' }}>
        {/* Today's prompt */}
        {!todayEntry && (
          <div
            onClick={() => setEditing('new')}
            style={{ background: 'white', borderRadius: 16, border: '1px solid rgba(112,115,124,0.16)', padding: '20px 24px', marginBottom: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'box-shadow 0.15s' }}
            onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(23,23,23,0.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#70737C', marginBottom: 4, letterSpacing: '0.019em' }}>
                {formatDate(today)}
              </div>
              <div style={{ fontSize: 15, fontWeight: 500, color: '#2E2F33' }}>
                오늘 일기를 아직 쓰지 않았어요. 지금 기록해볼까요?
              </div>
            </div>
            <img src="/icons/write.svg" width={20} height={20} alt="" style={{ opacity: 0.4, flexShrink: 0 }} />
          </div>
        )}

        {/* Entries list */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#70737C', fontSize: 14 }}>불러오는 중...</div>
        ) : entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0' }}>
            <img src="/icons/book.svg" width={48} height={48} alt="" style={{ opacity: 0.2, marginBottom: 16 }} />
            <div style={{ fontSize: 15, fontWeight: 500, color: '#70737C' }}>아직 작성된 일기가 없어요</div>
            <div style={{ fontSize: 13, color: '#A0A3AB', marginTop: 4 }}>첫 번째 일기를 작성해보세요</div>
          </div>
        ) : (
          Object.entries(groupedEntries).map(([month, monthEntries]) => (
            <div key={month} style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#70737C', marginBottom: 12, letterSpacing: '0.025em' }}>
                {month}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {monthEntries.map((entry) => (
                  <DiaryCard
                    key={entry.id}
                    entry={entry}
                    onEdit={() => setEditing(entry)}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Editor modal */}
      {editing !== null && (
        <DiaryEditor
          entry={editing === 'new' ? null : editing}
          defaultDate={today}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일`;
}
