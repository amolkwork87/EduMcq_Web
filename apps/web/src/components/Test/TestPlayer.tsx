import React, { useState, useEffect, useCallback, useRef } from 'react';
import '../../styles/TestPlayer.css';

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
  userId: string;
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
    const res = await fetch(`${API_BASE}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submission)
    });
    if (!res.ok) throw new Error('Failed to submit test');
    return res.json();
  }
};

// ===================== MOCK DATA (Fallback) =====================

// const MOCK_EXAMS: Exam[] = [
//   { id: 'e1', name: 'SOF IMO' },
//   { id: 'e2', name: 'CBSE' },
//   { id: 'e3', name: 'ICSE' }
// ];

// const MOCK_STANDARDS: Standard[] = [
//   { id: 's6', examId: 'e1', name: 'Class 6' },
//   { id: 's7', examId: 'e1', name: 'Class 7' },
//   { id: 's8', examId: 'e1', name: 'Class 8' },
//   { id: 's9', examId: 'e2', name: 'Class 9' },
//   { id: 's10', examId: 'e2', name: 'Class 10' }
// ];

// const MOCK_SUBJECTS: Subject[] = [
//   { id: 'sub1', examId: 'e1', name: 'Mathematics' },
//   { id: 'sub2', examId: 'e1', name: 'Science' },
//   { id: 'sub3', examId: 'e2', name: 'Mathematics' },
//   { id: 'sub4', examId: 'e2', name: 'Physics' }
// ];

// const MOCK_QUESTIONS: Question[] = [
//   { 
//     id: 'q1', 
//     questionText: 'What is the HCF of 12 and 18?', 
//     optionA: '2', 
//     optionB: '4', 
//     optionC: '6', 
//     optionD: '9', 
//     correctOption: 2, 
//     explanation: 'Factors of 12: 1,2,3,4,6,12. Factors of 18: 1,2,3,6,9,18. HCF=6.', 
//     difficulty: 1, 
//     topic: 'Number Theory', 
//     concept: 'HCF and LCM' 
//   },
//   { 
//     id: 'q2', 
//     questionText: 'In triangle ABC, if angle A = 50° and angle B = 70°, what is angle C?', 
//     optionA: '50°', 
//     optionB: '60°', 
//     optionC: '70°', 
//     optionD: '80°', 
//     correctOption: 1, 
//     explanation: 'Sum of angles = 180°. Angle C = 180 - 50 - 70 = 60°.', 
//     difficulty: 2, 
//     topic: 'Geometry', 
//     concept: 'Angle Sum Property' 
//   },
//   { 
//     id: 'q3', 
//     questionText: 'What is (-7) + (+3)?', 
//     optionA: '-10', 
//     optionB: '-4', 
//     optionC: '4', 
//     optionD: '10', 
//     correctOption: 1, 
//     explanation: '(-7) + 3 = -4.', 
//     difficulty: 1, 
//     topic: 'Number Theory', 
//     concept: 'Integers' 
//   },
//   { 
//     id: 'q4', 
//     questionText: 'If x + 5 = 12, what is x?', 
//     optionA: '5', 
//     optionB: '7', 
//     optionC: '17', 
//     optionD: '8', 
//     correctOption: 1, 
//     explanation: 'x = 12 - 5 = 7.', 
//     difficulty: 1, 
//     topic: 'Algebra', 
//     concept: 'Simple Equations' 
//   },
//   { 
//     id: 'q5', 
//     questionText: 'Area of rectangle with length 8cm and breadth 5cm?', 
//     optionA: '13 cm²', 
//     optionB: '26 cm²', 
//     optionC: '40 cm²', 
//     optionD: '45 cm²', 
//     correctOption: 2, 
//     explanation: 'Area = 8 × 5 = 40 cm².', 
//     difficulty: 1, 
//     topic: 'Mensuration', 
//     concept: 'Area of Rectangle' 
//   }
// ];

// ===================== ICONS =====================

const PlayIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z"/>
  </svg>
);

const PrevIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const NextIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const CheckIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ListIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const RetryIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 4v6h6" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </svg>
);

const BackIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ChevronIcon: React.FC<{ open?: boolean }> = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s ease' }}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const AwardIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15v2m-6 4h12M6 21l1-4h10l1 4M8 9l1-2 2-1 3 1 2 2-2 3-3 1-3-1-2-3z" />
    <path d="M14 8l-2-3-2 3" />
  </svg>
);

const ClockIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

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

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async (): Promise<void> => {
    try {
      const data = await api.getExams();
      setExams(data);
    } catch (_e) {
      //setExams(MOCK_EXAMS);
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
      // setStandards(MOCK_STANDARDS.filter(s => s.examId === examId));
      // setSubjects(MOCK_SUBJECTS.filter(s => s.examId === examId));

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
      <div className="tp-card">
        <div className="tp-loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="tp-card tp-setup">
      <div className="tp-setup-header">
        <div className="tp-setup-badge">📝 Practice Test</div>
        <h1 className="tp-title">Start a practice test</h1>
        <p className="tp-subtitle">Select your preferences to begin</p>
      </div>

      {error && <div className="tp-error">{error}</div>}

      <div className="tp-field">
        <label className="tp-label">Exam</label>
        <select 
          value={selectedExam} 
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleExamChange(e.target.value)}
        >
          <option value="">Select exam...</option>
          {exams.map(e => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>
      </div>

      <div className="tp-field">
        <label className="tp-label">Standard / Class</label>
        <select 
          value={selectedStandard} 
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedStandard(e.target.value)} 
          disabled={!selectedExam}
        >
          <option value="">Select standard...</option>
          {standards.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="tp-field">
        <label className="tp-label">Subject</label>
        <select 
          value={selectedSubject} 
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedSubject(e.target.value)} 
          disabled={!selectedExam}
        >
          <option value="">Select subject...</option>
          {subjects.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="tp-field">
        <label className="tp-label">Timer mode</label>
        <div className="tp-mode-toggle">
          <button 
            className={`tp-mode-btn ${timerMode === 'per-question' ? 'active' : ''}`}
            onClick={() => setTimerMode('per-question')}
          >
            <div className="tp-mode-title">⏱️ Per question</div>
            <div className="tp-mode-desc">30s each</div>
          </button>
          <button 
            className={`tp-mode-btn ${timerMode === 'total' ? 'active' : ''}`}
            onClick={() => setTimerMode('total')}
          >
            <div className="tp-mode-title">📊 Total test</div>
            <div className="tp-mode-desc">5 min total</div>
          </button>
        </div>
      </div>

      <button className="tp-btn-primary" onClick={handleStart} disabled={!canStart}>
        <span className="tp-flex-center">
          <PlayIcon />
          <span style={{ marginLeft: 10 }}>Start test</span>
        </span>
      </button>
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
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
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
      setQuestions(data);
    } catch (_e) {
      //setQuestions(MOCK_QUESTIONS);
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
    }, 200);
  };

  const handlePrev = (): void => {
    if (isTransitioning) return;
    if (currentQ > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentQ(currentQ - 1);
        setIsTransitioning(false);
      }, 200);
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
    }, 200);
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
      userId: '00000000-0000-0000-0000-000000000000',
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
      <div className="tp-card">
        <div className="tp-loading">Loading questions...</div>
      </div>
    );
  }
  
  if (questions.length === 0) {
    return (
      <div className="tp-card">
        <div className="tp-error">No questions available.</div>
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

  // Circular progress for timer
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const timerProgress = maxTime > 0 ? timeLeft / maxTime : 1;
  const dashOffset = circumference * (1 - timerProgress);

  return (
    <div className="tp-card tp-test">
      {/* Header */}
      <div className="tp-test-header">
        <div className="tp-q-counter">
          <span className="tp-q-num">{currentQ + 1}</span>
          <span className="tp-q-total">/{questions.length}</span>
        </div>
        <button className="tp-btn-ghost" onClick={handleSubmitEarly}>Submit test</button>
      </div>

      {/* Progress Bar */}
      <div className="tp-progress-bar">
        <div className="tp-progress-fill" style={{ width: `${progress}%` }} />
        <div className="tp-progress-dots">
          {questions.map((_, i) => (
            <div 
              key={i}
              className={`tp-progress-dot ${i <= currentQ ? 'done' : ''} ${i === currentQ ? 'current' : ''}`}
              onClick={() => handleGoToQuestion(i)}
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
      </div>

      {/* Question */}
      <div className="tp-question-area">
        <div className="tp-q-meta">
          {q.topic && <span className="tp-q-topic">{q.topic}</span>}
          {q.concept && <span className="tp-q-concept">{q.concept}</span>}
          <span className="tp-q-difficulty">★ {q.difficulty}</span>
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
                <CheckIcon />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="tp-nav-bar">
        <button className="tp-nav-btn tp-nav-prev" onClick={handlePrev} disabled={currentQ === 0}>
          <PrevIcon />
          <span>Previous</span>
        </button>

        <button className="tp-nav-btn tp-nav-next" onClick={handleNext}>
          <span>{isLast ? 'Submit' : 'Next'}</span>
          {isLast ? <CheckIcon /> : <NextIcon />}
        </button>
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
  if (pct >= 0.9) {
    msg = 'Outstanding performance!';
    scoreClass = 'excellent';
    emoji = '🏆';
  } else if (pct >= 0.7) {
    msg = 'Great job! Keep it up!';
    scoreClass = 'high';
    emoji = '🌟';
  } else if (pct >= 0.5) {
    msg = 'Good effort! Room for improvement.';
    scoreClass = 'mid';
    emoji = '📈';
  }

  const em = Math.floor(elapsed / 60);
  const es = elapsed % 60;

  // Circular score progress
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="tp-card tp-result">
      <div className="tp-result-header">
        <div className="tp-result-emoji">{emoji}</div>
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
        <div className="tp-score-pct">{pctDisplay}% correct</div>
      </div>

      <div className="tp-stat-row">
        <div className="tp-stat-box correct">
          <div className="tp-stat-icon">✅</div>
          <div className="tp-stat-num">{correct}</div>
          <div className="tp-stat-name">Correct</div>
        </div>
        <div className="tp-stat-box wrong">
          <div className="tp-stat-icon">❌</div>
          <div className="tp-stat-num">{wrong}</div>
          <div className="tp-stat-name">Incorrect</div>
        </div>
        <div className="tp-stat-box unanswered">
          <div className="tp-stat-icon">⏭️</div>
          <div className="tp-stat-num">{unanswered}</div>
          <div className="tp-stat-name">Unanswered</div>
        </div>
      </div>

      <div className="tp-time-taken">
        <ClockIcon />
        <span>Time taken: {em}m {es.toString().padStart(2, '0')}s</span>
      </div>

      <div className="tp-result-actions">
        <button className="tp-btn-secondary" onClick={onRetry}>
          <RetryIcon />
          <span>Retry</span>
        </button>
        <button className="tp-btn-primary" onClick={onReview}>
          <ListIcon />
          <span>Review answers</span>
        </button>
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
    <div className="tp-card tp-review">
      <div className="tp-review-header-main">
        <div>
          <div className="tp-title">📋 Review answers</div>
          <div className="tp-review-summary-stats">
            <span className="tp-review-stat correct">✅ {summary.correct} correct</span>
            <span className="tp-review-stat wrong">❌ {summary.wrong} incorrect</span>
            <span className="tp-review-stat unanswered">⏭️ {summary.unanswered} unanswered</span>
          </div>
        </div>
        <button className="tp-btn-ghost" onClick={onBack}>
          <BackIcon />
          <span>Back</span>
        </button>
      </div>

      <div className="tp-review-list">
        {questions.map((q, i) => {
          const ans = answers[i];
          const isAnswered = ans !== undefined;
          const isCorrect = isAnswered && ans === q.correctOption;
          const statusClass = !isAnswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong');
          const badgeText = !isAnswered ? 'Unanswered' : (isCorrect ? 'Correct' : 'Incorrect');
          const isOpen = openItems.has(i);
          const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);

          return (
            <div 
              key={q.id} 
              className={`tp-review-q ${statusClass} ${isOpen ? 'open' : ''}`}
              onClick={() => toggleItem(i)}
            >
              <div className="tp-review-header">
                <div className="tp-review-title">
                  <span className="tp-review-qnum">Q{i + 1}.</span>
                  {q.questionText}
                </div>
                <div className="tp-review-badges">
                  <span className={`tp-badge ${badgeText === 'Correct' ? 'badge-correct' : badgeText === 'Incorrect' ? 'badge-wrong' : 'badge-unanswered'}`}>
                    {badgeText}
                  </span>
                  <div className="tp-review-chevron">
                    <ChevronIcon open={isOpen} />
                  </div>
                </div>
              </div>
              <div className="tp-review-meta">
                <span>📚 {q.topic || 'N/A'}</span>
                <span>•</span>
                <span>💡 {q.concept || 'N/A'}</span>
                <span>•</span>
                <span>★ {q.difficulty}</span>
              </div>
              <div className="tp-review-answer">
                <span className="tp-review-your-answer">
                  Your answer: <strong>{isAnswered ? `${labels[ans]}. ${options[ans]}` : '—'}</strong>
                </span>
                <span className="tp-correct-answer">
                  Correct: <strong>{labels[q.correctOption]}. {options[q.correctOption]}</strong>
                </span>
              </div>
              <div className="tp-explanation">
                <div className="tp-explanation-icon">💡</div>
                <div className="tp-explanation-text">
                  <strong>Explanation:</strong> {q.explanation || 'No explanation provided.'}
                </div>
              </div>
            </div>
          );
        })}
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
    <div className="test-player">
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