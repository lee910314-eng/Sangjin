export interface DiaryEntry {
  id: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
  content: string;
  mood: 'great' | 'good' | 'neutral' | 'bad' | 'terrible';
  createdAt: string;
  updatedAt: string;
}

export const MOOD_LABELS: Record<DiaryEntry['mood'], string> = {
  great: '최고',
  good: '좋음',
  neutral: '보통',
  bad: '나쁨',
  terrible: '최악',
};

export const MOOD_COLORS: Record<DiaryEntry['mood'], string> = {
  great: '#0066FF',
  good: '#00BF40',
  neutral: '#70737C',
  bad: '#FF8C00',
  terrible: '#FF4242',
};
