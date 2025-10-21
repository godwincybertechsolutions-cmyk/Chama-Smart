import apiClient from '@/lib/api-client';
import { User, ApiResponse } from '@/types';
import { mockAuthService } from './mock/auth.mock';

export interface LoginCredentials {
  email?: string;
  phone?: string;
  password?: string;
  otp?: string;
}

export interface SignupData {
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface OTPResponse {
  success: boolean;
  message: string;
  expiresIn: number;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.login(credentials);
    }
    
    return apiClient.post<AuthResponse>('/auth/login', credentials);
  }

  async signup(data: SignupData): Promise<ApiResponse<AuthResponse>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.signup(data);
    }
    
    return apiClient.post<AuthResponse>('/auth/signup', data);
  }

  async requestOTP(phone: string): Promise<ApiResponse<OTPResponse>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.requestOTP(phone);
    }
    
    return apiClient.post<OTPResponse>('/auth/otp/request', { phone });
  }

  async verifyOTP(phone: string, otp: string): Promise<ApiResponse<AuthResponse>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.verifyOTP(phone, otp);
    }
    
    return apiClient.post<AuthResponse>('/auth/otp/verify', { phone, otp });
  }

  async logout(): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.logout();
    }
    
    const response = await apiClient.post<void>('/auth/logout');
    
    if (response.success) {
      this.clearAuthData();
    }
    
    return response;
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<{ token: string }>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.refreshToken(refreshToken);
    }
    
    return apiClient.post<{ token: string }>('/auth/refresh', { refreshToken });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.getCurrentUser();
    }
    
    return apiClient.get<User>('/auth/me');
  }

  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.updateProfile(data);
    }
    
    return apiClient.patch<User>('/auth/profile', data);
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.changePassword(oldPassword, newPassword);
    }
    
    return apiClient.post<void>('/auth/change-password', { oldPassword, newPassword });
  }

  async forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.forgotPassword(email);
    }
    
    return apiClient.post<{ message: string }>('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    if (apiClient.isMockMode()) {
      return mockAuthService.resetPassword(token, newPassword);
    }
    
    return apiClient.post<{ message: string }>('/auth/reset-password', { token, newPassword });
  }

  // Local storage helpers
  saveAuthData(token: string, user: User, refreshToken?: string): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    }
  }

  clearAuthData(): void {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('refresh_token');
  }

  getStoredUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  getStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.getStoredToken();
  }
}

export const authService = new AuthService();
export default authService;
