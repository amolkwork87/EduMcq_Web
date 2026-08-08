import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
      <Card style={{ textAlign: 'center', maxWidth: 420, padding: '3rem 2rem', borderRadius: 16 }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
        <h2 style={{ margin: '0 0 0.5rem', color: '#111827' }}>Access Restricted</h2>
        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
          You don't have permission to view this page.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Button label="Go Back" icon="pi pi-arrow-left" outlined onClick={() => navigate(-1)} />
          <Button label="Dashboard" icon="pi pi-home" onClick={() => navigate('/dashboard')} />
        </div>
      </Card>
    </div>
  );
};

export default UnauthorizedPage;
