export interface Instructor {
  name: string;
  title: string;
  bio: string;
}

export interface Module {
  order: number;
  title: string;
  duration: string;
  description: string;
}

export interface TimetableRow {
  day: string;
  time: string;
  content: string;
  instructor: string;
}

export interface CourseOverview {
  id: string;
  course_id: string;
  // Section 1
  purpose: string;
  // Section 2: basic info loaded from courses table
  // Section 3
  target_audience: string;
  // Section 4
  instructors: Instructor[];
  // Section 5
  modules: Module[];
  // Section 6
  timetable: TimetableRow[];
  // Section 7
  other_info: string;
  created_at: string;
  updated_at: string;
}

export type OverviewUpsertInput = Omit<CourseOverview, 'id' | 'created_at' | 'updated_at'>;
