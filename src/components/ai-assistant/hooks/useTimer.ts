// ai-assistant/hooks/useTimer.ts
import { useState, useCallback } from 'react';

export const useTimer = () => {
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    const now = Date.now();
    setStartTime(now);
    setElapsedTime(0);
    
    const interval = setInterval(() => {
      setElapsedTime(Date.now() - now);
    }, 100);
    
    setTimerInterval(interval);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
  }, [timerInterval]);

  const resetTimer = useCallback(() => {
    setStartTime(null);
    setElapsedTime(0);
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
  }, [timerInterval]);

  return {
    startTime,
    elapsedTime,
    startTimer,
    stopTimer,
    resetTimer
  };
};