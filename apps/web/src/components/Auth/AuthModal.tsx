// // components/auth/AuthModal.tsx
// import React, { useState, useEffect } from 'react';
// import { Dialog } from 'primereact/dialog';
// import { Message } from 'primereact/message';
// import { Divider } from 'primereact/divider';
// import { useAuth } from '../../context/AuthContext';
// import { useNavigate } from 'react-router-dom';
// import SocialLoginButtons from '../SocialLoginButtons'; // adjust path
// import PhoneLoginForm from './PhoneLoginForm';
// import EmailLoginForm from './EmailLoginForm';
// import SignupForm from './SignupForm';
// import ForgotPasswordForm from './ForgotPasswordForm';
// import ForgotSuccessView from './ForgotSuccessView';
// import type { AuthView, SignupFormData } from './types';
// import { authService } from '../../services/authService';


// interface Props {
//   visible: boolean;
//   onHide: () => void;
//   initialView?: AuthView;
// }

// const AuthModal: React.FC<Props> = ({ visible, onHide, initialView = 'phone' }) => {
//   const navigate = useNavigate();
//   const { login, signup, sendOTP, verifyOTP, forgotPassword, isLoading, error, clearError } = useAuth();

//   const [authView, setAuthView] = useState<AuthView>(initialView);
//   const [localError, setLocalError] = useState<string | null>(null);
//   const [successMessage, setSuccessMessage] = useState<string | null>(null);

//   // Phone login state
//   const [phoneNumber, setPhoneNumber] = useState('');
//   const [otp, setOtp] = useState('');
//   const [otpSent, setOtpSent] = useState(false);
//   const [otpTimer, setOtpTimer] = useState(0);

//   // Email login state
//   const [emailForm, setEmailForm] = useState({ email: '', password: '' });

//   // Signup state
//   const [signupForm, setSignupForm] = useState<SignupFormData>({
//     firstName: '', lastName: '', email: '', password: '', confirmPassword: '', phone: '',
//     role: 'Student', // Add role
//   classStandard: '', // Add classStandard
//   schoolName: '' // Add schoolName
//   });

//   // Forgot state
//   const [forgotEmail, setForgotEmail] = useState('');

//   // Reset when modal opens
//   useEffect(() => {
//     if (visible) {
//       setAuthView(initialView);
//       setLocalError(null);
//       setSuccessMessage(null);
//       setOtpSent(false);
//       setOtp('');
//       setOtpTimer(0);
//     }
//   }, [visible, initialView]);

//   // OTP timer
//   useEffect(() => {
//     if (otpTimer > 0) {
//       const t = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
//       return () => clearTimeout(t);
//     }
//   }, [otpTimer]);

//   const clearLocalState = () => {
//     setLocalError(null);
//     clearError();
//   };

//   const switchView = (view: AuthView) => {
//     setAuthView(view);
//     setLocalError(null);
//     setSuccessMessage(null);
//   };

//   // ---------- Handlers ----------
//   const handleSendOTP = async () => {
//     clearLocalState();
//     if (!phoneNumber || phoneNumber.length < 10) {
//       setLocalError('Please enter a valid phone number');
//       return;
//     }
//     try {
//       await sendOTP({ phone: phoneNumber, purpose: 'login' });
//       setOtpSent(true);
//       setOtpTimer(60);
//     } catch (err: any) {
//       setLocalError(err.message || 'Failed to send OTP');
//     }
//   };

//   const handleVerifyOTP = async () => {
//     clearLocalState();
//     if (!otp || otp.length !== 6) {
//       setLocalError('Please enter a valid 6-digit OTP');
//       return;
//     }
//     try {
//       await verifyOTP({ phone: phoneNumber, otp, purpose: 'login' });
//       onHide();
//       var user = authService.getStoredUser()
//        if(user?.role!='admin')
//       navigate('/app/dashboard');
//     else
//        navigate('/app/admin/dashboard');
//     } catch (err: any) {
//       setLocalError(err.message || 'Invalid OTP');
//     }
//   };

//   const handleEmailLogin = async () => {
//     clearLocalState();
//     if (!emailForm.email || !emailForm.password) {
//       setLocalError('Please enter email and password');
//       return;
//     }
//     try {
//       await login({ email: emailForm.email, password: emailForm.password });
//       onHide();

//       var user = authService.getStoredUser()
//        if(user?.role!='admin')
//       navigate('/app/dashboard');
//     else
//        navigate('/app/admin/dashboard');
//     } catch (err: any) {
//       setLocalError(err.message || 'Login failed');
//     }
//   };

//   const handleSignup = async () => {
//     clearLocalState();
//     if (!signupForm.firstName || !signupForm.lastName) {
//       setLocalError('First and last name are required');
//       return;
//     }
//     if (!signupForm.email.includes('@')) {
//       setLocalError('Valid email is required');
//       return;
//     }
//     if (signupForm.password.length < 8) {
//       setLocalError('Password must be at least 8 characters');
//       return;
//     }
//     if (signupForm.password !== signupForm.confirmPassword) {
//       setLocalError('Passwords do not match');
//       return;
//     }
//     try {
      
//       await signup({
//         firstName: signupForm.firstName,
//         lastName: signupForm.lastName,
//         email: signupForm.email,
//         password: signupForm.password,
//         phone: signupForm.phone || undefined,
//         role: 'Student',
//       });
//       onHide();
//       navigate('/app/dashboard');
//     } catch (err: any) {
//       setLocalError(err.message || 'Signup failed');
//     }
//   };

//   const handleForgotPassword = async () => {
//     clearLocalState();
//     if (!forgotEmail.includes('@')) {
//       setLocalError('Please enter a valid email');
//       return;
//     }
//     try {
//       await forgotPassword({ email: forgotEmail });
//       setAuthView('forgot-success');
//     } catch (err: any) {
//       setLocalError(err.message || 'Failed to send reset email');
//     }
//   };

//   // ---------- Footer ----------
//   const renderFooter = () => {
//   // Hide social buttons on email / signup / forgot views
//   if (
//     authView === 'email' ||
//     authView === 'signup' ||
//     authView === 'forgot' ||
//     authView === 'forgot-success'
//   ) {
//     return null;
//   }

//   return (
//     <div className="login-footer">
//       <Divider align="center">
//         <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>OR</span>
//       </Divider>

//       <SocialLoginButtons onEmailClick={() => switchView('email')} />

//       <div className="mt-3 text-center">
//         <small className="text-gray-500">
//           By continuing you agree to our{' '}
//           <a href="/terms" className="text-blue-600">Terms</a> &{' '}
//           <a href="/privacy" className="text-blue-600">Privacy Policy</a>
//         </small>
//       </div>
//     </div>
//   );
// };

//   const headerTitle =
//     authView === 'signup' ? 'Create your EduMCQ account' :
//     authView === 'forgot' ? 'Reset Password' :
//     authView === 'forgot-success' ? 'Check your inbox' :
//     'Welcome Back to EduMCQ';

//   return (
//     <Dialog
//       visible={visible}
//       onHide={onHide}
//       header={headerTitle}
//       className="login-dialog"
//       style={{ width: '480px' }}
//       footer={authView === 'forgot-success' ? null : renderFooter()}
//     >
//       <div className="login-content">
//         {(error || localError) && (
//           <Message
//             severity="error"
//             text={error || localError || ''}
//             className="w-full mb-3"
//           />
//         )}
//         {successMessage && (
//           <Message severity="success" text={successMessage} className="w-full mb-3" />
//         )}

//         {authView === 'phone' && (
//           <PhoneLoginForm
//             phoneNumber={phoneNumber}
//             setPhoneNumber={setPhoneNumber}
//             otp={otp}
//             setOtp={setOtp}
//             otpSent={otpSent}
//             otpTimer={otpTimer}
//             isLoading={isLoading}
//             onSendOTP={handleSendOTP}
//             onVerifyOTP={handleVerifyOTP}
//             onSwitchToSignup={() => switchView('signup')}
//           />
//         )}

//         {authView === 'email' && (
//           <EmailLoginForm
//             email={emailForm.email}
//             password={emailForm.password}
//             setEmail={(v) => setEmailForm(p => ({ ...p, email: v }))}
//             setPassword={(v) => setEmailForm(p => ({ ...p, password: v }))}
//             isLoading={isLoading}
//             onLogin={handleEmailLogin}
//             onBack={() => switchView('phone')}
//             onForgot={() => switchView('forgot')}
//             onSwitchToSignup={() => switchView('signup')}
//           />
//         )}

//         {authView === 'signup' && (
//           <SignupForm
//             form={signupForm}
//             setForm={setSignupForm}
//             isLoading={isLoading}
//             onSubmit={handleSignup}
//             onBack={() => switchView('phone')}
//           />
//         )}

//         {authView === 'forgot' && (
//           <ForgotPasswordForm
//             email={forgotEmail}
//             setEmail={setForgotEmail}
//             isLoading={isLoading}
//             onSubmit={handleForgotPassword}
//             onBack={() => switchView('email')}
//           />
//         )}

//         {authView === 'forgot-success' && (
//           <ForgotSuccessView
//             email={forgotEmail}
//             onBack={() => switchView('email')}
//           />
//         )}
//       </div>
//     </Dialog>
//   );
// };

// export default AuthModal;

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
import RegistrationForm from './RegistrationForm';
import EmailOtpForm from './EmailOtpForm';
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

  const [authView, setAuthView] = useState<AuthView | 'complete-registration' | 'email-otp'>(initialView);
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
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'Student',
    classStandard: '',
    schoolName: '',
  });

  // Complete registration (post phone-OTP) state
  const [completeEmail, setCompleteEmail] = useState('');
  const [completePassword, setCompletePassword] = useState('');
  const [completeConfirmPassword, setCompleteConfirmPassword] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpTimer, setEmailOtpTimer] = useState(0);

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
      setCompleteEmail('');
      setCompletePassword('');
      setCompleteConfirmPassword('');
      setEmailOtp('');
      setEmailOtpSent(false);
      setEmailOtpTimer(0);
    }
  }, [visible, initialView]);

  // OTP timers (phone + email)
  useEffect(() => {
    if (otpTimer > 0) {
      const t = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [otpTimer]);

  useEffect(() => {
    if (emailOtpTimer > 0) {
      const t = setTimeout(() => setEmailOtpTimer(emailOtpTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [emailOtpTimer]);

  const clearLocalState = () => {
    setLocalError(null);
    clearError();
  };

  const switchView = (view: AuthView | 'complete-registration' | 'email-otp') => {
    setAuthView(view);
    setLocalError(null);
    setSuccessMessage(null);
  };

  const navigateAfterAuth = () => {
    const user = authService.getStoredUser();
    if (user?.role !== 'admin') {
      navigate('/app/dashboard');
    } else {
      navigate('/app/admin/dashboard');
    }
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

  /**
   * After phone OTP is verified:
   * - If user already has a full account (email present) → go to dashboard
   * - Otherwise → show minimal email + password form (guest-style registration)
   */
  const handleVerifyOTP = async () => {
    clearLocalState();
    if (!otp || otp.length !== 6) {
      setLocalError('Please enter a valid 6-digit OTP');
      return;
    }
    try {
      await verifyOTP({ phone: phoneNumber, otp, purpose: 'login' });

      const user = authService.getStoredUser() as { email?: string; role?: string } | null;

      // Existing user with email → dashboard
      if (user?.email) {
        onHide();
        navigateAfterAuth();
        return;
      }

      // New / incomplete profile → collect email + password
      setCompleteEmail('');
      setCompletePassword('');
      setCompleteConfirmPassword('');
      setEmailOtp('');
      setEmailOtpSent(false);
      switchView('complete-registration');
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
      navigateAfterAuth();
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

  /**
   * Minimal registration after phone OTP:
   * save email + password (linked to verified phone), then send OTP to email
   */
  const handleCompleteRegistration = async () => {
    clearLocalState();
    if (!completeEmail.includes('@')) {
      setLocalError('Please enter a valid email');
      return;
    }
    if (completePassword.length < 8) {
      setLocalError('Password must be at least 8 characters');
      return;
    }
    if (completePassword !== completeConfirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    try {
      await signup({
        firstName: 'User',
        lastName: phoneNumber.slice(-4),
        email: completeEmail,
        password: completePassword,
        phone: phoneNumber,
        role: 'Student',
      });

       // await sendOTP({ email: completeEmail, purpose: 'verify-email' } as any);
       // setEmailOtpSent(true);
       // setEmailOtpTimer(60);
       // setEmailOtp('');
      // switchView('email-otp');
      // setSuccessMessage('OTP sent to your email');
      navigateAfterAuth();
    } catch (err: any) {
      setLocalError(err.message || 'Failed to complete registration');
    }
  };

  const handleResendEmailOTP = async () => {
    clearLocalState();
    try {
      await sendOTP({ email: completeEmail, purpose: 'verify-email' } as any);
      setEmailOtpTimer(60);
      setSuccessMessage('OTP resent to your email');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to resend OTP');
    }
  };

  const handleVerifyEmailOTP = async () => {
    clearLocalState();
    if (!emailOtp || emailOtp.length !== 6) {
      setLocalError('Please enter a valid 6-digit OTP');
      return;
    }
    try {
      await verifyOTP({
        email: completeEmail,
        otp: emailOtp,
        purpose: 'verify-email',
      } as any);
      onHide();
      navigateAfterAuth();
    } catch (err: any) {
      setLocalError(err.message || 'Invalid email OTP');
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
    if (
      authView === 'email' ||
      authView === 'signup' ||
      authView === 'forgot' ||
      authView === 'forgot-success' ||
      authView === 'complete-registration' ||
      authView === 'email-otp'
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
            <a href="/terms" className="text-blue-600">
              Terms
            </a>{' '}
            &{' '}
            <a href="/privacy" className="text-blue-600">
              Privacy Policy
            </a>
          </small>
        </div>
      </div>
    );
  };

  const headerTitle =
    authView === 'signup'
      ? 'Create your EduMCQ account'
      : authView === 'forgot'
        ? 'Reset Password'
        : authView === 'forgot-success'
          ? 'Check your inbox'
          : authView === 'complete-registration'
            ? 'Complete Registration'
            : authView === 'email-otp'
              ? 'Verify your email'
              : 'Welcome Back to EduMCQ';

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
            setEmail={(v) => setEmailForm((p) => ({ ...p, email: v }))}
            setPassword={(v) => setEmailForm((p) => ({ ...p, password: v }))}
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

        {authView === 'complete-registration' && (
          <RegistrationForm
            phoneNumber={phoneNumber}
            email={completeEmail}
            setEmail={setCompleteEmail}
            password={completePassword}
            setPassword={setCompletePassword}
            confirmPassword={completeConfirmPassword}
            setConfirmPassword={setCompleteConfirmPassword}
            isLoading={isLoading}
            onSubmit={handleCompleteRegistration}
            onBack={() => switchView('phone')}
          />
        )}

        {authView === 'email-otp' && (
          <EmailOtpForm
            email={completeEmail}
            otp={emailOtp}
            setOtp={setEmailOtp}
            otpTimer={emailOtpTimer}
            isLoading={isLoading}
            onVerify={handleVerifyEmailOTP}
            onResend={handleResendEmailOTP}
            onBack={() => switchView('complete-registration')}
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
          <ForgotSuccessView email={forgotEmail} onBack={() => switchView('email')} />
        )}
      </div>
    </Dialog>
  );
};

export default AuthModal;