'use client';

import { useEffect, useRef, useState } from 'react';

const ALARM_HOUR = 10;
const ALARM_MINUTE = 0;
const STORAGE_KEY = 'diary-alarm-last-fired';

export function useDailyAlarm() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    setPermission(Notification.permission);
  }, []);

  const requestPermission = async () => {
    if (!('Notification' in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const checkAlarm = () => {
      const now = new Date();
      const isAlarmTime =
        now.getHours() === ALARM_HOUR && now.getMinutes() === ALARM_MINUTE;

      if (!isAlarmTime) return;

      const today = now.toISOString().split('T')[0];
      const lastFired = localStorage.getItem(STORAGE_KEY);

      if (lastFired === today) return;

      localStorage.setItem(STORAGE_KEY, today);

      new Notification('오늘의 일기를 작성해요', {
        body: '하루를 기록하는 시간입니다. 일기를 쓰러 가볼까요?',
        icon: '/favicon.ico',
        tag: 'daily-diary',
      });
    };

    checkAlarm();
    intervalRef.current = setInterval(checkAlarm, 60_000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [permission]);

  return { permission, requestPermission };
}
