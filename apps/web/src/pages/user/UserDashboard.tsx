// pages/user/UserDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import { Badge } from 'primereact/badge';
import { Chart } from 'primereact/chart';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/UserDashboard.css';

interface ActivityItem {
  id: number;
  title: string;
  type: 'quiz' | 'achievement' | 'milestone' | 'reminder';
  timestamp: string;
  description: string;
}

interface Recommendation {
  id: number;
  title: string;
  subject: string;
  topic: string;
  questions: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  reason: string;
  priority: 'high' | 'medium' | 'low';
}

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  // ========== USER STATS ==========
  const stats = [
    { 
      label: 'Quizzes Completed', 
      value: 48, 
      icon: 'pi pi-check-circle', 
      color: '#10b981',
      trend: '+12 this week'
    },
    { 
      label: 'Accuracy', 
      value: '72%', 
      icon: 'pi pi-chart-pie', 
      color: '#667eea',
      trend: '+5% improvement'
    },
    { 
      label: 'Learning Streak', 
      value: '12 days', 
      icon: 'pi pi-bolt', 
      color: '#f59e0b',
      trend: '🔥 Keep going!'
    },
    { 
      label: 'Topics Mastered', 
      value: '18/42', 
      icon: 'pi pi-star-fill', 
      color: '#8b5cf6',
      trend: '43% complete'
    },
  ];

  // Dashboard progress values will be replaced when progress APIs are available.
  const dashboardProgress = {
    level: 24,
    xp: 2450,
    nextLevelXp: 3000,
    streak: 12,
  };

  const upcomingTests = [
    { id: 1, title: 'JEE Physics - Mechanics', date: 'Tomorrow, 10:00 AM', questions: 30, duration: 45 },
    { id: 2, title: 'NEET Biology - Human Physiology', date: 'Aug 25, 2:00 PM', questions: 40, duration: 60 },
    { id: 3, title: 'CBSE Chemistry - Organic', date: 'Aug 28, 11:00 AM', questions: 25, duration: 35 },
  ];

  const weakTopics = [
    { topic: 'Organic Chemistry - Reaction Mechanisms', accuracy: 45, priority: 'high' },
    { topic: 'Rotational Motion', accuracy: 52, priority: 'high' },
    { topic: 'Thermodynamics', accuracy: 58, priority: 'medium' },
    { topic: 'Algebra - Inequalities', accuracy: 63, priority: 'medium' },
  ];

  const recentActivity: ActivityItem[] = [
    { 
      id: 1, 
      title: 'Completed JEE Physics Quiz', 
      type: 'quiz', 
      timestamp: '2 hours ago',
      description: 'Scored 85% on Mechanics quiz'
    },
    { 
      id: 2, 
      title: 'Achievement Unlocked', 
      type: 'achievement', 
      timestamp: '5 hours ago',
      description: '🏆 "Quick Learner" - Completed 10 quizzes in a week'
    },
    { 
      id: 3, 
      title: 'Milestone Reached', 
      type: 'milestone', 
      timestamp: '1 day ago',
      description: '🎯 500 questions answered correctly!'
    },
    { 
      id: 4, 
      title: 'Reminder: Practice Weak Topics', 
      type: 'reminder', 
      timestamp: '2 days ago',
      description: '⏰ Organic Chemistry needs attention'
    },
  ];

  const recommendations: Recommendation[] = [
    {
      id: 1,
      title: 'Practice Organic Chemistry',
      subject: 'Chemistry',
      topic: 'Reaction Mechanisms',
      questions: 15,
      difficulty: 'Medium',
      reason: 'Your accuracy is only 45% in this topic',
      priority: 'high',
    },
    {
      id: 2,
      title: 'Master Rotational Motion',
      subject: 'Physics',
      topic: 'Mechanics',
      questions: 20,
      difficulty: 'Hard',
      reason: 'This is a high-weightage topic for JEE',
      priority: 'high',
    },
    {
      id: 3,
      title: 'Revise Cell Biology',
      subject: 'Biology',
      topic: 'Cell Structure',
      questions: 10,
      difficulty: 'Easy',
      reason: 'Quick revision to boost confidence',
      priority: 'medium',
    },
  ];

  // ========== CHART DATA ==========
  const weeklyProgressData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Questions Solved',
        data: [45, 60, 35, 70, 55, 80, 40],
        fill: true,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 4,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'Correct Answers',
        data: [32, 48, 25, 56, 42, 68, 33],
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

  const subjectPerformanceData = {
    labels: ['Physics', 'Chemistry', 'Mathematics', 'Biology'],
    datasets: [
      {
        label: 'Accuracy by Subject',
        data: [78, 55, 68, 82],
        backgroundColor: ['#667eea', '#10b981', '#f59e0b', '#8b5cf6'],
        borderRadius: 8,
        borderSkipped: false,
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
          padding: 15,
          font: { size: 12, weight: '500' },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: { font: { size: 11 } },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  };

  const subjectChartOptions = {
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: { size: 11 },
          callback: (value: any) => value + '%',
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: '600' } },
      },
    },
    maintainAspectRatio: false,
  };

  // ========== HELPERS ==========
  const getActivityIcon = (type: ActivityItem['type']) => {
    const map = {
      'quiz': 'pi pi-check-circle',
      'achievement': 'pi pi-trophy',
      'milestone': 'pi pi-flag',
      'reminder': 'pi pi-bell',
    };
    return map[type] || 'pi pi-circle';
  };

  const getActivityColor = (type: ActivityItem['type']) => {
    const map = {
      'quiz': '#667eea',
      'achievement': '#f59e0b',
      'milestone': '#8b5cf6',
      'reminder': '#ef4444',
    };
    return map[type] || '#6b7280';
  };

  const getDifficultyTag = (difficulty: string) => {
    const map = {
      'Easy': { severity: 'success' as const, icon: 'pi pi-check-circle' },
      'Medium': { severity: 'warning' as const, icon: 'pi pi-minus-circle' },
      'Hard': { severity: 'danger' as const, icon: 'pi pi-exclamation-circle' },
    };
    return map[difficulty as keyof typeof map] || map['Medium'];
  };

  const getPriorityClass = (priority: string) => {
    const map = {
      'high': 'priority-high',
      'medium': 'priority-medium',
      'low': 'priority-low',
    };
    return map[priority as keyof typeof map] || '';
  };

  return (
    <div className={`user-dashboard ${animateIn ? 'fade-in' : ''}`}>
      {/* ========== HEADER ========== */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="user-greeting">
            <div className="greeting-icon">
              <i className="pi pi-sun" />
            </div>
            <div>
              <h1 className="greeting-title">Welcome back, {user?.name || user?.username || 'Student'}! 👋</h1>
              <p className="greeting-subtitle">{user?.email || 'No email address available'} · Here's your learning snapshot for today</p>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <div className="xp-display">
            <div className="xp-icon">
              <i className="pi pi-star-fill" />
            </div>
            <div className="xp-content">
              <span className="xp-label">Level {dashboardProgress.level}</span>
              <div className="xp-bar-wrapper">
                <ProgressBar 
                  value={(dashboardProgress.xp / dashboardProgress.nextLevelXp) * 100} 
                  showValue={false} 
                  className="xp-bar"
                />
                <span className="xp-text">{dashboardProgress.xp} / {dashboardProgress.nextLevelXp} XP</span>
              </div>
            </div>
          </div>
          <Button
            label="Practice Now"
            icon="pi pi-play"
            className="btn-primary"
            onClick={() => navigate('/quiz')}
          />
        </div>
      </div>

      {/* ========== STATS CARDS ========== */}
      <div className={`stats-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {stats.map((stat, idx) => (
          <div key={stat.label} className="stat-card-wrapper" style={{ animationDelay: `${idx * 50}ms` }}>
            <div className="stat-card" style={{ borderLeft: `4px solid ${stat.color}` }}>
              <div className="stat-icon" style={{ background: `${stat.color}18`, color: stat.color }}>
                <i className={stat.icon} />
              </div>
              <div className="stat-content">
                <span className="stat-label">{stat.label}</span>
                <div className="stat-value-group">
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-trend">{stat.trend}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ========== MAIN CONTENT GRID ========== */}
      <div className="dashboard-main">
        {/* LEFT COLUMN */}
        <div className="main-left">
          {/* Weekly Progress Chart */}
          <div className={`chart-card slide-up delay-2 ${animateIn ? 'show' : ''}`}>
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Weekly Progress</h3>
                <p className="chart-subtitle">Questions solved vs correct answers</p>
              </div>
              <div className="chart-badge">
                <Badge value="+12% vs last week" severity="success" />
              </div>
            </div>
            <div className="chart-container">
              <Chart type="line" data={weeklyProgressData} options={chartOptions} />
            </div>
          </div>

          {/* Subject Performance */}
          <div className={`chart-card slide-up delay-3 ${animateIn ? 'show' : ''}`}>
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Subject Performance</h3>
                <p className="chart-subtitle">Accuracy breakdown by subject</p>
              </div>
            </div>
            <div className="chart-container" style={{ height: '220px' }}>
              <Chart type="bar" data={subjectPerformanceData} options={subjectChartOptions} />
            </div>
          </div>

          {/* Weak Topics */}
          <div className={`topics-card slide-up delay-4 ${animateIn ? 'show' : ''}`}>
            <div className="topics-header">
              <div>
                <h3 className="topics-title">
                  <i className="pi pi-exclamation-triangle" style={{ color: '#ef4444' }} />
                  Focus Areas
                </h3>
                <p className="topics-subtitle">Topics that need extra attention</p>
              </div>
              <Button 
                label="Practice Weak Topics" 
                icon="pi pi-arrow-right" 
                iconPos="right"
                className="p-button-text p-button-sm"
                onClick={() => navigate('/quiz')}
              />
            </div>
            <div className="topics-list">
              {weakTopics.map((topic, idx) => (
                <div key={idx} className="topic-item">
                  <div className="topic-info">
                    <span className="topic-name">{topic.topic}</span>
                    <Tag 
                      value={topic.priority === 'high' ? 'Urgent' : 'Needs Work'} 
                      severity={topic.priority === 'high' ? 'danger' : 'warning'}
                      
                    />
                  </div>
                  <div className="topic-progress">
                    <ProgressBar 
                      value={topic.accuracy} 
                      showValue={false}
                      className={`topic-bar ${topic.accuracy < 50 ? 'low' : topic.accuracy < 65 ? 'medium' : 'high'}`}
                    />
                    <span className="topic-accuracy">{topic.accuracy}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="main-right">
          {/* Streak & XP Card */}
          <div className={`streak-card slide-up delay-2 ${animateIn ? 'show' : ''}`}>
            <div className="streak-content">
              <div className="streak-icon">
                <i className="pi pi-fire" />
                <span className="streak-days">{dashboardProgress.streak}</span>
              </div>
              <div className="streak-text">
                <h4 className="streak-title">Learning Streak</h4>
                <p className="streak-subtitle">Keep going! You're on fire! 🔥</p>
              </div>
              <Button 
                label="Practice Now" 
                icon="pi pi-play" 
                className="streak-btn"
                onClick={() => navigate('/quiz')}
              />
            </div>
          </div>

          {/* Upcoming Tests */}
          <div className={`upcoming-card slide-up delay-3 ${animateIn ? 'show' : ''}`}>
            <div className="upcoming-header">
              <h3 className="upcoming-title">
                <i className="pi pi-calendar" />
                Upcoming Tests
              </h3>
              <Button 
                label="View All" 
                icon="pi pi-arrow-right" 
                iconPos="right"
                className="p-button-text p-button-sm"
                onClick={() => navigate('/tests')}
              />
            </div>
            <div className="upcoming-list">
              {upcomingTests.map((test) => (
                <div key={test.id} className="upcoming-item">
                  <div className="upcoming-info">
                    <div className="upcoming-name">{test.title}</div>
                    <div className="upcoming-meta">
                      <span>
                        <i className="pi pi-clock" />
                        {test.date}
                      </span>
                      <span>
                        <i className="pi pi-file" />
                        {test.questions} Qs
                      </span>
                      <span>
                        <i className="pi pi-hourglass" />
                        {test.duration}m
                      </span>
                    </div>
                  </div>
                  <Button 
                    label="Prepare" 
                    size="small" 
                    className="upcoming-btn"
                    onClick={() => navigate('/quiz')}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className={`activity-card slide-up delay-4 ${animateIn ? 'show' : ''}`}>
            <div className="activity-header">
              <h3 className="activity-title">
                <i className="pi pi-clock" />
                Recent Activity
              </h3>
            </div>
            <div className="activity-list">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div 
                    className="activity-icon"
                    style={{ background: `${getActivityColor(activity.type)}18`, color: getActivityColor(activity.type) }}
                  >
                    <i className={getActivityIcon(activity.type)} />
                  </div>
                  <div className="activity-info">
                    <div className="activity-title-text">{activity.title}</div>
                    <div className="activity-description">{activity.description}</div>
                    <div className="activity-time">{activity.timestamp}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className={`recommendations-card slide-up delay-5 ${animateIn ? 'show' : ''}`}>
            <div className="recommendations-header">
              <h3 className="recommendations-title">
                <i className="pi pi-lightbulb" style={{ color: '#f59e0b' }} />
                Recommended Practice
              </h3>
            </div>
            <div className="recommendations-list">
              {recommendations.map((rec) => {
                const diff = getDifficultyTag(rec.difficulty);
                return (
                  <div key={rec.id} className={`recommendation-item ${getPriorityClass(rec.priority)}`}>
                    <div className="rec-content">
                      <div className="rec-header">
                        <span className="rec-title">{rec.title}</span>
                        <Tag value={rec.difficulty} severity={diff.severity} icon={diff.icon} />
                      </div>
                      <div className="rec-meta">
                        <span>{rec.subject} · {rec.topic}</span>
                        <span>{rec.questions} questions</span>
                      </div>
                      <div className="rec-reason">
                        <i className="pi pi-info-circle" />
                        {rec.reason}
                      </div>
                    </div>
                    <Button 
                      label="Practice" 
                      size="small" 
                      className="rec-btn"
                      onClick={() => navigate('/quiz')}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;