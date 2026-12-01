import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AssetItem,
  MaintenanceEvent,
  initialAssets,
  initialMaintenanceEvents,
} from '../data/assets';
import { assetService } from '../services';

export interface AssetContextType {
  assets: AssetItem[];
  maintenanceEvents: MaintenanceEvent[];
  totalAssetsCount: number;
  totalValue: number;
  addAsset: (item: Omit<AssetItem, 'id'>) => void;
  updateAsset: (id: string, updates: Partial<AssetItem>) => void;
  addMaintenanceEvent: (event: Omit<MaintenanceEvent, 'id'>) => void;
  completeMaintenanceEvent: (id: string) => void;
  logFuel: (assetId: string, amount: number, odo: number) => void;
}

const AssetContext = createContext<AssetContextType | undefined>(undefined);

export const AssetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [assets, setAssets] = useState<AssetItem[]>(initialAssets);
  const [maintenanceEvents, setMaintenanceEvents] = useState<MaintenanceEvent[]>(initialMaintenanceEvents);

  useEffect(() => {
    assetService.getAssets()
      .then((res) => {
        // Can sync assets list if available
      })
      .catch(() => {});
  }, []);

  // In the mockup: "24 tài sản • Tổng giá trị 186 triệu"
  const totalAssetsCount = 24;
  const totalValue = 186000000;

  const addAsset = (item: Omit<AssetItem, 'id'>) => {
    const newItem: AssetItem = {
      ...item,
      id: `asset-${Date.now()}`,
    };
    setAssets((prev) => [newItem, ...prev]);

    assetService.addAsset({
      name: item.name,
      category: item.category,
      location: item.location,
      purchaseDate: item.purchaseDate,
      purchasePrice: item.purchasePrice || 0,
    }).catch(() => {});
  };

  const updateAsset = (id: string, updates: Partial<AssetItem>) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  const addMaintenanceEvent = (event: Omit<MaintenanceEvent, 'id'>) => {
    const newEvent: MaintenanceEvent = {
      ...event,
      id: `m-${Date.now()}`,
    };
    setMaintenanceEvents((prev) => [newEvent, ...prev]);
  };

  const completeMaintenanceEvent = (id: string) => {
    setMaintenanceEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, isCompleted: true, dueText: 'Đã hoàn thành' } : e))
    );
    assetService.completeMaintenance(id).catch(() => {});
  };

  const logFuel = (assetId: string, amount: number, odo: number) => {
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id !== assetId || !a.vehicleData) return a;
        const newTimeline = [
          {
            id: `vtl-${Date.now()}`,
            type: 'gas' as const,
            title: `Đổ xăng (${(amount / 1000).toLocaleString('vi-VN')}k)`,
            desc: `${odo.toLocaleString('vi-VN')} km – Hôm nay`,
            isDone: true,
            date: 'Hôm nay',
          },
          ...a.vehicleData.timeline,
        ];
        return {
          ...a,
          vehicleData: {
            ...a.vehicleData,
            odo,
            remainingKm: Math.max(0, a.vehicleData.nextServiceKm - odo),
            timeline: newTimeline,
          },
        };
      })
    );

    assetService.logFuel(assetId, {
      odometer: odo,
      cost: amount,
      syncToFinance: true,
    }).catch(() => {});
  };

  return (
    <AssetContext.Provider
      value={{
        assets,
        maintenanceEvents,
        totalAssetsCount,
        totalValue,
        addAsset,
        updateAsset,
        addMaintenanceEvent,
        completeMaintenanceEvent,
        logFuel,
      }}
    >
      {children}
    </AssetContext.Provider>
  );
};

export const useAssets = (): AssetContextType => {
  const context = useContext(AssetContext);
  if (!context) {
    throw new Error('useAssets must be used within an AssetProvider');
  }
  return context;
};
