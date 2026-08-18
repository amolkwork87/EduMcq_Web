// components/auth/ForgotSuccessView.tsx
import React from 'react';
import { Button } from 'primereact/button';

interface Props {
  email: string;
  onBack: () => void;
}

const ForgotSuccessView: React.FC<Props> = ({ email, onBack }) => (
  <div className="text-center py-4">
    <i className="pi pi-check-circle text-green-500 text-5xl mb-3" />
    <h3 className="mb-2">Check your inbox</h3>
    <p className="text-gray-600 mb-4">
      We sent a password reset link to <strong>{email}</strong>
    </p>
    <Button label="Back to Login" className="p-button-outlined" onClick={onBack} />
  </div>
);

export default ForgotSuccessView;