import { apiClient } from './apiClient';

export interface SharedGoalData {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  icon: string;
  status: 'in_progress' | 'achieved' | 'cancelled';
  contributions?: {
    id: string;
    memberName: string;
    amount: number;
    date: string;
  }[];
}

export interface AdviceImpactData {
  unplannedSpendReducedPct: number;
  totalMoneySaved: number;
  wasteReducedKg: number;
}

export const goalsService = {
  async getGoals() {
    const res = await apiClient.get<SharedGoalData[]>('/goals');
    return res.data;
  },

  async getGoalDetail(id: string) {
    const res = await apiClient.get<SharedGoalData>(`/goals/${id}`);
    return res.data;
  },

  async createGoal(data: { title: string; targetAmount: number; deadline: string; icon?: string }) {
    const res = await apiClient.post<SharedGoalData>('/goals', data);
    return res.data;
  },

  async contributeToGoal(goalId: string, amount: number, note?: string) {
    const res = await apiClient.post(`/goals/${goalId}/contribute`, { amount, note });
    return res.data;
  },

  async getAdviceImpact() {
    const res = await apiClient.get<AdviceImpactData>('/goals/advice-impact');
    return res.data;
  },
};
