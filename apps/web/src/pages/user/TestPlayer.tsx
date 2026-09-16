// import React, { useState, useEffect, useRef } from 'react';
// import '../../styles/TestPlayer.css';
// import { useAuth } from '../../context/AuthContext';
// import { apiClient } from '../../services/apiClient';
// import { Message } from 'primereact/message';
// import { useNavigate } from 'react-router-dom';
// import { Button } from 'primereact/button';

// // ===================== TYPES =====================

// interface Exam {
//   id: string;
//   name: string;
// }

// interface Standard {
//   id: string;
//   examId: string;
//   name: string;
// }

// interface Subject {
//   id: string;
//   examId: string;
//   name: string;
// }

// interface Question {
//   id: string;
//   questionText: string;
//   optionA: string;
//   optionB: string;
//   optionC: string;
//   optionD: string;
//   correctOption: number;
//   explanation: string;
//   difficulty: number;
//   topic: string;
//   concept: string;
// }

// interface TestConfig {
//   examId: string;
//   standardId: string;
//   subjectId: string;
//   timerMode: 'per-question' | 'total';
// }

// interface Submission {
//   userId?: string;
//   subjectId: string;
//   standardId: string;
//   startedAt: string;
//   timeTakenSeconds: number;
//   answers: {
//     questionId: string;
//     selectedOption: number | undefined;
//   }[];
// }

// interface QuestionResult {
//   questionId: string;
//   questionText: string;
//   topic: string;
//   concept: string;
//   difficulty: number;
//   options: string[];
//   correctOption: number;
//   selectedOption: number | undefined;
//   explanation: string;
//   isCorrect: boolean;
//   isAnswered: boolean;
// }

// interface TestResult {
//   totalQuestions: number;
//   correctCount: number;
//   wrongCount: number;
//   unansweredCount: number;
//   scorePercentage: number;
//   timeTakenSeconds: number;
//   questionResults: QuestionResult[];
// }

// interface ResultData {
//   questions: Question[];
//   answers: Record<number, number>;
//   result: TestResult;
//   elapsed: number;
// }

// // ===================== API SERVICE =====================

// const api = {
//   async getExams(): Promise<Exam[]> {
//     const res = await apiClient.get<Exam[]>('/test/exams');
//     return res.data;
//   },
  
//   async getStandards(examId: string): Promise<Standard[]> {
//     const res = await apiClient.get<Standard[]>(
//       `/test/standards?exam_id=${encodeURIComponent(examId)}`
//     );
//     return res.data;
//   },
  
//   async getSubjects(examId: string): Promise<Subject[]> {
//     const res = await apiClient.get<Subject[]>(
//       `/test/subjects?exam_id=${encodeURIComponent(examId)}`
//     );
//     return res.data;
//   },
  
//   async getQuestions(subjectId: string, standardId: string, limit: number = 10): Promise<Question[]> {
//     const params = new URLSearchParams({
//       subject_id: subjectId,
//       standard_id: standardId,
//       limit: String(limit),
//     });
//     const res = await apiClient.get<Question[]>(`/test/questions?${params.toString()}`);
//     return res.data;
//   },
  
//   async submitTest(submission: Submission): Promise<TestResult> {
//     const res = await apiClient.post<TestResult>('/test/submit', submission);
//     return res.data;
//   }
// };

// // ===================== CONSTANTS =====================

// const TIME_PER_QUESTION: number = 30;
// const TOTAL_TEST_TIME: number = 300;
// const QUESTION_COUNT: number = 10;

// // ===================== SETUP SCREEN =====================

// interface SetupScreenProps {
//   onStart: (config: TestConfig) => void;
// }

// interface CanUserTakeTest
// {

//   allowed: boolean;
//   message? :string
// }

// const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
//   const [exams, setExams] = useState<Exam[]>([]);
//   const [standards, setStandards] = useState<Standard[]>([]);
//   const [subjects, setSubjects] = useState<Subject[]>([]);
//   const [selectedExam, setSelectedExam] = useState<string>('');
//   const [selectedStandard, setSelectedStandard] = useState<string>('');
//   const [selectedSubject, setSelectedSubject] = useState<string>('');
//   const [timerMode, setTimerMode] = useState<'per-question' | 'total'>('per-question');
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);
//   const [animateIn, setAnimateIn] = useState<boolean>(false);

//   const [canTake, setCanTake] = useState<CanUserTakeTest| null>(null);
//   const navigate = useNavigate();

//   // ---------- Load eligibility + exams together ----------
//   // useEffect(() => {
//   //   setAnimateIn(true);

//   //   const load = async () => {
//   //     setLoading(true);
//   //     try {
//   //       // 1. Check eligibility first
//   //       const eligibilityRes = await apiClient.get<CanUserTakeTest>('/subscriptions/me/eligibility');
//   //       setCanTake(eligibilityRes.data);
//   //       console.log(eligibilityRes.data.allowed);
//   //       console.log(eligibilityRes.data.message);

//   //       // If not allowed, we can still stop early (optional)
//   //       if (!eligibilityRes.data.allowed) {
//   //         setLoading(false);
//   //         return;
//   //       }

//   //       // 2. Load exams only if allowed
//   //      loadExams();
//   //     } catch (err) {
//   //       console.error(err);
//   //       setError('Failed to load data. Please try again.');
//   //     } finally {
//   //       setLoading(false);
//   //     }
//   //   };

//   //   load();
//   // }, []);

// // if (!loading && canTake && !canTake.allowed) {
// //     return (
// //       <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
// //         <div className="tp-card tp-setup" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
// //           <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
// //           <h2 style={{ marginBottom: '0.75rem' }}>Limit Reached</h2>
// //           <Message
// //             severity="warn"
// //             className="w-full mb-4"
// //             text={canTake.message || 'You have reached the free plan limit for this month.'}
// //           />
// //           <Button
// //             label="Upgrade to Pro"
// //             icon="pi pi-arrow-up"
// //             onClick={() => navigate('/app/subscription')}
// //           />
// //         </div>
// //       </div>
// //     );
// //   }

//   useEffect(() => {
//     setAnimateIn(true);
//     loadExams();
//   }, []);

//   const loadExams = async (): Promise<void> => {
//     try {
//       const data = await api.getExams();
//       setExams(data);
//     } catch (_e) {
//       console.log(_e);
//       setError('Failed to load exams');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleExamChange = async (examId: string): Promise<void> => {
//     setSelectedExam(examId);
//     setSelectedStandard('');
//     setSelectedSubject('');
//     setStandards([]);
//     setSubjects([]);
    
//     if (!examId) return;
    
//     try {
//       const [stdData, subData] = await Promise.all([
//         api.getStandards(examId),
//         api.getSubjects(examId)
//       ]);
//       setStandards(stdData);
//       setSubjects(subData);
//     } catch (_e) {
//       console.log(_e);
//       setError('Failed to load standards or subjects');
//     }
//   };

//   const canStart = selectedExam && selectedStandard && selectedSubject;

//   const handleStart = (): void => {
//     if (!canStart) return;
//     onStart({
//       examId: selectedExam,
//       standardId: selectedStandard,
//       subjectId: selectedSubject,
//       timerMode
//     });
//   };

//   if (loading) {
//     return (
//       <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
//         <div className="tp-loader">
//           <div className="tp-loader-spinner"></div>
//           <p className="tp-loader-text">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
//       <div className="tp-card tp-setup">
//         <div className="tp-setup-header">
//           <div className="tp-setup-icon">
//             <i className="pi pi-pencil" />
//           </div>
//           <div className="tp-setup-header-text">
//             <h1 className="tp-title">Practice Test</h1>
//             <p className="tp-subtitle">Select your preferences to begin</p>
//           </div>
//           <div className="tp-setup-badge">📝 Test</div>
//         </div>

//         {error && <div className="tp-error">{error}</div>}

//         <div className="tp-form">
//           <div className="tp-field">
//             <label className="tp-label">
//               <i className="pi pi-graduation-cap" />
//               Exam
//             </label>
//             <select 
//               value={selectedExam} 
//               onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleExamChange(e.target.value)}
//               className="tp-select"
//             >
//               <option value="">Select exam...</option>
//               {exams.map(e => (
//                 <option key={e.id} value={e.id}>{e.name}</option>
//               ))}
//             </select>
//           </div>

//           <div className="tp-field">
//             <label className="tp-label">
//               <i className="pi pi-users" />
//               Standard / Class
//             </label>
//             <select 
//               value={selectedStandard} 
//               onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedStandard(e.target.value)} 
//               disabled={!selectedExam}
//               className="tp-select"
//             >
//               <option value="">Select standard...</option>
//               {standards.map(s => (
//                 <option key={s.id} value={s.id}>{s.name}</option>
//               ))}
//             </select>
//           </div>

//           <div className="tp-field">
//             <label className="tp-label">
//               <i className="pi pi-book" />
//               Subject
//             </label>
//             <select 
//               value={selectedSubject} 
//               onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedSubject(e.target.value)} 
//               disabled={!selectedExam}
//               className="tp-select"
//             >
//               <option value="">Select subject...</option>
//               {subjects.map(s => (
//                 <option key={s.id} value={s.id}>{s.name}</option>
//               ))}
//             </select>
//           </div>

//           <div className="tp-field">
//             <label className="tp-label">
//               <i className="pi pi-clock" />
//               Timer Mode
//             </label>
//             <div className="tp-mode-toggle">
//               <button 
//                 className={`tp-mode-btn ${timerMode === 'per-question' ? 'active' : ''}`}
//                 onClick={() => setTimerMode('per-question')}
//               >
//                 <div className="tp-mode-icon">⏱️</div>
//                 <div>
//                   <div className="tp-mode-title">Per Question</div>
//                   <div className="tp-mode-desc">30 seconds each</div>
//                 </div>
//                 {timerMode === 'per-question' && <div className="tp-mode-check">✓</div>}
//               </button>
//               <button 
//                 className={`tp-mode-btn ${timerMode === 'total' ? 'active' : ''}`}
//                 onClick={() => setTimerMode('total')}
//               >
//                 <div className="tp-mode-icon">📊</div>
//                 <div>
//                   <div className="tp-mode-title">Total Test</div>
//                   <div className="tp-mode-desc">5 minutes total</div>
//                 </div>
//                 {timerMode === 'total' && <div className="tp-mode-check">✓</div>}
//               </button>
//             </div>
//           </div>

//           <button 
//             className={`tp-btn-primary ${!canStart ? 'disabled' : ''}`} 
//             onClick={handleStart} 
//             disabled={!canStart}
//           >
//             <span className="tp-flex-center">
//               <i className="pi pi-play" />
//               <span style={{ marginLeft: 10 }}>Start Test</span>
//               <i className="pi pi-arrow-right" style={{ marginLeft: 'auto' }} />
//             </span>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ===================== TEST SCREEN =====================

// interface TestScreenProps {
//   config: TestConfig;
//   onFinish: (data: {
//     questions: Question[];
//     answers: Record<number, number>;
//     submission: Submission;
//     elapsed: number;
//   }) => void;
// }



// const TestScreen: React.FC<TestScreenProps> = ({ config, onFinish }) => {
//   const [questions, setQuestions] = useState<Question[]>([]);
//   const [answers, setAnswers] = useState<Record<number, number>>({});
//   const [currentQ, setCurrentQ] = useState<number>(0);
//   const [timeLeft, setTimeLeft] = useState<number>(0);
//   const [maxTime, setMaxTime] = useState<number>(0);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [testStartTime] = useState<number>(Date.now());
//   const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
//   const [animateIn, setAnimateIn] = useState<boolean>(false);
//   const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
//   const {user} = useAuth();
  

//   useEffect(() => {
    
//     setAnimateIn(true);
//     loadQuestions();
//     return () => {
//       if (timerRef.current) clearInterval(timerRef.current);
//     };
//   }, []);

//   useEffect(() => {
//     if (questions.length > 0) {
//       const initialTime = config.timerMode === 'per-question' ? TIME_PER_QUESTION : TOTAL_TEST_TIME;
//       setMaxTime(initialTime);
//       setTimeLeft(initialTime);
//       startTimer(initialTime);
//     }
//   }, [questions]);

//   const loadQuestions = async (): Promise<void> => {
//     try {
//       const data = await api.getQuestions(config.subjectId, config.standardId, QUESTION_COUNT);
//       console.log(user?.id ?? user?.userId);
//       setQuestions(data);
//     } catch (_e) {
//       console.log(_e);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const startTimer = (time: number): void => {
//     if (timerRef.current) clearInterval(timerRef.current);
//     setTimeLeft(time);
//     setMaxTime(time);
//     timerRef.current = setInterval(() => {
//       setTimeLeft(prev => {
//         if (prev <= 1) {
//           if (timerRef.current) clearInterval(timerRef.current);
//           if (config.timerMode === 'per-question') {
//             handleNext();
//             return TIME_PER_QUESTION;
//           } else {
//             handleFinish();
//             return 0;
//           }
//         }
//         return prev - 1;
//       });
//     }, 1000);
//   };

//   const handleSelectOption = (optionIndex: number): void => {
//     setAnswers(prev => ({ ...prev, [currentQ]: optionIndex }));
//   };

//   const handleNext = (): void => {
//     if (isTransitioning) return;
//     setIsTransitioning(true);
    
//     setTimeout(() => {
//       if (currentQ < questions.length - 1) {
//         const nextQ = currentQ + 1;
//         setCurrentQ(nextQ);
//         if (config.timerMode === 'per-question') {
//           startTimer(TIME_PER_QUESTION);
//         }
//       } else {
//         handleFinish();
//       }
//       setIsTransitioning(false);
//     }, 300);
//   };

//   const handlePrev = (): void => {
//     if (isTransitioning) return;
//     if (currentQ > 0) {
//       setIsTransitioning(true);
//       setTimeout(() => {
//         setCurrentQ(currentQ - 1);
//         setIsTransitioning(false);
//       }, 300);
//     }
//   };

//   const handleGoToQuestion = (index: number): void => {
//     if (isTransitioning || index === currentQ) return;
//     setIsTransitioning(true);
//     setTimeout(() => {
//       setCurrentQ(index);
//       if (config.timerMode === 'per-question') {
//         startTimer(TIME_PER_QUESTION);
//       }
//       setIsTransitioning(false);
//     }, 300);
//   };

//   const handleSubmitEarly = (): void => {
//     if (window.confirm('Are you sure you want to submit?')) {
//       handleFinish();
//     }
//   };

//   const handleFinish = (): void => {
//     if (timerRef.current) clearInterval(timerRef.current);
//     const elapsed = Math.floor((Date.now() - testStartTime) / 1000);

//     const submission: Submission = {
//       userId: user?.id ?? user?.userId,
//       subjectId: config.subjectId,
//       standardId: config.standardId,
//       startedAt: new Date(testStartTime).toISOString(),
//       timeTakenSeconds: elapsed,
//       answers: questions.map((q, i) => ({
//         questionId: q.id,
//         selectedOption: answers[i]
//       }))
//     };

//     onFinish({ questions, answers, submission, elapsed });
//   };

//   if (loading) {
//     return (
//       <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
//         <div className="tp-loader">
//           <div className="tp-loader-spinner"></div>
//           <p className="tp-loader-text">Loading questions...</p>
//         </div>
//       </div>
//     );
//   }
  
//   if (questions.length === 0) {
//     return (
//       <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
//         <div className="tp-card tp-error-state">
//           <div className="tp-error-icon">😕</div>
//           <h3>No questions available</h3>
//           <p>Try selecting a different subject or standard.</p>
//         </div>
//       </div>
//     );
//   }

//   const q = questions[currentQ];
//   const labels = ['A', 'B', 'C', 'D'];
//   const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);
//   const mins = Math.floor(timeLeft / 60);
//   const secs = timeLeft % 60;
//   const isLast = currentQ === questions.length - 1;
//   const isWarn = timeLeft <= 10;
//   const progress = ((currentQ + 1) / questions.length) * 100;
//   const answeredCount = Object.keys(answers).length;

//   // Circular progress for timer
//   const radius = 38;
//   const circumference = 2 * Math.PI * radius;
//   const timerProgress = maxTime > 0 ? timeLeft / maxTime : 1;
//   const dashOffset = circumference * (1 - timerProgress);

//   return (
//     <div className={`tp-container tp-test-screen ${animateIn ? 'fade-in' : ''}`}>
//       <div className="tp-card tp-test">
//         {/* Header */}
//         <div className="tp-test-header">
//           <div className="tp-q-counter">
//             <span className="tp-q-num">{currentQ + 1}</span>
//             <span className="tp-q-total">/{questions.length}</span>
//           </div>
//           <div className="tp-test-stats">
//             <span className="tp-answered-count">
//               <i className="pi pi-check-circle" />
//               {answeredCount} answered
//             </span>
//             <button className="tp-btn-submit" onClick={handleSubmitEarly}>
//               <i className="pi pi-check" />
//               Submit
//             </button>
//           </div>
//         </div>

//         {/* Progress Bar */}
//         <div className="tp-progress-section">
//           <div className="tp-progress-bar">
//             <div className="tp-progress-fill" style={{ width: `${progress}%` }} />
//           </div>
//           <div className="tp-progress-dots">
//             {questions.map((_, i) => (
//               <div 
//                 key={i}
//                 className={`tp-progress-dot ${answers[i] !== undefined ? 'answered' : ''} ${i === currentQ ? 'current' : ''}`}
//                 onClick={() => handleGoToQuestion(i)}
//                 title={`Question ${i + 1}`}
//               />
//             ))}
//           </div>
//         </div>

//         {/* Timer */}
//         <div className="tp-timer-wrap">
//           <div className={`tp-timer-ring ${isWarn ? 'warn' : ''}`}>
//             <svg viewBox="0 0 86 86">
//               <circle className="tp-ring-bg" cx="43" cy="43" r={radius} />
//               <circle
//                 className="tp-ring-fill"
//                 cx="43"
//                 cy="43"
//                 r={radius}
//                 strokeDasharray={circumference}
//                 strokeDashoffset={dashOffset}
//               />
//             </svg>
//             <div className={`tp-timer ${isWarn ? 'warn' : ''}`}>
//               <span className="tp-timer-mins">{mins.toString().padStart(2, '0')}</span>
//               <span className="tp-timer-sep">:</span>
//               <span className="tp-timer-secs">{secs.toString().padStart(2, '0')}</span>
//             </div>
//           </div>
//           {isWarn && <div className="tp-timer-warn">⚠️ Time running out!</div>}
//         </div>

//         {/* Question */}
//         <div className="tp-question-area">
//           <div className="tp-q-meta">
//             {q.topic && <span className="tp-q-topic"><i className="pi pi-tag" />{q.topic}</span>}
//             {q.concept && <span className="tp-q-concept"><i className="pi pi-lightbulb" />{q.concept}</span>}
//             <span className="tp-q-difficulty">
//               {Array(q.difficulty).fill('⭐').join('')}
//             </span>
//           </div>
//           <div className="tp-q-text">{q.questionText}</div>
//         </div>

//         {/* Options */}
//         <div className="tp-opt-list">
//           {options.map((opt, i) => (
//             <div 
//               key={i} 
//               className={`tp-opt ${answers[currentQ] === i ? 'selected' : ''}`}
//               onClick={() => handleSelectOption(i)}
//             >
//               <div className={`tp-opt-letter ${answers[currentQ] === i ? 'selected' : ''}`}>
//                 {labels[i]}
//               </div>
//               <div className="tp-opt-text">{opt}</div>
//               {answers[currentQ] === i && (
//                 <div className="tp-opt-check">
//                   <i className="pi pi-check" />
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>

//         {/* Navigation */}
//         <div className="tp-nav-bar">
//           <button 
//             className={`tp-nav-btn tp-nav-prev ${currentQ === 0 ? 'disabled' : ''}`} 
//             onClick={handlePrev} 
//             disabled={currentQ === 0}
//           >
//             <i className="pi pi-chevron-left" />
//             <span>Previous</span>
//           </button>

//           <div className="tp-nav-center">
//             <span className="tp-nav-progress">{currentQ + 1} / {questions.length}</span>
//           </div>

//           <button className="tp-nav-btn tp-nav-next" onClick={handleNext}>
//             <span>{isLast ? 'Submit' : 'Next'}</span>
//             <i className={`pi ${isLast ? 'pi-check' : 'pi-chevron-right'}`} />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ===================== RESULT SCREEN =====================

// interface ResultScreenProps {
//   resultData: ResultData;
//   onRetry: () => void;
//   onReview: () => void;
// }

// const ResultScreen: React.FC<ResultScreenProps> = ({ resultData, onRetry, onReview }) => {
//   const { questions, answers, elapsed } = resultData;
//   const [animateIn, setAnimateIn] = useState<boolean>(false);

//   useEffect(() => {
//     setAnimateIn(true);
//   }, []);

//   let correct = 0, wrong = 0, unanswered = 0;
//   questions.forEach((q, i) => {
//     const ans = answers[i];
//     if (ans === undefined) unanswered++;
//     else if (ans === q.correctOption) correct++;
//     else wrong++;
//   });

//   const pct = questions.length > 0 ? correct / questions.length : 0;
//   const pctDisplay = Math.round(pct * 100);
  
//   let msg = 'Keep practicing!';
//   let scoreClass = 'low';
//   let emoji = '💪';
//   if (pct >= 0.9) {
//     msg = 'Outstanding performance!';
//     scoreClass = 'excellent';
//     emoji = '🏆';
//   } else if (pct >= 0.7) {
//     msg = 'Great job! Keep it up!';
//     scoreClass = 'high';
//     emoji = '🌟';
//   } else if (pct >= 0.5) {
//     msg = 'Good effort! Room for improvement.';
//     scoreClass = 'mid';
//     emoji = '📈';
//   }

//   const em = Math.floor(elapsed / 60);
//   const es = elapsed % 60;

//   // Circular score progress
//   const radius = 58;
//   const circumference = 2 * Math.PI * radius;
//   const dashOffset = circumference * (1 - pct);

//   const stats = [
//     { label: 'Correct', value: correct, icon: '✅', color: '#10b981' },
//     { label: 'Incorrect', value: wrong, icon: '❌', color: '#ef4444' },
//     { label: 'Unanswered', value: unanswered, icon: '⏭️', color: '#f59e0b' },
//   ];

//   return (
//     <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
//       <div className="tp-card tp-result">
//         <div className="tp-result-header">
//           <div className="tp-result-emoji">{emoji}</div>
//           <h2 className="tp-result-title">Test Complete!</h2>
          
//           <div className={`tp-score-circle ${scoreClass}`}>
//             <svg viewBox="0 0 140 140">
//               <circle className="tp-score-bg" cx="70" cy="70" r={radius} />
//               <circle
//                 className="tp-score-fill"
//                 cx="70"
//                 cy="70"
//                 r={radius}
//                 strokeDasharray={circumference}
//                 strokeDashoffset={dashOffset}
//               />
//             </svg>
//             <div className="tp-score-big">
//               {correct}<span className="tp-score-denom">/{questions.length}</span>
//             </div>
//           </div>
          
//           <div className="tp-score-label">{msg}</div>
//           <div className={`tp-score-pct ${scoreClass}`}>{pctDisplay}% correct</div>
//         </div>

//         <div className="tp-stat-row">
//           {stats.map((stat) => (
//             <div key={stat.label} className={`tp-stat-box ${stat.label.toLowerCase()}`}>
//               <div className="tp-stat-icon">{stat.icon}</div>
//               <div className="tp-stat-num">{stat.value}</div>
//               <div className="tp-stat-name">{stat.label}</div>
//             </div>
//           ))}
//         </div>

//         <div className="tp-time-taken">
//           <i className="pi pi-clock" />
//           <span>Time taken: {em}m {es.toString().padStart(2, '0')}s</span>
//         </div>

//         <div className="tp-result-actions">
//           <button className="tp-btn-secondary" onClick={onRetry}>
//             <i className="pi pi-refresh" />
//             <span>Retry</span>
//           </button>
//           <button className="tp-btn-primary" onClick={onReview}>
//             <i className="pi pi-list" />
//             <span>Review Answers</span>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ===================== REVIEW SCREEN =====================

// interface ReviewScreenProps {
//   resultData: ResultData;
//   onBack: () => void;
// }

// const ReviewScreen: React.FC<ReviewScreenProps> = ({ resultData, onBack }) => {
//   const { questions, answers } = resultData;
//   const labels = ['A', 'B', 'C', 'D'];
//   const [openItems, setOpenItems] = useState<Set<number>>(new Set());
//   const [animateIn, setAnimateIn] = useState<boolean>(false);

//   useEffect(() => {
//     setAnimateIn(true);
//     // Auto-expand incorrect answers
//     const initialOpen = new Set<number>();
//     questions.forEach((q, i) => {
//       const ans = answers[i];
//       if (ans === undefined || ans !== q.correctOption) {
//         initialOpen.add(i);
//       }
//     });
//     setOpenItems(initialOpen);
//   }, []);

//   const toggleItem = (index: number): void => {
//     setOpenItems(prev => {
//       const next = new Set(prev);
//       if (next.has(index)) next.delete(index);
//       else next.add(index);
//       return next;
//     });
//   };

//   const getScoreSummary = () => {
//     let correct = 0, wrong = 0, unanswered = 0;
//     questions.forEach((q, i) => {
//       const ans = answers[i];
//       if (ans === undefined) unanswered++;
//       else if (ans === q.correctOption) correct++;
//       else wrong++;
//     });
//     return { correct, wrong, unanswered, total: questions.length };
//   };

//   const summary = getScoreSummary();

//   return (
//     <div className={`tp-container ${animateIn ? 'fade-in' : ''}`}>
//       <div className="tp-card tp-review">
//         <div className="tp-review-header-main">
//           <div>
//             <h2 className="tp-review-title">
//               <i className="pi pi-list" />
//               Review Answers
//             </h2>
//             <div className="tp-review-summary-stats">
//               <span className="tp-review-stat correct">
//                 <i className="pi pi-check-circle" />
//                 {summary.correct} correct
//               </span>
//               <span className="tp-review-stat wrong">
//                 <i className="pi pi-times-circle" />
//                 {summary.wrong} incorrect
//               </span>
//               <span className="tp-review-stat unanswered">
//                 <i className="pi pi-circle-off" />
//                 {summary.unanswered} unanswered
//               </span>
//             </div>
//           </div>
//           <button className="tp-btn-ghost" onClick={onBack}>
//             <i className="pi pi-arrow-left" />
//             <span>Back</span>
//           </button>
//         </div>

//         <div className="tp-review-list">
//           {questions.map((q, i) => {
//             const ans = answers[i];
//             const isAnswered = ans !== undefined;
//             const isCorrect = isAnswered && ans === q.correctOption;
//             const statusClass = !isAnswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong');
//             const statusIcon = !isAnswered ? '⏭️' : (isCorrect ? '✅' : '❌');
//             const statusText = !isAnswered ? 'Unanswered' : (isCorrect ? 'Correct' : 'Incorrect');
//             const isOpen = openItems.has(i);
//             const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);

//             return (
//               <div 
//                 key={q.id} 
//                 className={`tp-review-q ${statusClass} ${isOpen ? 'open' : ''}`}
//               >
//                 <div className="tp-review-header" onClick={() => toggleItem(i)}>
//                   <div className="tp-review-title-area">
//                     <span className="tp-review-status">{statusIcon}</span>
//                     <span className="tp-review-qnum">Q{i + 1}.</span>
//                     <span className="tp-review-question">{q.questionText}</span>
//                   </div>
//                   <div className="tp-review-badges">
//                     <span className={`tp-badge ${statusClass}`}>{statusText}</span>
//                     <div className={`tp-review-chevron ${isOpen ? 'open' : ''}`}>
//                       <i className="pi pi-chevron-down" />
//                     </div>
//                   </div>
//                 </div>
                
//                 <div className="tp-review-body">
//                   <div className="tp-review-meta">
//                     <span><i className="pi pi-tag" />{q.topic || 'N/A'}</span>
//                     <span><i className="pi pi-lightbulb" />{q.concept || 'N/A'}</span>
//                     <span>⭐ {q.difficulty}</span>
//                   </div>
                  
//                   <div className="tp-review-answers">
//                     <div className={`tp-review-your-answer ${!isAnswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong')}`}>
//                       <span className="tp-answer-label">Your answer:</span>
//                       <strong>
//                         {isAnswered ? `${labels[ans]}. ${options[ans]}` : 'Not answered'}
//                       </strong>
//                     </div>
//                     <div className="tp-correct-answer">
//                       <span className="tp-answer-label">Correct answer:</span>
//                       <strong>{labels[q.correctOption]}. {options[q.correctOption]}</strong>
//                     </div>
//                   </div>
                  
//                   <div className="tp-explanation">
//                     <div className="tp-explanation-icon">💡</div>
//                     <div className="tp-explanation-text">
//                       <strong>Explanation:</strong> {q.explanation || 'No explanation provided.'}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// };

// // ===================== MAIN COMPONENT =====================

// const TestPlayer: React.FC = () => {
//   const [screen, setScreen] = useState<'setup' | 'test' | 'result' | 'review'>('setup');
//   const [testConfig, setTestConfig] = useState<TestConfig | null>(null);
//   const [resultData, setResultData] = useState<ResultData | null>(null);

//   const handleStart = (config: TestConfig): void => {
//     setTestConfig(config);
//     setScreen('test');
//   };

//   const handleFinish = async (data: {
//     questions: Question[];
//     answers: Record<number, number>;
//     submission: Submission;
//     elapsed: number;
//   }): Promise<void> => {
//     const { questions, answers, submission, elapsed } = data;

//     let result: TestResult;
    
//     try {
//       result = await api.submitTest(submission);
//     } catch (_e) {
//       // Local calculation fallback
//       let correct = 0, wrong = 0, unanswered = 0;
//       const questionResults: QuestionResult[] = questions.map((q, i) => {
//         const ans = answers[i];
//         const isAnswered = ans !== undefined;
//         const isCorrect = isAnswered && ans === q.correctOption;
//         if (!isAnswered) unanswered++;
//         else if (isCorrect) correct++;
//         else wrong++;
//         return {
//           questionId: q.id,
//           questionText: q.questionText,
//           topic: q.topic,
//           concept: q.concept,
//           difficulty: q.difficulty,
//           options: [q.optionA, q.optionB, q.optionC, q.optionD],
//           correctOption: q.correctOption,
//           selectedOption: ans,
//           explanation: q.explanation,
//           isCorrect,
//           isAnswered
//         };
//       });
      
//       result = {
//         totalQuestions: questions.length,
//         correctCount: correct,
//         wrongCount: wrong,
//         unansweredCount: unanswered,
//         scorePercentage: questions.length > 0 ? Math.round(correct / questions.length * 100) : 0,
//         timeTakenSeconds: elapsed,
//         questionResults
//       };
//     }

//     setResultData({ questions, answers, result, elapsed });
//     setScreen('result');
//   };

//   const handleRetry = (): void => {
//     setTestConfig(null);
//     setResultData(null);
//     setScreen('setup');
//   };

//   const handleReview = (): void => {
//     setScreen('review');
//   };

//   const handleBackToResult = (): void => {
//     setScreen('result');
//   };

//   return (
//     <div className="test-player-wrapper">
//       {screen === 'setup' && <SetupScreen onStart={handleStart} />}
//       {screen === 'test' && testConfig && <TestScreen config={testConfig} onFinish={handleFinish} />}
//       {screen === 'result' && resultData && (
//         <ResultScreen resultData={resultData} onRetry={handleRetry} onReview={handleReview} />
//       )}
//       {screen === 'review' && resultData && (
//         <ReviewScreen resultData={resultData} onBack={handleBackToResult} />
//       )}
//     </div>
//   );
// };

// export default TestPlayer;

import React, { useState, useEffect, useRef } from 'react';
import '../../styles/TestPlayer.css';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/apiClient';
import { Message } from 'primereact/message';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';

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
  examName?: string;
  standardName?: string;
  subjectName?: string;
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

  async getQuestions(subjectId: string, standardId: string, limit: number = 10): Promise<Question[]> {
    const params = new URLSearchParams({
      subject_id: subjectId,
      standard_id: standardId,
      limit: String(limit),
    });
    const res = await apiClient.get<Question[]>(`/test/questions?${params.toString()}`);
    return res.data;
  },

  async submitTest(submission: Submission): Promise<TestResult> {
    const res = await apiClient.post<TestResult>('/test/submit', submission);
    return res.data;
  }
};

// ===================== CONSTANTS =====================

const TIME_PER_QUESTION: number = 30;
const TOTAL_TEST_TIME: number = 300;
const QUESTION_COUNT: number = 10;

// ===================== HELPERS =====================

const formatTime = (totalSeconds: number): string => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h} : ${m.toString().padStart(2, '0')} : ${s.toString().padStart(2, '0')}`;
};

// ===================== SETUP SCREEN =====================

interface SetupScreenProps {
  onStart: (config: TestConfig) => void;
}

interface CanUserTakeTest {
  allowed: boolean;
  message?: string;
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

  const [canTake, setCanTake] = useState<CanUserTakeTest | null>(null);
  const navigate = useNavigate();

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
      setError('Failed to load exams');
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
      setError('Failed to load standards or subjects');
    }
  };

  const canStart = selectedExam && selectedStandard && selectedSubject;

  const handleStart = (): void => {
    if (!canStart) return;
    const exam = exams.find(e => e.id === selectedExam);
    const standard = standards.find(s => s.id === selectedStandard);
    const subject = subjects.find(s => s.id === selectedSubject);
    onStart({
      examId: selectedExam,
      standardId: selectedStandard,
      subjectId: selectedSubject,
      timerMode,
      examName: exam?.name,
      standardName: standard?.name,
      subjectName: subject?.name,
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
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [testStartTime] = useState<number>(Date.now());
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [animateIn, setAnimateIn] = useState<boolean>(false);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    setAnimateIn(true);
    loadQuestions();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (elapsedRef.current) clearInterval(elapsedRef.current);
    };
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      const initialTime = config.timerMode === 'per-question' ? TIME_PER_QUESTION : TOTAL_TEST_TIME;
      setMaxTime(initialTime);
      setTimeLeft(initialTime);
      startTimer(initialTime);
      elapsedRef.current = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - testStartTime) / 1000));
      }, 1000);
    }
  }, [questions]);

  useEffect(() => {
    setVisited(prev => {
      const next = new Set(prev);
      next.add(currentQ);
      return next;
    });
  }, [currentQ]);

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

  const handleClearResponse = (): void => {
    setAnswers(prev => {
      const next = { ...prev };
      delete next[currentQ];
      return next;
    });
  };

  const handleToggleFlag = (): void => {
    setFlagged(prev => {
      const next = new Set(prev);
      if (next.has(currentQ)) next.delete(currentQ);
      else next.add(currentQ);
      return next;
    });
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
    if (window.confirm('Are you sure you want to end the test?')) {
      handleFinish();
    }
  };

  const handleFinish = (): void => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (elapsedRef.current) clearInterval(elapsedRef.current);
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

  const getQuestionStatus = (index: number): 'current' | 'answered' | 'skipped' | 'flagged' | 'non-visited' => {
    if (index === currentQ) return 'current';
    if (flagged.has(index)) return 'flagged';
    if (answers[index] !== undefined) return 'answered';
    if (visited.has(index)) return 'skipped';
    return 'non-visited';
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
  const optionColors = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'];
  const options = [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);
  const isLast = currentQ === questions.length - 1;
  const isWarn = timeLeft <= 10;
  const totalTimeSeconds = config.timerMode === 'per-question'
    ? TIME_PER_QUESTION * questions.length
    : TOTAL_TEST_TIME;
  const titleText = config.standardName
    ? `${config.standardName}${config.subjectName ? ` · ${config.subjectName}` : ''}`
    : config.examName || 'Practice Test';

  return (
    <div className={`tp-container tp-test-screen ${animateIn ? 'fade-in' : ''}`}>
      {/* Top bar: title + elapsed / total time */}
      <div className="tp-exam-topbar">
        <h1 className="tp-exam-title">{titleText}</h1>
        <div className="tp-exam-times">
          <div className="tp-time-block">
            <span className="tp-time-label">Elapsed Time</span>
            <span className="tp-time-value">{formatTime(elapsedSeconds)}</span>
          </div>
          <div className="tp-time-block">
            <span className="tp-time-label">Total Time</span>
            <span className="tp-time-value">{formatTime(totalTimeSeconds)}</span>
          </div>
        </div>
      </div>

      {/* Sections bar */}
      <div className="tp-sections-bar">
        <span className="tp-sections-label">Sections :</span>
        <span className="tp-section-chip">{config.subjectName || config.examName || 'Test'}</span>
      </div>

      {/* Main layout: question + sidebar */}
      <div className="tp-exam-layout">
        {/* Left: question card */}
        <div className="tp-exam-main">
          <div className="tp-exam-qcard">
            <div className="tp-exam-qheader">
              <span className="tp-exam-qno">Q No: &nbsp;{currentQ + 1} / {questions.length}</span>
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

            {/* Previous + Next */}
            <div className="tp-exam-qfooter">
              <button
                className={`tp-exam-prev-btn ${currentQ === 0 ? 'disabled' : ''}`}
                onClick={handlePrev}
                disabled={currentQ === 0}
              >
                <i className="pi pi-chevron-left" /> Previous
              </button>
              <button className="tp-exam-next-btn" onClick={handleNext}>
                {isLast ? 'Submit' : 'Next'} <i className="pi pi-chevron-right" />
              </button>
            </div>
          </div>

          {/* Bottom radio strip */}
          <div className="tp-exam-bottom-strip">
            {labels.map((lab, i) => (
              <label key={lab} className={`tp-exam-radio ${answers[currentQ] === i ? 'checked' : ''}`}>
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

        {/* Right: question palette sidebar */}
        <div className="tp-exam-sidebar">
          <div className="tp-palette-card">
            <div className="tp-palette-title">Total Question: {questions.length}</div>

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
            <span>
              {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:
              {(timeLeft % 60).toString().padStart(2, '0')}
            </span>
            <span className="tp-sidebar-timer-label">
              {config.timerMode === 'per-question' ? 'per Q' : 'remaining'}
            </span>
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
      result = await api.submitTest(submission);
    } catch (_e) {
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
