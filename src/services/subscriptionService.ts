import { apiClient } from './apiClient';

export interface SubscriptionStatusData {
  planTier: 'free' | 'pro' | 'family';
  status: 'active' | 'cancelled' | 'expired';
  billingCycle: 'monthly' | 'yearly';
  pricePaid: number;
  currentPeriodEnd: string;
  autoRenew: boolean;
}

export interface PlanFeatureComparison {
  planTier: 'free' | 'pro' | 'family';
  name: string;
  priceText: string;
  maxHouseholds: number | 'unlimited';
  maxMembers: number | 'unlimited';
  receiptScansPerMonth: number | 'unlimited';
  hasAiForecast: boolean;
  adviceInquiries: number | 'unlimited';
  maxSharedGoals: number | 'unlimited';
}

export const subscriptionService = {
  async getCurrentSubscription() {
    const res = await apiClient.get<SubscriptionStatusData>('/subscriptions/current');
    return res.data;
  },

  async verifyStoreReceipt(planTier: 'pro' | 'family', billingCycle: 'monthly' | 'yearly', receiptData: string, store: string = 'apple_app_store') {
    const res = await apiClient.post<SubscriptionStatusData>('/subscriptions/verify-store-receipt', {
      planTier,
      billingCycle,
      receiptData,
      store,
    });
    return res.data;
  },

  async cancelSubscription() {
    const res = await apiClient.post('/subscriptions/cancel');
    return res.data;
  },

  async getInvoices() {
    const res = await apiClient.get<any[]>('/subscriptions/invoices');
    return res.data;
  },
};
