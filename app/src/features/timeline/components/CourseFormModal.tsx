'use client';

import { useState } from 'react';
import type { Course, CourseCreateInput, Domain, CourseStatus } from '../types';
import { ALL_DOMAINS } from '../types';

interface Props {
  initialData?: Course;
  onSubmit: (data: CourseCreateInput) => void;
  onClose: () => void;
  isLoading?: boolean;
}

const DOMAIN_OPTIONS: Domain[] = ALL_DOMAINS;
const STATUS_OPTIONS: Array<{ value: CourseStatus; label: string }> = [
  { value: 'planned', label: '예정' },
  { value: 'ongoing', label: '진행중' },
  { value: 'completed', label: '완료' },
  { value: 'cancelled', label: '취소' },
];

const today = new Date().toISOString().slice(0, 10);

const DEFAULT_FORM: CourseCreateInput = {
  domain: '전략',
  course_name: '',
  start_date: today,
  end_date: today,
  start_time: '09:00',
  end_time: '18:00',
  venue: '',
  expected_participants: 0,
  description: '',
  status: 'planned',
};

export function CourseFormModal({ initialData, onSubmit, onClose, isLoading }: Props) {
  const [form, setForm] = useState<CourseCreateInput>(
    initialData
      ? {
          domain: initialData.domain,
          course_name: initialData.course_name,
          start_date: initialData.start_date,
          end_date: initialData.end_date,
          start_time: initialData.start_time,
          end_time: initialData.end_time,
          venue: initialData.venue,
          expected_participants: initialData.expected_participants,
          description: initialData.description,
          status: initialData.status,
        }
      : DEFAULT_FORM
  );

  const set = <K extends keyof CourseCreateInput>(key: K, val: CourseCreateInput[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.course_name.trim()) return;
    onSubmit(form);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: 'var(--surface)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        {/* Modal header */}
        <div
          style={{
            padding: '20px 24px 16px',
            borderBottom: '1px solid rgba(112,115,124,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
            {initialData ? '과정 수정' : '과정 추가'}
          </h2>
          <button
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(112,115,124,0.16)',
              borderRadius: '6px',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--color-gray-500)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Domain + Status row */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <Field label="도메인" required style={{ flex: 1 }}>
                <Select
                  value={form.domain}
                  onChange={(v) => set('domain', v as Domain)}
                  options={DOMAIN_OPTIONS.map((d) => ({ value: d, label: d }))}
                />
              </Field>
              <Field label="상태" style={{ flex: 1 }}>
                <Select
                  value={form.status}
                  onChange={(v) => set('status', v as CourseStatus)}
                  options={STATUS_OPTIONS}
                />
              </Field>
            </div>

            {/* Course name */}
            <Field label="과정명" required>
              <input
                type="text"
                value={form.course_name}
                onChange={(e) => set('course_name', e.target.value)}
                placeholder="과정명을 입력하세요"
                required
                style={inputStyle}
              />
            </Field>

            {/* Date range */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <Field label="시작일" required style={{ flex: 1 }}>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => set('start_date', e.target.value)}
                  required
                  style={inputStyle}
                />
              </Field>
              <Field label="종료일" required style={{ flex: 1 }}>
                <input
                  type="date"
                  value={form.end_date}
                  min={form.start_date}
                  onChange={(e) => set('end_date', e.target.value)}
                  required
                  style={inputStyle}
                />
              </Field>
            </div>

            {/* Time range */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <Field label="시작 시간" style={{ flex: 1 }}>
                <input
                  type="time"
                  value={form.start_time}
                  onChange={(e) => set('start_time', e.target.value)}
                  style={inputStyle}
                />
              </Field>
              <Field label="종료 시간" style={{ flex: 1 }}>
                <input
                  type="time"
                  value={form.end_time}
                  onChange={(e) => set('end_time', e.target.value)}
                  style={inputStyle}
                />
              </Field>
            </div>

            {/* Venue + participants */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <Field label="장소" style={{ flex: 2 }}>
                <input
                  type="text"
                  value={form.venue}
                  onChange={(e) => set('venue', e.target.value)}
                  placeholder="교육 장소"
                  style={inputStyle}
                />
              </Field>
              <Field label="예상 인원" style={{ flex: 1 }}>
                <input
                  type="number"
                  value={form.expected_participants || ''}
                  onChange={(e) => set('expected_participants', Number(e.target.value))}
                  min={0}
                  placeholder="0"
                  style={inputStyle}
                />
              </Field>
            </div>

            {/* Description */}
            <Field label="설명">
              <textarea
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="과정에 대한 설명을 입력하세요"
                rows={3}
                style={{ ...inputStyle, resize: 'vertical', height: 'auto' }}
              />
            </Field>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '20px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '9px 20px',
                border: '1px solid rgba(112,115,124,0.3)',
                borderRadius: 'var(--radius-sm)',
                background: 'transparent',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--color-gray-700)',
              }}
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: '9px 24px',
                background: isLoading ? 'var(--color-gray-300)' : 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: isLoading ? 'not-allowed' : 'pointer',
              }}
            >
              {isLoading ? '저장 중...' : initialData ? '수정 완료' : '추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
  style,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', ...style }}>
      <label
        style={{
          fontSize: '12px',
          fontWeight: 600,
          color: 'var(--color-gray-700)',
        }}
      >
        {label}
        {required && <span style={{ color: 'var(--color-primary)', marginLeft: '2px' }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid rgba(112,115,124,0.3)',
  borderRadius: 'var(--radius-sm)',
  fontSize: '13px',
  color: 'var(--color-gray-900)',
  background: 'var(--surface)',
  outline: 'none',
  fontFamily: 'inherit',
};
