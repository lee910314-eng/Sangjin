'use client';

import { useState } from 'react';
import type { Participant, Survey, SurveyInput, KeywordGroup } from '../types';

interface Props {
  courseId: string;
  participants: Participant[];
  surveys: Survey[];
  onAdd: (input: SurveyInput) => void;
  onAnalyze: () => void;
  keywords: KeywordGroup | null;
  isAnalyzing: boolean;
  isAdding: boolean;
}

const EMPTY_SURVEY = {
  satisfaction_overall: 5,
  satisfaction_content: 5,
  satisfaction_instructor: 5,
  satisfaction_facility: 5,
  comment: '',
};

export function SurveyTab({ courseId, participants, surveys, onAdd, onAnalyze, keywords, isAnalyzing, isAdding }: Props) {
  const [participantId, setParticipantId] = useState('');
  const [form, setForm] = useState({ ...EMPTY_SURVEY });
  const [showForm, setShowForm] = useState(false);

  const set = (k: string, v: number | string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantId) return;
    onAdd({ ...form, course_id: courseId, participant_id: participantId } as SurveyInput);
    setForm({ ...EMPTY_SURVEY });
    setParticipantId('');
    setShowForm(false);
  };

  const avgScore = (key: keyof Pick<Survey, 'satisfaction_overall' | 'satisfaction_content' | 'satisfaction_instructor' | 'satisfaction_facility'>) => {
    if (!surveys.length) return 0;
    return (surveys.reduce((sum: number, s: Survey) => sum + s[key], 0) / surveys.length).toFixed(1);
  };

  return (
    <div style={{ maxWidth: 900, margin: '20px auto', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary */}
      {surveys.length > 0 && (
        <div style={{ ...cardStyle, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {[
            { label: '종합 만족도', key: 'satisfaction_overall' as const },
            { label: '내용 만족도', key: 'satisfaction_content' as const },
            { label: '강사 만족도', key: 'satisfaction_instructor' as const },
            { label: '시설 만족도', key: 'satisfaction_facility' as const },
          ].map(({ label, key }) => (
            <div key={key} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-primary)' }}>{avgScore(key)}</div>
              <div style={{ fontSize: 11, color: 'var(--color-gray-500)', marginTop: 2 }}>{label}</div>
              <div style={{ fontSize: 11, color: 'var(--color-gray-300)' }}>/ 5.0</div>
            </div>
          ))}
        </div>
      )}

      {/* Keywords */}
      {keywords && (
        <div style={cardStyle}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>AI 키워드 분석 결과</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            <KeywordBox title="긍정" color="#22C55E" items={keywords.positive} />
            <KeywordBox title="부정" color="#EF4444" items={keywords.negative} />
            <KeywordBox title="개선제안" color="#F97316" items={keywords.suggestion} />
          </div>
        </div>
      )}

      {/* Survey list + add */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>설문 응답 ({surveys.length}건)</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {surveys.length > 0 && (
              <button onClick={onAnalyze} disabled={isAnalyzing}
                style={{ padding: '7px 14px', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {isAnalyzing ? '분석 중...' : 'AI 키워드 분석'}
              </button>
            )}
            <button onClick={() => setShowForm(!showForm)} style={primaryBtn}>{showForm ? '취소' : '+ 설문 추가'}</button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ padding: 16, background: 'var(--color-gray-100)', borderRadius: 'var(--radius-sm)', marginBottom: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={labelStyle}>참석자 선택</div>
                <select required style={inputStyle} value={participantId} onChange={e => setParticipantId(e.target.value)}>
                  <option value="">선택하세요</option>
                  {participants.map(p => <option key={p.id} value={p.id}>{p.name} ({p.department})</option>)}
                </select>
              </div>
              {(['satisfaction_overall', 'satisfaction_content', 'satisfaction_instructor', 'satisfaction_facility'] as const).map((k) => (
                <div key={k}>
                  <div style={labelStyle}>{k === 'satisfaction_overall' ? '종합' : k === 'satisfaction_content' ? '내용' : k === 'satisfaction_instructor' ? '강사' : '시설'} ({form[k]}점)</div>
                  <input type="range" min={1} max={5} value={form[k]} onChange={e => set(k, Number(e.target.value))} style={{ width: '100%' }} />
                </div>
              ))}
            </div>
            <textarea style={{ ...inputStyle, resize: 'vertical', width: '100%', marginBottom: 10 }} rows={3}
              placeholder="자유 의견을 입력하세요" value={form.comment} onChange={e => set('comment', e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={isAdding} style={primaryBtn}>{isAdding ? '저장 중...' : '저장'}</button>
            </div>
          </form>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {surveys.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-gray-500)', fontSize: 14 }}>설문 응답이 없습니다.</div>}
          {surveys.map((s: Survey) => {
            const p = participants.find((pt) => pt.id === s.participant_id);
            return (
              <div key={s.id} style={{ padding: 12, border: '1px solid rgba(112,115,124,0.12)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{p?.name ?? '알 수 없음'} ({p?.department})</span>
                  <span style={{ fontSize: 12, color: 'var(--color-primary)', fontWeight: 700 }}>종합 {s.satisfaction_overall}점</span>
                </div>
                {s.comment && <p style={{ margin: 0, fontSize: 12, color: 'var(--color-gray-700)', lineHeight: 1.5 }}>{s.comment}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function KeywordBox({ title, color, items }: { title: string; color: string; items: string[] }) {
  return (
    <div style={{ padding: 12, background: color + '10', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}30` }}>
      <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 8 }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {items.map((kw, i) => (
          <span key={i} style={{ padding: '3px 8px', background: color + '20', borderRadius: 'var(--radius-full)', fontSize: 12, color, fontWeight: 500 }}>{kw}</span>
        ))}
        {items.length === 0 && <span style={{ fontSize: 12, color: 'var(--color-gray-500)' }}>없음</span>}
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: 20, boxShadow: 'var(--shadow-card)' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '7px 9px', border: '1px solid rgba(112,115,124,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontFamily: 'inherit' };
const primaryBtn: React.CSSProperties = { padding: '7px 14px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const labelStyle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: 'var(--color-gray-700)', marginBottom: 4 };
