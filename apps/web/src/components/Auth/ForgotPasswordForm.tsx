// components/auth/ForgotPasswordForm.tsx
import React from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';

interface Props {
  email: string;
  setEmail: (v: string) => void;
  isLoading: boolean;
  onSubmit: () => void;
  onBack: () => void;
}

const ForgotPasswordForm: React.FC<Props> = ({ email, setEmail, isLoading, onSubmit, onBack }) => (
  <div className="forgot-form">
    <Button
      icon="pi pi-arrow-left"
      className="p-button-text p-button-plain mb-3"
      label="Back to login"
      onClick={onBack}
    />
    <p className="mb-3 text-sm text-gray-600">
      Enter your email and we’ll send you a link to reset your password.
    </p>
    <div className="form-group mb-3">
      <label>Email Address</label>
      <InputText
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full"
        placeholder="you@example.com"
      />
    </div>
    <Button
      label={isLoading ? 'Sending...' : 'Send Reset Link'}
      icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-send'}
      className="w-full"
      onClick={onSubmit}
      disabled={isLoading || !email}
    />
  </div>
);

export default ForgotPasswordForm;