'use client';

import type { Course } from '@/features/timeline/types';
import type { CourseOverview } from '../types';

interface Props {
  course: Course;
  overview: CourseOverview;
}

export function PptExportButton({ course, overview }: Props) {
  const handleExport = async () => {
    const PptxGenJS = (await import('pptxgenjs')).default;
    const prs = new PptxGenJS();
    prs.layout = 'LAYOUT_16x9';

    const BLUE = '0066FF';
    const WHITE = 'FFFFFF';
    const DARK = '1A1A1A';
    const GRAY = '888888';

    function addTitleSlide(title: string, subtitle: string) {
      const slide = prs.addSlide();
      slide.addShape(prs.ShapeType.rect, { x: 0, y: 0, w: '100%', h: '100%', fill: { color: BLUE } });
      slide.addText(title, { x: 0.5, y: 2.5, w: 9, fontSize: 32, bold: true, color: WHITE, align: 'center' });
      slide.addText(subtitle, { x: 0.5, y: 3.5, w: 9, fontSize: 16, color: 'CCE0FF', align: 'center' });
    }

    function addContentSlide(title: string, content: string) {
      const slide = prs.addSlide();
      slide.addShape(prs.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.7, fill: { color: BLUE } });
      slide.addText(title, { x: 0.4, y: 0.1, w: 9.2, h: 0.5, fontSize: 18, bold: true, color: WHITE });
      slide.addText(content, { x: 0.5, y: 1.0, w: 9, h: 4.5, fontSize: 13, color: DARK, valign: 'top', wrap: true });
    }

    // Slide 1: Cover
    addTitleSlide(course.course_name, `${course.domain} | ${course.start_date} ~ ${course.end_date}`);

    // Slide 2: Purpose
    addContentSlide('교육 목적', overview.purpose || '-');

    // Slide 3: Basic Info
    const basicInfo = [
      `과정명: ${course.course_name}`,
      `일정: ${course.start_date} ~ ${course.end_date}`,
      `시간: ${course.start_time} ~ ${course.end_time}`,
      `장소: ${course.venue}`,
      `예상 인원: ${course.expected_participants}명`,
    ].join('\n');
    addContentSlide('기본 정보', basicInfo);

    // Slide 4: Instructors
    const instructorText = overview.instructors
      .map((ins, i) => `[강사 ${i + 1}] ${ins.name} (${ins.title})\n${ins.bio}`)
      .join('\n\n');
    addContentSlide('강사 소개', instructorText || '-');

    // Slide 5: Modules
    const moduleText = overview.modules
      .map((m) => `[모듈 ${m.order}] ${m.title} (${m.duration})\n${m.description}`)
      .join('\n\n');
    addContentSlide('교육 모듈', moduleText || '-');

    // Slide 6: Timetable
    const ttText = overview.timetable
      .map((r) => `${r.day} ${r.time}  ${r.content}  (${r.instructor})`)
      .join('\n');
    addContentSlide('시간표', ttText || '-');

    // Slide 7: Other
    addContentSlide('기타 사항', overview.other_info || '-');

    await prs.writeFile({ fileName: `${course.course_name}_개요.pptx` });
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '8px 16px', border: '1px solid rgba(112,115,124,0.3)',
        borderRadius: 'var(--radius-sm)', background: 'var(--surface)',
        fontSize: 13, fontWeight: 600, cursor: 'pointer', color: 'var(--color-gray-700)',
      }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 1v9M3 7l4 4 4-4M1 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      PPT 다운로드
    </button>
  );
}
