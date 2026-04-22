'use client';

import { useState } from 'react';
import { useCourses } from '@/features/timeline/hooks/useCourses';
import type { Course } from '@/features/timeline/types';
import { useOverview, useUpsertOverview } from '../hooks/useOverview';
import { OverviewForm } from './OverviewForm';
import { PptExportButton } from './PptExportButton';

export function OverviewPage() {
  const { data: courses = [] } = useCourses();
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? null;

  const { data: overview, isLoading } = useOverview(selectedCourseId);
  const upsert = useUpsertOverview(selectedCourseId);

  const [saved, setSaved] = useState(false);

  const handleSave = (id: string | undefined, data: Parameters<typeof upsert.mutate>[0]['input']) => {
    upsert.mutate(
      { id, input: data },
      { onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000); } }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <header style={headerStyle}>
        <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>교육과정 관리</h1>
        <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--color-gray-500)', fontWeight: 500 }}>과정 개요</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          {saved && <span style={{ fontSize: 12, color: 'var(--color-success)', fontWeight: 600 }}>저장됨</span>}
          {selectedCourse && overview && <PptExportButton course={selectedCourse} overview={overview} />}
        </div>
      </header>

      {/* Course selector */}
      <div style={{ padding: '12px 20px', background: 'var(--surface)', borderBottom: '1px solid rgba(112,115,124,0.16)' }}>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid rgba(112,115,124,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontFamily: 'inherit', background: 'var(--surface)', minWidth: 280 }}
        >
          <option value="">— 과정을 선택하세요 —</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.domain} · {c.course_name}</option>
          ))}
        </select>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', background: 'var(--background)' }}>
        {!selectedCourse && (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--color-gray-500)', fontSize: 14 }}>
            타임라인에서 과정을 먼저 추가한 후, 위에서 과정을 선택하세요.
          </div>
        )}
        {selectedCourse && isLoading && (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--color-gray-500)', fontSize: 14 }}>불러오는 중...</div>
        )}
        {selectedCourse && !isLoading && (
          <div style={{ maxWidth: 800, margin: '0 auto', background: 'var(--surface)', boxShadow: 'var(--shadow-card)', borderRadius: 'var(--radius-lg)', marginTop: 20, marginBottom: 20, overflow: 'hidden' }}>
            <OverviewForm
              course={selectedCourse}
              existing={overview}
              onSave={handleSave}
              isSaving={upsert.isPending}
            />
          </div>
        )}
      </div>
    </div>
  );
}

const headerStyle: React.CSSProperties = {
  padding: '0 20px', height: 52, display: 'flex', alignItems: 'center',
  background: 'var(--surface)', borderBottom: '1px solid rgba(112,115,124,0.16)',
  boxShadow: 'var(--shadow-card)', flexShrink: 0,
};
