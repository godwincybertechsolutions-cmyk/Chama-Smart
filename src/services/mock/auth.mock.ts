import { User, ApiResponse } from '@/types';
import { sleep } from '@/lib/utils';
import { LoginCredentials, SignupData, AuthResponse, OTPResponse } from '../auth.service';

const MOCK_USERS: User[] = [
  {
    id: '1',
    email: 'john@example.com',
    phone: '254712345678',
    name: 'John Doe',
    role: 'admin',
    avatar: 'https://i.pravatar.cc/150?img=1',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    email: 'jane@example.com',
    phone: '254723456789',
    name: 'Jane Smith',
    role: 'treasurer',
    avatar: 'https://i.pravatar.cc/150?img=2',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z',
  },
];

class MockAuthService {
  private currentUser: User | null = null;

  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    await sleep(1000);

    const user = MOCK_USERS.find(
      (u) => u.email === credentials.email || u.phone === credentials.phone
    );

    if (!user) {
      return {
        success: false,
        error: {
          message: 'Invalid credentials',
          code: 'INVALID_CREDENTIALS',
        },
      };
    }

    this.currentUser = user;

    return {
      success: true,
      data: {
        user,
        token: 'mock_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
      },
    };
  }

  async signup(data: SignupData): Promise<ApiResponse<AuthResponse>> {
    await sleep(1200);

    const newUser: User = {
      id: String(MOCK_USERS.length + 1),
      email: data.email,
      phone: data.phone,
      name: data.name,
      role: 'member',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_USERS.push(newUser);
    this.currentUser = newUser;

    return {
      success: true,
      data: {
        user: newUser,
        token: 'mock_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
      },
    };
  }

  async requestOTP(phone: string): Promise<ApiResponse<OTPResponse>> {
    await sleep(800);

    return {
      success: true,
      data: {
        success: true,
        message: 'OTP sent successfully',
        expiresIn: 300,
      },
    };
  }

  async verifyOTP(phone: string, otp: string): Promise<ApiResponse<AuthResponse>> {
    await sleep(1000);

    if (otp !== '123456') {
      return {
        success: false,
        error: {
          message: 'Invalid OTP',
          code: 'INVALID_OTP',
        },
      };
    }

    const user = MOCK_USERS.find((u) => u.phone === phone) || MOCK_USERS[0];
    this.currentUser = user;

    return {
      success: true,
      data: {
        user,
        token: 'mock_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
      },
    };
  }

  async logout(): Promise<ApiResponse<void>> {
    await sleep(500);
    this.currentUser = null;

    return {
      success: true,
      data: undefined,
    };
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<{ token: string }>> {
    await sleep(600);

    return {
      success: true,
      data: {
        token: 'mock_token_refreshed_' + Date.now(),
      },
    };
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    await sleep(500);

    if (!this.currentUser) {
      return {
        success: false,
        error: {
          message: 'Not authenticated',
          code: 'NOT_AUTHENTICATED',
        },
      };
    }

    return {
      success: true,
      data: this.currentUser,
    };
  }

  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    await sleep(800);

    if (!this.currentUser) {
      return {
        success: false,
        error: {
          message: 'Not authenticated',
          code: 'NOT_AUTHENTICATED',
        },
      };
    }

    this.currentUser = {
      ...this.currentUser,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      data: this.currentUser,
    };
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<ApiResponse<void>> {
    await sleep(800);

    return {
      success: true,
      data: undefined,
    };
  }

  async forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
    await sleep(1000);

    return {
      success: true,
      data: {
        message: 'Password reset link sent to your email',
      },
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    await sleep(1000);

    return {
      success: true,
      data: {
        message: 'Password reset successful',
      },
    };
  }
}

export const mockAuthService = new MockAuthService();
