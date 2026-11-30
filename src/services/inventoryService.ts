import { apiClient } from './apiClient';

export interface InventoryItemData {
  id: string;
  name: string;
  category: string;
  location: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  minThreshold: number;
  expiryDate?: string;
  status: 'good' | 'low' | 'expiring_soon' | 'expired';
}

export interface InventoryOverviewResponse {
  totalItems: number;
  updatedPercentage: number;
  items: InventoryItemData[];
}

export interface ReceiptDetectedItem {
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  matchedInventoryId?: string | null;
}

export interface ReceiptOcrResult {
  receiptId: string;
  merchantName: string;
  invoiceDate: string;
  totalAmount: number;
  detectedItems: ReceiptDetectedItem[];
}

export const inventoryService = {
  async getItems(params?: { categoryId?: string; status?: string; search?: string }) {
    let endpoint = '/inventory/items';
    const query = new URLSearchParams();
    if (params?.categoryId) query.append('categoryId', params.categoryId);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    const queryString = query.toString();
    if (queryString) endpoint += `?${queryString}`;

    const res = await apiClient.get<InventoryOverviewResponse>(endpoint);
    return res.data;
  },

  async addItem(data: Omit<InventoryItemData, 'id' | 'status'>) {
    const res = await apiClient.post<InventoryItemData>('/inventory/items', data);
    return res.data;
  },

  async updateQuantity(id: string, quantity: number) {
    const res = await apiClient.patch<InventoryItemData>(`/inventory/items/${id}/quantity`, { quantity });
    return res.data;
  },

  async deleteItem(id: string) {
    const res = await apiClient.delete(`/inventory/items/${id}`);
    return res.data;
  },

  async uploadReceipt(formData: FormData) {
    const res = await apiClient.upload<ReceiptOcrResult>('/inventory/receipt-ocr', formData);
    return res.data;
  },

  async confirmReceipt(receiptId: string, items: ReceiptDetectedItem[], syncToFinance: boolean = true) {
    const res = await apiClient.post(`/inventory/receipt-ocr/${receiptId}/confirm`, {
      items,
      syncToFinance,
    });
    return res.data;
  },

  async lookupBarcode(barcode: string) {
    const res = await apiClient.get<Partial<InventoryItemData>>(`/inventory/barcode/${barcode}`);
    return res.data;
  },

  async parseVoice(transcript: string) {
    const res = await apiClient.post<{ detectedItems: Partial<InventoryItemData>[] }>('/inventory/voice-parse', {
      transcript,
    });
    return res.data;
  },
};
