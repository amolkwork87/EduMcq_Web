// components/auth/SignupForm.tsx
import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import type { SignupFormData } from './types';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';

interface Props {
  form: SignupFormData;
  setForm: React.Dispatch<React.SetStateAction<SignupFormData>>;
  isLoading: boolean;
  onSubmit: () => void;
  onBack: () => void;
}

const SignupForm: React.FC<Props> = ({ form, setForm, isLoading, onSubmit, onBack }) => {
  const update = (field: keyof SignupFormData, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));
  const [agreeTerms, setAgreeTerms] = useState(false);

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


  return (
    <div className="signup-form">
      <Button
        icon="pi pi-arrow-left"
        className="p-button-text p-button-plain mb-3"
        label="Back to login"
        onClick={onBack}
      />

      <div className="form-row flex gap-2 mb-3">
        <div className="flex-1">
          <label>First Name *</label>
          <InputText
            value={form.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            className="w-full"
            placeholder="John"
          />
        </div>
        <div className="flex-1">
          <label>Last Name *</label>
          <InputText
            value={form.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            className="w-full"
            placeholder="Doe"
          />
        </div>
      </div>

      <div className="form-group mb-3">
        <label>Email *</label>
        <InputText
          type="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          className="w-full"
          placeholder="you@example.com"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="role">I am a *</label>
          <Dropdown
            id="role"
            value={form.role}
            onChange={(e)=> update('role', e.target.value)}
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
            value={form.classStandard}
            onChange={(e)=> update('classStandard', e.target.value)}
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
                      value={form.schoolName}
                      onChange={(e)=> update('schoolName', e.target.value)}
                      placeholder="Your school name"
                      className="w-full"
                      disabled={isLoading}
                    />
        </div>

      <div className="form-group mb-3">
        <label>Password *</label>
        <Password
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          toggleMask
          className="w-full"
          inputClassName="w-full"
          placeholder="Min 8 characters"
          feedback={false}
        />
      </div>

      <div className="form-group mb-3">
        <label>Confirm Password *</label>
        <Password
          value={form.confirmPassword}
          onChange={(e) => update('confirmPassword', e.target.value)}
          toggleMask
          className="w-full"
          inputClassName="w-full"
          feedback={false}
        />
      </div>

      <div className="form-group mb-3">
        <label>Phone (Optional)</label>
        <InputText
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          className="w-full"
          placeholder="+91 98765 43210"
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
        className="w-full"
        onClick={onSubmit}
        disabled={isLoading}
      />

      <div className="mt-3 text-center">
        <small>
          Already have an account?{' '}
          <a href="#" className="text-blue-600" onClick={(e) => { e.preventDefault(); onBack(); }}>
            Sign in
          </a>
        </small>
      </div>
    </div>
  );
};

export default SignupForm;