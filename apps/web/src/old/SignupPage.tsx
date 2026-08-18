// pages/Auth/SignupPage.tsx
import React, { useState, useEffect } from 'react';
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
  const { signup, sendOTP, verifyOTP, isLoading, error, clearError } = useAuth();
  
  const [formData, setFormData] = useState<SignupRequest>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'Student',
    phone: '',
    username: '',
    classStandard: '',
    schoolName: '',
  });
  
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [agreeTerms, setAgreeTerms] = useState(false);
  
  // OTP states
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);

  const roleOptions = [
    { label: 'Student', value: 'Student' },
    { label: 'Educator', value: 'Educator' },
    { label: 'Parent', value: 'Parent' },
  ];

  const classOptions = [
    { label: 'Class 1', value: '1' },
    { label: 'Class 2', value: '2' },
    // ... add more classes
    { label: 'Class 12', value: '12' },
  ];

  useEffect(() => {
    if (otpTimer > 0) {
      const timer = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpTimer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearLocalState();
  };

  const handleRoleChange = (e: any) => {
    setFormData((prev) => ({ ...prev, role: e.value }));
  };

  const handleClassChange = (e: any) => {
    setFormData((prev) => ({ ...prev, classStandard: e.value }));
  };

  const clearLocalState = () => {
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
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
    if (!formData.email || !formData.email.includes('@')) {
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
    if (formData.phone && !isPhoneVerified) {
      setLocalError('Please verify your phone number');
      return false;
    }
    return true;
  };

  // Send OTP for phone verification
  const handleSendOTP = async () => {
    clearLocalState();
    
    if (!formData.phone) {
      setLocalError('Please enter your phone number');
      return;
    }

    const phoneRegex = /^[0-9+\-\s()]{10,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      setLocalError('Please enter a valid phone number');
      return;
    }

    try {
      await sendOTP({ phone: formData.phone, purpose: 'signup' });
      setOtpSent(true);
      setOtpTimer(60);
      setSuccessMessage('OTP sent to your phone!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP';
      setLocalError(errorMessage);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async () => {
    clearLocalState();

    if (!otp || otp.length !== 6) {
      setLocalError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await verifyOTP({
        phone: formData.phone,
        otp: otp,
        purpose: 'signup'
      });
      setIsPhoneVerified(true);
      setSuccessMessage('Phone number verified!');
      setOtp('');
      setOtpSent(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid OTP';
      setLocalError(errorMessage);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    clearLocalState();
    try {
      await sendOTP({ phone: formData.phone, purpose: 'signup' });
      setOtpTimer(60);
      setSuccessMessage('OTP resent successfully!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend OTP';
      setLocalError(errorMessage);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearLocalState();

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
        <Card className="auth-card auth-card-large">
          <div className="auth-header">
            <h1>Join EduMCQ</h1>
            <p>Start your learning journey</p>
          </div>

          {(error || localError) && (
            <Message
              severity="error"
              text={error || localError}
              className="w-full mb-4"
              onClose={clearLocalState}
            />
          )}

          {successMessage && (
            <Message
              severity="success"
              text={successMessage}
              className="w-full mb-4"
              onClose={() => setSuccessMessage(null)}
            />
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name *</label>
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
                <label htmlFor="lastName">Last Name *</label>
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
              <label htmlFor="email">Email Address *</label>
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
              <label htmlFor="phone">Phone Number</label>
              <div className="p-inputgroup">
                <InputText
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full"
                  disabled={isLoading || isPhoneVerified}
                />
                {!isPhoneVerified ? (
                  <Button
                    icon="pi pi-send"
                    onClick={handleSendOTP}
                    disabled={isLoading || !formData.phone}
                    label={otpSent ? 'Resend' : 'Verify'}
                  />
                ) : (
                  <Button
                    icon="pi pi-check"
                    className="p-button-success"
                    label="Verified"
                    disabled
                  />
                )}
              </div>
              {otpSent && !isPhoneVerified && (
                <div className="flex gap-2 mt-2">
                  <InputText
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="flex-1"
                  />
                  <Button
                    label={otpTimer > 0 ? `${otpTimer}s` : 'Verify'}
                    onClick={handleVerifyOTP}
                    disabled={otp.length !== 6 || isLoading}
                  />
                  {otpTimer > 0 && (
                    <Button
                      label="Resend"
                      className="p-button-outlined"
                      onClick={handleResendOTP}
                      disabled={otpTimer > 0 || isLoading}
                    />
                  )}
                </div>
              )}
              {isPhoneVerified && (
                <small className="block mt-2 text-green-600">
                  Phone verified successfully!
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="username">Username (Optional)</label>
              <InputText
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="johndoe123"
                className="w-full"
                disabled={isLoading}
              />
              <small className="block mt-2 text-gray-500">
                Choose a unique username for your profile
              </small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="role">I am a *</label>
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
                <label htmlFor="classStandard">Class</label>
                <Dropdown
                  id="classStandard"
                  value={formData.classStandard}
                  onChange={handleClassChange}
                  options={classOptions}
                  placeholder="Select class"
                  className="w-full"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="schoolName">School Name</label>
              <InputText
                id="schoolName"
                name="schoolName"
                value={formData.schoolName}
                onChange={handleChange}
                placeholder="Your school name"
                className="w-full"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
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
              <label htmlFor="confirmPassword">Confirm Password *</label>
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
              type="submit"
              label={isLoading ? 'Creating account...' : 'Create Account'}
              icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-user-plus'}
              className="w-full mb-3"
              disabled={isLoading}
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