import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscriptionService } from '../services';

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

  useEffect(() => {
    subscriptionService.getCurrentSubscription()
      .then((data) => {
        if (data && data.planTier) {
          setCurrentPlan(data.planTier);
          setIsActive(data.status === 'active');
        }
      })
      .catch(() => {});
  }, []);

  const upgradePlan = (plan: PlanType) => {
    setCurrentPlan(plan);
    setIsActive(true);
    setRenewalDate('20/12/2026');
    if (plan !== 'free') {
      subscriptionService.verifyStoreReceipt(plan, 'monthly', `receipt_mock_${plan}`).catch(() => {});
    }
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
