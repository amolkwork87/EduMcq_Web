import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useAuth } from '../../context/AuthContext';
import type { LoginRequest } from '../../models/types';
import '../../styles/AuthStyles.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuth();
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: '',
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setLocalError(null);
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!formData.email || !formData.password) {
      setLocalError('Please fill in all fields');
      return;
    }

    try {
      //await login(formData);
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setLocalError(errorMessage);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page-content">
        <Card className="auth-card">
          <div className="auth-header">
            <h1>EduMCQ</h1>
            <p>Master Your Exams</p>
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

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <InputText
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <Password
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                toggleMask
                placeholder="Enter your password"
                className="w-full"
                inputClassName="w-full"
                disabled={isLoading}
              />
            </div>

            <Button
              label={isLoading ? 'Signing in...' : 'Sign In'}
              icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'}
              className="w-full mb-3"
              onClick={handleSubmit}
              disabled={isLoading}
              // severity="primary"
            />
          </form>

          <div className="auth-links">
            <Link to="/forgot-password" className="forget-link">
              Forgot Password?
            </Link>
          </div>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-signup">
            <p>
              Don't have an account?{' '}
              <Link to="/signup" className="signup-link">
                Sign Up
              </Link>
            </p>
          </div>

          <div className="auth-footer">
            <small>
              By signing in, you agree to our{' '}
              <a href="/terms" target="_blank" rel="noopener noreferrer">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/privacy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </a>
            </small>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
