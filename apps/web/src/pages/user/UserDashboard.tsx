// pages/user/UserDashboard.tsx
import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { useNavigate } from 'react-router-dom';

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();

  const stats = [
    { label: 'Quizzes Completed', value: 48, icon: 'pi pi-check-circle', color: '#10b981' },
    { label: 'Accuracy', value: '72%', icon: 'pi pi-chart-pie', color: '#3b82f6' },
    { label: 'Streak', value: '12 days', icon: 'pi pi-bolt', color: '#f59e0b' },
    { label: 'Weak Topics', value: 5, icon: 'pi pi-exclamation-triangle', color: '#ef4444' },
  ];

  const recommended = [
    { title: 'JEE Physics – Kinematics', questions: 25, difficulty: 'Medium' },
    { title: 'NEET Biology – Cell Structure', questions: 30, difficulty: 'Easy' },
    { title: 'Olympiad Math – Algebra', questions: 20, difficulty: 'Hard' },
  ];

  return (
    <div className="p-4">
      <div className="flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="text-3xl font-bold m-0">Welcome back!</h1>
          <p className="text-color-secondary m-0">Here's your learning snapshot</p>
        </div>
        <Button label="Start Practice" icon="pi pi-play" onClick={() => navigate('/quiz')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <Card key={s.label} className="shadow-1">
            <div className="flex align-items-center gap-3">
              <i className={`${s.icon} text-3xl`} style={{ color: s.color }} />
              <div>
                <div className="text-500 text-sm">{s.label}</div>
                <div className="text-2xl font-bold">{s.value}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card title="Weekly Goal" className="shadow-1 lg:col-span-1">
          <p className="mb-2">Complete 10 quizzes this week</p>
          <ProgressBar value={60} showValue />
          <small className="text-color-secondary">6 / 10 completed</small>
        </Card>

        <Card title="Recommended for You" className="shadow-1 lg:col-span-2">
          <div className="flex flex-column gap-3">
            {recommended.map((r, i) => (
              <div key={i} className="flex justify-content-between align-items-center p-3 border-round surface-50">
                <div>
                  <div className="font-medium">{r.title}</div>
                  <small className="text-color-secondary">{r.questions} Qs · {r.difficulty}</small>
                </div>
                <Button label="Start" size="small" outlined />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default UserDashboard;