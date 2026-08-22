// // pages/user/ProgressAnalytics.tsx
// import React, { useState, useEffect } from 'react';
// import { Card } from 'primereact/card';
// import { Chart } from 'primereact/chart';
// import { ProgressBar } from 'primereact/progressbar';
// import { Tag } from 'primereact/tag';
// import { DataTable } from 'primereact/datatable';
// import { Column } from 'primereact/column';
// import { Dropdown } from 'primereact/dropdown';
// import '../../styles/ProgressAnalytics.css';

// const ProgressAnalytics: React.FC = () => {
//   const [period, setPeriod] = useState('30');
//   const [animateIn, setAnimateIn] = useState(false);

//   useEffect(() => {
//     setAnimateIn(true);
//   }, []);

//   const periodOptions = [
//     { label: 'Last 7 days', value: '7' },
//     { label: 'Last 30 days', value: '30' },
//     { label: 'Last 90 days', value: '90' },
//   ];

//   // Mock summary with enhanced data
//   const summary = [
//     {
//       label: 'Quizzes Taken',
//       value: 48,
//       change: '+12%',
//       icon: 'pi pi-check-circle',
//       color: 'from-blue-400 to-blue-600',
//       bgColor: '#667eea',
//     },
//     {
//       label: 'Avg. Accuracy',
//       value: '72%',
//       change: '+5%',
//       icon: 'pi pi-chart-pie',
//       color: 'from-emerald-400 to-emerald-600',
//       bgColor: '#10b981',
//     },
//     {
//       label: 'Time Spent',
//       value: '18h 40m',
//       change: '+8h',
//       icon: 'pi pi-clock',
//       color: 'from-amber-400 to-amber-600',
//       bgColor: '#f59e0b',
//     },
//     {
//       label: 'Topics Mastered',
//       value: 12,
//       change: '+3',
//       icon: 'pi pi-star-fill',
//       color: 'from-purple-400 to-purple-600',
//       bgColor: '#8b5cf6',
//     },
//   ];

//   // Accuracy trend chart
//   const accuracyData = {
//     labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
//     datasets: [
//       {
//         label: 'Accuracy %',
//         data: [58, 65, 70, 72],
//         fill: true,
//         borderColor: '#667eea',
//         backgroundColor: 'rgba(102, 126, 234, 0.1)',
//         tension: 0.4,
//         borderWidth: 3,
//         pointRadius: 6,
//         pointBackgroundColor: '#667eea',
//         pointBorderColor: '#fff',
//         pointBorderWidth: 2,
//         pointHoverRadius: 8,
//       },
//     ],
//   };

//   const chartOptions = {
//     maintainAspectRatio: false,
//     plugins: {
//       legend: { display: false },
//       filler: { propagate: true },
//     },
//     scales: {
//       y: {
//         min: 0,
//         max: 100,
//         grid: {
//           drawBorder: false,
//           color: 'rgba(0, 0, 0, 0.05)',
//         },
//         ticks: {
//           font: { size: 12, weight: '500' },
//           color: '#888',
//           callback: (value: any) => value + '%',
//         },
//       },
//       x: {
//         grid: { display: false, drawBorder: false },
//         ticks: {
//           font: { size: 12, weight: '500' },
//           color: '#888',
//         },
//       },
//     },
//   };

//   // Comparison chart for accuracy
//   const comparisonData = {
//     labels: ['Your Score', 'Class Average', 'Top Performer'],
//     datasets: [
//       {
//         label: 'Accuracy %',
//         data: [72, 65, 88],
//         backgroundColor: ['#667eea', '#a0aec0', '#10b981'],
//         borderRadius: 8,
//         borderSkipped: false,
//       },
//     ],
//   };

//   const comparisonOptions = {
//     maintainAspectRatio: false,
//     plugins: { legend: { display: false } },
//     scales: {
//       y: {
//         min: 0,
//         max: 100,
//         grid: { drawBorder: false, color: 'rgba(0, 0, 0, 0.05)' },
//         ticks: {
//           font: { size: 12, weight: '500' },
//           color: '#888',
//           callback: (value: any) => value + '%',
//         },
//       },
//       x: { grid: { display: false, drawBorder: false } },
//     },
//   };

//   // Topic-wise performance
//   const topicPerformance = [
//     { topic: 'Mechanics', accuracy: 85, attempted: 120, weak: false, trend: '↑' },
//     { topic: 'Thermodynamics', accuracy: 62, attempted: 80, weak: true, trend: '↑' },
//     { topic: 'Optics', accuracy: 78, attempted: 95, weak: false, trend: '→' },
//     { topic: 'Organic Chemistry', accuracy: 55, attempted: 70, weak: true, trend: '↓' },
//     { topic: 'Human Physiology', accuracy: 81, attempted: 110, weak: false, trend: '↑' },
//     { topic: 'Algebra', accuracy: 68, attempted: 90, weak: true, trend: '→' },
//   ];

//   const accuracyBody = (row: any) => (
//     <div className="accuracy-cell">
//       <ProgressBar
//         value={row.accuracy}
//         showValue={false}
//         className={`accuracy-progress ${row.accuracy >= 80 ? 'high' : row.accuracy >= 65 ? 'medium' : 'low'}`}
//       />
//       <span className="accuracy-value">{row.accuracy}%</span>
//     </div>
//   );

//   const trendBody = (row: any) => (
//     <span className={`trend-indicator ${row.trend === '↑' ? 'up' : row.trend === '↓' ? 'down' : 'stable'}`}>
//       {row.trend}
//     </span>
//   );

//   const statusBody = (row: any) =>
//     row.weak ? (
//       <Tag value="Focus" severity="warning" className="status-tag" />
//     ) : (
//       <Tag value="Mastered" severity="success" className="status-tag" />
//     );

//   return (
//     <div className={`progress-analytics ${animateIn ? 'fade-in' : ''}`}>
//       {/* ========== HEADER ========== */}
//       <div className="analytics-header">
//         <div className="header-left">
//           <div className="header-icon">
//             <i className="pi pi-chart-line" />
//           </div>
//           <div className="header-text">
//             <h1 className="analytics-title">My Progress</h1>
//             <p className="analytics-subtitle">Track performance and identify improvement areas</p>
//           </div>
//         </div>

//         <div className="header-controls">
//           <div className="period-selector">
//             <label className="period-label">Time Period:</label>
//             <Dropdown
//               value={period}
//               options={periodOptions}
//               onChange={(e) => setPeriod(e.value)}
//               className="period-dropdown"
//             />
//           </div>
//         </div>
//       </div>

//       {/* ========== SUMMARY CARDS ========== */}
//       <div className={`summary-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
//         {summary.map((s, idx) => (
//           <div key={s.label} className="summary-card-wrapper" style={{ animationDelay: `${idx * 50}ms` }}>
//             <div className={`summary-card bg-gradient-to-br ${s.color}`}>
//               <div className="summary-icon">
//                 <i className={s.icon} />
//               </div>
//               <div className="summary-content">
//                 <span className="summary-label">{s.label}</span>
//                 <div className="summary-value-group">
//                   <span className="summary-value">{s.value}</span>
//                   <span className="summary-change">{s.change}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* ========== CHARTS SECTION ========== */}
//       <div className={`charts-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
//         {/* Accuracy Trend */}
//         <div className="chart-card-wrapper">
//           <div className="chart-card">
//             <div className="chart-header">
//               <div>
//                 <h3 className="chart-title">Accuracy Trend</h3>
//                 <p className="chart-subtitle">Your performance over time</p>
//               </div>
//               <div className="chart-meta">
//                 <span className="meta-label">Last 30 Days</span>
//               </div>
//             </div>
//             <div className="chart-container">
//               <Chart type="line" data={accuracyData} options={chartOptions} />
//             </div>
//             <div className="chart-footer">
//               <div className="footer-stat">
//                 <span className="stat-label">Current Streak</span>
//                 <span className="stat-value">8 days</span>
//               </div>
//               <div className="footer-stat">
//                 <span className="stat-label">Highest Score</span>
//                 <span className="stat-value">94%</span>
//               </div>
//               <div className="footer-stat">
//                 <span className="stat-label">Average</span>
//                 <span className="stat-value">68%</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Comparison Chart */}
//         <div className="chart-card-wrapper">
//           <div className="chart-card">
//             <div className="chart-header">
//               <div>
//                 <h3 className="chart-title">Your Score vs Others</h3>
//                 <p className="chart-subtitle">How you compare</p>
//               </div>
//               <div className="chart-badge">
//                 <span className="badge badge-success">Performing Well</span>
//               </div>
//             </div>
//             <div className="chart-container">
//               <Chart type="bar" data={comparisonData} options={comparisonOptions} />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ========== RECOMMENDATIONS & INSIGHTS ========== */}
//       <div className={`insights-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
//         <div className="insights-card">
//           <div className="insights-header">
//             <div className="insights-icon">
//               <i className="pi pi-lightbulb" />
//             </div>
//             <div>
//               <h3 className="insights-title">Smart Recommendations</h3>
//               <p className="insights-subtitle">Personalized tips to improve faster</p>
//             </div>
//           </div>

//           <div className="recommendations-list">
//             {/* High Priority */}
//             <div className="recommendation-item priority-high">
//               <div className="rec-indicator high" />
//               <div className="rec-content">
//                 <div className="rec-title">
//                   <i className="pi pi-exclamation-triangle" />
//                   Focus on Organic Chemistry
//                 </div>
//                 <p className="rec-description">Your accuracy is critically low at 55%. Try focused practice sets on reaction mechanisms.</p>
//                 <button className="rec-action">Practice Now</button>
//               </div>
//             </div>

//             {/* Medium Priority */}
//             <div className="recommendation-item priority-medium">
//               <div className="rec-indicator medium" />
//               <div className="rec-content">
//                 <div className="rec-title">
//                   <i className="pi pi-info-circle" />
//                   Improve Thermodynamics
//                 </div>
//                 <p className="rec-description">You're at 62%. Take 2-3 more quiz sets this week to strengthen your foundation.</p>
//                 <button className="rec-action">Start Practice</button>
//               </div>
//             </div>

//             {/* Success */}
//             <div className="recommendation-item priority-success">
//               <div className="rec-indicator success" />
//               <div className="rec-content">
//                 <div className="rec-title">
//                   <i className="pi pi-check-circle" />
//                   Keep Momentum in Mechanics
//                 </div>
//                 <p className="rec-description">Excellent work! You're at 85%. Maintain with light revisions to stay sharp.</p>
//                 <button className="rec-action secondary">View Progress</button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ========== TOPIC-WISE PERFORMANCE ========== */}
//       <div className={`topics-section slide-up delay-4 ${animateIn ? 'show' : ''}`}>
//         <div className="topics-header">
//           <div>
//             <h3 className="section-title">Topic-wise Performance</h3>
//             <p className="section-subtitle">Detailed breakdown by subject</p>
//           </div>
//         </div>

//         <div className="topics-table-wrapper">
//           <DataTable
//             value={topicPerformance}
//             paginator
//             rows={6}
//             size="small"
//             stripedRows
//             responsiveLayout="scroll"
//             className="topics-datatable"
//           >
//             <Column
//               field="topic"
//               header="Topic"
//               sortable
//               body={(row) => (
//                 <div className="topic-cell">
//                   <span className="topic-name">{row.topic}</span>
//                 </div>
//               )}
//             />
//             <Column
//               field="attempted"
//               header="Questions"
//               sortable
//               body={(row) => <span className="attempted-count">{row.attempted}</span>}
//             />
//             <Column header="Accuracy" body={accuracyBody} sortable sortField="accuracy" />
//             <Column
//               header="Trend"
//               body={trendBody}
//               style={{ width: '80px' }}
//               align="center"
//             />
//             <Column header="Status" body={statusBody} style={{ width: '120px' }} />
//           </DataTable>
//         </div>
//       </div>

//       {/* ========== STUDY STREAK SECTION ========== */}
//       <div className={`streak-section slide-up delay-5 ${animateIn ? 'show' : ''}`}>
//         <div className="streak-card">
//           <div className="streak-icon">
//             <i className="pi pi-fire" />
//           </div>
//           <div className="streak-content">
//             <h3 className="streak-title">Keep Your Streak Alive!</h3>
//             <p className="streak-subtitle">You're on an 8-day learning streak. Practice one more quiz today to keep it going.</p>
//           </div>
//           <button className="streak-action">
//             <i className="pi pi-play" />
//             Start Quiz
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProgressAnalytics;

// pages/user/ProgressAnalytics.tsx
import React, { useState, useEffect } from 'react';
import { Chart } from 'primereact/chart';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dropdown } from 'primereact/dropdown';
import { Skeleton } from 'primereact/skeleton';
import { Message } from 'primereact/message';
import '../../styles/ProgressAnalytics.css';
import { apiClient } from '../../services/apiClient';

// ---------- Types (match backend DTOs) ----------
interface ProgressSummary {
  quizzesTaken: number;
  avgAccuracy: number;
  totalTimeSeconds: number;
  topicsMastered: number;
  topicsAttempted: number;
}

interface AccuracyTrend {
  labels: string[];
  data: number[];
}

interface Comparison {
  yourScore: number;
  classAverage: number;
  topPerformer: number;
}

interface TopicPerformance {
  topicId: string;
  topic: string;
  attempted: number;
  accuracy: number;
  weak: boolean;
  trend: string;
}

interface Streak {
  currentStreak: number;
  message: string;
}

interface Recommendation {
  priority: 'high' | 'medium' | 'success';
  title: string;
  description: string;
  topicId?: string;
}

interface UserProgress {
  summary: ProgressSummary;
  accuracyTrend: AccuracyTrend;
  comparison: Comparison;
  topicPerformance: TopicPerformance[];
  streak: Streak;
  recommendations: Recommendation[];
}

// ---------- Helpers ----------
const formatTime = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

const ProgressAnalytics: React.FC = () => {
  const [period, setPeriod] = useState('30');
  const [data, setData] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);

  const periodOptions = [
    { label: 'Last 7 days', value: '7' },
    { label: 'Last 30 days', value: '30' },
    { label: 'Last 90 days', value: '90' },
  ];

  // ---------- Fetch ----------
  useEffect(() => {
    const fetchProgress = async () => {
      setLoading(true);
      setError(null);
      try {
        debugger;
        //const res = await apiClient.get<UserProgress>(`user/progress?period=${period}`);
        const token = localStorage.getItem('auth_token'); // or from your auth context
  const res = await fetch(`http://localhost:9000/api/user/progress?period=30`, {
  headers: { Authorization: `Bearer ${token}` },
});
        
        if (!res.ok) {
          throw new Error(`Failed to load progress (${res.status})`);
        }

        const json: UserProgress = await res.json();
        setData(json);
        //setData(res.data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
        setAnimateIn(true);
      }
    };

    fetchProgress();
  }, [period]);

  // ---------- Chart data ----------
  const accuracyData = {
    labels: data?.accuracyTrend.labels ?? [],
    datasets: [
      {
        label: 'Accuracy %',
        data: data?.accuracyTrend.data ?? [],
        fill: true,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 6,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointHoverRadius: 8,
      },
    ],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: { drawBorder: false, color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: { size: 12, weight: '500' as const },
          color: '#888',
          callback: (v: any) => v + '%',
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: '500' as const }, color: '#888' },
      },
    },
  };

  const comparisonData = {
    labels: ['Your Score', 'Class Average', 'Top Performer'],
    datasets: [
      {
        label: 'Accuracy %',
        data: [
          data?.comparison.yourScore ?? 0,
          data?.comparison.classAverage ?? 0,
          data?.comparison.topPerformer ?? 0,
        ],
        backgroundColor: ['#667eea', '#a0aec0', '#10b981'],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const comparisonOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: { drawBorder: false, color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: { size: 12, weight: '500' as const },
          color: '#888',
          callback: (v: any) => v + '%',
        },
      },
      x: { grid: { display: false } },
    },
  };

  // ---------- Table bodies ----------
  const accuracyBody = (row: TopicPerformance) => (
    <div className="accuracy-cell">
      <ProgressBar
        value={row.accuracy}
        showValue={false}
        className={`accuracy-progress ${
          row.accuracy >= 80 ? 'high' : row.accuracy >= 65 ? 'medium' : 'low'
        }`}
      />
      <span className="accuracy-value">{row.accuracy}%</span>
    </div>
  );

  const trendBody = (row: TopicPerformance) => (
    <span
      className={`trend-indicator ${
        row.trend === 'up' ? 'up' : row.trend === 'down' ? 'down' : 'stable'
      }`}
    >
      {row.trend === 'up' ? '↑' : row.trend === 'down' ? '↓' : '→'}
    </span>
  );

  const statusBody = (row: TopicPerformance) =>
    row.weak ? (
      <Tag value="Focus" severity="warning" className="status-tag" />
    ) : (
      <Tag value="Mastered" severity="success" className="status-tag" />
    );

  // ---------- Summary cards data ----------
  const summaryCards = data
    ? [
        {
          label: 'Quizzes Taken',
          value: data.summary.quizzesTaken,
          icon: 'pi pi-check-circle',
          color: 'from-blue-400 to-blue-600',
        },
        {
          label: 'Avg. Accuracy',
          value: `${data.summary.avgAccuracy}%`,
          icon: 'pi pi-chart-pie',
          color: 'from-emerald-400 to-emerald-600',
        },
        {
          label: 'Time Spent',
          value: formatTime(data.summary.totalTimeSeconds),
          icon: 'pi pi-clock',
          color: 'from-amber-400 to-amber-600',
        },
        {
          label: 'Topics Mastered',
          value: data.summary.topicsMastered,
          icon: 'pi pi-star-fill',
          color: 'from-purple-400 to-purple-600',
        },
      ]
    : [];

  // ---------- Render ----------
  if (error) {
    return (
      <div className="p-4">
        <Message severity="error" text={error} className="w-full" />
      </div>
    );
  }

  return (
    <div className={`progress-analytics ${animateIn ? 'fade-in' : ''}`}>
      {/* HEADER */}
      <div className="analytics-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-chart-line" />
          </div>
          <div className="header-text">
            <h1 className="analytics-title">My Progress</h1>
            <p className="analytics-subtitle">Track performance and identify improvement areas</p>
          </div>
        </div>

        <div className="header-controls">
          <div className="period-selector">
            <label className="period-label">Time Period:</label>
            <Dropdown
              value={period}
              options={periodOptions}
              onChange={(e) => setPeriod(e.value)}
              className="period-dropdown"
              disabled={loading}
            />
          </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className={`summary-grid slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="summary-card-wrapper">
                <Skeleton height="100px" className="border-round" />
              </div>
            ))
          : summaryCards.map((s, idx) => (
              <div
                key={s.label}
                className="summary-card-wrapper"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className={`summary-card bg-gradient-to-br ${s.color}`}>
                  <div className="summary-icon">
                    <i className={s.icon} />
                  </div>
                  <div className="summary-content">
                    <span className="summary-label">{s.label}</span>
                    <div className="summary-value-group">
                      <span className="summary-value">{s.value}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
      </div>

      {/* CHARTS */}
      <div className={`charts-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        {/* Accuracy Trend */}
        <div className="chart-card-wrapper">
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Accuracy Trend</h3>
                <p className="chart-subtitle">Your performance over time</p>
              </div>
            </div>
            <div className="chart-container">
              {loading ? (
                <Skeleton height="220px" />
              ) : data?.accuracyTrend.data.length ? (
                <Chart type="line" data={accuracyData} options={chartOptions} />
              ) : (
                <p className="text-center text-color-secondary py-5">No data yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Comparison */}
        <div className="chart-card-wrapper">
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Your Score vs Others</h3>
                <p className="chart-subtitle">How you compare</p>
              </div>
            </div>
            <div className="chart-container">
              {loading ? (
                <Skeleton height="220px" />
              ) : (
                <Chart type="bar" data={comparisonData} options={comparisonOptions} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RECOMMENDATIONS */}
      <div className={`insights-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        <div className="insights-card">
          <div className="insights-header">
            <div className="insights-icon">
              <i className="pi pi-lightbulb" />
            </div>
            <div>
              <h3 className="insights-title">Smart Recommendations</h3>
              <p className="insights-subtitle">Personalized tips to improve faster</p>
            </div>
          </div>

          <div className="recommendations-list">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} height="80px" className="mb-3 border-round" />
              ))
            ) : data?.recommendations.length ? (
              data.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className={`recommendation-item priority-${rec.priority}`}
                >
                  <div className={`rec-indicator ${rec.priority}`} />
                  <div className="rec-content">
                    <div className="rec-title">
                      <i
                        className={
                          rec.priority === 'high'
                            ? 'pi pi-exclamation-triangle'
                            : rec.priority === 'success'
                            ? 'pi pi-check-circle'
                            : 'pi pi-info-circle'
                        }
                      />
                      {rec.title}
                    </div>
                    <p className="rec-description">{rec.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-color-secondary">No recommendations yet. Keep practicing!</p>
            )}
          </div>
        </div>
      </div>

      {/* TOPIC TABLE */}
      <div className={`topics-section slide-up delay-4 ${animateIn ? 'show' : ''}`}>
        <div className="topics-header">
          <div>
            <h3 className="section-title">Topic-wise Performance</h3>
            <p className="section-subtitle">Detailed breakdown by subject</p>
          </div>
        </div>

        <div className="topics-table-wrapper">
          {loading ? (
            <Skeleton height="300px" />
          ) : (
            <DataTable
              value={data?.topicPerformance ?? []}
              paginator
              rows={6}
              size="small"
              stripedRows
              responsiveLayout="scroll"
              className="topics-datatable"
              emptyMessage="No topic data yet. Take some quizzes!"
            >
              <Column
                field="topic"
                header="Topic"
                sortable
                body={(row) => (
                  <div className="topic-cell">
                    <span className="topic-name">{row.topic}</span>
                  </div>
                )}
              />
              <Column
                field="attempted"
                header="Questions"
                sortable
                body={(row) => <span className="attempted-count">{row.attempted}</span>}
              />
              <Column header="Accuracy" body={accuracyBody} sortable sortField="accuracy" />
              <Column header="Trend" body={trendBody} style={{ width: '80px' }} align="center" />
              <Column header="Status" body={statusBody} style={{ width: '120px' }} />
            </DataTable>
          )}
        </div>
      </div>

      {/* STREAK */}
      <div className={`streak-section slide-up delay-5 ${animateIn ? 'show' : ''}`}>
        <div className="streak-card">
          <div className="streak-icon">
            <i className="pi pi-fire" />
          </div>
          <div className="streak-content">
            <h3 className="streak-title">
              {loading ? '…' : data?.streak.currentStreak
                ? `Keep Your Streak Alive!`
                : 'Start Your Streak'}
            </h3>
            <p className="streak-subtitle">
              {loading ? 'Loading…' : data?.streak.message}
            </p>
          </div>
          <button className="streak-action" disabled={loading}>
            <i className="pi pi-play" />
            Start Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProgressAnalytics;