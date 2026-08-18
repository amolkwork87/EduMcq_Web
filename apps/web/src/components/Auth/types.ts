// components/auth/types.ts
export type AuthView = 'phone' | 'email' | 'signup' | 'forgot' | 'forgot-success';

export interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  role: 'Student';
  classStandard: string;
  schoolName: string;
}