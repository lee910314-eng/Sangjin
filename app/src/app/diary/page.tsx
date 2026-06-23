import { DiaryPage } from '@/features/diary/components/DiaryPage';

export const metadata = {
  title: '나의 일기',
  description: '매일 10시 알림과 함께 하루를 기록해요',
};

export default function Page() {
  return <DiaryPage />;
}
