import apiClient from '@/lib/api-client';
import { Notification, ApiResponse, PaginatedResponse } from '@/types';
import { sleep, generateId } from '@/lib/utils';

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    userId: '1',
    title: 'Contribution Due',
    message: 'Your monthly contribution of KES 5,000 is due on November 15th',
    type: 'warning',
    read: false,
    link: '/dashboard/contributions',
    createdAt: '2024-10-18T09:00:00Z',
  },
  {
    id: '2',
    userId: '1',
    title: 'Loan Approved',
    message: 'Your loan application for KES 50,000 has been approved',
    type: 'success',
    read: false,
    link: '/dashboard/loans/1',
    createdAt: '2024-10-17T14:30:00Z',
  },
  {
    id: '3',
    userId: '1',
    title: 'Welcome to Savings Circle',
    message: 'You have successfully joined Savings Circle chama',
    type: 'info',
    read: true,
    createdAt: '2024-10-15T10:00:00Z',
  },
];

class NotificationService {
  async getNotifications(
    page: number = 1,
    pageSize: number = 20,
    unreadOnly: boolean = false
  ): Promise<ApiResponse<PaginatedResponse<Notification>>> {
    if (apiClient.isMockMode()) {
      await sleep(600);

      let filtered = [...MOCK_NOTIFICATIONS];
      
      if (unreadOnly) {
        filtered = filtered.filter((n) => !n.read);
      }

      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const data = filtered.slice(start, end);

      return {
        success: true,
        data: {
          data,
          total: filtered.length,
          page,
          pageSize,
          totalPages: Math.ceil(filtered.length / pageSize),
        },
      };
    }

    return apiClient.get<PaginatedResponse<Notification>>('/notifications', {
      params: { page, pageSize, unreadOnly } as any,
    });
  }

  async markAsRead(notificationId: string): Promise<ApiResponse<Notification>> {
    if (apiClient.isMockMode()) {
      await sleep(400);

      const notification = MOCK_NOTIFICATIONS.find((n) => n.id === notificationId);

      if (!notification) {
        return {
          success: false,
          error: {
            message: 'Notification not found',
            code: 'NOT_FOUND',
          },
        };
      }

      notification.read = true;

      return {
        success: true,
        data: notification,
      };
    }

    return apiClient.patch<Notification>(`/notifications/${notificationId}/read`);
  }

  async markAllAsRead(): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      await sleep(600);

      MOCK_NOTIFICATIONS.forEach((n) => {
        n.read = true;
      });

      return {
        success: true,
        data: undefined,
      };
    }

    return apiClient.post<void>('/notifications/read-all');
  }

  async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
    if (apiClient.isMockMode()) {
      await sleep(300);

      const count = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

      return {
        success: true,
        data: { count },
      };
    }

    return apiClient.get<{ count: number }>('/notifications/unread-count');
  }

  async deleteNotification(notificationId: string): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      await sleep(500);

      const index = MOCK_NOTIFICATIONS.findIndex((n) => n.id === notificationId);

      if (index === -1) {
        return {
          success: false,
          error: {
            message: 'Notification not found',
            code: 'NOT_FOUND',
          },
        };
      }

      MOCK_NOTIFICATIONS.splice(index, 1);

      return {
        success: true,
        data: undefined,
      };
    }

    return apiClient.delete<void>(`/notifications/${notificationId}`);
  }

  // Helper for creating mock notifications
  createMockNotification(notification: Omit<Notification, 'id'>): Notification {
    const newNotification: Notification = {
      id: generateId(),
      ...notification,
    };

    MOCK_NOTIFICATIONS.unshift(newNotification);
    return newNotification;
  }
}

export const notificationService = new NotificationService();
export default notificationService;
