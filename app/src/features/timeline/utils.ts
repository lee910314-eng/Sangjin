import type { Course, TimelineView } from './types';

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getViewRange(
  view: TimelineView,
  referenceDate: string
): { start: Date; end: Date; totalDays: number } {
  const ref = parseDate(referenceDate);
  const year = ref.getFullYear();
  const month = ref.getMonth();

  if (view === 'annual') {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    const totalDays = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
    return { start, end, totalDays };
  }

  if (view === 'monthly') {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    return { start, end, totalDays: end.getDate() };
  }

  // weekly: Mon–Sun
  const dow = ref.getDay();
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const start = new Date(ref);
  start.setDate(ref.getDate() + mondayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end, totalDays: 7 };
}

export function getCoursePosition(
  course: Course,
  viewStart: Date,
  totalDays: number
): { left: number; width: number } | null {
  const cs = parseDate(course.start_date);
  const ce = parseDate(course.end_date);
  const viewEnd = new Date(viewStart);
  viewEnd.setDate(viewStart.getDate() + totalDays - 1);

  if (ce < viewStart || cs > viewEnd) return null;

  const clampedStart = cs < viewStart ? viewStart : cs;
  const clampedEnd = ce > viewEnd ? viewEnd : ce;

  const startOffset = Math.round((clampedStart.getTime() - viewStart.getTime()) / 86400000);
  const duration = Math.round((clampedEnd.getTime() - clampedStart.getTime()) / 86400000) + 1;

  return {
    left: (startOffset / totalDays) * 100,
    width: Math.max((duration / totalDays) * 100, 0.5),
  };
}

export function navigateDate(refDate: string, view: TimelineView, dir: 1 | -1): string {
  const d = parseDate(refDate);
  if (view === 'annual') d.setFullYear(d.getFullYear() + dir);
  else if (view === 'monthly') d.setMonth(d.getMonth() + dir);
  else d.setDate(d.getDate() + 7 * dir);
  return formatDate(d);
}

export function formatRangeLabel(refDate: string, view: TimelineView): string {
  const d = parseDate(refDate);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  if (view === 'annual') return `${year}년`;
  if (view === 'monthly') return `${year}년 ${month}월`;
  const dow = d.getDay();
  const mon = new Date(d);
  mon.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow));
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return `${year}년 ${month}월 ${mon.getDate()}일 – ${sun.getDate()}일`;
}

export function getHeaderLabels(
  view: TimelineView,
  start: Date,
  totalDays: number
): Array<{ label: string; widthPct: number }> {
  if (view === 'annual') {
    const year = start.getFullYear();
    const months = Array.from({ length: 12 }, (_, i) => {
      const daysInMonth = new Date(year, i + 1, 0).getDate();
      return {
        label: `${i + 1}월`,
        widthPct: (daysInMonth / totalDays) * 100,
      };
    });
    return months;
  }

  if (view === 'monthly') {
    return Array.from({ length: totalDays }, (_, i) => ({
      label: String(i + 1),
      widthPct: 100 / totalDays,
    }));
  }

  // weekly
  const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return {
      label: `${DAY_LABELS[i]}\n${d.getDate()}`,
      widthPct: 100 / 7,
    };
  });
}

export function stackCourses(
  courses: Course[],
  viewStart: Date,
  totalDays: number
): Array<{ course: Course; lane: number }> {
  const lanes: Array<{ end: Date }[]> = [];
  return courses.map((course) => {
    const pos = getCoursePosition(course, viewStart, totalDays);
    if (!pos) return { course, lane: 0 };

    const cs = parseDate(course.start_date);
    const ce = parseDate(course.end_date);

    const laneIdx = lanes.findIndex((lane) =>
      lane.every((slot) => cs > slot.end || ce < parseDate(course.start_date))
    );

    let targetLane: number;
    if (laneIdx === -1) {
      targetLane = lanes.length;
      lanes.push([{ end: ce }]);
    } else {
      targetLane = laneIdx;
      lanes[laneIdx].push({ end: ce });
    }
    return { course, lane: targetLane };
  });
}

export function formatKoreanDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export const STATUS_LABELS: Record<string, string> = {
  planned: '예정',
  ongoing: '진행중',
  completed: '완료',
  cancelled: '취소',
};

export const STATUS_COLORS: Record<string, string> = {
  planned: '#3B82F6',
  ongoing: '#22C55E',
  completed: '#888888',
  cancelled: '#EF4444',
};
