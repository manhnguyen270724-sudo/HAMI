export type AssetCategory = 'electrical' | 'furniture' | 'vehicle';

export interface VehicleTimelineItem {
  id: string;
  type: 'oil' | 'gas' | 'maintenance';
  title: string;
  desc: string;
  isDone: boolean;
  date?: string;
}

export interface VehicleData {
  plateNumber: string;
  odo: number;
  nextServiceKm: number;
  remainingKm: number;
  registrationDate: string;
  insuranceDate: string;
  timeline: VehicleTimelineItem[];
}

export interface RepairOrReplaceData {
  yearsUsed: number;
  warrantyStatus: string;
  repairCost: number;
  replaceCost: number;
  powerWastePercent: number;
  aiRecommendation: 'replace' | 'repair';
  aiReason: string;
  confidence: number;
}

export interface AssetItem {
  id: string;
  name: string;
  category: AssetCategory;
  categoryLabel: string;
  location: string;
  model?: string;
  purchaseDate?: string;
  purchasePrice?: number;
  status: 'good' | 'maintenance_soon' | 'need_repair';
  statusText: string;
  daysUntilMaintenance?: number;
  maintenanceTask?: string;
  warrantyStatus?: string;
  yearsUsed?: number;
  imageThumbnail?: string;
  documents?: { name: string; type: string }[];
  vehicleData?: VehicleData;
  repairData?: RepairOrReplaceData;
}

export interface MaintenanceEvent {
  id: string;
  assetName: string;
  task: string;
  dueText: string;
  daysRemaining?: number;
  kmRemaining?: number;
  isCompleted: boolean;
  dateText?: string;
}

export const initialAssets: AssetItem[] = [
  {
    id: 'asset-1',
    name: 'Máy lạnh phòng khách',
    category: 'electrical',
    categoryLabel: 'Đồ điện',
    location: 'Phòng khách',
    model: 'Daikin FTKA35',
    purchaseDate: '10/04/2021',
    purchasePrice: 12500000,
    status: 'maintenance_soon',
    statusText: 'Sắp đến lịch bảo trì (Sau 15 ngày)',
    daysUntilMaintenance: 15,
    maintenanceTask: 'Vệ sinh định kỳ',
    yearsUsed: 3,
    warrantyStatus: 'Bảo hành còn 1 năm',
    documents: [
      { name: 'Hóa đơn Điện máy Xanh', type: 'PDF' },
      { name: 'Phiếu bảo hành chính hãng', type: 'Ảnh' },
      { name: 'Sách HDSD Daikin FTKA35', type: 'PDF' },
    ],
  },
  {
    id: 'asset-2',
    name: 'Tủ lạnh Samsung',
    category: 'electrical',
    categoryLabel: 'Đồ điện',
    location: 'Nhà bếp',
    model: 'RB30N4190B1',
    purchaseDate: '15/07/2023',
    purchasePrice: 14900000,
    status: 'good',
    statusText: 'Đang sử dụng tốt',
    daysUntilMaintenance: 12,
    maintenanceTask: 'Vệ sinh dàn lạnh sau 12 ngày',
    yearsUsed: 3,
    warrantyStatus: 'Bảo hành còn 8 tháng',
    documents: [
      { name: 'Hóa đơn mua hàng', type: 'PDF' },
      { name: 'Phiếu bảo hành điện tử', type: 'Ảnh' },
      { name: 'Hướng dẫn sử dụng', type: 'PDF' },
    ],
  },
  {
    id: 'asset-3',
    name: 'Máy giặt Electrolux',
    category: 'electrical',
    categoryLabel: 'Đồ điện',
    location: 'Phòng giặt',
    model: 'EWF8025DGWA',
    purchaseDate: '12/03/2018',
    purchasePrice: 9200000,
    status: 'need_repair',
    statusText: 'Sắp đến lịch bảo trì (Sau 30 ngày)',
    daysUntilMaintenance: 30,
    maintenanceTask: 'Vệ sinh lồng giặt',
    yearsUsed: 8,
    warrantyStatus: 'Bảo hành đã hết',
    repairData: {
      yearsUsed: 8,
      warrantyStatus: 'Bảo hành đã hết',
      repairCost: 3200000,
      replaceCost: 8500000,
      powerWastePercent: 28,
      aiRecommendation: 'replace',
      aiReason: 'Chi phí sửa bằng 38% giá máy mới, thiết bị đã gần hết vòng đời.',
      confidence: 84,
    },
    documents: [
      { name: 'Hóa đơn bảo hành cũ', type: 'Ảnh' },
    ],
  },
  {
    id: 'asset-4',
    name: 'Toyota Vios 2021',
    category: 'vehicle',
    categoryLabel: 'Xe',
    location: 'Gara',
    model: 'Toyota Vios 1.5G CVT',
    purchaseDate: '20/05/2021',
    purchasePrice: 580000000,
    status: 'maintenance_soon',
    statusText: 'Còn 620 km đến kỳ bảo dưỡng',
    vehicleData: {
      plateNumber: '30H-868.99',
      odo: 39380,
      nextServiceKm: 40000,
      remainingKm: 620,
      registrationDate: '18/03/2027',
      insuranceDate: '30/06/2027',
      timeline: [
        {
          id: 'vtl-1',
          type: 'oil',
          title: 'Thay dầu động cơ',
          desc: '38.000 km',
          isDone: true,
          date: '10/10/2026',
        },
        {
          id: 'vtl-2',
          type: 'gas',
          title: 'Đổ xăng A95',
          desc: '850.000đ – 28/10',
          isDone: true,
          date: '28/10/2026',
        },
        {
          id: 'vtl-3',
          type: 'maintenance',
          title: 'Bảo dưỡng định kỳ cấp lớn',
          desc: '40.000 km',
          isDone: false,
        },
      ],
    },
  },
  {
    id: 'asset-5',
    name: 'Sofa góc da phòng khách',
    category: 'furniture',
    categoryLabel: 'Nội thất',
    location: 'Phòng khách',
    model: 'Sofa Ý Zago',
    purchaseDate: '15/01/2022',
    purchasePrice: 28000000,
    status: 'good',
    statusText: 'Đang sử dụng tốt',
    yearsUsed: 4,
    warrantyStatus: 'Bảo hành khung 5 năm',
  },
  {
    id: 'asset-6',
    name: 'Bộ bàn ăn gỗ sồi 6 ghế',
    category: 'furniture',
    categoryLabel: 'Nội thất',
    location: 'Phòng ăn',
    model: 'Gỗ sồi Nga tự nhiên',
    purchaseDate: '20/01/2022',
    purchasePrice: 16500000,
    status: 'good',
    statusText: 'Đang sử dụng tốt',
    yearsUsed: 4,
  },
  {
    id: 'asset-7',
    name: 'Máy lọc nước Karofi',
    category: 'electrical',
    categoryLabel: 'Đồ điện',
    location: 'Nhà bếp',
    model: 'Optimus Plus O-P1310',
    purchaseDate: '10/06/2022',
    purchasePrice: 6800000,
    status: 'maintenance_soon',
    statusText: 'Còn 20 ngày thay lõi số 1',
    daysUntilMaintenance: 20,
    maintenanceTask: 'Thay lõi số 1',
  },
  {
    id: 'asset-8',
    name: 'Xe máy Honda Vision 2022',
    category: 'vehicle',
    categoryLabel: 'Xe',
    location: 'Sân trước',
    model: 'Honda Vision Cao Cấp',
    purchaseDate: '18/08/2022',
    purchasePrice: 38500000,
    status: 'good',
    statusText: 'Đang sử dụng tốt',
  },
];

export const initialMaintenanceEvents: MaintenanceEvent[] = [
  {
    id: 'm-1',
    assetName: 'Máy lạnh phòng khách',
    task: 'Vệ sinh định kỳ',
    dueText: 'Còn 12 ngày',
    daysRemaining: 12,
    isCompleted: false,
  },
  {
    id: 'm-2',
    assetName: 'Máy lọc nước',
    task: 'Thay lõi số 1',
    dueText: 'Còn 20 ngày',
    daysRemaining: 20,
    isCompleted: false,
  },
  {
    id: 'm-3',
    assetName: 'Toyota Vios',
    task: 'Bảo dưỡng 40.000 km',
    dueText: 'Còn 620 km',
    kmRemaining: 620,
    isCompleted: false,
  },
  {
    id: 'm-4',
    assetName: 'Máy giặt',
    task: 'Vệ sinh lồng giặt',
    dueText: 'Đã hoàn thành',
    isCompleted: true,
    dateText: '10/11/2026',
  },
];
