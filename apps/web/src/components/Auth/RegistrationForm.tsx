// components/auth/RegistrationForm.tsx
import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';

interface Props {
  phoneNumber: string;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  isLoading: boolean;
  onSubmit: () => void;
  onBack?: () => void;
}

const RegistrationForm: React.FC<Props> = ({
  phoneNumber,
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  isLoading,
  onSubmit,
  onBack,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [promoOffers, setPromoOffers] = useState(true);

  const canSubmit =
    email.includes('@') &&
    password.length >= 8 &&
    password === confirmPassword &&
    agreeTerms &&
    !isLoading;

  return (
    <div className="complete-reg-form">
      <p className="text-sm text-gray-600 mb-3">
        Phone <strong>+91 {phoneNumber}</strong> verified. Complete a few details to finish.
      </p>

      <div className="field mb-3">
        <label htmlFor="reg-email" className="block text-sm font-medium mb-1">
          Email <span className="text-red-500">*</span>
        </label>
        <InputText
          id="reg-email"
          type="email"
          placeholder="Register with Mobile Number or Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          disabled={isLoading}
        />
      </div>

      <div className="field mb-3">
        <label htmlFor="reg-password" className="block text-sm font-medium mb-1">
          Password <span className="text-red-500">*</span>
        </label>
        {showPassword ? (
          <InputText
            id="reg-password"
            type="text"
            placeholder="Password*"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full"
            disabled={isLoading}
          />
        ) : (
          <Password
            id="reg-password"
            placeholder="Password*"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            feedback={false}
            toggleMask={false}
            className="w-full"
            inputClassName="w-full"
            disabled={isLoading}
          />
        )}
      </div>

      <div className="field mb-3">
        <label htmlFor="reg-confirm" className="block text-sm font-medium mb-1">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        {showPassword ? (
          <InputText
            id="reg-confirm"
            type="text"
            placeholder="Confirm Password*"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full"
            disabled={isLoading}
          />
        ) : (
          <Password
            id="reg-confirm"
            placeholder="Confirm Password*"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            feedback={false}
            toggleMask={false}
            className="w-full"
            inputClassName="w-full"
            disabled={isLoading}
          />
        )}
      </div>

      <div className="flex align-items-center gap-2 mb-3">
        <Checkbox
          inputId="show-password"
          checked={showPassword}
          onChange={(e) => setShowPassword(!!e.checked)}
        />
        <label htmlFor="show-password" className="text-sm cursor-pointer">
          Show Password
        </label>
      </div>

      <div className="flex align-items-center gap-2 mb-2">
        <Checkbox
          inputId="promo-offers"
          checked={promoOffers}
          onChange={(e) => setPromoOffers(!!e.checked)}
        />
        <label htmlFor="promo-offers" className="text-sm cursor-pointer">
          Send me sms/email for promotional offers.
        </label>
      </div>

      <div className="flex align-items-center gap-2 mb-4">
        <Checkbox
          inputId="agree-terms"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(!!e.checked)}
        />
        <label htmlFor="agree-terms" className="text-sm cursor-pointer">
          I agree to{' '}
          <a href="/terms" className="text-blue-600" target="_blank" rel="noreferrer">
            Terms &amp; Conditions
          </a>
          .
        </label>
      </div>

      <Button
        label="Continue"
        className="w-full"
        onClick={onSubmit}
        disabled={!canSubmit}
        loading={isLoading}
      />

      {onBack && (
        <div className="mt-3 text-center">
          <Button
            label="Back"
            className="p-button-text p-button-sm"
            onClick={onBack}
            disabled={isLoading}
          />
        </div>
      )}
    </div>
  );
};

export default RegistrationForm;