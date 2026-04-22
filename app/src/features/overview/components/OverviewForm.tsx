'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Course } from '@/features/timeline/types';
import type { CourseOverview, Instructor, Module, TimetableRow, OverviewUpsertInput } from '../types';

interface Props {
  course: Course;
  existing?: CourseOverview | null;
  onSave: (id: string | undefined, data: OverviewUpsertInput) => void;
  isSaving?: boolean;
}

const EMPTY_INSTRUCTOR: Instructor = { name: '', title: '', bio: '' };
const EMPTY_MODULE: Module = { order: 1, title: '', duration: '', description: '' };
const EMPTY_TIMETABLE: TimetableRow = { day: '', time: '', content: '', instructor: '' };

function buildDefault(courseId: string): OverviewUpsertInput {
  return {
    course_id: courseId,
    purpose: '',
    target_audience: '',
    instructors: [{ ...EMPTY_INSTRUCTOR }],
    modules: [{ ...EMPTY_MODULE }],
    timetable: [{ ...EMPTY_TIMETABLE }],
    other_info: '',
  };
}

export function OverviewForm({ course, existing, onSave, isSaving }: Props) {
  const [form, setForm] = useState<OverviewUpsertInput>(() =>
    existing
      ? {
          course_id: existing.course_id,
          purpose: existing.purpose,
          target_audience: existing.target_audience,
          instructors: existing.instructors,
          modules: existing.modules,
          timetable: existing.timetable,
          other_info: existing.other_info,
        }
      : buildDefault(course.id)
  );

  useEffect(() => {
    if (existing) {
      setForm({
        course_id: existing.course_id,
        purpose: existing.purpose,
        target_audience: existing.target_audience,
        instructors: existing.instructors,
        modules: existing.modules,
        timetable: existing.timetable,
        other_info: existing.other_info,
      });
    }
  }, [existing]);

  const set = <K extends keyof OverviewUpsertInput>(k: K, v: OverviewUpsertInput[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  // Instructors
  const addInstructor = () => set('instructors', [...form.instructors, { ...EMPTY_INSTRUCTOR }]);
  const removeInstructor = (i: number) => set('instructors', form.instructors.filter((_, idx) => idx !== i));
  const setInstructor = (i: number, field: keyof Instructor, val: string) => {
    const updated = form.instructors.map((ins, idx) => idx === i ? { ...ins, [field]: val } : ins);
    set('instructors', updated);
  };

  // Modules
  const addModule = () =>
    set('modules', [...form.modules, { ...EMPTY_MODULE, order: form.modules.length + 1 }]);
  const removeModule = (i: number) => set('modules', form.modules.filter((_, idx) => idx !== i).map((m, idx) => ({ ...m, order: idx + 1 })));
  const setModule = (i: number, field: keyof Module, val: string | number) => {
    set('modules', form.modules.map((m, idx) => idx === i ? { ...m, [field]: val } : m));
  };

  // Timetable
  const addTimetable = () => set('timetable', [...form.timetable, { ...EMPTY_TIMETABLE }]);
  const removeTimetable = (i: number) => set('timetable', form.timetable.filter((_, idx) => idx !== i));
  const setTimetable = (i: number, field: keyof TimetableRow, val: string) => {
    set('timetable', form.timetable.map((r, idx) => idx === i ? { ...r, [field]: val } : r));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(existing?.id, form);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Section 1: 교육 목적 */}
      <Section title="1. 교육 목적">
        <textarea style={taStyle} rows={4} value={form.purpose}
          onChange={e => set('purpose', e.target.value)} placeholder="교육의 목적과 기대 효과를 입력하세요" />
      </Section>

      {/* Section 2: 기본 정보 (from courses) */}
      <Section title="2. 기본 정보">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <InfoReadOnly label="과정명" value={course.course_name} />
          <InfoReadOnly label="도메인" value={course.domain} />
          <InfoReadOnly label="일정" value={`${course.start_date} ~ ${course.end_date}`} />
          <InfoReadOnly label="시간" value={`${course.start_time} ~ ${course.end_time}`} />
          <InfoReadOnly label="장소" value={course.venue} />
          <InfoReadOnly label="예상 인원" value={`${course.expected_participants}명`} />
        </div>
      </Section>

      {/* Section 3: 교육 대상 */}
      <Section title="3. 교육 대상">
        <textarea style={taStyle} rows={3} value={form.target_audience}
          onChange={e => set('target_audience', e.target.value)} placeholder="교육 대상자를 입력하세요 (직급, 직무 등)" />
      </Section>

      {/* Section 4: 강사 정보 */}
      <Section title="4. 강사 정보">
        {form.instructors.map((ins, i) => (
          <div key={i} style={{ ...cardStyle, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={sectionNumStyle}>강사 {i + 1}</span>
              {form.instructors.length > 1 && (
                <button type="button" onClick={() => removeInstructor(i)} style={removeBtn}>삭제</button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
              <input style={inputStyle} placeholder="이름" value={ins.name} onChange={e => setInstructor(i, 'name', e.target.value)} />
              <input style={inputStyle} placeholder="직함/소속" value={ins.title} onChange={e => setInstructor(i, 'title', e.target.value)} />
            </div>
            <textarea style={taStyle} rows={2} placeholder="강사 소개" value={ins.bio}
              onChange={e => setInstructor(i, 'bio', e.target.value)} />
          </div>
        ))}
        <AddButton onClick={addInstructor} label="강사 추가" />
      </Section>

      {/* Section 5: 교육 모듈 */}
      <Section title="5. 교육 모듈">
        {form.modules.map((mod, i) => (
          <div key={i} style={{ ...cardStyle, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={sectionNumStyle}>모듈 {mod.order}</span>
              {form.modules.length > 1 && (
                <button type="button" onClick={() => removeModule(i)} style={removeBtn}>삭제</button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8, marginBottom: 8 }}>
              <input style={inputStyle} placeholder="모듈 제목" value={mod.title} onChange={e => setModule(i, 'title', e.target.value)} />
              <input style={inputStyle} placeholder="시간 (예: 3H)" value={mod.duration} onChange={e => setModule(i, 'duration', e.target.value)} />
            </div>
            <textarea style={taStyle} rows={2} placeholder="모듈 내용" value={mod.description}
              onChange={e => setModule(i, 'description', e.target.value)} />
          </div>
        ))}
        <AddButton onClick={addModule} label="모듈 추가" />
      </Section>

      {/* Section 6: 시간표 */}
      <Section title="6. 시간표">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--color-gray-100)' }}>
                {['일차', '시간', '내용', '강사', ''].map((h, i) => (
                  <th key={i} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 600, fontSize: 12, color: 'var(--color-gray-700)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {form.timetable.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(112,115,124,0.1)' }}>
                  <td style={{ padding: '6px 4px' }}><input style={{ ...inputStyle, width: 70 }} placeholder="1일차" value={row.day} onChange={e => setTimetable(i, 'day', e.target.value)} /></td>
                  <td style={{ padding: '6px 4px' }}><input style={{ ...inputStyle, width: 100 }} placeholder="09:00~10:00" value={row.time} onChange={e => setTimetable(i, 'time', e.target.value)} /></td>
                  <td style={{ padding: '6px 4px' }}><input style={{ ...inputStyle, minWidth: 160 }} placeholder="강의 내용" value={row.content} onChange={e => setTimetable(i, 'content', e.target.value)} /></td>
                  <td style={{ padding: '6px 4px' }}><input style={{ ...inputStyle, width: 100 }} placeholder="강사명" value={row.instructor} onChange={e => setTimetable(i, 'instructor', e.target.value)} /></td>
                  <td style={{ padding: '6px 4px' }}>
                    {form.timetable.length > 1 && (
                      <button type="button" onClick={() => removeTimetable(i)} style={{ ...removeBtn, fontSize: 16, fontWeight: 700 }}>×</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AddButton onClick={addTimetable} label="행 추가" />
      </Section>

      {/* Section 7: 기타 */}
      <Section title="7. 기타 사항">
        <textarea style={taStyle} rows={3} value={form.other_info}
          onChange={e => set('other_info', e.target.value)} placeholder="기타 참고사항을 입력하세요" />
      </Section>

      {/* Save */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(112,115,124,0.12)', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" disabled={isSaving}
          style={{ padding: '9px 24px', background: isSaving ? 'var(--color-gray-300)' : 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: isSaving ? 'not-allowed' : 'pointer' }}>
          {isSaving ? '저장 중...' : '저장'}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ borderBottom: '1px solid rgba(112,115,124,0.12)', padding: '20px 24px' }}>
      <h3 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 700, color: 'var(--color-gray-900)' }}>{title}</h3>
      {children}
    </div>
  );
}

function InfoReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-gray-500)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 13, color: 'var(--color-gray-900)' }}>{value || '-'}</div>
    </div>
  );
}

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick}
      style={{ marginTop: 8, padding: '6px 14px', border: '1.5px dashed var(--color-gray-300)', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-gray-500)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
      + {label}
    </button>
  );
}

const inputStyle: React.CSSProperties = { width: '100%', padding: '7px 9px', border: '1px solid rgba(112,115,124,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--surface)' };
const taStyle: React.CSSProperties = { ...inputStyle, resize: 'vertical', height: 'auto', width: '100%' };
const cardStyle: React.CSSProperties = { padding: 14, background: 'var(--color-gray-100)', borderRadius: 'var(--radius-sm)' };
const sectionNumStyle: React.CSSProperties = { fontSize: 12, fontWeight: 700, color: 'var(--color-gray-700)' };
const removeBtn: React.CSSProperties = { padding: '3px 8px', background: 'transparent', border: '1px solid rgba(255,77,77,0.3)', borderRadius: 6, color: '#FF4D4D', fontSize: 12, cursor: 'pointer' };
