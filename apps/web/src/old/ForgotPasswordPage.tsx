import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { useAuth } from '../../context/AuthContext';
import type { ForgotPasswordRequest, ResetPasswordRequest } from '../../models/types';
import '../../styles/AuthStyles.css';

type Step = 'email' | 'reset';

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { forgotPassword, resetPassword, isLoading, error, clearError } = useAuth();

  const [step, setStep] = useState<Step>(searchParams.get('token') ? 'reset' : 'email');
  const [email, setEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Reset password form
  const [resetForm, setResetForm] = useState<ResetPasswordRequest>({
    token: searchParams.get('token') || '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    if (!email.includes('@')) {
      setLocalError('Please enter a valid email');
      return;
    }

    try {
      await forgotPassword({ email });
      setSuccessMessage('Password reset email sent. Check your inbox!');
      setEmail('');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send reset email';
      setLocalError(errorMessage);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    if (resetForm.newPassword.length < 8) {
      setLocalError('Password must be at least 8 characters');
      return;
    }

    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    if (!resetForm.token) {
      setLocalError('Invalid reset link');
      return;
    }

    try {
      await resetPassword(resetForm);
      setSuccessMessage('Password reset successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Password reset failed';
      setLocalError(errorMessage);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page-content">
        <Card className="auth-card">
          <div className="auth-header">
            <h1>Reset Password</h1>
            <p>
              {step === 'email'
                ? 'Enter your email to receive a reset link'
                : 'Create your new password'}
            </p>
          </div>

          {(error || localError) && (
            <Message
              severity="error"
              text={error || localError}
              className="w-full mb-4"
              // onClose={() => {
              //   setLocalError(null);
              //   clearError();
              // }}
            />
          )}

          {successMessage && (
            <Message severity="success" text={successMessage} className="w-full mb-4" />
          )}

          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <InputText
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setLocalError(null);
                    clearError();
                  }}
                  placeholder="your@email.com"
                  className="w-full"
                  disabled={isLoading}
                />
              </div>

              <Button
                label={isLoading ? 'Sending...' : 'Send Reset Link'}
                icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-send'}
                className="w-full mb-3"
                onClick={handleEmailSubmit}
                disabled={isLoading}
                // severity="primary"
              />
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <Password
                  id="newPassword"
                  value={resetForm.newPassword}
                  onChange={(e) =>
                    setResetForm((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  toggleMask
                  placeholder="Minimum 8 characters"
                  className="w-full"
                  inputClassName="w-full"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <Password
                  id="confirmPassword"
                  value={resetForm.confirmPassword}
                  onChange={(e) =>
                    setResetForm((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  toggleMask
                  placeholder="Re-enter password"
                  className="w-full"
                  inputClassName="w-full"
                  feedback={false}
                  disabled={isLoading}
                />
              </div>

              <Button
                label={isLoading ? 'Resetting...' : 'Reset Password'}
                icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-check'}
                className="w-full mb-3"
                onClick={handleResetSubmit}
                disabled={isLoading}
                severity="success"
              />
            </form>
          )}

          <div className="auth-links">
            <Link to="/login" className="forget-link">
              Back to Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
