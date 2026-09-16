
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
import { Skeleton } from 'primereact/skeleton';
import '../../styles/Leaderboard.css';
// import your api client, e.g. axios instance
import { apiClient } from '../../services/apiClient';

interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  quizzes: number;
  accuracy: number;
  isCurrentUser?: boolean;
  avatar?: string;
}

interface UserStats {
  globalRank: number | null;
  totalPoints: number;
  accuracy: number;
  quizzesTaken: number;
}

const Leaderboard: React.FC = () => {
  const [examFilter, setExamFilter] = useState('all');
  const [activeTab, setActiveTab] = useState(0); // 0 = All Time, 1 = This Week
  const [globalData, setGlobalData] = useState<LeaderboardEntry[]>([]);
  const [weeklyData, setWeeklyData] = useState<LeaderboardEntry[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);

  const examOptions = [
    { label: 'All Exams', value: 'all' },
    { label: 'JEE', value: 'jee' },
    { label: 'NEET', value: 'neet' },
    { label: 'Olympiad', value: 'olympiad' },
  ];

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  // Fetch everything when exam filter changes
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [globalRes, weeklyRes, meRes] = await Promise.all([
          apiClient.get<LeaderboardEntry[]>(`/leaderboard/global?exam=${examFilter}&limit=50`),
          apiClient.get<LeaderboardEntry[]>(`/leaderboard/weekly?exam=${examFilter}&limit=50`),
          apiClient.get<UserStats>('/leaderboard/me'),
        ]);

        setGlobalData(globalRes.data??[]);
        setWeeklyData(weeklyRes.data??[]);
        setUserStats(meRes.data??[]);
      } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Failed to load leaderboard. Please try again later.'
      );
      // Optional: clear old data so UI doesn't show stale info
      setGlobalData([]);
      setWeeklyData([]);
      setUserStats(null);
    } finally {
      setLoading(false);
    }
  };

    fetchData();
  }, [examFilter]);

  const rankBody = (row: LeaderboardEntry) => {
    if (row.rank === 1) return <span className="rank-medal gold">🥇</span>;
    if (row.rank === 2) return <span className="rank-medal silver">🥈</span>;
    if (row.rank === 3) return <span className="rank-medal bronze">🥉</span>;
    return <span className="rank-number">#{row.rank}</span>;
  };

  const nameBody = (row: LeaderboardEntry) => (
    <div className="name-cell">
      <Avatar
        label={row.name?.[0] ?? '?'}
        shape="circle"
        size="normal"
        className={row.isCurrentUser ? 'avatar-current' : 'avatar-default'}
        style={{ backgroundColor: row.isCurrentUser ? '#667eea' : '#e5e7eb' }}
      />
      <span className={row.isCurrentUser ? 'name-current' : 'name-default'}>
        {row.name}
        {row.isCurrentUser && <Tag value="You" severity="info" className="you-tag" />}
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
          className={`accuracy-bar ${
            row.accuracy >= 85 ? 'high' : row.accuracy >= 70 ? 'medium' : 'low'
          }`}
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
      rowClassName={(row) => (row.isCurrentUser ? 'current-user-row' : '')}
      className="leaderboard-table"
      emptyMessage="No data yet"
    >
      <Column header="Rank" body={rankBody} style={{ width: '80px' }} headerClassName="table-header" />
      <Column header="Student" body={nameBody} headerClassName="table-header" />
      <Column header="Points" body={scoreBody} sortable style={{ width: '140px' }} headerClassName="table-header" />
      <Column field="quizzes" header="Quizzes" sortable style={{ width: '100px' }} headerClassName="table-header" />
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

  // Dynamic user stats cards
  const statsCards = userStats
    ? [
        {
          label: 'Global Rank',
          value: userStats.globalRank ? `#${userStats.globalRank}` : '—',
          icon: 'pi pi-globe',
          color: 'from-blue-400 to-blue-600',
        },
        {
          label: 'Total Points',
          value: userStats.totalPoints.toLocaleString(),
          icon: 'pi pi-star-fill',
          color: 'from-amber-400 to-amber-600',
        },
        {
          label: 'Accuracy',
          value: `${userStats.accuracy}%`,
          icon: 'pi pi-chart-pie',
          color: 'from-emerald-400 to-emerald-600',
        },
        {
          label: 'Quizzes Taken',
          value: userStats.quizzesTaken.toString(),
          icon: 'pi pi-check-circle',
          color: 'from-purple-400 to-purple-600',
        },
      ]
    : [];

  if (error) {
    return (
      <div className="leaderboard-page">
        <div className="error-state p-4 text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className={`leaderboard-page ${animateIn ? 'fade-in' : ''}`}>
      {/* Header */}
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

      {/* User Stats */}
      <div className={`stats-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height="90px" className="stat-card-wrapper" />
            ))
          : statsCards.map((stat, idx) => (
              <div
                key={stat.label}
                className="stat-card-wrapper"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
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

      {/* Top 3 */}
      <div className={`top-three-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        <h3 className="top-three-title">🏆 Top Performers</h3>
        <div className="top-three-grid">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} height="180px" />
              ))
            : (activeTab === 0 ? globalData : weeklyData).slice(0, 3).map((entry, idx) => (
                <Card
                  key={entry.rank}
                  className={`top-card ${idx === 0 ? 'first-place' : ''}`}
                >
                  <div className="top-card-content">
                    <div className="top-medal">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                    </div>
                    <Avatar
                      label={entry.name?.[0] ?? '?'}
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

      {/* Full table */}
      <div className={`table-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        <Card className="table-card">
          <TabView
            className="leaderboard-tabs"
            activeIndex={activeTab}
            onTabChange={(e) => setActiveTab(e.index)}
          >
            <TabPanel header="All Time">
              {loading ? <Skeleton height="300px" /> : table(globalData)}
            </TabPanel>
            <TabPanel header="This Week">
              {loading ? <Skeleton height="300px" /> : table(weeklyData)}
            </TabPanel>
          </TabView>
        </Card>
      </div>
    </div>
  );
};

export default Leaderboard;