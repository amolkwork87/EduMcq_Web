// pages/Auth/LoginPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { TabView, TabPanel } from 'primereact/tabview';
import { Divider } from 'primereact/divider';
import { useAuth } from '../../context/AuthContext';
import type { LoginRequest, SocialLoginRequest } from '../../models/types';
import '../../styles/AuthStyles.css';

// Social Login Button Component
const SocialLoginButton: React.FC<{
  provider: 'google' | 'facebook' | 'apple';
  onClick: () => void;
  loading: boolean;
}> = ({ provider, onClick, loading }) => {
  const getIcon = () => {
    switch (provider) {
      case 'google':
        return 'pi pi-google';
      case 'facebook':
        return 'pi pi-facebook';
      case 'apple':
        return 'pi pi-apple';
    }
  };

  const getColor = () => {
    switch (provider) {
      case 'google':
        return '#ea4335';
      case 'facebook':
        return '#1877f2';
      case 'apple':
        return '#000000';
    }
  };

  return (
    <Button
      icon={getIcon()}
      className="p-button-outlined w-full"
      style={{ borderColor: getColor(), color: getColor() }}
      onClick={onClick}
      disabled={loading}
      label={`Continue with ${provider.charAt(0).toUpperCase() + provider.slice(1)}`}
    />
  );
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, sendOTP, verifyOTP, socialLogin, isLoading, error, clearError } = useAuth();
  
  // State for active tab
  const [activeTab, setActiveTab] = useState(0);
  
  // Email/Password login state
  const [emailForm, setEmailForm] = useState<LoginRequest>({
    email: '',
    password: '',
  });

  // Phone/OTP login state
  const [phoneForm, setPhoneForm] = useState({
    phone: '',
    otp: '',
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpRef, setOtpRef] = useState<string | undefined>();

  // Social login state
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  // Local error/success states
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // OTP Timer
  useEffect(() => {
    if (otpTimer > 0) {
      const timer = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpTimer]);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setEmailForm((prev) => ({ ...prev, [name]: value }));
    clearLocalState();
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setPhoneForm((prev) => ({ ...prev, [name]: value }));
    clearLocalState();
  };

  const clearLocalState = () => {
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
  };

  // Email/Password Login
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearLocalState();

    if (!emailForm.email || !emailForm.password) {
      setLocalError('Please fill in all fields');
      return;
    }

    try {
      await login(emailForm);
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setLocalError(errorMessage);
    }
  };

  // Send OTP
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    clearLocalState();

    if (!phoneForm.phone) {
      setLocalError('Please enter your phone number');
      return;
    }

    // Validate phone number
    const phoneRegex = /^[0-9+\-\s()]{10,15}$/;
    if (!phoneRegex.test(phoneForm.phone)) {
      setLocalError('Please enter a valid phone number');
      return;
    }

    try {
      const response = await sendOTP({ phone: phoneForm.phone, purpose: 'login' });
      setOtpSent(true);
      setOtpTimer(60);
      setOtpRef(response.otpRef);
      setSuccessMessage('OTP sent successfully!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP';
      setLocalError(errorMessage);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async () => {
    clearLocalState();

    if (!phoneForm.otp || phoneForm.otp.length !== 6) {
      setLocalError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      const response = await verifyOTP({
        phone: phoneForm.phone,
        otp: phoneForm.otp,
        purpose: 'login'
      });
      setSuccessMessage('Login successful!');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid OTP';
      setLocalError(errorMessage);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    clearLocalState();
    try {
      await sendOTP({ phone: phoneForm.phone, purpose: 'login' });
      setOtpTimer(60);
      setSuccessMessage('OTP resent successfully!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend OTP';
      setLocalError(errorMessage);
    }
  };

  // Social Login Handlers
  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
    clearLocalState();
    setSocialLoading(provider);

    try {
      // For demo purposes - in production, use proper OAuth flow
      // This could be a redirect or popup window
      const socialRequest: SocialLoginRequest = {
        provider,
        idToken: 'mock_token', // This would come from OAuth provider
      };
      
      await socialLogin(socialRequest);
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : `${provider} login failed`;
      setLocalError(errorMessage);
    } finally {
      setSocialLoading(null);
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

          {/* Error/Success Messages */}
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

          {/* Social Login Buttons */}
          <div className="social-login-buttons mb-4">
            <div className="grid grid-nogutter gap-2">
              <div className="col-12 md:col-4">
                <SocialLoginButton
                  provider="google"
                  onClick={() => handleSocialLogin('google')}
                  loading={socialLoading === 'google' || isLoading}
                />
              </div>
              <div className="col-12 md:col-4">
                <SocialLoginButton
                  provider="facebook"
                  onClick={() => handleSocialLogin('facebook')}
                  loading={socialLoading === 'facebook' || isLoading}
                />
              </div>
              <div className="col-12 md:col-4">
                <SocialLoginButton
                  provider="apple"
                  onClick={() => handleSocialLogin('apple')}
                  loading={socialLoading === 'apple' || isLoading}
                />
              </div>
            </div>
          </div>

          <Divider align="center">
            <span style={{ padding: '0 1rem', color: '#6b7280' }}>OR</span>
          </Divider>

          {/* Login Tabs */}
          <TabView
            activeIndex={activeTab}
            onTabChange={(e) => {
              setActiveTab(e.index);
              clearLocalState();
              setOtpSent(false);
              setOtpTimer(0);
            }}
            className="login-tabs"
          >
            <TabPanel header="Email / Password">
              <form onSubmit={handleEmailSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <InputText
                    id="email"
                    name="email"
                    type="email"
                    value={emailForm.email}
                    onChange={handleEmailChange}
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
                    value={emailForm.password}
                    onChange={handleEmailChange}
                    toggleMask
                    placeholder="Enter your password"
                    className="w-full"
                    inputClassName="w-full"
                    disabled={isLoading}
                  />
                </div>

                <Button
                  type="submit"
                  label={isLoading ? 'Signing in...' : 'Sign In'}
                  icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'}
                  className="w-full mb-3"
                  disabled={isLoading}
                />
              </form>
            </TabPanel>

            <TabPanel header="Phone / OTP">
              <form className="auth-form">
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <InputText
                    id="phone"
                    name="phone"
                    value={phoneForm.phone}
                    onChange={handlePhoneChange}
                    placeholder="+91 98765 43210"
                    className="w-full"
                    disabled={isLoading || otpSent}
                    icon="pi pi-phone"
                  />
                </div>

                {otpSent ? (
                  <>
                    <div className="form-group">
                      <label htmlFor="otp">Enter OTP</label>
                      <InputText
                        id="otp"
                        name="otp"
                        value={phoneForm.otp}
                        onChange={handlePhoneChange}
                        placeholder="123456"
                        className="w-full"
                        maxLength={6}
                        disabled={isLoading}
                      />
                      <small className="block mt-2 text-gray-500">
                        Enter the 6-digit OTP sent to your phone
                      </small>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        label="Verify OTP"
                        icon="pi pi-check"
                        className="flex-1"
                        onClick={handleVerifyOTP}
                        disabled={isLoading || phoneForm.otp.length !== 6}
                      />
                      <Button
                        label={otpTimer > 0 ? `Resend in ${otpTimer}s` : 'Resend'}
                        icon="pi pi-refresh"
                        className="p-button-outlined"
                        onClick={handleResendOTP}
                        disabled={otpTimer > 0 || isLoading}
                      />
                    </div>
                  </>
                ) : (
                  <Button
                    type="button"
                    label="Send OTP"
                    icon="pi pi-send"
                    className="w-full"
                    onClick={handleSendOTP}
                    disabled={isLoading || !phoneForm.phone}
                  />
                )}
              </form>
            </TabPanel>
            
          </TabView>

          {/* Links */}
          <div className="auth-links mt-3">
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