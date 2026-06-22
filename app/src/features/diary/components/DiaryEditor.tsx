'use client';

import { useState, useEffect } from 'react';
import { useCreateEntry, useUpdateEntry } from '../hooks/useDiary';
import type { DiaryEntry } from '../types';
import { MOOD_LABELS, MOOD_COLORS } from '../types';

interface Props {
  entry: DiaryEntry | null;
  defaultDate: string;
  onClose: () => void;
}

const MOODS: DiaryEntry['mood'][] = ['great', 'good', 'neutral', 'bad', 'terrible'];

export function DiaryEditor({ entry, defaultDate, onClose }: Props) {
  const [date, setDate] = useState(entry?.date ?? defaultDate);
  const [title, setTitle] = useState(entry?.title ?? '');
  const [content, setContent] = useState(entry?.content ?? '');
  const [mood, setMood] = useState<DiaryEntry['mood']>(entry?.mood ?? 'neutral');

  const { mutate: create, isPending: creating } = useCreateEntry();
  const { mutate: update, isPending: updating } = useUpdateEntry();
  const isPending = creating || updating;

  const handleSubmit = () => {
    if (!content.trim()) return;

    if (entry) {
      update({ id: entry.id, data: { title, content, mood } }, { onSuccess: onClose });
    } else {
      create({ date, title, content, mood }, { onSuccess: onClose });
    }
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.40)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ width: '100%', maxWidth: 720, background: 'white', borderRadius: '24px 24px 0 0', padding: '0 0 32px', maxHeight: '90vh', overflow: 'auto', animation: 'slideUp 0.25s ease' }}>
        <style>{`@keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>

        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
          <div style={{ width: 36, height: 4, borderRadius: 9999, background: 'rgba(112,115,124,0.2)' }} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 20px 16px' }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#171719' }}>
            {entry ? '일기 수정' : '새 일기'}
          </span>
          <button
            onClick={onClose}
            style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 9999, border: 'none', background: 'rgba(112,115,124,0.08)', cursor: 'pointer' }}
          >
            <img src="/icons/close.svg" width={16} height={16} alt="닫기" style={{ opacity: 0.6 }} />
          </button>
        </div>

        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Date */}
          {!entry && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#70737C', display: 'block', marginBottom: 6, letterSpacing: '0.025em' }}>날짜</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid rgba(112,115,124,0.22)', fontSize: 15, fontWeight: 500, color: '#171719', fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none' }}
              />
            </div>
          )}

          {/* Mood */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#70737C', display: 'block', marginBottom: 8, letterSpacing: '0.025em' }}>오늘 기분</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {MOODS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  style={{ flex: 1, padding: '8px 4px', borderRadius: 10, border: `1.5px solid ${mood === m ? MOOD_COLORS[m] : 'rgba(112,115,124,0.22)'}`, background: mood === m ? `${MOOD_COLORS[m]}12` : 'white', cursor: 'pointer', fontSize: 12, fontWeight: mood === m ? 700 : 500, color: mood === m ? MOOD_COLORS[m] : '#70737C', transition: 'all 0.15s' }}
                >
                  {MOOD_LABELS[m]}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#70737C', display: 'block', marginBottom: 6, letterSpacing: '0.025em' }}>제목 (선택)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="오늘 하루를 한 마디로..."
              style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid rgba(112,115,124,0.22)', fontSize: 15, fontWeight: 500, color: '#171719', fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none' }}
              onFocus={(e) => { e.target.style.borderColor = '#0066FF'; e.target.style.boxShadow = '0 0 0 3px rgba(0,102,255,.12)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(112,115,124,0.22)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Content */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#70737C', display: 'block', marginBottom: 6, letterSpacing: '0.025em' }}>내용</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="오늘 있었던 일, 느낀 점, 감사한 것들을 자유롭게 적어보세요..."
              rows={8}
              style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid rgba(112,115,124,0.22)', fontSize: 15, fontWeight: 500, color: '#171719', fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none', resize: 'none', lineHeight: 1.6 }}
              onFocus={(e) => { e.target.style.borderColor = '#0066FF'; e.target.style.boxShadow = '0 0 0 3px rgba(0,102,255,.12)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(112,115,124,0.22)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={isPending || !content.trim()}
            style={{ width: '100%', padding: '15px 24px', borderRadius: 14, border: 'none', background: content.trim() ? '#0066FF' : 'rgba(112,115,124,0.16)', cursor: content.trim() ? 'pointer' : 'not-allowed', fontSize: 16, fontWeight: 700, color: content.trim() ? 'white' : '#70737C', transition: 'all 0.15s' }}
          >
            {isPending ? '저장 중...' : entry ? '수정 완료' : '일기 저장'}
          </button>
        </div>
      </div>
    </div>
  );
}
