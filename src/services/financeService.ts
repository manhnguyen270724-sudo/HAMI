import { apiClient } from './apiClient';

export interface FinanceOverviewData {
  actualBalance: number;
  availableBalance: number;
  monthlySpent: number;
  monthlyBudget: number;
  remainingDaysInMonth: number;
}

export interface TransactionData {
  id: string;
  title: string;
  category: string;
  amount: number;
  type: 'expense' | 'income' | 'transfer';
  date: string;
  status: 'completed' | 'pending' | 'recurring';
  member?: string;
  note?: string;
}

export interface SpendingCategoryData {
  id: string;
  name: string;
  icon: string;
  color: string;
  spent: number;
  budget: number;
  percentage: number;
}

export interface NextMonthForecastData {
  monthYear: string;
  baselinePredictedAmount: number;
  bufferAmount: number;
  totalForecast: number;
  historicalAverage: number;
  categoryBreakdown: Record<string, number>;
}

export interface AnomalyAlertData {
  id: string;
  alertType: string;
  title: string;
  content: string;
  detectedAmount: number;
  isResolved: boolean;
}

export const financeService = {
  async getOverview() {
    const res = await apiClient.get<FinanceOverviewData>('/finance/overview');
    return res.data;
  },

  async getTransactions(status?: 'completed' | 'pending' | 'recurring') {
    const endpoint = status ? `/finance/transactions?status=${status}` : '/finance/transactions';
    const res = await apiClient.get<TransactionData[]>(endpoint);
    return res.data;
  },

  async addTransaction(data: Omit<TransactionData, 'id'>) {
    const res = await apiClient.post<TransactionData>('/finance/transactions', data);
    return res.data;
  },

  async getCategories() {
    const res = await apiClient.get<SpendingCategoryData[]>('/finance/categories');
    return res.data;
  },

  async getNextMonthForecast() {
    const res = await apiClient.get<NextMonthForecastData>('/finance/next-month-forecast');
    return res.data;
  },

  async getAnomalies() {
    const res = await apiClient.get<AnomalyAlertData[]>('/finance/anomalies');
    return res.data;
  },

  async acknowledgeAnomaly(id: string) {
    const res = await apiClient.post(`/finance/anomalies/${id}/acknowledge`);
    return res.data;
  },

  async getSpecialEvents() {
    const res = await apiClient.get<any[]>('/finance/special-events');
    return res.data;
  },

  async simulateSavingsScenario(cutCategoryId: string, cutPercentage: number) {
    const res = await apiClient.post<{ monthlySavingAmount: number }>('/finance/savings-scenarios/simulate', {
      cutCategoryId,
      cutPercentage,
    });
    return res.data;
  },
};
