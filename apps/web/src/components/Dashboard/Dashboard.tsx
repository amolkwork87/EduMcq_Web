// pages/admin/AdminDashboard.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Skeleton } from 'primereact/skeleton';
import { Chart } from 'primereact/chart';
import { ProgressBar } from 'primereact/progressbar';
import { Avatar } from 'primereact/avatar';
import { Badge } from 'primereact/badge';
import '../../styles/AdminDashboard.css';

interface StatsCard {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  trend?: string;
  trendUp?: boolean;
  subtitle?: string;
}

interface RecentUpload {
  id: number;
  fileName: string;
  questions: number;
  status: 'Processed' | 'Processing' | 'Failed';
  uploadedAt: string;
  uploadedBy: string;
  examType?: string;
  subject?: string;
}

interface RecentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  joinedAt: string;
  avatar?: string;
  testsCompleted?: number;
  accuracy?: number;
}

interface ActivityItem {
  id: number;
  user: string;
  action: string;
  timestamp: string;
  type: 'quiz' | 'upload' | 'user' | 'system';
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [animateIn, setAnimateIn] = useState(false);
  const [stats, setStats] = useState({
    totalQuestions: 0,
    totalUsers: 0,
    questionsThisWeek: 0,
    activeSessions: 0,
    totalTests: 0,
    avgEngagement: 0,
    totalExams: 0,
    pendingReviews: 0,
  });
  const [recentUploads, setRecentUploads] = useState<RecentUpload[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    setAnimateIn(true);
    // Simulate API call
    const timer = setTimeout(() => {
      setStats({
        totalQuestions: 12458,
        totalUsers: 8921,
        questionsThisWeek: 84,
        activeSessions: 12,
        totalTests: 342,
        avgEngagement: 76,
        totalExams: 8,
        pendingReviews: 23,
      });

      setRecentUploads([
        {
          id: 1,
          fileName: 'JEE_Physics_Chapter5.xlsx',
          questions: 120,
          status: 'Processed',
          uploadedAt: '2026-08-17',
          uploadedBy: 'Admin',
          examType: 'JEE',
          subject: 'Physics',
        },
        {
          id: 2,
          fileName: 'NEET_Biology_Set3.xlsx',
          questions: 85,
          status: 'Processing',
          uploadedAt: '2026-08-17',
          uploadedBy: 'Admin',
          examType: 'NEET',
          subject: 'Biology',
        },
        {
          id: 3,
          fileName: 'Olympiad_Math_L2.xlsx',
          questions: 60,
          status: 'Failed',
          uploadedAt: '2026-08-16',
          uploadedBy: 'Admin',
          examType: 'Olympiad',
          subject: 'Mathematics',
        },
        {
          id: 4,
          fileName: 'CBSE_Chemistry_Class12.xlsx',
          questions: 95,
          status: 'Processed',
          uploadedAt: '2026-08-15',
          uploadedBy: 'Admin',
          examType: 'CBSE',
          subject: 'Chemistry',
        },
        {
          id: 5,
          fileName: 'JEE_Advanced_Math_Set2.xlsx',
          questions: 150,
          status: 'Processed',
          uploadedAt: '2026-08-14',
          uploadedBy: 'Admin',
          examType: 'JEE',
          subject: 'Mathematics',
        },
      ]);

      setRecentUsers([
        { 
          id: 1, 
          name: 'Priya Sharma', 
          email: 'priya@email.com', 
          role: 'Student', 
          joinedAt: '2026-08-17',
          testsCompleted: 12,
          accuracy: 78,
        },
        { 
          id: 2, 
          name: 'Rahul Verma', 
          email: 'rahul@email.com', 
          role: 'Student', 
          joinedAt: '2026-08-16',
          testsCompleted: 8,
          accuracy: 65,
        },
        { 
          id: 3, 
          name: 'Sneha Patel', 
          email: 'sneha@email.com', 
          role: 'Student', 
          joinedAt: '2026-08-16',
          testsCompleted: 15,
          accuracy: 82,
        },
        { 
          id: 4, 
          name: 'Amit Kumar', 
          email: 'amit@email.com', 
          role: 'Educator', 
          joinedAt: '2026-08-15',
          testsCompleted: 5,
          accuracy: 90,
        },
      ]);

      setActivities([
        { id: 1, user: 'Priya Sharma', action: 'Completed JEE Physics Quiz', timestamp: '2 min ago', type: 'quiz' },
        { id: 2, user: 'Admin', action: 'Uploaded 120 questions for JEE Physics', timestamp: '15 min ago', type: 'upload' },
        { id: 3, user: 'Rahul Verma', action: 'New user registered', timestamp: '1 hour ago', type: 'user' },
        { id: 4, user: 'System', action: 'Auto-generated test: NEET Biology Set 4', timestamp: '3 hours ago', type: 'system' },
        { id: 5, user: 'Sneha Patel', action: 'Achieved 82% accuracy in Chemistry', timestamp: '5 hours ago', type: 'quiz' },
      ]);

      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const statCards: StatsCard[] = [
    {
      label: 'Total Questions',
      value: stats.totalQuestions.toLocaleString(),
      icon: 'pi pi-database',
      color: '#667eea',
      trend: `+${stats.questionsThisWeek} this week`,
      trendUp: true,
    },
    {
      label: 'Registered Users',
      value: stats.totalUsers.toLocaleString(),
      icon: 'pi pi-users',
      color: '#10b981',
      trend: '+12 today',
      trendUp: true,
    },
    {
      label: 'Active Tests',
      value: stats.totalTests,
      icon: 'pi pi-file',
      color: '#f59e0b',
      subtitle: `${stats.totalExams} exams available`,
    },
    {
      label: 'Live Sessions',
      value: stats.activeSessions,
      icon: 'pi pi-bolt',
      color: '#ef4444',
      trend: `${stats.activeSessions} online`,
      trendUp: true,
    },
  ];

  // Weekly engagement chart
  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Quizzes Taken',
        data: [420, 510, 480, 620, 710, 580, 450],
        fill: true,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.12)',
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 4,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'Questions Attempted',
        data: [3200, 3800, 3600, 4600, 5200, 4200, 3400],
        fill: true,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.08)',
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointBorderWidth: 1.5,
        borderDash: [5, 5],
      },
    ],
  };

  const chartOptions = {
    plugins: { 
      legend: { 
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500',
          },
        },
      },
    },
    scales: {
      y: { 
        beginAtZero: true, 
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: { size: 11 },
        },
      },
      x: { 
        grid: { display: false },
        ticks: {
          font: { size: 11 },
        },
      },
    },
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  };

  // Exam distribution chart (pie)
  const examData = {
    labels: ['JEE', 'NEET', 'CBSE', 'Olympiad', 'Other'],
    datasets: [
      {
        data: [35, 25, 20, 12, 8],
        backgroundColor: ['#667eea', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'],
        borderWidth: 0,
      },
    ],
  };

  const examOptions = {
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 12,
          },
        },
      },
    },
    cutout: '70%',
    maintainAspectRatio: false,
  };

  const statusBody = (row: RecentUpload) => {
    const severity =
      row.status === 'Processed' ? 'success' : row.status === 'Processing' ? 'info' : 'danger';
    const icon = row.status === 'Processed' ? 'pi pi-check-circle' : 
                 row.status === 'Processing' ? 'pi pi-spin pi-spinner' : 'pi pi-times-circle';
    return (
      <Tag 
        value={row.status} 
        severity={severity} 
        icon={icon}
        className="status-tag"
      />
    );
  };

  const statusFilterTemplate = (options: any) => {
    return (
      <div className="flex gap-2">
        <Button 
          label="All" 
          className="p-button-sm p-button-outlined" 
          onClick={() => options.filterApplyCallback(null)}
        />
        <Button 
          label="Processed" 
          className="p-button-sm p-button-outlined p-button-success" 
          onClick={() => options.filterApplyCallback('Processed')}
        />
        <Button 
          label="Processing" 
          className="p-button-sm p-button-outlined p-button-info" 
          onClick={() => options.filterApplyCallback('Processing')}
        />
        <Button 
          label="Failed" 
          className="p-button-sm p-button-outlined p-button-danger" 
          onClick={() => options.filterApplyCallback('Failed')}
        />
      </div>
    );
  };

  const quickActions = [
    { label: 'Bulk Upload', icon: 'pi pi-upload', path: '/app/admin/bulk-upload', color: '#667eea', desc: 'Import questions via Excel' },
    { label: 'Question Bank', icon: 'pi pi-database', path: '/app/admin/questions', color: '#10b981', desc: 'Manage all questions' },
    { label: 'Image Upload', icon: 'pi pi-image', path: '/app/admin/image-upload', color: '#06b6d4', desc: 'Upload diagrams & images' },
    { label: 'Test Builder', icon: 'pi pi-wrench', path: '/app/admin/test-builder', color: '#8b5cf6', desc: 'Create custom tests' },
    { label: 'View Results', icon: 'pi pi-chart-bar', path: '/app/admin/results', color: '#f59e0b', desc: 'Student performance' },
    { label: 'Manage Users', icon: 'pi pi-users', path: '/app/admin/users', color: '#ec4899', desc: 'User management' },
  ];

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch(type) {
      case 'quiz': return 'pi pi-check-circle';
      case 'upload': return 'pi pi-upload';
      case 'user': return 'pi pi-user-plus';
      case 'system': return 'pi pi-cog';
      default: return 'pi pi-circle';
    }
  };

  const getActivityColor = (type: ActivityItem['type']) => {
    switch(type) {
      case 'quiz': return '#10b981';
      case 'upload': return '#667eea';
      case 'user': return '#8b5cf6';
      case 'system': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  return (
    <div className={`admin-dashboard ${animateIn ? 'fade-in' : ''}`}>
      {/* ========== HEADER ========== */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-chart-line" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">
              Platform overview, analytics, and management tools
            </p>
          </div>
        </div>
        <div className="header-actions">
          <div className="header-badge">
            <i className="pi pi-bell" />
            <Badge value="3" severity="danger" />
          </div>
          <Button
            label="Bulk Upload"
            icon="pi pi-upload"
            className="btn-primary"
            onClick={() => navigate('/app/admin/bulk-upload')}
          />
        </div>
      </div>

      {/* ========== STATS CARDS ========== */}
      <div className={`stats-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} className="stat-skeleton">
                <Skeleton height="100%" borderRadius="14px" />
              </div>
            ))
          : statCards.map((card, idx) => (
              <div key={card.label} className="stat-card-wrapper" style={{ animationDelay: `${idx * 50}ms` }}>
                <div className={`stat-card ${card.color.replace('#', '')}`}>
                  <div className="stat-icon-wrapper">
                    <i className={card.icon} />
                  </div>
                  <div className="stat-content">
                    <span className="stat-label">{card.label}</span>
                    <div className="stat-value-group">
                      <span className="stat-value">{card.value}</span>
                      {card.trend && (
                        <span className={`stat-trend ${card.trendUp !== false ? 'up' : 'down'}`}>
                          {card.trend}
                        </span>
                      )}
                    </div>
                    {card.subtitle && (
                      <span className="stat-subtitle">{card.subtitle}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
      </div>

      {/* ========== CHARTS & QUICK ACTIONS ========== */}
      <div className={`charts-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        {/* Engagement Chart */}
        <div className="chart-card-wrapper">
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Platform Engagement</h3>
                <p className="chart-subtitle">Weekly activity overview</p>
              </div>
              <div className="chart-meta">
                <span className="meta-label">This Week</span>
              </div>
            </div>
            <div className="chart-container">
              {loading ? (
                <Skeleton height="260px" borderRadius="8px" />
              ) : (
                <Chart type="line" data={chartData} options={chartOptions} />
              )}
            </div>
          </div>
        </div>

        {/* Exam Distribution */}
        <div className="chart-card-wrapper">
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Exam Distribution</h3>
                <p className="chart-subtitle">Questions by exam type</p>
              </div>
              <div className="chart-badge">
                <span className="badge-total">{stats.totalExams} exams</span>
              </div>
            </div>
            <div className="chart-container pie-chart">
              {loading ? (
                <Skeleton height="260px" borderRadius="8px" />
              ) : (
                <Chart type="doughnut" data={examData} options={examOptions} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========== QUICK ACTIONS ========== */}
      <div className={`quick-actions-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        <div className="quick-actions-header">
          <div>
            <h3 className="section-title">
              <i className="pi pi-bolt" />
              Quick Actions
            </h3>
            <p className="section-subtitle">Common administrative tasks</p>
          </div>
        </div>
        <div className="quick-actions-grid">
          {quickActions.map((action) => (
            <div
              key={action.path}
              className="quick-action-card"
              onClick={() => navigate(action.path)}
            >
              <div className="action-icon" style={{ background: `${action.color}18`, color: action.color }}>
                <i className={action.icon} />
              </div>
              <div className="action-content">
                <div className="action-label">{action.label}</div>
                <div className="action-desc">{action.desc}</div>
              </div>
              <i className="pi pi-chevron-right action-arrow" />
            </div>
          ))}
        </div>
      </div>

      {/* ========== RECENT UPLOADS & ACTIVITY ========== */}
      <div className={`recent-section slide-up delay-4 ${animateIn ? 'show' : ''}`}>
        {/* Recent Uploads */}
        <div className="recent-card-wrapper">
          <div className="recent-card">
            <div className="recent-header">
              <div>
                <h3 className="recent-title">
                  <i className="pi pi-upload" />
                  Recent Uploads
                </h3>
                <p className="recent-subtitle">Latest question uploads</p>
              </div>
              <Button 
                label="View All" 
                icon="pi pi-arrow-right" 
                iconPos="right"
                className="p-button-text p-button-sm"
                onClick={() => navigate('/app/admin/uploads')}
              />
            </div>
            <div className="recent-table-wrapper">
              {loading ? (
                <Skeleton height="200px" borderRadius="8px" />
              ) : (
                <DataTable 
                  value={recentUploads.slice(0, 4)} 
                  size="small" 
                  stripedRows
                  className="recent-table"
                  responsiveLayout="scroll"
                >
                  <Column 
                    field="fileName" 
                    header="File" 
                    style={{ minWidth: '150px' }}
                    body={(row) => (
                      <div className="file-cell">
                        <i className="pi pi-file" style={{ color: '#667eea', marginRight: '0.5rem' }} />
                        <span className="file-name">{row.fileName}</span>
                      </div>
                    )}
                  />
                  <Column 
                    field="questions" 
                    header="Qs" 
                    style={{ width: '70px' }}
                    body={(row) => (
                      <span className="questions-count">{row.questions}</span>
                    )}
                  />
                  <Column 
                    field="examType" 
                    header="Exam" 
                    style={{ width: '80px' }}
                    body={(row) => (
                      <Tag value={row.examType} className="exam-tag" style={{ 
                        background: row.examType === 'JEE' ? '#667eea18' : 
                                   row.examType === 'NEET' ? '#10b98118' : 
                                   row.examType === 'CBSE' ? '#f59e0b18' : '#8b5cf618',
                        color: row.examType === 'JEE' ? '#667eea' : 
                               row.examType === 'NEET' ? '#10b981' : 
                               row.examType === 'CBSE' ? '#f59e0b' : '#8b5cf6',
                        border: 'none',
                        fontWeight: '600',
                      }} />
                    )}
                  />
                  <Column header="Status" body={statusBody} style={{ width: '120px' }} />
                  <Column field="uploadedAt" header="Date" style={{ width: '100px' }} />
                </DataTable>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="recent-card-wrapper">
          <div className="recent-card">
            <div className="recent-header">
              <div>
                <h3 className="recent-title">
                  <i className="pi pi-clock" />
                  Recent Activity
                </h3>
                <p className="recent-subtitle">Latest platform events</p>
              </div>
              <Button 
                label="View All" 
                icon="pi pi-arrow-right" 
                iconPos="right"
                className="p-button-text p-button-sm"
                onClick={() => navigate('/app/admin/activity')}
              />
            </div>
            <div className="activity-list">
              {loading ? (
                <Skeleton height="200px" borderRadius="8px" />
              ) : (
                activities.map((activity) => (
                  <div key={activity.id} className="activity-item">
                    <div 
                      className="activity-icon" 
                      style={{ background: `${getActivityColor(activity.type)}18`, color: getActivityColor(activity.type) }}
                    >
                      <i className={getActivityIcon(activity.type)} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-text">
                        <strong>{activity.user}</strong> {activity.action}
                      </div>
                      <div className="activity-time">{activity.timestamp}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========== SYSTEM HEALTH ========== */}
      <div className={`system-health slide-up delay-5 ${animateIn ? 'show' : ''}`}>
        <div className="system-health-card">
          <div className="system-health-left">
            <div className="system-health-icon">
              <i className="pi pi-server" />
            </div>
            <div>
              <div className="system-health-title">System Health</div>
              <div className="system-health-status">All systems operational</div>
            </div>
          </div>
          <div className="system-health-metrics">
            <div className="metric-item">
              <div className="metric-label">Storage</div>
              <div className="metric-bar-wrapper">
                <ProgressBar value={62} showValue={false} className="metric-bar" />
              </div>
              <div className="metric-value">62%</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">API Latency</div>
              <Tag value="42ms" severity="success" className="metric-tag" />
            </div>
            <div className="metric-item">
              <div className="metric-label">Uptime</div>
              <Tag value="99.9%" severity="success" className="metric-tag" />
            </div>
            <div className="metric-item">
              <div className="metric-label">Active Users</div>
              <Tag value={stats.activeSessions.toString()} severity="info" className="metric-tag" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;