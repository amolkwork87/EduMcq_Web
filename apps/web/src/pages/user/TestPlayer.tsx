// pages/student/TestPlayer.tsx (or wherever yours lives)
import React, { useState, useEffect, useRef } from 'react';
import '../../styles/TestPlayer.css';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/apiClient';

// ===================== TYPES =====================

interface Exam { id: string; name: string; }
interface Standard { id: string; examId: string; name: string; }
interface Subject { id: string; examId: string; name: string; }

interface AvailableTest {
  id: string;
  name: string;
  description: string;
  examId?: string | null;
  standardId?: string | null;
  subjectId?: string | null;
  examName?: string | null;
  standardName?: string | null;
  subjectName?: string | null;
  totalQuestions: number;
  timeLimit: number;      // minutes
  passingScore: number;   // %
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
  difficulty: string;
  topic: string;
  concept: string;
  imageUrl?: string | null;
}

interface TestPayload {
  templateId: string;
  name: string;
  timeLimitSeconds: number;
  passingScore: number;
  questions: Question[];
}

interface TestConfig {
  templateId: string;
  testName: string;
  standardName?: string;
  subjectName?: string;
  timeLimitSeconds: number;
  passingScore: number;
}

interface Submission {
  userId?: string;
  startedAt: string;
  timeTakenSeconds: number;
  answers: { questionId: string; selectedOption: number | undefined }[];
}

interface QuestionResult {
  questionId: string;
  questionText: string;
  topic: string;
  concept: string;
  difficulty: string;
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
  passed: boolean;
  questionResults: QuestionResult[];
}

interface ResultData {
  questions: Question[];
  answers: Record<number, number>;
  result: TestResult;
  elapsed: number;
}

// ===================== API =====================

const api = {
  async getExams(): Promise<Exam[]> {
    const res = await apiClient.get<Exam[]>('/test/exams');
    return res.data;
  },
  async getStandards(examId: string): Promise<Standard[]> {
    const res = await apiClient.get<Standard[]>(
      `/test/standards?exam_id=${encodeURIComponent(examId)}`
    );
    return res.data;
  },
  async getSubjects(examId: string): Promise<Subject[]> {
    const res = await apiClient.get<Subject[]>(
      `/test/subjects?exam_id=${encodeURIComponent(examId)}`
    );
    return res.data;
  },
  async getAvailableTests(
    examId: string,
    standardId: string,
    subjectId: string
  ): Promise<AvailableTest[]> {
    const params = new URLSearchParams({ examId, standardId, subjectId });
    const res = await apiClient.get<AvailableTest[]>(
      `/test/available?${params.toString()}`
    );
    return res.data;
  },
  async getTemplateQuestions(templateId: string): Promise<TestPayload> {
    const res = await apiClient.get<TestPayload>(`/test/${templateId}/questions`);
    return res.data;
  },
  async submitTest(templateId: string, submission: Submission): Promise<TestResult> {
    const res = await apiClient.post<TestResult>(
      `/test/${templateId}/submit`,
      submission
    );
    return res.data;
  },
};

// ===================== HELPERS =====================

const formatTime = (totalSeconds: number): string => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const difficultyStars = (difficulty?: string): string => {
  switch ((difficulty || '').toLowerCase()) {
    case 'easy': return '⭐';
    case 'medium': return '⭐⭐';
    case 'hard': return '⭐⭐⭐';
    default: return '';
  }
};

// ===================== SETUP SCREEN =====================

interface SetupScreenProps {
  onStart: (config: TestConfig, payload: TestPayload) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [standards, setStandards] = useState<Standard[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [selectedExam, setSelectedExam] = useState<string>('');
  const [selectedStandard, setSelectedStandard] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  const [tests, setTests] = useState<AvailableTest[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(true);
  const [testsLoading, setTestsLoading] = useState<boolean>(false);
  const [starting, setStarting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState<boolean>(false);

  // ---- gate: only query tests once a full selection is made ----
  const canQueryTests =
    !!selectedExam && !!selectedStandard && !!selectedSubject;

  useEffect(() => {
    setAnimateIn(true);
    loadExams();
  }, []);

  // Load available tests ONLY when exam + standard + subject are selected
  useEffect(() => {
    if (!canQueryTests) {
      setTests([]);
      setSelectedTestId('');
      return;
    }

    let cancelled = false;
    (async () => {
      setTestsLoading(true);
      setError(null);
      try {
        const data = await api.getAvailableTests(
          selectedExam,
          selectedStandard,
          selectedSubject
        );
        if (cancelled) return;

        setTests(data);
        // Clear stale selection if it no longer appears in the new list
        if (!data.find(t => t.id === selectedTestId)) {
          setSelectedTestId('');
        }
      } catch {
        if (!cancelled) setError('Failed to load tests');
      } finally {
        if (!cancelled) setTestsLoading(false);
      }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canQueryTests, selectedExam, selectedStandard, selectedSubject]);

  const loadExams = async () => {
    try {
      setExams(await api.getExams());
    } catch {
      setError('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleExamChange = async (examId: string) => {
    setSelectedExam(examId);
    setSelectedStandard('');
    setSelectedSubject('');
    setStandards([]);
    setSubjects([]);
    setSelectedTestId('');
    if (!examId) return;
    try {
      const [std, sub] = await Promise.all([
        api.getStandards(examId),
        api.getSubjects(examId),
      ]);
      setStandards(std);
      setSubjects(sub);
    } catch {
      setError('Failed to load standards or subjects');
    }
  };

  const handleStandardChange = (standardId: string) => {
    setSelectedStandard(standardId);
    setSelectedSubject('');       // cascade reset
    setSelectedTestId('');
  };

  const handleSubjectChange = (subjectId: string) => {
    setSelectedSubject(subjectId);
    setSelectedTestId('');
  };

  const canStart = !!selectedTestId && !starting;

  const handleStart = async () => {
    if (!canStart) return;
    const tpl = tests.find(t => t.id === selectedTestId);
    if (!tpl) return;

    setStarting(true);
    try {
      const payload = await api.getTemplateQuestions(tpl.id);
      const config: TestConfig = {
        templateId: tpl.id,
        testName: tpl.name,
        standardName: tpl.standardName ?? undefined,
        subjectName: tpl.subjectName ?? undefined,
        timeLimitSeconds: payload.timeLimitSeconds,
        passingScore: payload.passingScore,
      };
      onStart(config, payload);
    } catch {
      setError('Failed to load test. Please try again.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
        <div className="tp-loader">
          <div className="tp-loader-spinner" />
          <p className="tp-loader-text">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-card tp-setup">
        <div className="tp-setup-header">
          <div className="tp-setup-icon"><i className="pi pi-pencil" /></div>
          <div className="tp-setup-header-text">
            <h1 className="tp-title">Practice Test</h1>
            <p className="tp-subtitle">Select a mock test to begin</p>
          </div>
          <div className="tp-setup-badge">📝 Test</div>
        </div>

        {error && <div className="tp-error">{error}</div>}

        <div className="tp-form">
          <div className="tp-field">
            <label className="tp-label">
              <i className="pi pi-graduation-cap" /> Exam
            </label>
            <select
              value={selectedExam}
              onChange={e => handleExamChange(e.target.value)}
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
              <i className="pi pi-users" /> Standard / Class
            </label>
            <select
              value={selectedStandard}
              onChange={e => handleStandardChange(e.target.value)}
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
              <i className="pi pi-book" /> Subject
            </label>
            <select
              value={selectedSubject}
              onChange={e => handleSubjectChange(e.target.value)}
              disabled={!selectedExam || !selectedStandard}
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
              <i className="pi pi-file-edit" /> Available Tests
            </label>

            {!canQueryTests ? (
              <div className="tp-tests-hint">
                Select <strong>Exam</strong>, <strong>Standard</strong>, and{' '}
                <strong>Subject</strong> to see available mock tests.
              </div>
            ) : testsLoading ? (
              <div className="tp-tests-loading">Loading tests…</div>
            ) : tests.length === 0 ? (
              <div className="tp-tests-empty">
                No mock tests found for the selected combination.
              </div>
            ) : (
              <div className="tp-test-list">
                {tests.map(t => (
                  <div
                    key={t.id}
                    className={`tp-test-item ${selectedTestId === t.id ? 'selected' : ''}`}
                    onClick={() => setSelectedTestId(t.id)}
                  >
                    <div className="tp-test-item-top">
                      <span className="tp-test-name">{t.name}</span>
                      {selectedTestId === t.id && (
                        <span className="tp-test-check">✓</span>
                      )}
                    </div>
                    {t.description && (
                      <div className="tp-test-desc">{t.description}</div>
                    )}
                    <div className="tp-test-meta">
                      {t.standardName && (
                        <span className="tp-meta-chip">{t.standardName}</span>
                      )}
                      {t.subjectName && (
                        <span className="tp-meta-chip">{t.subjectName}</span>
                      )}
                      <span className="tp-meta-chip">{t.totalQuestions} Qs</span>
                      <span className="tp-meta-chip">{t.timeLimit} min</span>
                      <span className="tp-meta-chip">Pass: {t.passingScore}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            className={`tp-btn-primary ${!canStart ? 'disabled' : ''}`}
            onClick={handleStart}
            disabled={!canStart}
          >
            <span className="tp-flex-center">
              <i className="pi pi-play" />
              <span style={{ marginLeft: 10 }}>
                {starting ? 'Starting…' : 'Start Test'}
              </span>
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
  payload: TestPayload;
  onFinish: (data: {
    questions: Question[];
    answers: Record<number, number>;
    submission: Submission;
    elapsed: number;
  }) => void;
}

const TestScreen: React.FC<TestScreenProps> = ({ config, payload, onFinish }) => {
  const [questions] = useState<Question[]>(payload.questions);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentQ, setCurrentQ] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(payload.timeLimitSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [animateIn, setAnimateIn] = useState<boolean>(false);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));
  const [flagged, setFlagged] = useState<Set<number>>(new Set());

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishedRef = useRef<boolean>(false);
  const testStartTime = useRef<number>(Date.now());
  const answersRef = useRef<Record<number, number>>({});

  const { user } = useAuth();

  // Keep answersRef in sync so the "time up" closure sees the latest answers
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    setAnimateIn(true);
    testStartTime.current = Date.now();

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (!finishedRef.current) handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    elapsedRef.current = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - testStartTime.current) / 1000));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (elapsedRef.current) clearInterval(elapsedRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setVisited(prev => {
      const next = new Set(prev);
      next.add(currentQ);
      return next;
    });
  }, [currentQ]);

  const handleSelectOption = (i: number) => {
    setAnswers(prev => ({ ...prev, [currentQ]: i }));
  };

  const handleClearResponse = () => {
    setAnswers(prev => {
      const next = { ...prev };
      delete next[currentQ];
      return next;
    });
  };

  const handleToggleFlag = () => {
    setFlagged(prev => {
      const next = new Set(prev);
      if (next.has(currentQ)) next.delete(currentQ);
      else next.add(currentQ);
      return next;
    });
  };

  const handleNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      if (currentQ < questions.length - 1) setCurrentQ(c => c + 1);
      else handleFinish();
      setIsTransitioning(false);
    }, 180);
  };

  const handlePrev = () => {
    if (isTransitioning || currentQ === 0) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentQ(c => c - 1);
      setIsTransitioning(false);
    }, 180);
  };

  const handleGoToQuestion = (i: number) => {
    if (isTransitioning || i === currentQ) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentQ(i);
      setIsTransitioning(false);
    }, 180);
  };

  const handleSubmitEarly = () => {
    if (window.confirm('Are you sure you want to end the test?')) handleFinish();
  };

  const handleFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (timerRef.current) clearInterval(timerRef.current);
    if (elapsedRef.current) clearInterval(elapsedRef.current);

    const elapsed = Math.floor((Date.now() - testStartTime.current) / 1000);

    const submission: Submission = {
      userId: user?.id ?? user?.userId,
      startedAt: new Date(testStartTime.current).toISOString(),
      timeTakenSeconds: elapsed,
      answers: questions.map((q, i) => ({
        questionId: q.id,
        selectedOption: answersRef.current[i],
      })),
    };

    onFinish({ questions, answers: answersRef.current, submission, elapsed });
  };

  const getQuestionStatus = (i: number):
    'current' | 'answered' | 'skipped' | 'flagged' | 'non-visited' => {
    if (i === currentQ) return 'current';
    if (flagged.has(i)) return 'flagged';
    if (answers[i] !== undefined) return 'answered';
    if (visited.has(i)) return 'skipped';
    return 'non-visited';
  };

  if (questions.length === 0) {
    return (
      <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
        <div className="tp-card tp-error-state">
          <div className="tp-error-icon">😕</div>
          <h3>This test has no questions</h3>
          <p>Please contact the administrator.</p>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const labels = ['A', 'B', 'C', 'D'];
  const optionColors = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'];
  const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);
  const isLast = currentQ === questions.length - 1;
  const isWarn = timeLeft <= 60;

  const titleText = config.standardName
    ? `${config.standardName}${config.subjectName ? ` · ${config.subjectName}` : ''}`
    : config.testName;

  return (
    <div className={`tp-container tp-test-screen ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-exam-topbar">
        <h1 className="tp-exam-title">{titleText}</h1>
        <div className="tp-exam-times">
          <div className="tp-time-block">
            <span className="tp-time-label">Elapsed</span>
            <span className="tp-time-value">{formatTime(elapsedSeconds)}</span>
          </div>
          <div className={`tp-time-block ${isWarn ? 'warn' : ''}`}>
            <span className="tp-time-label">Time Left</span>
            <span className="tp-time-value">{formatTime(timeLeft)}</span>
          </div>
        </div>
      </div>

      <div className="tp-sections-bar">
        <span className="tp-sections-label">Test :</span>
        <span className="tp-section-chip">{config.testName}</span>
      </div>

      <div className="tp-exam-layout">
        <div className="tp-exam-main">
          <div className="tp-exam-qcard">
            <div className="tp-exam-qheader">
              <span className="tp-exam-qno">
                Q No: &nbsp;{currentQ + 1} / {questions.length}
              </span>
              <span className="tp-exam-marks">Marks: &nbsp;1</span>
            </div>

            <div className="tp-exam-qtext">{q.questionText}</div>

            <div className="tp-exam-options">
              {options.map((opt, i) => (
                <div
                  key={i}
                  className={`tp-exam-opt ${answers[currentQ] === i ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(i)}
                >
                  <div
                    className="tp-exam-opt-letter"
                    style={{ backgroundColor: optionColors[i] }}
                  >
                    {labels[i]}
                  </div>
                  <div className="tp-exam-opt-text">{opt}</div>
                </div>
              ))}
            </div>

            <div className="tp-exam-qfooter">
              <button
                className={`tp-exam-prev-btn ${currentQ === 0 ? 'disabled' : ''}`}
                onClick={handlePrev}
                disabled={currentQ === 0}
              >
                <i className="pi pi-chevron-left" /> Previous
              </button>
              <button className="tp-exam-next-btn" onClick={handleNext}>
                {isLast ? 'Submit' : 'Next'}{' '}
                <i className="pi pi-chevron-right" />
              </button>
            </div>
          </div>

          <div className="tp-exam-bottom-strip">
            {labels.map((lab, i) => (
              <label
                key={lab}
                className={`tp-exam-radio ${answers[currentQ] === i ? 'checked' : ''}`}
              >
                <input
                  type="radio"
                  name="answer"
                  checked={answers[currentQ] === i}
                  onChange={() => handleSelectOption(i)}
                />
                <span>{lab}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="tp-exam-sidebar">
          <div className="tp-palette-card">
            <div className="tp-palette-title">
              Total Question: {questions.length}
            </div>

            <div className="tp-palette-grid">
              {questions.map((_, i) => {
                const status = getQuestionStatus(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`tp-palette-btn tp-status-${status}`}
                    onClick={() => handleGoToQuestion(i)}
                    title={`Question ${i + 1}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <div className="tp-palette-legend">
              <div className="tp-legend-item">
                <span className="tp-legend-dot non-visited" /> Non Visited
              </div>
              <div className="tp-legend-item">
                <span className="tp-legend-dot answered" /> Answered
              </div>
              <div className="tp-legend-item">
                <span className="tp-legend-dot skipped" /> Skipped
              </div>
              <div className="tp-legend-item">
                <span className="tp-legend-dot flagged" /> Flagged
              </div>
            </div>
          </div>

          <button className="tp-end-test-btn" onClick={handleSubmitEarly}>
            End Test
          </button>

          <button className="tp-clear-response-btn" onClick={handleClearResponse}>
            Clear Response
          </button>

          <button
            className={`tp-flag-btn ${flagged.has(currentQ) ? 'active' : ''}`}
            onClick={handleToggleFlag}
          >
            <i className={`pi ${flagged.has(currentQ) ? 'pi-flag-fill' : 'pi-flag'}`} />
            {flagged.has(currentQ) ? 'Unflag' : 'Flag'} Question
          </button>

          <div className={`tp-sidebar-timer ${isWarn ? 'warn' : ''}`}>
            <i className="pi pi-clock" />
            <span>{formatTime(timeLeft)}</span>
            <span className="tp-sidebar-timer-label">remaining</span>
          </div>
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

const ResultScreen: React.FC<ResultScreenProps> = ({
  resultData,
  onRetry,
  onReview,
}) => {
  const { questions, result, elapsed } = resultData;
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => { setAnimateIn(true); }, []);

  const {
    correctCount: correct,
    wrongCount: wrong,
    unansweredCount: unanswered,
    scorePercentage: pctDisplay,
  } = result;

  const pct = questions.length > 0 ? correct / questions.length : 0;

  let msg = 'Keep practicing!';
  let scoreClass = 'low';
  let emoji = '💪';
  if (pct >= 0.9) { msg = 'Outstanding performance!'; scoreClass = 'excellent'; emoji = '🏆'; }
  else if (pct >= 0.7) { msg = 'Great job! Keep it up!'; scoreClass = 'high'; emoji = '🌟'; }
  else if (pct >= 0.5) { msg = 'Good effort! Room for improvement.'; scoreClass = 'mid'; emoji = '📈'; }

  const em = Math.floor(elapsed / 60);
  const es = elapsed % 60;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const stats = [
    { label: 'Correct', value: correct, icon: '✅' },
    { label: 'Incorrect', value: wrong, icon: '❌' },
    { label: 'Unanswered', value: unanswered, icon: '⏭️' },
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
              {correct}
              <span className="tp-score-denom">/{questions.length}</span>
            </div>
          </div>

          <div className="tp-score-label">{msg}</div>
          <div className={`tp-score-pct ${scoreClass}`}>{pctDisplay}% correct</div>
        </div>

        <div className="tp-stat-row">
          {stats.map(s => (
            <div key={s.label} className={`tp-stat-box ${s.label.toLowerCase()}`}>
              <div className="tp-stat-icon">{s.icon}</div>
              <div className="tp-stat-num">{s.value}</div>
              <div className="tp-stat-name">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="tp-time-taken">
          <i className="pi pi-clock" />
          <span>
            Time taken: {em}m {es.toString().padStart(2, '0')}s
          </span>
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
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setAnimateIn(true);
    const initial = new Set<number>();
    questions.forEach((q, i) => {
      if (answers[i] === undefined || answers[i] !== q.correctOption) initial.add(i);
    });
    setOpenItems(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleItem = (i: number) => {
    setOpenItems(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  let correct = 0, wrong = 0, unanswered = 0;
  questions.forEach((q, i) => {
    const a = answers[i];
    if (a === undefined) unanswered++;
    else if (a === q.correctOption) correct++;
    else wrong++;
  });

  return (
    <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
      <div className="tp-card tp-review">
        <div className="tp-review-header-main">
          <div>
            <h2 className="tp-review-title">
              <i className="pi pi-list" /> Review Answers
            </h2>
            <div className="tp-review-summary-stats">
              <span className="tp-review-stat correct">
                <i className="pi pi-check-circle" />{correct} correct
              </span>
              <span className="tp-review-stat wrong">
                <i className="pi pi-times-circle" />{wrong} incorrect
              </span>
              <span className="tp-review-stat unanswered">
                <i className="pi pi-circle-off" />{unanswered} unanswered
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
            const a = answers[i];
            const isAnswered = a !== undefined;
            const isCorrect = isAnswered && a === q.correctOption;
            const statusClass = !isAnswered
              ? 'unanswered'
              : isCorrect ? 'correct' : 'wrong';
            const statusIcon = !isAnswered ? '⏭️' : isCorrect ? '✅' : '❌';
            const statusText = !isAnswered
              ? 'Unanswered'
              : isCorrect ? 'Correct' : 'Incorrect';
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
                    <span>{difficultyStars(q.difficulty)} {q.difficulty}</span>
                  </div>

                  <div className="tp-review-answers">
                    <div
                      className={`tp-review-your-answer ${
                        !isAnswered ? 'unanswered' : isCorrect ? 'correct' : 'wrong'
                      }`}
                    >
                      <span className="tp-answer-label">Your answer:</span>
                      <strong>
                        {isAnswered
                          ? `${labels[a]}. ${options[a]}`
                          : 'Not answered'}
                      </strong>
                    </div>
                    <div className="tp-correct-answer">
                      <span className="tp-answer-label">Correct answer:</span>
                      <strong>
                        {labels[q.correctOption]}. {options[q.correctOption]}
                      </strong>
                    </div>
                  </div>

                  <div className="tp-explanation">
                    <div className="tp-explanation-icon">💡</div>
                    <div className="tp-explanation-text">
                      <strong>Explanation:</strong>{' '}
                      {q.explanation || 'No explanation provided.'}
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

// ===================== MAIN =====================

const TestPlayer: React.FC = () => {
  const [screen, setScreen] = useState<'setup' | 'test' | 'result' | 'review'>(
    'setup'
  );
  const [testConfig, setTestConfig] = useState<TestConfig | null>(null);
  const [testPayload, setTestPayload] = useState<TestPayload | null>(null);
  const [resultData, setResultData] = useState<ResultData | null>(null);

  const handleStart = (config: TestConfig, payload: TestPayload) => {
    setTestConfig(config);
    setTestPayload(payload);
    setScreen('test');
  };

  const handleFinish = async (data: {
    questions: Question[];
    answers: Record<number, number>;
    submission: Submission;
    elapsed: number;
  }) => {
    const { questions, answers, submission, elapsed } = data;
    let result: TestResult;

    try {
      result = await api.submitTest(testConfig!.templateId, submission);
    } catch {
      // Local fallback: score client-side so the student still sees a result
      let correct = 0, wrong = 0, unanswered = 0;
      const questionResults: QuestionResult[] = questions.map((q, i) => {
        const a = answers[i];
        const isAnswered = a !== undefined;
        const isCorrect = isAnswered && a === q.correctOption;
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
          selectedOption: a,
          explanation: q.explanation,
          isCorrect,
          isAnswered,
        };
      });
      const pct =
        questions.length > 0
          ? Math.round((correct / questions.length) * 100)
          : 0;
      result = {
        totalQuestions: questions.length,
        correctCount: correct,
        wrongCount: wrong,
        unansweredCount: unanswered,
        scorePercentage: pct,
        timeTakenSeconds: elapsed,
        passed: pct >= (testConfig?.passingScore ?? 60),
        questionResults,
      };
    }

    setResultData({ questions, answers, result, elapsed });
    setScreen('result');
  };

  const handleRetry = () => {
    setTestConfig(null);
    setTestPayload(null);
    setResultData(null);
    setScreen('setup');
  };

  return (
    <div className="test-player-wrapper">
      {screen === 'setup' && <SetupScreen onStart={handleStart} />}
      {screen === 'test' && testConfig && testPayload && (
        <TestScreen
          config={testConfig}
          payload={testPayload}
          onFinish={handleFinish}
        />
      )}
      {screen === 'result' && resultData && (
        <ResultScreen
          resultData={resultData}
          onRetry={handleRetry}
          onReview={() => setScreen('review')}
        />
      )}
      {screen === 'review' && resultData && (
        <ReviewScreen
          resultData={resultData}
          onBack={() => setScreen('result')}
        />
      )}
    </div>
  );
};

export default TestPlayer;