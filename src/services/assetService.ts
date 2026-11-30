import { apiClient } from './apiClient';

export interface AssetData {
  id: string;
  name: string;
  category: string;
  location: string;
  modelNumber?: string;
  purchaseDate?: string;
  purchasePrice: number;
  warrantyExpiry?: string;
  status: 'good' | 'maintenance_due' | 'repairing' | 'broken';
  imageUrl?: string;
}

export interface MaintenanceScheduleItem {
  id: string;
  assetId: string;
  assetName: string;
  taskName: string;
  daysRemaining: number;
  kmRemaining?: number;
  estimatedCost: number;
  isCompleted: boolean;
}

export interface VehicleData {
  id: string;
  name: string;
  licensePlate: string;
  currentOdometer: number;
  nextMaintenanceKm: number;
  kmToNextMaintenance: number;
  registrationExpiry: string;
  insuranceExpiry: string;
  recentLogs?: {
    id: string;
    type: 'fuel' | 'oil' | 'maintenance';
    title: string;
    date: string;
    cost?: number;
    odometer: number;
  }[];
}

export interface RepairReplaceResult {
  yearsUsed: number;
  estimatedRepairCost: number;
  newReplacementCost: number;
  powerExcessPercent: number;
  recommendation: 'repair' | 'replace';
  confidence: number;
  summary: string;
}

export const assetService = {
  async getAssets() {
    const res = await apiClient.get<{ totalAssets: number; totalValue: number; assets: AssetData[] }>('/assets');
    return res.data;
  },

  async getAssetDetail(id: string) {
    const res = await apiClient.get<AssetData>(`/assets/${id}`);
    return res.data;
  },

  async addAsset(data: Omit<AssetData, 'id' | 'status'>) {
    const res = await apiClient.post<AssetData>('/assets', data);
    return res.data;
  },

  async getMaintenanceSchedules() {
    const res = await apiClient.get<MaintenanceScheduleItem[]>('/assets/maintenance/schedules');
    return res.data;
  },

  async completeMaintenance(scheduleId: string) {
    const res = await apiClient.post(`/assets/maintenance/${scheduleId}/complete`);
    return res.data;
  },

  async getVehicle(id: string = 'v1') {
    const res = await apiClient.get<VehicleData>(`/vehicles/${id}`);
    return res.data;
  },

  async logFuel(vehicleId: string, data: { odometer: number; cost: number; volumeLiters?: number; syncToFinance: boolean }) {
    const res = await apiClient.post(`/vehicles/${vehicleId}/fuel-logs`, data);
    return res.data;
  },

  async evaluateRepairOrReplace(assetId: string) {
    const res = await apiClient.post<RepairReplaceResult>(`/assets/${assetId}/repair-or-replace`);
    return res.data;
  },
};
