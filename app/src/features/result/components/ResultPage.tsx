'use client';

import { useState } from 'react';
import { useCourses } from '@/features/timeline/hooks/useCourses';
import { useParticipants, useSurveys, useAddParticipant, useDeleteParticipant, useAddSurvey, useAnalyzeKeywords } from '../hooks/useResult';
import type { KeywordGroup, ParticipantInput, SurveyInput } from '../types';
import { ParticipantsTab } from './ParticipantsTab';
import { SurveyTab } from './SurveyTab';
import { ReportTab } from './ReportTab';

type Tab = 'participants' | 'survey' | 'report';

export function ResultPage() {
  const { data: courses = [] } = useCourses();
  const [courseId, setCourseId] = useState('');
  const [tab, setTab] = useState<Tab>('participants');
  const [keywords, setKeywords] = useState<KeywordGroup | null>(null);

  const { data: participants = [] } = useParticipants(courseId);
  const { data: surveys = [] } = useSurveys(courseId);
  const addParticipant = useAddParticipant(courseId);
  const deleteParticipant = useDeleteParticipant(courseId);
  const addSurvey = useAddSurvey(courseId);
  const analyzeKeywords = useAnalyzeKeywords();

  const course = courses.find((c) => c.id === courseId);

  const handleAnalyze = () => {
    const comments = surveys.map((s: { comment: string }) => s.comment).filter(Boolean);
    analyzeKeywords.mutate(comments, { onSuccess: setKeywords });
  };

  const handleAddParticipant = (input: ParticipantInput) => addParticipant.mutate(input);
  const handleDeleteParticipant = (id: string) => deleteParticipant.mutate(id);
  const handleAddSurvey = (input: SurveyInput) => addSurvey.mutate(input);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <header style={headerStyle}>
        <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>교육과정 관리</h1>
        <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--color-gray-500)', fontWeight: 500 }}>과정 결과</span>
        {tab === 'report' && course && (
          <button onClick={() => window.print()} style={{ marginLeft: 'auto', ...printBtnStyle }}>
            보고서 출력
          </button>
        )}
      </header>

      {/* Course selector */}
      <div style={{ padding: '12px 20px', background: 'var(--surface)', borderBottom: '1px solid rgba(112,115,124,0.16)', display: 'flex', alignItems: 'center', gap: 16 }}>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid rgba(112,115,124,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontFamily: 'inherit', background: 'var(--surface)', minWidth: 280 }}>
          <option value="">— 과정을 선택하세요 —</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.domain} · {c.course_name}</option>)}
        </select>

        {/* Tabs */}
        {courseId && (
          <div style={{ display: 'flex', gap: 4 }}>
            {(['participants', 'survey', 'report'] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                style={{ padding: '6px 14px', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  background: tab === t ? 'var(--color-primary)' : 'transparent',
                  color: tab === t ? '#fff' : 'var(--color-gray-700)' }}>
                {t === 'participants' ? '참석자' : t === 'survey' ? '설문' : '분석 보고서'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', background: 'var(--background)' }}>
        {!courseId ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--color-gray-500)', fontSize: 14 }}>과정을 선택하세요.</div>
        ) : tab === 'participants' ? (
          <ParticipantsTab courseId={courseId} participants={participants} onAdd={handleAddParticipant} onDelete={handleDeleteParticipant} isAdding={addParticipant.isPending} />
        ) : tab === 'survey' ? (
          <SurveyTab courseId={courseId} participants={participants} surveys={surveys} onAdd={handleAddSurvey} onAnalyze={handleAnalyze} keywords={keywords} isAnalyzing={analyzeKeywords.isPending} isAdding={addSurvey.isPending} />
        ) : (
          <ReportTab course={course!} participants={participants} surveys={surveys} keywords={keywords} />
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
const printBtnStyle: React.CSSProperties = {
  padding: '7px 14px', border: '1px solid rgba(112,115,124,0.3)',
  borderRadius: 'var(--radius-sm)', background: 'var(--surface)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
};
