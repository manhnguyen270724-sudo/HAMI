import { apiClient } from './apiClient';

export interface AdviceSessionData {
  id: string;
  title: string;
  sessionType: 'chat' | 'purchase_advice' | 'voice';
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface AdviceMessageData {
  id: string;
  sessionId: string;
  senderType: 'user' | 'hami' | 'system';
  content: string;
  audioUrl?: string;
  createdAt: string;
}

export interface PurchaseAdviceInput {
  itemName: string;
  estimatedPrice: number;
  urgencyLevel: 'need_now' | 'can_wait' | 'considering';
  reason?: string;
}

export interface AdviceResultData {
  recommendation: 'buy' | 'dont_buy' | 'wait_sale' | 'buy_used';
  confidence: number;
  verdictText: string;
  reasoning: string;
  evidences: {
    title: string;
    description: string;
    icon: string;
  }[];
  proposedAction?: {
    approvalId: string;
    actionType: string;
    title: string;
    details: string;
  };
}

export const askHamiService = {
  async createSession(sessionType: 'chat' | 'purchase_advice' | 'voice' = 'chat') {
    const res = await apiClient.post<AdviceSessionData>('/ask-hami/sessions', { sessionType });
    return res.data;
  },

  async sendMessage(sessionId: string, content: string, audioUrl?: string) {
    const res = await apiClient.post<AdviceMessageData>(`/ask-hami/sessions/${sessionId}/messages`, {
      content,
      audioUrl,
    });
    return res.data;
  },

  async requestPurchaseAdvice(data: PurchaseAdviceInput) {
    const res = await apiClient.post<{ sessionId: string }>('/ask-hami/purchase-advice', data);
    return res.data;
  },

  async getAnalysisProgress(sessionId: string) {
    const res = await apiClient.get<{ step: number; stepName: string; isComplete: boolean }>(
      `/ask-hami/sessions/${sessionId}/analysis-progress`
    );
    return res.data;
  },

  async getAdviceResult(sessionId: string) {
    const res = await apiClient.get<AdviceResultData>(`/ask-hami/sessions/${sessionId}/result`);
    return res.data;
  },

  async decideActionApproval(approvalId: string, decision: 'approved' | 'rejected') {
    const res = await apiClient.post(`/ask-hami/action-approvals/${approvalId}/decide`, { decision });
    return res.data;
  },
};
