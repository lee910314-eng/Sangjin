export interface Participant {
  id: string;
  course_id: string;
  name: string;
  department: string;
  position: string;
  gender: 'male' | 'female' | 'other';
  experience_years: number;
  attended: boolean;
  created_at: string;
}

export type ParticipantInput = Omit<Participant, 'id' | 'created_at'>;

export interface Survey {
  id: string;
  course_id: string;
  participant_id: string;
  satisfaction_overall: number;  // 1-5
  satisfaction_content: number;
  satisfaction_instructor: number;
  satisfaction_facility: number;
  comment: string;
  created_at: string;
}

export type SurveyInput = Omit<Survey, 'id' | 'created_at'>;

export interface KeywordGroup {
  positive: string[];
  negative: string[];
  suggestion: string[];
}
