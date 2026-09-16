// components/auth/EmailOtpForm.tsx
import React from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';

interface Props {
  email: string;
  otp: string;
  setOtp: (v: string) => void;
  otpTimer: number;
  isLoading: boolean;
  onVerify: () => void;
  onResend: () => void;
  onBack?: () => void;
}

const EmailOtpForm: React.FC<Props> = ({
  email,
  otp,
  setOtp,
  otpTimer,
  isLoading,
  onVerify,
  onResend,
  onBack,
}) => {
  return (
    <div className="email-otp-form">
      <p className="text-sm text-gray-600 mb-3">
        We sent a 6-digit OTP to <strong>{email}</strong>. Enter it below to finish registration.
      </p>

      <div className="p-inputgroup mb-3">
        <InputText
          placeholder="Enter email OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          maxLength={6}
          className="flex-1"
          disabled={isLoading}
        />
        <Button
          label="Verify"
          onClick={onVerify}
          disabled={isLoading || otp.length !== 6}
          loading={isLoading}
        />
      </div>

      <div className="flex justify-content-between align-items-center">
        <Button
          label={otpTimer > 0 ? `Resend (${otpTimer}s)` : 'Resend OTP'}
          className="p-button-text p-button-sm"
          disabled={otpTimer > 0 || isLoading}
          onClick={onResend}
        />
        {onBack && (
          <Button
            label="Back"
            className="p-button-text p-button-sm"
            onClick={onBack}
            disabled={isLoading}
          />
        )}
      </div>
    </div>
  );
};

export default EmailOtpForm;