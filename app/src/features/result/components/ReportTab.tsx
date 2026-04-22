'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import type { Course } from '@/features/timeline/types';
import type { Participant, Survey, KeywordGroup } from '../types';

interface Props {
  course: Course;
  participants: Participant[];
  surveys: Survey[];
  keywords: KeywordGroup | null;
}

const COLORS = ['#3B82F6', '#22C55E', '#F97316', '#A855F7', '#EF4444', '#EAB308'];

export function ReportTab({ course, participants, surveys, keywords }: Props) {
  const attended = participants.filter((p) => p.attended).length;

  // Dept distribution
  const deptMap: Record<string, number> = {};
  participants.forEach((p) => { deptMap[p.department || '미입력'] = (deptMap[p.department || '미입력'] ?? 0) + 1; });
  const deptData = Object.entries(deptMap).map(([dept, count]) => ({ name: dept, value: count }));

  // Gender distribution
  const genderMap = { male: 0, female: 0, other: 0 };
  participants.forEach((p) => { genderMap[p.gender]++; });
  const genderData = [
    { name: '남성', value: genderMap.male },
    { name: '여성', value: genderMap.female },
    { name: '기타', value: genderMap.other },
  ].filter((d) => d.value > 0);

  // Experience range
  const expBuckets: Record<string, number> = { '1년 미만': 0, '1-3년': 0, '3-5년': 0, '5-10년': 0, '10년 이상': 0 };
  participants.forEach((p) => {
    const y = p.experience_years;
    if (y < 1) expBuckets['1년 미만']++;
    else if (y < 3) expBuckets['1-3년']++;
    else if (y < 5) expBuckets['3-5년']++;
    else if (y < 10) expBuckets['5-10년']++;
    else expBuckets['10년 이상']++;
  });
  const expData = Object.entries(expBuckets).map(([name, value]) => ({ name, value }));

  // Satisfaction scores
  const avg = (key: keyof Pick<Survey, 'satisfaction_overall' | 'satisfaction_content' | 'satisfaction_instructor' | 'satisfaction_facility'>) =>
    surveys.length ? parseFloat((surveys.reduce((s, r) => s + r[key], 0) / surveys.length).toFixed(2)) : 0;

  const satData = [
    { name: '종합', value: avg('satisfaction_overall') },
    { name: '내용', value: avg('satisfaction_content') },
    { name: '강사', value: avg('satisfaction_instructor') },
    { name: '시설', value: avg('satisfaction_facility') },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '20px auto', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary */}
      <div style={cardStyle}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700 }}>{course.course_name}</h2>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--color-gray-500)' }}>
          {course.start_date} ~ {course.end_date} · {course.venue}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {[
            { label: '예상 인원', value: course.expected_participants + '명' },
            { label: '실 참석', value: attended + '명' },
            { label: '설문 응답', value: surveys.length + '건' },
            { label: '종합 만족도', value: (avg('satisfaction_overall') || 0) + '점' },
          ].map(({ label, value }) => (
            <div key={label} style={{ textAlign: 'center', padding: '12px 0', background: 'var(--color-gray-100)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>{value}</div>
              <div style={{ fontSize: 11, color: 'var(--color-gray-500)', marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {participants.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Dept bar chart */}
          <div style={cardStyle}>
            <h3 style={chartTitle}>부서별 참석자</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" fontSize={11} />
                <YAxis type="category" dataKey="name" fontSize={11} width={70} />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gender pie */}
          <div style={cardStyle}>
            <h3 style={chartTitle}>성별 분포</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={genderData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                  {genderData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {surveys.length > 0 && (
        <div style={cardStyle}>
          <h3 style={chartTitle}>만족도 분석</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={satData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} fontSize={12} />
              <Tooltip />
              <Bar dataKey="value" fill="#0066FF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {keywords && (
        <div style={cardStyle}>
          <h3 style={chartTitle}>AI 키워드 분석</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {[
              { title: '긍정', color: '#22C55E', items: keywords.positive },
              { title: '부정', color: '#EF4444', items: keywords.negative },
              { title: '개선제안', color: '#F97316', items: keywords.suggestion },
            ].map(({ title, color, items }) => (
              <div key={title} style={{ padding: 12, background: color + '10', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}30` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 8 }}>{title}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {items.map((kw, i) => (
                    <span key={i} style={{ padding: '3px 8px', background: color + '20', borderRadius: 'var(--radius-full)', fontSize: 12, color, fontWeight: 500 }}>{kw}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {participants.length === 0 && surveys.length === 0 && (
        <div style={{ padding: 60, textAlign: 'center', color: 'var(--color-gray-500)', fontSize: 14 }}>
          참석자와 설문을 먼저 입력하면 분석 보고서가 생성됩니다.
        </div>
      )}
    </div>
  );
}

const cardStyle: React.CSSProperties = { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: 20, boxShadow: 'var(--shadow-card)' };
const chartTitle: React.CSSProperties = { margin: '0 0 14px', fontSize: 14, fontWeight: 700 };
