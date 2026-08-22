import React, { useState, useEffect, useCallback, useRef } from 'react';
import '../../styles/TestPlayer.css';
import { useAuth } from '../../context/AuthContext';

// ===================== TYPES =====================

interface Exam {
  id: string;
  name: string;
}

interface Standard {
  id: string;
  examId: string;
  name: string;
}

interface Subject {
  id: string;
  examId: string;
  name: string;
}

interface Question {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: number;
  explanation: string;
  difficulty: number;
  topic: string;
  concept: string;
}

interface TestConfig {
  examId: string;
  standardId: string;
  subjectId: string;
  timerMode: 'per-question' | 'total';
}

interface Submission {
  userId?: string;
  subjectId: string;
  standardId: string;
  startedAt: string;
  timeTakenSeconds: number;
  answers: {
    questionId: string;
    selectedOption: number | undefined;
  }[];
}

interface QuestionResult {
  questionId: string;
  questionText: string;
  topic: string;
  concept: string;
  difficulty: number;
  options: string[];
  correctOption: number;
  selectedOption: number | undefined;
  explanation: string;
  isCorrect: boolean;
  isAnswered: boolean;
}

interface TestResult {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePercentage: number;
  timeTakenSeconds: number;
  questionResults: QuestionResult[];
}

interface ResultData {
  questions: Question[];
  answers: Record<number, number>;
  result: TestResult;
  elapsed: number;
}

// ===================== API SERVICE =====================

const API_BASE = 'http://localhost:9000/api/test';

const api = {
  async getExams(): Promise<Exam[]> {
    const res = await fetch(`${API_BASE}/exams`);
    if (!res.ok) throw new Error('Failed to load exams');
    return res.json();
  },
  
  async getStandards(examId: string): Promise<Standard[]> {
    const res = await fetch(`${API_BASE}/standards?exam_id=${examId}`);
    if (!res.ok) throw new Error('Failed to load standards');
    return res.json();
  },
  
  async getSubjects(examId: string): Promise<Subject[]> {
    const res = await fetch(`${API_BASE}/subjects?exam_id=${examId}`);
    if (!res.ok) throw new Error('Failed to load subjects');
    return res.json();
  },
  
  async getQuestions(subjectId: string, standardId: string, limit: number = 10): Promise<Question[]> {
    const res = await fetch(`${API_BASE}/questions?subject_id=${subjectId}&standard_id=${standardId}&limit=${limit}`);
    if (!res.ok) throw new Error('Failed to load questions');
    return res.json();
  },
  
  async submitTest(submission: Submission): Promise<TestResult> {
    debugger;
    const res = await fetch(`${API_BASE}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submission)
    });
    if (!res.ok) throw new Error('Failed to submit test');
    return res.json();
  }
};

// ===================== CONSTANTS =====================

const TIME_PER_QUESTION: number = 30;
const TOTAL_TEST_TIME: number = 300;
const QUESTION_COUNT: number = 10;

// ===================== SETUP SCREEN =====================

interface SetupScreenProps {
  onStart: (config: TestConfig) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [standards, setStandards] = useState<Standard[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedExam, setSelectedExam] = useState<string>('');
  const [selectedStandard, setSelectedStandard] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [timerMode, setTimerMode] = useState<'per-question' | 'total'>('per-question');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState<boolean>(false);

  useEffect(() => {
    setAnimateIn(true);
    loadExams();
  }, []);

  const loadExams = async (): Promise<void> => {
    try {
      const data = await api.getExams();
      setExams(data);
    } catch (_e) {
      console.log(_e);
    } finally {
      setLoading(false);
    }
  };

  const handleExamChange = async (examId: string): Promise<void> => {
    setSelectedExam(examId);
    setSelectedStandard('');
    setSelectedSubject('');
    setStandards([]);
    setSubjects([]);
    
    if (!examId) return;
    
    try {
      const [stdData, subData] = await Promise.all([
        api.getStandards(examId),
        api.getSubjects(examId)
      ]);
      setStandards(stdData);
      setSubjects(subData);
    } catch (_e) {
      console.log(_e);
    }
  };

  const canStart = selectedExam && selectedStandard && selectedSubject;

  const handleStart = (): void => {
    if (!canStart) return;
    onStart({
      examId: selectedExam,
      standardId: selectedStandard,
      subjectId: selectedSubject,
      timerMode
    });
  };

  if (loading) {
    return (
      <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
        <div className="tp-loader">
          <div className="tp-loader-spinner"></div>
          <p className="tp-loader-text">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-card tp-setup">
        <div className="tp-setup-header">
          <div className="tp-setup-icon">
            <i className="pi pi-pencil" />
          </div>
          <div className="tp-setup-header-text">
            <h1 className="tp-title">Practice Test</h1>
            <p className="tp-subtitle">Select your preferences to begin</p>
          </div>
          <div className="tp-setup-badge">📝 Test</div>
        </div>

        {error && <div className="tp-error">{error}</div>}

        <div className="tp-form">
          <div className="tp-field">
            <label className="tp-label">
              <i className="pi pi-graduation-cap" />
              Exam
            </label>
            <select 
              value={selectedExam} 
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleExamChange(e.target.value)}
              className="tp-select"
            >
              <option value="">Select exam...</option>
              {exams.map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>

          <div className="tp-field">
            <label className="tp-label">
              <i className="pi pi-users" />
              Standard / Class
            </label>
            <select 
              value={selectedStandard} 
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedStandard(e.target.value)} 
              disabled={!selectedExam}
              className="tp-select"
            >
              <option value="">Select standard...</option>
              {standards.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="tp-field">
            <label className="tp-label">
              <i className="pi pi-book" />
              Subject
            </label>
            <select 
              value={selectedSubject} 
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedSubject(e.target.value)} 
              disabled={!selectedExam}
              className="tp-select"
            >
              <option value="">Select subject...</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="tp-field">
            <label className="tp-label">
              <i className="pi pi-clock" />
              Timer Mode
            </label>
            <div className="tp-mode-toggle">
              <button 
                className={`tp-mode-btn ${timerMode === 'per-question' ? 'active' : ''}`}
                onClick={() => setTimerMode('per-question')}
              >
                <div className="tp-mode-icon">⏱️</div>
                <div>
                  <div className="tp-mode-title">Per Question</div>
                  <div className="tp-mode-desc">30 seconds each</div>
                </div>
                {timerMode === 'per-question' && <div className="tp-mode-check">✓</div>}
              </button>
              <button 
                className={`tp-mode-btn ${timerMode === 'total' ? 'active' : ''}`}
                onClick={() => setTimerMode('total')}
              >
                <div className="tp-mode-icon">📊</div>
                <div>
                  <div className="tp-mode-title">Total Test</div>
                  <div className="tp-mode-desc">5 minutes total</div>
                </div>
                {timerMode === 'total' && <div className="tp-mode-check">✓</div>}
              </button>
            </div>
          </div>

          <button 
            className={`tp-btn-primary ${!canStart ? 'disabled' : ''}`} 
            onClick={handleStart} 
            disabled={!canStart}
          >
            <span className="tp-flex-center">
              <i className="pi pi-play" />
              <span style={{ marginLeft: 10 }}>Start Test</span>
              <i className="pi pi-arrow-right" style={{ marginLeft: 'auto' }} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ===================== TEST SCREEN =====================

interface TestScreenProps {
  config: TestConfig;
  onFinish: (data: {
    questions: Question[];
    answers: Record<number, number>;
    submission: Submission;
    elapsed: number;
  }) => void;
}

const TestScreen: React.FC<TestScreenProps> = ({ config, onFinish }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentQ, setCurrentQ] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [maxTime, setMaxTime] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [testStartTime] = useState<number>(Date.now());
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [animateIn, setAnimateIn] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const {user} = useAuth();

  

  useEffect(() => {
    
    setAnimateIn(true);
    loadQuestions();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      const initialTime = config.timerMode === 'per-question' ? TIME_PER_QUESTION : TOTAL_TEST_TIME;
      setMaxTime(initialTime);
      setTimeLeft(initialTime);
      startTimer(initialTime);
    }
  }, [questions]);

  const loadQuestions = async (): Promise<void> => {
    try {
      const data = await api.getQuestions(config.subjectId, config.standardId, QUESTION_COUNT);
      console.log(user?.id ?? user?.userId);
      setQuestions(data);
    } catch (_e) {
      console.log(_e);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = (time: number): void => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeLeft(time);
    setMaxTime(time);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (config.timerMode === 'per-question') {
            handleNext();
            return TIME_PER_QUESTION;
          } else {
            handleFinish();
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSelectOption = (optionIndex: number): void => {
    setAnswers(prev => ({ ...prev, [currentQ]: optionIndex }));
  };

  const handleNext = (): void => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    
    setTimeout(() => {
      if (currentQ < questions.length - 1) {
        const nextQ = currentQ + 1;
        setCurrentQ(nextQ);
        if (config.timerMode === 'per-question') {
          startTimer(TIME_PER_QUESTION);
        }
      } else {
        handleFinish();
      }
      setIsTransitioning(false);
    }, 300);
  };

  const handlePrev = (): void => {
    if (isTransitioning) return;
    if (currentQ > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentQ(currentQ - 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  const handleGoToQuestion = (index: number): void => {
    if (isTransitioning || index === currentQ) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentQ(index);
      if (config.timerMode === 'per-question') {
        startTimer(TIME_PER_QUESTION);
      }
      setIsTransitioning(false);
    }, 300);
  };

  const handleSubmitEarly = (): void => {
    if (window.confirm('Are you sure you want to submit?')) {
      handleFinish();
    }
  };

  const handleFinish = (): void => {
    if (timerRef.current) clearInterval(timerRef.current);
    const elapsed = Math.floor((Date.now() - testStartTime) / 1000);

    const submission: Submission = {
      userId: user?.id ?? user?.userId,
      subjectId: config.subjectId,
      standardId: config.standardId,
      startedAt: new Date(testStartTime).toISOString(),
      timeTakenSeconds: elapsed,
      answers: questions.map((q, i) => ({
        questionId: q.id,
        selectedOption: answers[i]
      }))
    };

    onFinish({ questions, answers, submission, elapsed });
  };

  if (loading) {
    return (
      <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
        <div className="tp-loader">
          <div className="tp-loader-spinner"></div>
          <p className="tp-loader-text">Loading questions...</p>
        </div>
      </div>
    );
  }
  
  if (questions.length === 0) {
    return (
      <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
        <div className="tp-card tp-error-state">
          <div className="tp-error-icon">😕</div>
          <h3>No questions available</h3>
          <p>Try selecting a different subject or standard.</p>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const labels = ['A', 'B', 'C', 'D'];
  const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const isLast = currentQ === questions.length - 1;
  const isWarn = timeLeft <= 10;
  const progress = ((currentQ + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  // Circular progress for timer
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const timerProgress = maxTime > 0 ? timeLeft / maxTime : 1;
  const dashOffset = circumference * (1 - timerProgress);

  return (
    <div className={`tp-container tp-test-screen ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-card tp-test">
        {/* Header */}
        <div className="tp-test-header">
          <div className="tp-q-counter">
            <span className="tp-q-num">{currentQ + 1}</span>
            <span className="tp-q-total">/{questions.length}</span>
          </div>
          <div className="tp-test-stats">
            <span className="tp-answered-count">
              <i className="pi pi-check-circle" />
              {answeredCount} answered
            </span>
            <button className="tp-btn-submit" onClick={handleSubmitEarly}>
              <i className="pi pi-check" />
              Submit
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="tp-progress-section">
          <div className="tp-progress-bar">
            <div className="tp-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="tp-progress-dots">
            {questions.map((_, i) => (
              <div 
                key={i}
                className={`tp-progress-dot ${answers[i] !== undefined ? 'answered' : ''} ${i === currentQ ? 'current' : ''}`}
                onClick={() => handleGoToQuestion(i)}
                title={`Question ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Timer */}
        <div className="tp-timer-wrap">
          <div className={`tp-timer-ring ${isWarn ? 'warn' : ''}`}>
            <svg viewBox="0 0 86 86">
              <circle className="tp-ring-bg" cx="43" cy="43" r={radius} />
              <circle
                className="tp-ring-fill"
                cx="43"
                cy="43"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className={`tp-timer ${isWarn ? 'warn' : ''}`}>
              <span className="tp-timer-mins">{mins.toString().padStart(2, '0')}</span>
              <span className="tp-timer-sep">:</span>
              <span className="tp-timer-secs">{secs.toString().padStart(2, '0')}</span>
            </div>
          </div>
          {isWarn && <div className="tp-timer-warn">⚠️ Time running out!</div>}
        </div>

        {/* Question */}
        <div className="tp-question-area">
          <div className="tp-q-meta">
            {q.topic && <span className="tp-q-topic"><i className="pi pi-tag" />{q.topic}</span>}
            {q.concept && <span className="tp-q-concept"><i className="pi pi-lightbulb" />{q.concept}</span>}
            <span className="tp-q-difficulty">
              {Array(q.difficulty).fill('⭐').join('')}
            </span>
          </div>
          <div className="tp-q-text">{q.questionText}</div>
        </div>

        {/* Options */}
        <div className="tp-opt-list">
          {options.map((opt, i) => (
            <div 
              key={i} 
              className={`tp-opt ${answers[currentQ] === i ? 'selected' : ''}`}
              onClick={() => handleSelectOption(i)}
            >
              <div className={`tp-opt-letter ${answers[currentQ] === i ? 'selected' : ''}`}>
                {labels[i]}
              </div>
              <div className="tp-opt-text">{opt}</div>
              {answers[currentQ] === i && (
                <div className="tp-opt-check">
                  <i className="pi pi-check" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Navigation */}
        <div className="tp-nav-bar">
          <button 
            className={`tp-nav-btn tp-nav-prev ${currentQ === 0 ? 'disabled' : ''}`} 
            onClick={handlePrev} 
            disabled={currentQ === 0}
          >
            <i className="pi pi-chevron-left" />
            <span>Previous</span>
          </button>

          <div className="tp-nav-center">
            <span className="tp-nav-progress">{currentQ + 1} / {questions.length}</span>
          </div>

          <button className="tp-nav-btn tp-nav-next" onClick={handleNext}>
            <span>{isLast ? 'Submit' : 'Next'}</span>
            <i className={`pi ${isLast ? 'pi-check' : 'pi-chevron-right'}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ===================== RESULT SCREEN =====================

interface ResultScreenProps {
  resultData: ResultData;
  onRetry: () => void;
  onReview: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ resultData, onRetry, onReview }) => {
  const { questions, answers, elapsed } = resultData;
  const [animateIn, setAnimateIn] = useState<boolean>(false);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  let correct = 0, wrong = 0, unanswered = 0;
  questions.forEach((q, i) => {
    const ans = answers[i];
    if (ans === undefined) unanswered++;
    else if (ans === q.correctOption) correct++;
    else wrong++;
  });

  const pct = questions.length > 0 ? correct / questions.length : 0;
  const pctDisplay = Math.round(pct * 100);
  
  let msg = 'Keep practicing!';
  let scoreClass = 'low';
  let emoji = '💪';
  let gradient = 'from-blue-400 to-blue-600';
  if (pct >= 0.9) {
    msg = 'Outstanding performance!';
    scoreClass = 'excellent';
    emoji = '🏆';
    gradient = 'from-yellow-400 to-orange-500';
  } else if (pct >= 0.7) {
    msg = 'Great job! Keep it up!';
    scoreClass = 'high';
    emoji = '🌟';
    gradient = 'from-emerald-400 to-emerald-600';
  } else if (pct >= 0.5) {
    msg = 'Good effort! Room for improvement.';
    scoreClass = 'mid';
    emoji = '📈';
    gradient = 'from-blue-400 to-blue-600';
  }

  const em = Math.floor(elapsed / 60);
  const es = elapsed % 60;

  // Circular score progress
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const stats = [
    { label: 'Correct', value: correct, icon: '✅', color: '#10b981' },
    { label: 'Incorrect', value: wrong, icon: '❌', color: '#ef4444' },
    { label: 'Unanswered', value: unanswered, icon: '⏭️', color: '#f59e0b' },
  ];

  return (
    <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-card tp-result">
        <div className="tp-result-header">
          <div className="tp-result-emoji">{emoji}</div>
          <h2 className="tp-result-title">Test Complete!</h2>
          
          <div className={`tp-score-circle ${scoreClass}`}>
            <svg viewBox="0 0 140 140">
              <circle className="tp-score-bg" cx="70" cy="70" r={radius} />
              <circle
                className="tp-score-fill"
                cx="70"
                cy="70"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="tp-score-big">
              {correct}<span className="tp-score-denom">/{questions.length}</span>
            </div>
          </div>
          
          <div className="tp-score-label">{msg}</div>
          <div className={`tp-score-pct ${scoreClass}`}>{pctDisplay}% correct</div>
        </div>

        <div className="tp-stat-row">
          {stats.map((stat) => (
            <div key={stat.label} className={`tp-stat-box ${stat.label.toLowerCase()}`}>
              <div className="tp-stat-icon">{stat.icon}</div>
              <div className="tp-stat-num">{stat.value}</div>
              <div className="tp-stat-name">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="tp-time-taken">
          <i className="pi pi-clock" />
          <span>Time taken: {em}m {es.toString().padStart(2, '0')}s</span>
        </div>

        <div className="tp-result-actions">
          <button className="tp-btn-secondary" onClick={onRetry}>
            <i className="pi pi-refresh" />
            <span>Retry</span>
          </button>
          <button className="tp-btn-primary" onClick={onReview}>
            <i className="pi pi-list" />
            <span>Review Answers</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ===================== REVIEW SCREEN =====================

interface ReviewScreenProps {
  resultData: ResultData;
  onBack: () => void;
}

const ReviewScreen: React.FC<ReviewScreenProps> = ({ resultData, onBack }) => {
  const { questions, answers } = resultData;
  const labels = ['A', 'B', 'C', 'D'];
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());
  const [animateIn, setAnimateIn] = useState<boolean>(false);

  useEffect(() => {
    setAnimateIn(true);
    // Auto-expand incorrect answers
    const initialOpen = new Set<number>();
    questions.forEach((q, i) => {
      const ans = answers[i];
      if (ans === undefined || ans !== q.correctOption) {
        initialOpen.add(i);
      }
    });
    setOpenItems(initialOpen);
  }, []);

  const toggleItem = (index: number): void => {
    setOpenItems(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const getScoreSummary = () => {
    let correct = 0, wrong = 0, unanswered = 0;
    questions.forEach((q, i) => {
      const ans = answers[i];
      if (ans === undefined) unanswered++;
      else if (ans === q.correctOption) correct++;
      else wrong++;
    });
    return { correct, wrong, unanswered, total: questions.length };
  };

  const summary = getScoreSummary();

  return (
    <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-card tp-review">
        <div className="tp-review-header-main">
          <div>
            <h2 className="tp-review-title">
              <i className="pi pi-list" />
              Review Answers
            </h2>
            <div className="tp-review-summary-stats">
              <span className="tp-review-stat correct">
                <i className="pi pi-check-circle" />
                {summary.correct} correct
              </span>
              <span className="tp-review-stat wrong">
                <i className="pi pi-times-circle" />
                {summary.wrong} incorrect
              </span>
              <span className="tp-review-stat unanswered">
                <i className="pi pi-circle-off" />
                {summary.unanswered} unanswered
              </span>
            </div>
          </div>
          <button className="tp-btn-ghost" onClick={onBack}>
            <i className="pi pi-arrow-left" />
            <span>Back</span>
          </button>
        </div>

        <div className="tp-review-list">
          {questions.map((q, i) => {
            const ans = answers[i];
            const isAnswered = ans !== undefined;
            const isCorrect = isAnswered && ans === q.correctOption;
            const statusClass = !isAnswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong');
            const statusIcon = !isAnswered ? '⏭️' : (isCorrect ? '✅' : '❌');
            const statusText = !isAnswered ? 'Unanswered' : (isCorrect ? 'Correct' : 'Incorrect');
            const isOpen = openItems.has(i);
            const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);

            return (
              <div 
                key={q.id} 
                className={`tp-review-q ${statusClass} ${isOpen ? 'open' : ''}`}
              >
                <div className="tp-review-header" onClick={() => toggleItem(i)}>
                  <div className="tp-review-title-area">
                    <span className="tp-review-status">{statusIcon}</span>
                    <span className="tp-review-qnum">Q{i + 1}.</span>
                    <span className="tp-review-question">{q.questionText}</span>
                  </div>
                  <div className="tp-review-badges">
                    <span className={`tp-badge ${statusClass}`}>{statusText}</span>
                    <div className={`tp-review-chevron ${isOpen ? 'open' : ''}`}>
                      <i className="pi pi-chevron-down" />
                    </div>
                  </div>
                </div>
                
                <div className="tp-review-body">
                  <div className="tp-review-meta">
                    <span><i className="pi pi-tag" />{q.topic || 'N/A'}</span>
                    <span><i className="pi pi-lightbulb" />{q.concept || 'N/A'}</span>
                    <span>⭐ {q.difficulty}</span>
                  </div>
                  
                  <div className="tp-review-answers">
                    <div className={`tp-review-your-answer ${!isAnswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong')}`}>
                      <span className="tp-answer-label">Your answer:</span>
                      <strong>
                        {isAnswered ? `${labels[ans]}. ${options[ans]}` : 'Not answered'}
                      </strong>
                    </div>
                    <div className="tp-correct-answer">
                      <span className="tp-answer-label">Correct answer:</span>
                      <strong>{labels[q.correctOption]}. {options[q.correctOption]}</strong>
                    </div>
                  </div>
                  
                  <div className="tp-explanation">
                    <div className="tp-explanation-icon">💡</div>
                    <div className="tp-explanation-text">
                      <strong>Explanation:</strong> {q.explanation || 'No explanation provided.'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ===================== MAIN COMPONENT =====================

const TestPlayer: React.FC = () => {
  const [screen, setScreen] = useState<'setup' | 'test' | 'result' | 'review'>('setup');
  const [testConfig, setTestConfig] = useState<TestConfig | null>(null);
  const [resultData, setResultData] = useState<ResultData | null>(null);

  const handleStart = (config: TestConfig): void => {
    setTestConfig(config);
    setScreen('test');
  };

  const handleFinish = async (data: {
    questions: Question[];
    answers: Record<number, number>;
    submission: Submission;
    elapsed: number;
  }): Promise<void> => {
    const { questions, answers, submission, elapsed } = data;

    let result: TestResult;
    
    try {
      debugger;
      result = await api.submitTest(submission);
    } catch (_e) {
      // Local calculation fallback
      let correct = 0, wrong = 0, unanswered = 0;
      const questionResults: QuestionResult[] = questions.map((q, i) => {
        const ans = answers[i];
        const isAnswered = ans !== undefined;
        const isCorrect = isAnswered && ans === q.correctOption;
        if (!isAnswered) unanswered++;
        else if (isCorrect) correct++;
        else wrong++;
        return {
          questionId: q.id,
          questionText: q.questionText,
          topic: q.topic,
          concept: q.concept,
          difficulty: q.difficulty,
          options: [q.optionA, q.optionB, q.optionC, q.optionD],
          correctOption: q.correctOption,
          selectedOption: ans,
          explanation: q.explanation,
          isCorrect,
          isAnswered
        };
      });
      
      result = {
        totalQuestions: questions.length,
        correctCount: correct,
        wrongCount: wrong,
        unansweredCount: unanswered,
        scorePercentage: questions.length > 0 ? Math.round(correct / questions.length * 100) : 0,
        timeTakenSeconds: elapsed,
        questionResults
      };
    }

    setResultData({ questions, answers, result, elapsed });
    setScreen('result');
  };

  const handleRetry = (): void => {
    setTestConfig(null);
    setResultData(null);
    setScreen('setup');
  };

  const handleReview = (): void => {
    setScreen('review');
  };

  const handleBackToResult = (): void => {
    setScreen('result');
  };

  return (
    <div className="test-player-wrapper">
      {screen === 'setup' && <SetupScreen onStart={handleStart} />}
      {screen === 'test' && testConfig && <TestScreen config={testConfig} onFinish={handleFinish} />}
      {screen === 'result' && resultData && (
        <ResultScreen resultData={resultData} onRetry={handleRetry} onReview={handleReview} />
      )}
      {screen === 'review' && resultData && (
        <ReviewScreen resultData={resultData} onBack={handleBackToResult} />
      )}
    </div>
  );
};

export default TestPlayer;