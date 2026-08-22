// components/auth/EmailLoginForm.tsx
import React from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';

interface Props {
  email: string;
  password: string;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  isLoading: boolean;
  onLogin: () => void;
  onBack: () => void;
  onForgot: () => void;
  onSwitchToSignup: () => void;
}

const EmailLoginForm: React.FC<Props> = ({
  email, password, setEmail, setPassword,
  isLoading, onLogin, onBack, onForgot, onSwitchToSignup
}) => {
  return (
    <div className="email-login-form">
      <Button
        icon="pi pi-arrow-left"
        className="p-button-text p-button-plain mb-3"
        label="Back to login options"
        onClick={onBack}
      />

      <div className="form-group mb-3">
        <label htmlFor="email">Email Address / UserName</label>
        <InputText
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          disabled={isLoading}
        />
      </div>

      <div className="form-group mb-3">
        <label htmlFor="password">Password</label>
        <InputText
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full"
          disabled={isLoading}
        />
      </div>

      <Button
        label={isLoading ? 'Signing in...' : 'Sign In'}
        icon={isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'}
        className="w-full"
        onClick={onLogin}
        disabled={isLoading || !email || !password}
      />

      <div className="mt-3 flex justify-content-between">
        <small>
          <a href="#" className="text-blue-600" onClick={(e) => { e.preventDefault(); onForgot(); }}>
            Forgot password?
          </a>
        </small>
        <small>
          Don't have an account?{' '}
          <a href="#" className="text-blue-600" onClick={(e) => { e.preventDefault(); onSwitchToSignup(); }}>
            Sign up
          </a>
        </small>
      </div>
    </div>
  );
};

export default EmailLoginForm;