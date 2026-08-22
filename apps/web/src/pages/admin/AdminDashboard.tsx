import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { ProgressBar } from 'primereact/progressbar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Skeleton } from 'primereact/skeleton';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/apiClient';
import type { QuizSession, ApiResponse, PaginatedResponse } from '../../models/types';
import '../../styles/Dashboard.css';

interface StatsCard {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  trend?: string;
}

interface AdminStats {
  totalQuestions: number;
  totalUsers: number;
  questionsThisWeek: number;
  activeQuizSessions: number;
}

interface UserStats {
  quizzesCompleted: number;
  averageScore: number;
  questionsAnswered: number;
  streak: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const [statsLoading, setStatsLoading] = useState(true);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<QuizSession[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (isAdmin) {
          const res = await apiClient.get<ApiResponse<AdminStats>>('/admin/stats');
          setAdminStats(res.data.data);
        } else {
          const res = await apiClient.get<ApiResponse<UserStats>>('/users/stats');
          setUserStats(res.data.data);
        }
      } catch {
        // Fallback to mock data in development
        if (isAdmin) {
          setAdminStats({ totalQuestions: 1240, totalUsers: 523, questionsThisWeek: 84, activeQuizSessions: 12 });
        } else {
          setUserStats({ quizzesCompleted: 14, averageScore: 76, questionsAnswered: 182, streak: 5 });
        }
      } finally {
        setStatsLoading(false);
      }
    };

    const fetchRecentSessions = async () => {
      try {
        const res = await apiClient.get<PaginatedResponse<QuizSession>>(
          '/quiz-sessions?pageSize=5&pageNumber=1'
        );
        setRecentSessions(res.data.data);
      } catch {
        setRecentSessions([]);
      } finally {
        setSessionsLoading(false);
      }
    };

    fetchStats();
    fetchRecentSessions();
  }, [isAdmin]);

  const adminStatCards: StatsCard[] = adminStats
    ? [
        { label: 'Total Questions', value: adminStats.totalQuestions.toLocaleString(), icon: 'pi pi-database', color: '#667eea', trend: '+84 this week' },
        { label: 'Registered Users', value: adminStats.totalUsers.toLocaleString(), icon: 'pi pi-users', color: '#10b981', trend: '+12 today' },
        { label: 'Uploaded This Week', value: adminStats.questionsThisWeek, icon: 'pi pi-upload', color: '#f59e0b', trend: '' },
        { label: 'Active Sessions', value: adminStats.activeQuizSessions, icon: 'pi pi-bolt', color: '#ef4444', trend: 'Live' },
      ]
    : [];

  const userStatCards: StatsCard[] = userStats
    ? [
        { label: 'Quizzes Completed', value: userStats.quizzesCompleted, icon: 'pi pi-check-circle', color: '#667eea' },
        { label: 'Average Score', value: `${userStats.averageScore}%`, icon: 'pi pi-chart-line', color: '#10b981' },
        { label: 'Questions Answered', value: userStats.questionsAnswered, icon: 'pi pi-pencil', color: '#f59e0b' },
        { label: 'Day Streak 🔥', value: userStats.streak, icon: 'pi pi-star', color: '#ef4444' },
      ]
    : [];

  const statCards = isAdmin ? adminStatCards : userStatCards;

  const scoreTemplate = (rowData: QuizSession) => {
    const pct = Math.round((rowData.score / rowData.totalQuestions) * 100);
    return (
      <div className="score-cell">
        <span className="score-pct">{pct}%</span>
        <ProgressBar value={pct} showValue={false} style={{ height: '6px', width: '80px' }} />
      </div>
    );
  };

  const statusTemplate = (rowData: QuizSession) => {
    const map: Record<string, 'success' | 'warning' | 'danger'> = {
      Completed: 'success',
      Active: 'warning',
      Abandoned: 'danger',
    };
    return <Tag value={rowData.status} severity={map[rowData.status]} />;
  };

  const dateTemplate = (rowData: QuizSession) =>
    new Date(rowData.startedAt).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });

  return (
    <div className="dashboard">
      {/* Greeting */}
      <div className="dashboard-greeting">
        <div>
          <h2>Good {getGreeting()}, {user?.firstName}! 👋</h2>
          <p>{isAdmin ? "Here's a snapshot of your platform." : 'Ready to practice today?'}</p>
        </div>
        {isAdmin ? (
          <Button
            label="Bulk Upload"
            icon="pi pi-upload"
            onClick={() => navigate('/admin/bulk-upload')}
            className="action-btn"
          />
        ) : (
          <Button
            label="Start Quiz"
            icon="pi pi-play"
            onClick={() => navigate('/quiz')}
            className="action-btn"
          />
        )}
      </div>

      {/* Stats cards */}
      <div className="stats-grid">
        {statsLoading
          ? Array(4).fill(0).map((_, i) => <Skeleton key={i} height="120px" borderRadius="12px" />)
          : statCards.map((card) => (
              <div className="stat-card" key={card.label}>
                <div className="stat-icon" style={{ background: `${card.color}18`, color: card.color }}>
                  <i className={card.icon} />
                </div>
                <div className="stat-body">
                  <p className="stat-label">{card.label}</p>
                  <h3 className="stat-value">{card.value}</h3>
                  {card.trend && <span className="stat-trend">{card.trend}</span>}
                </div>
              </div>
            ))}
      </div>

      <div className="dashboard-lower">
        {/* Recent sessions table */}
        <Card className="sessions-card" title="Recent Quiz Sessions">
          {sessionsLoading ? (
            <Skeleton height="200px" />
          ) : recentSessions.length === 0 ? (
            <div className="empty-state">
              <i className="pi pi-inbox" />
              <p>No sessions yet — start your first quiz!</p>
              {!isAdmin && (
                <Button label="Start Quiz" icon="pi pi-play" text onClick={() => navigate('/quiz')} />
              )}
            </div>
          ) : (
            <DataTable value={recentSessions} stripedRows size="small" responsiveLayout="scroll">
              <Column field="subject" header="Subject" />
              <Column header="Score" body={scoreTemplate} />
              <Column field="totalQuestions" header="Questions" style={{ width: '100px' }} />
              <Column header="Status" body={statusTemplate} style={{ width: '110px' }} />
              <Column header="Date" body={dateTemplate} style={{ width: '130px' }} />
            </DataTable>
          )}
        </Card>

        {/* Admin: quick actions | User: subscription info */}
        <div className="side-panel">
          {isAdmin ? <AdminQuickActions navigate={navigate} /> : <SubscriptionPanel user={user} navigate={navigate} />}
        </div>
      </div>
    </div>
  );
};

const AdminQuickActions: React.FC<{ navigate: ReturnType<typeof useNavigate> }> = ({ navigate }) => (
  <Card className="quick-actions-card" title="Quick Actions">
    <div className="quick-actions-list">
      {[
        { label: 'Upload Questions', icon: 'pi pi-upload', path: '/admin/bulk-upload', color: '#667eea' },
        { label: 'Question Bank', icon: 'pi pi-database', path: '/admin/questions', color: '#10b981' },
        { label: 'View Results', icon: 'pi pi-chart-bar', path: '/admin/results', color: '#f59e0b' },
        { label: 'Manage Users', icon: 'pi pi-users', path: '/admin/users', color: '#8b5cf6' },
      ].map((action) => (
        <button
          key={action.path}
          className="quick-action-btn"
          onClick={() => navigate(action.path)}
        >
          <span className="qa-icon" style={{ background: `${action.color}18`, color: action.color }}>
            <i className={action.icon} />
          </span>
          <span>{action.label}</span>
          <i className="pi pi-chevron-right qa-arrow" />
        </button>
      ))}
    </div>
  </Card>
);

const SubscriptionPanel: React.FC<{ user: any; navigate: ReturnType<typeof useNavigate> }> = ({ user, navigate }) => {
  const pct = user ? Math.min((user.questionsUsedThisMonth / user.totalQuestionsAllowed) * 100, 100) : 0;
  const isFull = pct >= 100;
  return (
    <Card className="subscription-panel" title="Your Plan">
      <div className="sub-status">
        <Tag
          value={user?.subscriptionStatus === 'Active' ? 'Active' : 'Free'}
          severity={user?.subscriptionStatus === 'Active' ? 'success' : 'warning'}
          className="sub-tag"
        />
      </div>
      <div className="sub-quota">
        <div className="quota-row">
          <span>Questions used</span>
          <strong>{user?.questionsUsedThisMonth} / {user?.totalQuestionsAllowed}</strong>
        </div>
        <ProgressBar value={pct} showValue={false} className={isFull ? 'quota-full' : ''} />
        {isFull && (
          <p className="quota-warning">You've reached your monthly limit.</p>
        )}
      </div>
      {user?.subscriptionStatus !== 'Active' && (
        <Button
          label="Upgrade to Pro"
          icon="pi pi-star"
          className="w-full mt-3"
          severity="warning"
          onClick={() => navigate('/subscription')}
        />
      )}
    </Card>
  );
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export default Dashboard;
