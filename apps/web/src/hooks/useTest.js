import { useState, useEffect, useRef, useCallback } from 'react';

const TIME_PER_QUESTION = 30;
const TOTAL_TEST_TIME = 300;

export const useTestTimer = (mode, onTimeUp) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  const startTimer = useCallback((time) => {
    clearInterval(timerRef.current);
    setTimeLeft(time);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [onTimeUp]);

  const stopTimer = useCallback(() => {
    clearInterval(timerRef.current);
  }, []);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return { timeLeft, startTimer, stopTimer, formatTime };
};

export const useTestState = (questionCount = 10) => {
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);

  const selectOption = useCallback((questionIndex, optionIndex) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }));
  }, []);

  const goToQuestion = useCallback((index) => {
    if (index >= 0 && index < questionCount) {
      setCurrentQ(index);
    }
  }, [questionCount]);

  const nextQuestion = useCallback(() => {
    goToQuestion(currentQ + 1);
  }, [currentQ, goToQuestion]);

  const prevQuestion = useCallback(() => {
    goToQuestion(currentQ - 1);
  }, [currentQ, goToQuestion]);

  return {
    answers,
    currentQ,
    selectOption,
    goToQuestion,
    nextQuestion,
    prevQuestion
  };
};