// services/authService.ts
import { apiClient } from './apiClient';
import type {
  UserDto,
  LoginRequest,
  SignupRequest,
  AuthResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  SocialLoginRequest,
  OTPRequest,
  OTPVerifyRequest
} from '../models/types';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user_data';

class AuthService {
  private token: string | null = null;
  private refreshTokenValue: string | null = null;
  private user: UserDto | null = null;

  constructor() {
    this.token = localStorage.getItem(TOKEN_KEY);
    this.refreshTokenValue = localStorage.getItem(REFRESH_TOKEN_KEY);
    const userStr = localStorage.getItem(USER_KEY);
    if (userStr) {
      try {
        this.user = JSON.parse(userStr);
      } catch {
        this.user = null;
      }
    }
  }

  // Email/Password Login
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    this.setSession(response.data);
    return response.data;
  }

  // Phone/OTP Login - Send OTP
  async sendOTP(request: OTPRequest): Promise<{ message: string; otpRef?: string }> {
    const response = await apiClient.post<{ message: string; otpRef?: string }>('/auth/send-otp', request);
    return response.data;
  }

  // Phone/OTP Login - Verify OTP
  async verifyOTP(request: OTPVerifyRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/verify-otp', request);
    this.setSession(response.data);
    return response.data;
  }

  // Social Login
  async socialLogin(request: SocialLoginRequest): Promise<AuthResponse> {
    debugger;
    const response = await apiClient.post<AuthResponse>('/auth/social-login', request);
    this.setSession(response.data);
    return response.data;
  }

  // Signup
  async signup(userData: SignupRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/signup', userData);
    this.setSession(response.data);
    return response.data;
  }

  // Forgot Password
  async forgotPassword(request: ForgotPasswordRequest): Promise<void> {
    await apiClient.post('/auth/forgot-password', request);
  }

  // Reset Password
  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    await apiClient.post('/auth/reset-password', request);
  }

  // Change Password for an authenticated user
  async changePassword(request: ChangePasswordRequest): Promise<void> {
    await apiClient.post('/auth/change-password', request);
  }

  // Get Current User
  async getCurrentUser(): Promise<UserDto> {
    const response = await apiClient.get<UserDto>('/auth/me');
    this.user = response.data;
    localStorage.setItem(USER_KEY, JSON.stringify(response.data));
    return response.data;
  }

  // Refresh Token
  async refreshToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }
    const response = await apiClient.post<{ token: string }>('/auth/refresh', {
      refreshToken: this.refreshToken
    });
    this.token = response.data.token;
    localStorage.setItem(TOKEN_KEY, response.data.token);
    return response.data.token;
  }

  // Logout
  logout(): void {
    this.clearSession();
  }

  // Check if authenticated
  isAuthenticated(): boolean {
    return !!this.token && !!this.user;
  }

  // Get stored user
  getStoredUser(): UserDto | null {
    return this.user;
  }

  // Get auth token
  getToken(): string | null {
    return this.token;
  }

  // Private methods
  private setSession(authResponse: AuthResponse): void {
    this.token = authResponse.accessToken;
    this.refreshTokenValue = authResponse.refreshToken || null;
    this.user = authResponse.user;
    
    localStorage.setItem(TOKEN_KEY, authResponse.accessToken);
    if (authResponse.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, authResponse.refreshToken);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(authResponse.user));
  }

  private clearSession(): void {
    this.token = null;
    this.refreshTokenValue = null;
    this.user = null;
    
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export const authService = new AuthService();