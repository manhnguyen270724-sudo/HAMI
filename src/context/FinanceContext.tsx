import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Transaction,
  SharedGoal,
  SpecialEvent,
  initialTransactions,
  initialGoals,
} from '../data/finance';
import { financeService, goalsService } from '../services';

export interface FinanceContextType {
  transactions: Transaction[];
  goals: SharedGoal[];
  totalIncome: number;
  totalExpense: number;
  remainingActual: number;
  essentialRemaining: number;
  usableAmount: number;
  selectedScenario: 'shopping' | 'dining' | 'both';
  specialEvents: SpecialEvent[];
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  contributeToGoal: (goalId: string, memberName: string, amount: number) => void;
  setSelectedScenario: (sc: 'shopping' | 'dining' | 'both') => void;
  addSpecialEvent: (ev: Omit<SpecialEvent, 'id'>) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [goals, setGoals] = useState<SharedGoal[]>(initialGoals);
  const [selectedScenario, setSelectedScenario] = useState<'shopping' | 'dining' | 'both'>('shopping');
  const [specialEvents, setSpecialEvents] = useState<SpecialEvent[]>([
    {
      id: 'ev-1',
      title: 'Khai trường',
      date: '20/11/2026',
      budget: 2000000,
      tags: ['Sách vở', 'Quần áo', 'Học phí'],
      impactAmount: 1800000,
      remainingProjected: 5700000,
      isYearly: true,
    },
  ]);

  useEffect(() => {
    financeService.getOverview()
      .then((_res) => {
        // Can sync live account balance if available
      })
      .catch(() => {});
  }, []);

  const totalIncome = 30000000;
  const extraSpend = transactions
    .slice(initialTransactions.length)
    .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0);
  const totalExpense = 15400000 + extraSpend;
  const remainingActual = totalIncome - totalExpense;
  const essentialRemaining = 8000000;
  const usableAmount = Math.max(0, remainingActual - essentialRemaining);

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
    };
    setTransactions((prev) => [newTx, ...prev]);

    financeService.addTransaction({
      category: tx.category,
      type: tx.type,
      title: tx.title,
      amount: tx.amount,
      date: new Date().toISOString().split('T')[0],
      status: 'completed',
    }).catch(() => {});
  };

  const contributeToGoal = (goalId: string, memberName: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const newCurrent = g.currentAmount + amount;
        const newHistory = [
          {
            id: `h-${Date.now()}`,
            timeAgo: 'Vừa xong',
            text: `${memberName} đã góp ${(amount / 1000000).toLocaleString('vi-VN')} triệu`,
          },
          ...g.history,
        ];
        return {
          ...g,
          currentAmount: newCurrent,
          history: newHistory,
        };
      })
    );

    goalsService.contributeToGoal(goalId, amount, `${memberName} đóng góp`).catch(() => {});
  };

  const addSpecialEvent = (ev: Omit<SpecialEvent, 'id'>) => {
    const newEv: SpecialEvent = {
      ...ev,
      id: `ev-${Date.now()}`,
    };
    setSpecialEvents((prev) => [newEv, ...prev]);
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        goals,
        totalIncome,
        totalExpense,
        remainingActual,
        essentialRemaining,
        usableAmount,
        selectedScenario,
        specialEvents,
        addTransaction,
        contributeToGoal,
        setSelectedScenario,
        addSpecialEvent,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = (): FinanceContextType => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
