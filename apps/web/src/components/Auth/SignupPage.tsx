import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Checkbox } from 'primereact/checkbox';
import { useAuth } from '../../context/AuthContext';
import type { SignupRequest } from '../../models/types';
import '../../styles/AuthStyles.css';

const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signup, isLoading, error, clearError } = useAuth();
  const [formData, setFormData] = useState<SignupRequest>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'User',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const roleOptions = [
    { label: 'Student', value: 'User' },
    { label: 'Educator', value: 'Admin' },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setLocalError(null);
    clearError();
  };

  const handleRoleChange = (e: any) => {
    setFormData((prev) => ({
      ...prev,
      role: e.value,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.firstName.trim()) {
      setLocalError('First name is required');
      return false;
    }
    if (!formData.lastName.trim()) {
      setLocalError('Last name is required');
      return false;
    }
    if (!formData.email.includes('@')) {
      setLocalError('Valid email is required');
      return false;
    }
    if (formData.password.length < 8) {
      setLocalError('Password must be at least 8 characters');
      return false;
    }
    if (formData.password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return false;
    }
    if (!agreeTerms) {
      setLocalError('You must agree to terms and privacy policy');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!validateForm()) {
      return;
    }

    try {
      await signup(formData);
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Signup failed';
      setLocalError(errorMessage);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page-content">
        <Card className="auth-card">
          <div className="auth-header">
            <h1>Join EduMCQ</h1>
            <p>Start your learning journey</p>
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
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <InputText
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  className="w-full"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Last Name</label>
                <InputText
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  className="w-full"
                  disabled={isLoading}
                />
              </div>
            </div>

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
              <label htmlFor="role">I am a</label>
              <Dropdown
                id="role"
                value={formData.role}
                onChange={handleRoleChange}
                options={roleOptions}
                placeholder="Select your role"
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
                placeholder="Minimum 8 characters"
                className="w-full"
                inputClassName="w-full"
                disabled={isLoading}
              />
              <small className="block mt-2 text-gray-500">
                Must be at least 8 characters with mix of letters and numbers
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <Password
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                toggleMask
                placeholder="Re-enter password"
                className="w-full"
                inputClassName="w-full"
                feedback={false}
                disabled={isLoading}
              />
            </div>

            <div className="form-group checkbox-group">
              <Checkbox
                inputId="terms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.checked || false)}
                disabled={isLoading}
              />
              <label htmlFor="terms">
                I agree to{' '}
                <a href="/terms" target="_blank" rel="noopener noreferrer">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="/privacy" target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </a>
              </label>
            </div>

            <Button
              label={isLoading ? 'Creating account...' : 'Create Account'}
              icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-user-plus'}
              className="w-full mb-3"
              onClick={handleSubmit}
              disabled={isLoading}
              severity="success"
            />
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-signup">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="signup-link">
                Sign In
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SignupPage;
