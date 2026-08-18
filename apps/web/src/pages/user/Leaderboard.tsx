// pages/user/Leaderboard.tsx
import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Avatar } from 'primereact/avatar';
import { Tag } from 'primereact/tag';
import { Dropdown } from 'primereact/dropdown';
import { TabView, TabPanel } from 'primereact/tabview';
import { ProgressBar } from 'primereact/progressbar';
import '../../styles/Leaderboard.css';

interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  quizzes: number;
  accuracy: number;
  isCurrentUser?: boolean;
  avatar?: string;
}

const mockGlobal: LeaderboardEntry[] = [
  { rank: 1, name: 'Priya Sharma', score: 9850, quizzes: 142, accuracy: 91 },
  { rank: 2, name: 'Rahul Verma', score: 9420, quizzes: 128, accuracy: 88 },
  { rank: 3, name: 'Amit Kumar', score: 9105, quizzes: 135, accuracy: 86 },
  { rank: 4, name: 'Sneha Patel', score: 8750, quizzes: 110, accuracy: 89 },
  { rank: 5, name: 'You', score: 7320, quizzes: 48, accuracy: 72, isCurrentUser: true },
  { rank: 6, name: 'Vikram Singh', score: 7100, quizzes: 95, accuracy: 78 },
  { rank: 7, name: 'Ananya Reddy', score: 6890, quizzes: 88, accuracy: 81 },
  { rank: 8, name: 'Karan Mehta', score: 6540, quizzes: 76, accuracy: 75 },
];

const mockWeekly: LeaderboardEntry[] = [
  { rank: 1, name: 'Rahul Verma', score: 1250, quizzes: 18, accuracy: 90 },
  { rank: 2, name: 'You', score: 980, quizzes: 12, accuracy: 76, isCurrentUser: true },
  { rank: 3, name: 'Priya Sharma', score: 920, quizzes: 14, accuracy: 88 },
  { rank: 4, name: 'Sneha Patel', score: 850, quizzes: 11, accuracy: 85 },
  { rank: 5, name: 'Amit Kumar', score: 780, quizzes: 10, accuracy: 82 },
];

const Leaderboard: React.FC = () => {
  const [examFilter, setExamFilter] = useState('all');
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const examOptions = [
    { label: 'All Exams', value: 'all' },
    { label: 'JEE', value: 'jee' },
    { label: 'NEET', value: 'neet' },
    { label: 'Olympiad', value: 'olympiad' },
  ];

  // User stats
  const userStats = [
    {
      label: 'Global Rank',
      value: '#5',
      icon: 'pi pi-globe',
      color: 'from-blue-400 to-blue-600',
    },
    {
      label: 'Total Points',
      value: '7,320',
      icon: 'pi pi-star-fill',
      color: 'from-amber-400 to-amber-600',
    },
    {
      label: 'Accuracy',
      value: '72%',
      icon: 'pi pi-chart-pie',
      color: 'from-emerald-400 to-emerald-600',
    },
    {
      label: 'Quizzes Taken',
      value: '48',
      icon: 'pi pi-check-circle',
      color: 'from-purple-400 to-purple-600',
    },
  ];

  const rankBody = (row: LeaderboardEntry) => {
    if (row.rank === 1) return <span className="rank-medal gold">🥇</span>;
    if (row.rank === 2) return <span className="rank-medal silver">🥈</span>;
    if (row.rank === 3) return <span className="rank-medal bronze">🥉</span>;
    return <span className="rank-number">#{row.rank}</span>;
  };

  const nameBody = (row: LeaderboardEntry) => (
    <div className="name-cell">
      <Avatar
        label={row.name[0]}
        shape="circle"
        size="normal"
        className={row.isCurrentUser ? 'avatar-current' : 'avatar-default'}
        style={{ backgroundColor: row.isCurrentUser ? '#667eea' : '#e5e7eb' }}
      />
      <span className={row.isCurrentUser ? 'name-current' : 'name-default'}>
        {row.name}
        {row.isCurrentUser && (
          <Tag value="You" severity="info" className="you-tag" />
        )}
      </span>
    </div>
  );

  const scoreBody = (row: LeaderboardEntry) => (
    <div className="score-cell">
      <span className="score-value">{row.score.toLocaleString()}</span>
      <span className="score-label">pts</span>
    </div>
  );

  const accuracyBody = (row: LeaderboardEntry) => (
    <div className="accuracy-cell">
      <div className="accuracy-bar-wrapper">
        <ProgressBar
          value={row.accuracy}
          showValue={false}
          className={`accuracy-bar ${row.accuracy >= 85 ? 'high' : row.accuracy >= 70 ? 'medium' : 'low'}`}
        />
      </div>
      <span className="accuracy-percent">{row.accuracy}%</span>
    </div>
  );

  const table = (data: LeaderboardEntry[]) => (
    <DataTable
      value={data}
      size="small"
      stripedRows
      rowClassName={(row) => row.isCurrentUser ? 'current-user-row' : ''}
      className="leaderboard-table"
    >
      <Column 
        header="Rank" 
        body={rankBody} 
        style={{ width: '80px' }} 
        headerClassName="table-header"
      />
      <Column 
        header="Student" 
        body={nameBody} 
        headerClassName="table-header"
      />
      <Column 
        header="Points" 
        body={scoreBody} 
        sortable 
        style={{ width: '140px' }} 
        headerClassName="table-header"
      />
      <Column 
        field="quizzes" 
        header="Quizzes" 
        sortable 
        style={{ width: '100px' }} 
        headerClassName="table-header"
      />
      <Column 
        header="Accuracy" 
        body={accuracyBody} 
        sortable 
        sortField="accuracy"
        style={{ width: '160px' }} 
        headerClassName="table-header"
      />
    </DataTable>
  );

  return (
    <div className={`leaderboard-page ${animateIn ? 'fade-in' : ''}`}>
      {/* ========== HEADER ========== */}
      <div className="leaderboard-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-trophy" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Leaderboard</h1>
            <p className="page-subtitle">See how you rank among other learners</p>
          </div>
        </div>
        <div className="header-controls">
          <Dropdown
            value={examFilter}
            options={examOptions}
            onChange={(e) => setExamFilter(e.value)}
            className="exam-filter"
          />
        </div>
      </div>

      {/* ========== USER STATS ========== */}
      <div className={`stats-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {userStats.map((stat, idx) => (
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

      {/* ========== TOP 3 HIGHLIGHT ========== */}
      <div className={`top-three-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        <h3 className="top-three-title">🏆 Top Performers</h3>
        <div className="top-three-grid">
          {mockGlobal.slice(0, 3).map((entry, idx) => (
            <Card
              key={entry.rank}
              className={`top-card ${idx === 0 ? 'first-place' : ''}`}
            >
              <div className="top-card-content">
                <div className="top-medal">
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                </div>
                <Avatar 
                  label={entry.name[0]} 
                  size="large" 
                  shape="circle" 
                  className="top-avatar"
                  style={{ backgroundColor: '#667eea', color: 'white' }}
                />
                <div className="top-name">{entry.name}</div>
                <div className="top-score">{entry.score.toLocaleString()} pts</div>
                <div className="top-details">
                  <span>{entry.quizzes} quizzes</span>
                  <span>•</span>
                  <span>{entry.accuracy}% accuracy</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ========== FULL LEADERBOARD TABLE ========== */}
      <div className={`table-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        <Card className="table-card">
          <TabView className="leaderboard-tabs">
            <TabPanel header="All Time">
              {table(mockGlobal)}
            </TabPanel>
            <TabPanel header="This Week">
              {table(mockWeekly)}
            </TabPanel>
          </TabView>
        </Card>
      </div>
    </div>
  );
};

export default Leaderboard;