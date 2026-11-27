import React, { createContext, useContext, useState } from 'react';
export type { InventoryItem, InventoryCategory, InventoryStats } from '../data/inventory';
import {
  InventoryItem,
  InventoryCategory,
  InventoryStats,
  initialInventoryItems,
} from '../data/inventory';

export interface InventoryContextType {
  items: InventoryItem[];
  stats: InventoryStats;
  addItem: (item: Omit<InventoryItem, 'id'>) => void;
  addMultipleItems: (newItems: Omit<InventoryItem, 'id'>[]) => void;
  updateItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteItem: (id: string) => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<InventoryItem[]>(initialInventoryItems);

  const addItem = (item: Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    setItems((prev) => [newItem, ...prev]);
  };

  const addMultipleItems = (newItems: Omit<InventoryItem, 'id'>[]) => {
    const created: InventoryItem[] = newItems.map((item, idx) => ({
      ...item,
      id: `inv-${Date.now()}-${idx}`,
    }));
    setItems((prev) => [...created, ...prev]);
  };

  const updateItem = (id: string, updates: Partial<InventoryItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Compute dynamic reactive stats from actual items array
  const foodCount = items.filter((i) => i.category === 'food').length;
  const suppliesCount = items.filter((i) => i.category === 'supplies').length;
  const devicesCount = items.filter((i) => i.category === 'devices').length;
  const vehiclesCount = items.filter((i) => i.category === 'vehicles').length;
  const expiringSoonCount = items.filter((i) => i.isExpiringSoon).length;
  const lowStockCount = items.filter((i) => i.isLowStock).length;

  const stats: InventoryStats = {
    foodCount,
    suppliesCount,
    devicesCount,
    vehiclesCount,
    expiringSoonCount,
    lowStockCount,
    maintenanceCount: items.filter((i) => i.notes && i.notes.includes('Bảo dưỡng')).length || 1,
    updatedPercent: Math.min(100, Math.round((items.length / 55) * 85)),
  };

  return (
    <InventoryContext.Provider
      value={{
        items,
        stats,
        addItem,
        addMultipleItems,
        updateItem,
        deleteItem,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = (): InventoryContextType => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
