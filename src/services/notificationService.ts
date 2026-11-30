import { apiClient } from './apiClient';

export interface NotificationItemData {
  id: string;
  category: 'inventory' | 'finance' | 'asset' | 'system';
  type: string;
  title: string;
  body: string;
  actionRoute?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationSettingsData {
  notifyInventoryExpiry: boolean;
  notifyInventoryLow: boolean;
  notifyFinanceOverspending: boolean;
  notifyAssetMaintenance: boolean;
  notifyDailyMorning: boolean;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
}

export const notificationService = {
  async getNotifications(category?: string) {
    const endpoint = category && category !== 'all' ? `/notifications?category=${category}` : '/notifications';
    const res = await apiClient.get<NotificationItemData[]>(endpoint);
    return res.data;
  },

  async markAsRead(id: string) {
    const res = await apiClient.patch(`/notifications/${id}/read`);
    return res.data;
  },

  async getSettings() {
    const res = await apiClient.get<NotificationSettingsData>('/notifications/settings');
    return res.data;
  },

  async updateSettings(data: Partial<NotificationSettingsData>) {
    const res = await apiClient.patch<NotificationSettingsData>('/notifications/settings', data);
    return res.data;
  },
};
