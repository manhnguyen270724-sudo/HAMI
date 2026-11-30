import { apiClient } from './apiClient';

export interface HouseholdProfileData {
  id?: string;
  name: string;
  housingType: 'apartment' | 'townhouse' | 'villa' | 'other';
  address?: string;
  areas: string[];
}

export interface HouseholdMemberData {
  id: string;
  userId: string;
  role: 'owner' | 'finance' | 'member';
  roleLabel: string;
  nickname?: string;
  color: string;
  status: 'active' | 'suspended_plan_limit' | 'left';
  joinedAt: string;
  user?: {
    fullName: string;
    phone?: string;
    avatarUrl?: string;
  };
}

export interface PrivacySettingsData {
  ownerViewAll: boolean;
  memberViewDetailedExpense: boolean;
  useReceiptsForRecommendations: boolean;
}

export interface LearnedDataItem {
  id: string;
  category: string;
  content: string;
  confidence: number;
  sourceRef?: string;
  isConfirmed: boolean;
  createdAt: string;
}

export const householdService = {
  // Quản lý Hộ gia đình
  async createHousehold(data: HouseholdProfileData) {
    const res = await apiClient.post<HouseholdProfileData>('/households', data);
    if (res.data?.id) {
      apiClient.setCurrentHouseholdId(res.data.id);
    }
    return res.data;
  },

  async getCurrentHousehold() {
    const res = await apiClient.get<HouseholdProfileData>('/households/current');
    return res.data;
  },

  async updateHousehold(data: Partial<HouseholdProfileData>) {
    const res = await apiClient.patch<HouseholdProfileData>('/households/current', data);
    return res.data;
  },

  // Quản lý Thành viên & Lời mời
  async getMembers() {
    const res = await apiClient.get<HouseholdMemberData[]>('/households/current/members');
    return res.data;
  },

  async updateMember(memberId: string, data: { role?: string; nickname?: string }) {
    const res = await apiClient.patch<HouseholdMemberData>(`/households/current/members/${memberId}`, data);
    return res.data;
  },

  async removeMember(memberId: string) {
    const res = await apiClient.delete(`/households/current/members/${memberId}`);
    return res.data;
  },

  async createInvitation(assignedRole: 'member' | 'finance' = 'member', maxUses: number = 1, expiresInDays: number = 7) {
    const res = await apiClient.post<{ inviteCode: string; inviteUrl: string; expiresAt: string }>(
      '/households/invitations',
      { assignedRole, maxUses, expiresInDays }
    );
    return res.data;
  },

  async joinHousehold(inviteCode: string) {
    const res = await apiClient.post<{ householdId: string; role: string }>('/households/join', { inviteCode });
    if (res.data?.householdId) {
      apiClient.setCurrentHouseholdId(res.data.householdId);
    }
    return res.data;
  },

  // Quyền riêng tư & AI Learned Data (PDF p.2)
  async getPrivacySettings() {
    const res = await apiClient.get<PrivacySettingsData>('/households/current/privacy');
    return res.data;
  },

  async updatePrivacySettings(data: Partial<PrivacySettingsData>) {
    const res = await apiClient.patch<PrivacySettingsData>('/households/current/privacy', data);
    return res.data;
  },

  async getLearnedData() {
    const res = await apiClient.get<LearnedDataItem[]>('/households/current/learned-data');
    return res.data;
  },

  async deleteLearnedData(id: string) {
    const res = await apiClient.delete(`/households/current/learned-data/${id}`);
    return res.data;
  },

  async exportDataZip() {
    const res = await apiClient.post<{ downloadUrl: string; expiresAt: string }>('/households/current/export-data');
    return res.data;
  },

  async eraseAllData() {
    const res = await apiClient.delete('/households/current/erase-all-data');
    return res.data;
  },
};
