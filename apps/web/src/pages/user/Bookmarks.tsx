// pages/user/Bookmarks.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'primereact/card';
import { DataView } from 'primereact/dataview';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import '../../styles/Bookmarks.css';
import '../../styles/global.css';

interface BookmarkItem {
  id: number;
  question: string;
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  exam: string;
  bookmarkedAt: string;
}

const mockBookmarks: BookmarkItem[] = [
  {
    id: 1,
    question: 'A particle moves with constant acceleration. Which of the following graphs is correct?',
    subject: 'Physics',
    topic: 'Kinematics',
    difficulty: 'Medium',
    exam: 'JEE',
    bookmarkedAt: '2026-08-15',
  },
  {
    id: 2,
    question: 'Which of the following is the powerhouse of the cell?',
    subject: 'Biology',
    topic: 'Cell Biology',
    difficulty: 'Easy',
    exam: 'NEET',
    bookmarkedAt: '2026-08-14',
  },
  {
    id: 3,
    question: 'The value of ∫₀¹ x² dx is:',
    subject: 'Mathematics',
    topic: 'Integration',
    difficulty: 'Easy',
    exam: 'JEE',
    bookmarkedAt: '2026-08-12',
  },
  {
    id: 4,
    question: 'SN1 reaction is favoured by:',
    subject: 'Chemistry',
    topic: 'Organic',
    difficulty: 'Hard',
    exam: 'JEE',
    bookmarkedAt: '2026-08-10',
  },
];

const Bookmarks: React.FC = () => {
  const [bookmarks, setBookmarks] = useState(mockBookmarks);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);
  const toast = useRef<Toast>(null);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const subjectOptions = [
    { label: 'All Subjects', value: null },
    { label: 'Physics', value: 'Physics' },
    { label: 'Chemistry', value: 'Chemistry' },
    { label: 'Mathematics', value: 'Mathematics' },
    { label: 'Biology', value: 'Biology' },
  ];

  const filtered = bookmarks.filter((b) => {
    const matchSearch = b.question.toLowerCase().includes(search.toLowerCase());
    const matchSubject = !subjectFilter || b.subject === subjectFilter;
    return matchSearch && matchSubject;
  });

  const removeBookmark = (id: number) => {
    confirmDialog({
      message: 'Remove this question from bookmarks?',
      header: 'Confirm Removal',
      icon: 'pi pi-bookmark',
      acceptClassName: 'p-button-danger',
      accept: () => {
        setBookmarks((prev) => prev.filter((b) => b.id !== id));
        toast.current?.show({
          severity: 'success',
          summary: 'Removed',
          detail: 'Question removed from bookmarks',
          life: 2500,
        });
      },
    });
  };

  const difficultySeverity = (d: string) => {
    if (d === 'Easy') return 'success';
    if (d === 'Medium') return 'warning';
    return 'danger';
  };

  const getDifficultyIcon = (d: string) => {
    if (d === 'Easy') return 'pi pi-check-circle';
    if (d === 'Medium') return 'pi pi-minus-circle';
    return 'pi pi-exclamation-circle';
  };

  // Stats summary
  const stats = [
    {
      label: 'Total Saved',
      value: bookmarks.length,
      icon: 'pi pi-bookmark-fill',
      color: 'from-blue-400 to-blue-600',
    },
    {
      label: 'Subjects',
      value: new Set(bookmarks.map(b => b.subject)).size,
      icon: 'pi pi-tag',
      color: 'from-emerald-400 to-emerald-600',
    },
    {
      label: 'Exams',
      value: new Set(bookmarks.map(b => b.exam)).size,
      icon: 'pi pi-graduation-cap',
      color: 'from-purple-400 to-purple-600',
    },
  ];

  const itemTemplate = (item: BookmarkItem) => (
    <div className="bookmark-item">
      <Card className="bookmark-card">
        <div className="bookmark-content">
          <div className="bookmark-question">
            <p className="question-text">{item.question}</p>
            <div className="tags-container">
              <Tag value={item.subject} className="tag-subject" />
              <Tag value={item.topic} severity="info" className="tag-topic" />
              <Tag 
                value={item.difficulty} 
                severity={difficultySeverity(item.difficulty) as any}
                icon={getDifficultyIcon(item.difficulty)}
                className="tag-difficulty"
              />
              <Tag value={item.exam} severity="secondary" className="tag-exam" />
            </div>
            <small className="bookmark-date">
              <i className="pi pi-calendar" />
              Saved on {new Date(item.bookmarkedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </small>
          </div>

          <div className="bookmark-actions">
            <Button
              label="Practice"
              icon="pi pi-play"
              className="btn-practice"
              onClick={() => console.log('Practice question', item.id)}
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              outlined
              className="btn-remove"
              onClick={() => removeBookmark(item.id)}
              tooltip="Remove bookmark"
              tooltipOptions={{ position: 'top' }}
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
            <i className="pi pi-bookmark" />
          </div>
          <h3 className="empty-title">No bookmarks yet</h3>
          <p className="empty-description">
            Save questions while practicing to review them later.
            Start your learning journey today!
          </p>
          <Button 
            label="Explore Questions" 
            icon="pi pi-search"
            className="empty-action"
            onClick={() => console.log('Navigate to practice')}
          />
        </div>
      </Card>
    </div>
  );

  return (
    <div className={`bookmarks-page ${animateIn ? 'fade-in' : ''}`}>
      <Toast ref={toast} />
      <ConfirmDialog />

      {/* ========== HEADER ========== */}
      <div className="bookmarks-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-bookmark-fill" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Bookmarks</h1>
            <p className="page-subtitle">
              Questions you saved for later review
            </p>
          </div>
        </div>
        <div className="header-badge">
          <span className="badge-count">{filtered.length} saved</span>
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

      {/* ========== FILTERS ========== */}
      <div className={`filters-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        <div className="filters-wrapper">
          <div className="search-wrapper">
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search bookmarked questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          <Dropdown
            value={subjectFilter}
            options={subjectOptions}
            onChange={(e) => setSubjectFilter(e.value)}
            placeholder="Filter by Subject"
            className="subject-filter"
            showClear
          />
          {subjectFilter && (
            <Button
              icon="pi pi-times"
              className="clear-filter"
              onClick={() => setSubjectFilter(null)}
              tooltip="Clear filter"
              rounded
              outlined
              size="small"
            />
          )}
        </div>
        <div className="filter-results">
          <span className="results-count">
            Showing {filtered.length} of {bookmarks.length} bookmarks
          </span>
        </div>
      </div>

      {/* ========== BOOKMARKS LIST ========== */}
      <div className={`bookmarks-list slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        {filtered.length === 0 ? (
          emptyTemplate()
        ) : (
          <DataView 
            value={filtered} 
            itemTemplate={itemTemplate} 
            paginator 
            rows={5}
            className="bookmarks-dataview"
            paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
            rowsPerPageOptions={[5, 10, 20]}
          />
        )}
      </div>
    </div>
  );
};

export default Bookmarks;