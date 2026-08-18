// components/auth/PhoneLoginForm.tsx
import React from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';

interface Props {
  phoneNumber: string;
  setPhoneNumber: (v: string) => void;
  otp: string;
  setOtp: (v: string) => void;
  otpSent: boolean;
  otpTimer: number;
  isLoading: boolean;
  onSendOTP: () => void;
  onVerifyOTP: () => void;
  onSwitchToSignup: () => void;
}

const PhoneLoginForm: React.FC<Props> = ({
  phoneNumber, setPhoneNumber,
  otp, setOtp,
  otpSent, otpTimer,
  isLoading,
  onSendOTP, onVerifyOTP, onSwitchToSignup
}) => {
  return (
    <>
      <div className="phone-input-group">
        <div className="p-inputgroup">
          <span className="p-inputgroup-addon">+91</span>
          <InputText
            placeholder="Phone Number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
            disabled={otpSent}
            maxLength={10}
          />
          {!otpSent ? (
            <Button
              label="Send OTP"
              onClick={onSendOTP}
              disabled={isLoading || phoneNumber.length < 10}
            />
          ) : (
            <Button
              label={`Resend (${otpTimer}s)`}
              className="p-button-outlined"
              disabled={otpTimer > 0 || isLoading}
              onClick={onSendOTP}
            />
          )}
        </div>

        {otpSent && (
          <div className="otp-input-group mt-2">
            <div className="p-inputgroup">
              <InputText
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                className="flex-1"
              />
              <Button
                label="Verify"
                onClick={onVerifyOTP}
                disabled={isLoading || otp.length !== 6}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 text-center">
        <small>
          Don't have an account?{' '}
          <a href="#" className="text-blue-600" onClick={(e) => { e.preventDefault(); onSwitchToSignup(); }}>
            Sign up
          </a>
        </small>
      </div>
    </>
  );
};

export default PhoneLoginForm;