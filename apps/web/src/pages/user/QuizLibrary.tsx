// pages/user/QuizLibrary.tsx
import React, { useState, useEffect } from 'react';
import { DataView } from 'primereact/dataview';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { ProgressBar } from 'primereact/progressbar';
import '../../styles/QuizLibrary.css';

interface QuizItem {
  id: number;
  title: string;
  exam: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: number;
  duration: number;
  popularity?: number;
  completed?: number;
}

const mockQuizzes: QuizItem[] = [
  { id: 1, title: 'JEE Main Physics – Mechanics', exam: 'JEE', topic: 'Mechanics', difficulty: 'Medium', questions: 30, duration: 45, popularity: 92, completed: 1200 },
  { id: 2, title: 'NEET Biology – Human Physiology', exam: 'NEET', topic: 'Physiology', difficulty: 'Hard', questions: 40, duration: 60, popularity: 88, completed: 850 },
  { id: 3, title: 'CBSE Class 12 Chemistry', exam: 'CBSE', topic: 'Organic', difficulty: 'Easy', questions: 25, duration: 30, popularity: 75, completed: 2100 },
  { id: 4, title: 'Olympiad Mathematics Level-2', exam: 'Olympiad', topic: 'Algebra', difficulty: 'Hard', questions: 20, duration: 40, popularity: 78, completed: 450 },
  { id: 5, title: 'JEE Advanced Physics – Optics', exam: 'JEE', topic: 'Optics', difficulty: 'Hard', questions: 35, duration: 50, popularity: 85, completed: 680 },
  { id: 6, title: 'NEET Chemistry – Organic', exam: 'NEET', topic: 'Organic', difficulty: 'Medium', questions: 30, duration: 45, popularity: 70, completed: 950 },
  { id: 7, title: 'CBSE Class 10 Mathematics', exam: 'CBSE', topic: 'Algebra', difficulty: 'Easy', questions: 20, duration: 25, popularity: 65, completed: 3100 },
  { id: 8, title: 'Olympiad Physics Level-1', exam: 'Olympiad', topic: 'Mechanics', difficulty: 'Medium', questions: 25, duration: 35, popularity: 72, completed: 320 },
];

const QuizLibrary: React.FC = () => {
  const [quizzes] = useState(mockQuizzes);
  const [examFilter, setExamFilter] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const examOptions = [
    { label: 'All Exams', value: null },
    { label: 'JEE', value: 'JEE' },
    { label: 'NEET', value: 'NEET' },
    { label: 'CBSE', value: 'CBSE' },
    { label: 'Olympiad', value: 'Olympiad' },
  ];

  const difficultyOptions = [
    { label: 'All Levels', value: null },
    { label: 'Easy', value: 'Easy' },
    { label: 'Medium', value: 'Medium' },
    { label: 'Hard', value: 'Hard' },
  ];

  const filtered = quizzes.filter((q) => {
    const matchExam = !examFilter || q.exam === examFilter;
    const matchDifficulty = !difficultyFilter || q.difficulty === difficultyFilter;
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase()) ||
                        q.topic.toLowerCase().includes(search.toLowerCase());
    return matchExam && matchDifficulty && matchSearch;
  });

  // Stats summary
  const stats = [
    {
      label: 'Total Quizzes',
      value: quizzes.length,
      icon: 'pi pi-book',
      color: 'from-blue-400 to-blue-600',
    },
    {
      label: 'Exams Available',
      value: new Set(quizzes.map(q => q.exam)).size,
      icon: 'pi pi-graduation-cap',
      color: 'from-emerald-400 to-emerald-600',
    },
    {
      label: 'Total Questions',
      value: quizzes.reduce((acc, q) => acc + q.questions, 0),
      icon: 'pi pi-question-circle',
      color: 'from-purple-400 to-purple-600',
    },
    {
      label: 'Avg Duration',
      value: `${Math.round(quizzes.reduce((acc, q) => acc + q.duration, 0) / quizzes.length)}m`,
      icon: 'pi pi-clock',
      color: 'from-amber-400 to-amber-600',
    },
  ];

  const getDifficultySeverity = (difficulty: string) => {
    if (difficulty === 'Easy') return 'success';
    if (difficulty === 'Medium') return 'warning';
    return 'danger';
  };

  const getDifficultyIcon = (difficulty: string) => {
    if (difficulty === 'Easy') return 'pi pi-check-circle';
    if (difficulty === 'Medium') return 'pi pi-minus-circle';
    return 'pi pi-exclamation-circle';
  };

  const getDifficultyLabel = (difficulty: string) => {
    return difficulty;
  };

  const getExamColor = (exam: string) => {
    const colors: Record<string, string> = {
      'JEE': '#667eea',
      'NEET': '#10b981',
      'CBSE': '#f59e0b',
      'Olympiad': '#8b5cf6',
    };
    return colors[exam] || '#6b7280';
  };

  const itemTemplate = (quiz: QuizItem) => (
    <div className="quiz-item">
      <Card className="quiz-card">
        <div className="quiz-content">
          <div className="quiz-header">
            <div className="quiz-info">
              <h3 className="quiz-title">{quiz.title}</h3>
              <div className="quiz-meta">
                <Tag 
                  value={quiz.exam} 
                  className="tag-exam"
                  style={{ backgroundColor: getExamColor(quiz.exam), color: 'white', border: 'none' }}
                />
                <Tag 
                  value={getDifficultyLabel(quiz.difficulty)} 
                  severity={getDifficultySeverity(quiz.difficulty)}
                  icon={getDifficultyIcon(quiz.difficulty)}
                  className="tag-difficulty"
                />
                <Tag value={quiz.topic} severity="info" className="tag-topic" />
              </div>
            </div>
            <div className="quiz-stats-mini">
              <span className="stat-mini">
                <i className="pi pi-question-circle" />
                {quiz.questions} Q
              </span>
              <span className="stat-mini">
                <i className="pi pi-clock" />
                {quiz.duration}m
              </span>
            </div>
          </div>

          <div className="quiz-footer">
            <div className="quiz-popularity">
              <div className="popularity-bar-wrapper">
                <ProgressBar 
                  value={quiz.popularity} 
                  showValue={false} 
                  className="popularity-bar"
                />
              </div>
              <div className="popularity-info">
                <span className="popularity-label">
                  <i className="pi pi-users" />
                  {quiz.completed?.toLocaleString()} completed
                </span>
                <span className="popularity-percent">{quiz.popularity}% popular</span>
              </div>
            </div>
            <Button 
              label="Start Quiz" 
              icon="pi pi-play" 
              className="btn-start"
              onClick={() => console.log('Start quiz', quiz.id)}
            />
          </div>
        </div>
      </Card>
    </div>
  );

  const emptyTemplate = () => (
    <div className="empty-state">
      <Card className="empty-card">
        <div className="empty-content">
          <div className="empty-icon-wrapper">
            <i className="pi pi-search" />
          </div>
          <h3 className="empty-title">No quizzes found</h3>
          <p className="empty-description">
            Try adjusting your filters or search terms.
            We have {quizzes.length} quizzes available for you.
          </p>
          <Button 
            label="Clear Filters" 
            icon="pi pi-filter-slash"
            className="empty-action"
            onClick={() => {
              setSearch('');
              setExamFilter(null);
              setDifficultyFilter(null);
            }}
          />
        </div>
      </Card>
    </div>
  );

  return (
    <div className={`quiz-library-page ${animateIn ? 'fade-in' : ''}`}>
      {/* ========== HEADER ========== */}
      <div className="quiz-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-book" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Quiz Library</h1>
            <p className="page-subtitle">
              Explore and practice quizzes across different subjects and exams
            </p>
          </div>
        </div>
        <div className="header-badge">
          <span className="badge-count">{filtered.length} available</span>
        </div>
      </div>

      {/* ========== STATS SUMMARY ========== */}
      <div className={`stats-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {stats.map((stat, idx) => (
          <div key={stat.label} className="stat-card-wrapper" style={{ animationDelay: `${idx * 50}ms` }}>
            <div className={`stat-card bg-gradient-to-br ${stat.color}`}>
              <div className="stat-icon">
                <i className={stat.icon} />
              </div>
              <div className="stat-content">
                <span className="stat-label">{stat.label}</span>
                <span className="stat-value">{stat.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ========== FILTERS SECTION ========== */}
      <div className={`filters-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        <div className="filters-wrapper">
          <div className="search-wrapper">
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search by title or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          <Dropdown
            value={examFilter}
            options={examOptions}
            onChange={(e) => setExamFilter(e.value)}
            placeholder="Filter by Exam"
            className="filter-dropdown"
            showClear
          />
          <Dropdown
            value={difficultyFilter}
            options={difficultyOptions}
            onChange={(e) => setDifficultyFilter(e.value)}
            placeholder="Filter by Difficulty"
            className="filter-dropdown"
            showClear
          />
          {(examFilter || difficultyFilter || search) && (
            <Button
              icon="pi pi-times"
              className="clear-filters"
              onClick={() => {
                setSearch('');
                setExamFilter(null);
                setDifficultyFilter(null);
              }}
              tooltip="Clear all filters"
              rounded
              outlined
              size="small"
            />
          )}
        </div>
        <div className="filter-results">
          <span className="results-count">
            Showing {filtered.length} of {quizzes.length} quizzes
          </span>
          {filtered.length > 0 && (
            <span className="results-detail">
              <i className="pi pi-tag" />
              {new Set(filtered.map(q => q.exam)).size} exams
            </span>
          )}
        </div>
      </div>

      {/* ========== QUIZZES LIST ========== */}
      <div className={`quizzes-list slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        {filtered.length === 0 ? (
          emptyTemplate()
        ) : (
          <DataView 
            value={filtered} 
            itemTemplate={itemTemplate} 
            paginator 
            rows={6}
            className="quizzes-dataview"
            paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
            rowsPerPageOptions={[6, 12, 24]}
            emptyMessage=" "
          />
        )}
      </div>

      {/* ========== QUICK START SECTION ========== */}
      <div className={`quick-start slide-up delay-4 ${animateIn ? 'show' : ''}`}>
        <Card className="quick-start-card">
          <div className="quick-start-content">
            <div className="quick-start-icon">
              <i className="pi pi-rocket" />
            </div>
            <div className="quick-start-text">
              <h3 className="quick-start-title">Ready to Practice?</h3>
              <p className="quick-start-subtitle">
                Pick a quiz from the library and start testing your knowledge
              </p>
            </div>
            <Button 
              label="Browse All" 
              icon="pi pi-arrow-right" 
              iconPos="right"
              className="quick-start-btn"
              onClick={() => {
                setSearch('');
                setExamFilter(null);
                setDifficultyFilter(null);
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default QuizLibrary;