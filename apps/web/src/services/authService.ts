import { apiClient } from './apiClient';
import type{
  LoginRequest,
  SignupRequest,
  AuthResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UserDto,
  ApiResponse,
} from '../models/types';

class AuthService {
  /**
   * User login with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
      const { accessToken, refreshToken, user } = response.data.data;

      // Store tokens and user info
      apiClient.setTokens(accessToken, refreshToken);
      apiClient.setUser(user);

      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * User registration
   */
  async signup(userData: SignupRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/signup', userData);
      const { accessToken, refreshToken, user } = response.data.data;

      // Store tokens and user info
      apiClient.setTokens(accessToken, refreshToken);
      apiClient.setUser(user);

      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Request password reset email
   */
  async forgotPassword(request: ForgotPasswordRequest): Promise<void> {
    try {
      await apiClient.post<ApiResponse<void>>('/auth/forgot-password', request);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    try {
      await apiClient.post<ApiResponse<void>>('/auth/reset-password', request);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<UserDto> {
    try {
      const response = await apiClient.get<ApiResponse<UserDto>>('/auth/me');
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Logout and clear tokens
   */
  logout(): void {
    apiClient.clearTokens();
  }

  /**
   * Verify email token
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      await apiClient.post<ApiResponse<void>>('/auth/verify-email', { token });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Change user password
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post<ApiResponse<void>>('/auth/change-password', {
        oldPassword,
        newPassword,
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return apiClient.isAuthenticated();
  }

  /**
   * Get stored user from localStorage
   */
  getStoredUser(): UserDto | null {
    return apiClient.getUser();
  }

  /**
   * Handle API errors with user-friendly messages
   */
  private handleError(error: any): Error {
    if (error.response?.data?.message) {
      return new Error(error.response.data.message);
    }
    if (error.response?.data?.errors?.[0]) {
      return new Error(error.response.data.errors[0]);
    }
    if (error.message) {
      return new Error(error.message);
    }
    return new Error('An unexpected error occurred');
  }
}

export const authService = new AuthService();
