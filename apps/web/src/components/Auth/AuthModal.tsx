// components/auth/AuthModal.tsx
import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Message } from 'primereact/message';
import { Divider } from 'primereact/divider';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import SocialLoginButtons from '../SocialLoginButtons'; // adjust path
import PhoneLoginForm from './PhoneLoginForm';
import EmailLoginForm from './EmailLoginForm';
import SignupForm from './SignupForm';
import ForgotPasswordForm from './ForgotPasswordForm';
import ForgotSuccessView from './ForgotSuccessView';
import type { AuthView, SignupFormData } from './types';
import { authService } from '../../services/authService';


interface Props {
  visible: boolean;
  onHide: () => void;
  initialView?: AuthView;
}

const AuthModal: React.FC<Props> = ({ visible, onHide, initialView = 'phone' }) => {
  const navigate = useNavigate();
  const { login, signup, sendOTP, verifyOTP, forgotPassword, isLoading, error, clearError } = useAuth();

  const [authView, setAuthView] = useState<AuthView>(initialView);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Phone login state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // Email login state
  const [emailForm, setEmailForm] = useState({ email: '', password: '' });

  // Signup state
  const [signupForm, setSignupForm] = useState<SignupFormData>({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', phone: '',
    role: 'Student', // Add role
  classStandard: '', // Add classStandard
  schoolName: '' // Add schoolName
  });

  // Forgot state
  const [forgotEmail, setForgotEmail] = useState('');

  // Reset when modal opens
  useEffect(() => {
    if (visible) {
      setAuthView(initialView);
      setLocalError(null);
      setSuccessMessage(null);
      setOtpSent(false);
      setOtp('');
      setOtpTimer(0);
    }
  }, [visible, initialView]);

  // OTP timer
  useEffect(() => {
    if (otpTimer > 0) {
      const t = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [otpTimer]);

  const clearLocalState = () => {
    setLocalError(null);
    clearError();
  };

  const switchView = (view: AuthView) => {
    setAuthView(view);
    setLocalError(null);
    setSuccessMessage(null);
  };

  // ---------- Handlers ----------
  const handleSendOTP = async () => {
    clearLocalState();
    if (!phoneNumber || phoneNumber.length < 10) {
      setLocalError('Please enter a valid phone number');
      return;
    }
    try {
      await sendOTP({ phone: phoneNumber, purpose: 'login' });
      setOtpSent(true);
      setOtpTimer(60);
    } catch (err: any) {
      setLocalError(err.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    clearLocalState();
    if (!otp || otp.length !== 6) {
      setLocalError('Please enter a valid 6-digit OTP');
      return;
    }
    try {
      await verifyOTP({ phone: phoneNumber, otp, purpose: 'login' });
      onHide();
      var user = authService.getStoredUser()
       if(user?.role!='admin')
      navigate('/app/dashboard');
    else
       navigate('/app/admin/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Invalid OTP');
    }
  };

  const handleEmailLogin = async () => {
    clearLocalState();
    if (!emailForm.email || !emailForm.password) {
      setLocalError('Please enter email and password');
      return;
    }
    try {
      await login({ email: emailForm.email, password: emailForm.password });
      onHide();

      var user = authService.getStoredUser()
       if(user?.role!='admin')
      navigate('/app/dashboard');
    else
       navigate('/app/admin/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Login failed');
    }
  };

  const handleSignup = async () => {
    clearLocalState();
    if (!signupForm.firstName || !signupForm.lastName) {
      setLocalError('First and last name are required');
      return;
    }
    if (!signupForm.email.includes('@')) {
      setLocalError('Valid email is required');
      return;
    }
    if (signupForm.password.length < 8) {
      setLocalError('Password must be at least 8 characters');
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    try {
      
      await signup({
        firstName: signupForm.firstName,
        lastName: signupForm.lastName,
        email: signupForm.email,
        password: signupForm.password,
        phone: signupForm.phone || undefined,
        role: 'Student',
      });
      onHide();
      navigate('/app/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Signup failed');
    }
  };

  const handleForgotPassword = async () => {
    clearLocalState();
    if (!forgotEmail.includes('@')) {
      setLocalError('Please enter a valid email');
      return;
    }
    try {
      await forgotPassword({ email: forgotEmail });
      setAuthView('forgot-success');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to send reset email');
    }
  };

  // ---------- Footer ----------
  const renderFooter = () => {
  // Hide social buttons on email / signup / forgot views
  if (
    authView === 'email' ||
    authView === 'signup' ||
    authView === 'forgot' ||
    authView === 'forgot-success'
  ) {
    return null;
  }

  return (
    <div className="login-footer">
      <Divider align="center">
        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>OR</span>
      </Divider>

      <SocialLoginButtons onEmailClick={() => switchView('email')} />

      <div className="mt-3 text-center">
        <small className="text-gray-500">
          By continuing you agree to our{' '}
          <a href="/terms" className="text-blue-600">Terms</a> &{' '}
          <a href="/privacy" className="text-blue-600">Privacy Policy</a>
        </small>
      </div>
    </div>
  );
};

  const headerTitle =
    authView === 'signup' ? 'Create your EduMCQ account' :
    authView === 'forgot' ? 'Reset Password' :
    authView === 'forgot-success' ? 'Check your inbox' :
    'Welcome Back to EduMCQ';

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={headerTitle}
      className="login-dialog"
      style={{ width: '480px' }}
      footer={authView === 'forgot-success' ? null : renderFooter()}
    >
      <div className="login-content">
        {(error || localError) && (
          <Message
            severity="error"
            text={error || localError || ''}
            className="w-full mb-3"
          />
        )}
        {successMessage && (
          <Message severity="success" text={successMessage} className="w-full mb-3" />
        )}

        {authView === 'phone' && (
          <PhoneLoginForm
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            otp={otp}
            setOtp={setOtp}
            otpSent={otpSent}
            otpTimer={otpTimer}
            isLoading={isLoading}
            onSendOTP={handleSendOTP}
            onVerifyOTP={handleVerifyOTP}
            onSwitchToSignup={() => switchView('signup')}
          />
        )}

        {authView === 'email' && (
          <EmailLoginForm
            email={emailForm.email}
            password={emailForm.password}
            setEmail={(v) => setEmailForm(p => ({ ...p, email: v }))}
            setPassword={(v) => setEmailForm(p => ({ ...p, password: v }))}
            isLoading={isLoading}
            onLogin={handleEmailLogin}
            onBack={() => switchView('phone')}
            onForgot={() => switchView('forgot')}
            onSwitchToSignup={() => switchView('signup')}
          />
        )}

        {authView === 'signup' && (
          <SignupForm
            form={signupForm}
            setForm={setSignupForm}
            isLoading={isLoading}
            onSubmit={handleSignup}
            onBack={() => switchView('phone')}
          />
        )}

        {authView === 'forgot' && (
          <ForgotPasswordForm
            email={forgotEmail}
            setEmail={setForgotEmail}
            isLoading={isLoading}
            onSubmit={handleForgotPassword}
            onBack={() => switchView('email')}
          />
        )}

        {authView === 'forgot-success' && (
          <ForgotSuccessView
            email={forgotEmail}
            onBack={() => switchView('email')}
          />
        )}
      </div>
    </Dialog>
  );
};

export default AuthModal;