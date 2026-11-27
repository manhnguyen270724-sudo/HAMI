import React, { createContext, useContext, useState } from 'react';

export type PlanType = 'free' | 'pro' | 'family';

export interface SubscriptionContextType {
  currentPlan: PlanType;
  renewalDate: string;
  isActive: boolean;
  upgradePlan: (plan: PlanType) => void;
  cancelSubscription: () => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPlan, setCurrentPlan] = useState<PlanType>('pro');
  const [renewalDate, setRenewalDate] = useState('20/12/2026');
  const [isActive, setIsActive] = useState(true);

  const upgradePlan = (plan: PlanType) => {
    setCurrentPlan(plan);
    setIsActive(true);
    setRenewalDate('20/12/2026');
  };

  const cancelSubscription = () => {
    setIsActive(false);
  };

  return (
    <SubscriptionContext.Provider
      value={{
        currentPlan,
        renewalDate,
        isActive,
        upgradePlan,
        cancelSubscription,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = (): SubscriptionContextType => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
