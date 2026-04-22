'use client';

import { useState } from 'react';
import type { Participant, ParticipantInput } from '../types';

interface Props {
  courseId: string;
  participants: Participant[];
  onAdd: (input: ParticipantInput) => void;
  onDelete: (id: string) => void;
  isAdding: boolean;
}

const EMPTY: ParticipantInput = {
  course_id: '',
  name: '',
  department: '',
  position: '',
  gender: 'male',
  experience_years: 0,
  attended: true,
};

export function ParticipantsTab({ courseId, participants, onAdd, onDelete, isAdding }: Props) {
  const [form, setForm] = useState<ParticipantInput>({ ...EMPTY, course_id: courseId });
  const [showForm, setShowForm] = useState(false);

  const set = <K extends keyof ParticipantInput>(k: K, v: ParticipantInput[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ ...form, course_id: courseId });
    setForm({ ...EMPTY, course_id: courseId });
    setShowForm(false);
  };

  return (
    <div style={{ maxWidth: 900, margin: '20px auto', padding: '0 20px' }}>
      <div style={{ ...cardStyle, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>참석자 목록 ({participants.length}명)</span>
          <button onClick={() => setShowForm(!showForm)} style={primaryBtn}>
            {showForm ? '취소' : '+ 참석자 추가'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, padding: 16, background: 'var(--color-gray-100)', borderRadius: 'var(--radius-sm)', marginBottom: 16 }}>
            <input required style={inputStyle} placeholder="이름" value={form.name} onChange={e => set('name', e.target.value)} />
            <input style={inputStyle} placeholder="부서" value={form.department} onChange={e => set('department', e.target.value)} />
            <input style={inputStyle} placeholder="직급" value={form.position} onChange={e => set('position', e.target.value)} />
            <select style={inputStyle} value={form.gender} onChange={e => set('gender', e.target.value as 'male' | 'female' | 'other')}>
              <option value="male">남성</option>
              <option value="female">여성</option>
              <option value="other">기타</option>
            </select>
            <input type="number" min={0} style={inputStyle} placeholder="경력(년)" value={form.experience_years || ''} onChange={e => set('experience_years', Number(e.target.value))} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={form.attended} onChange={e => set('attended', e.target.checked)} id="attended" />
              <label htmlFor="attended" style={{ fontSize: 13 }}>참석</label>
              <button type="submit" disabled={isAdding} style={{ ...primaryBtn, marginLeft: 'auto' }}>추가</button>
            </div>
          </form>
        )}

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--color-gray-100)' }}>
              {['이름', '부서', '직급', '성별', '경력', '참석', ''].map((h, i) => (
                <th key={i} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {participants.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 24, textAlign: 'center', color: 'var(--color-gray-500)' }}>등록된 참석자가 없습니다.</td></tr>
            )}
            {participants.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid rgba(112,115,124,0.08)' }}>
                <td style={tdStyle}>{p.name}</td>
                <td style={tdStyle}>{p.department}</td>
                <td style={tdStyle}>{p.position}</td>
                <td style={tdStyle}>{p.gender === 'male' ? '남' : p.gender === 'female' ? '여' : '기타'}</td>
                <td style={tdStyle}>{p.experience_years}년</td>
                <td style={tdStyle}>{p.attended ? '✓' : '-'}</td>
                <td style={tdStyle}>
                  <button onClick={() => onDelete(p.id)} style={{ background: 'none', border: 'none', color: '#FF4D4D', cursor: 'pointer', fontSize: 12 }}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: 20, boxShadow: 'var(--shadow-card)' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '7px 9px', border: '1px solid rgba(112,115,124,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontFamily: 'inherit' };
const primaryBtn: React.CSSProperties = { padding: '7px 14px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--color-gray-700)' };
const tdStyle: React.CSSProperties = { padding: '10px 10px', color: 'var(--color-gray-900)' };
