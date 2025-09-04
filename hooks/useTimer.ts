
import { useState, useRef, useCallback } from 'react';

export const useTimer = (initialState = 0) => {
  const [time, setTime] = useState(initialState);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const startTimer = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    const startTime = Date.now() - time * 1000;
    timerRef.current = window.setInterval(() => {
      setTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
  }, [isRunning, time]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    stopTimer();
    setTime(0);
  }, [stopTimer]);

  return { time, startTimer, stopTimer, resetTimer, isRunning };
};
