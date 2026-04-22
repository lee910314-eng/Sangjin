export type Domain = '전략' | '재무' | 'HR' | 'SCM' | '마케팅';
export type CourseStatus = 'planned' | 'ongoing' | 'completed' | 'cancelled';

export interface Course {
  id: string;
  domain: Domain;
  course_name: string;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string;   // HH:MM
  venue: string;
  expected_participants: number;
  description: string;
  status: CourseStatus;
  created_at: string;
  updated_at: string;
}

export type CourseCreateInput = Omit<Course, 'id' | 'created_at' | 'updated_at'>;
export type CourseUpdateInput = Partial<CourseCreateInput>;

export type TimelineView = 'annual' | 'monthly' | 'weekly';

export interface TimelineFilter {
  domains: Domain[];
  view: TimelineView;
  referenceDate: string; // YYYY-MM-DD
}

export const DOMAIN_COLORS: Record<Domain, string> = {
  전략: '#3B82F6',
  재무: '#22C55E',
  HR: '#F97316',
  SCM: '#A855F7',
  마케팅: '#EF4444',
};

export const DOMAIN_BG_COLORS: Record<Domain, string> = {
  전략: '#EFF6FF',
  재무: '#F0FDF4',
  HR: '#FFF7ED',
  SCM: '#FAF5FF',
  마케팅: '#FEF2F2',
};

export const ALL_DOMAINS: Domain[] = ['전략', '재무', 'HR', 'SCM', '마케팅'];
