export interface HouseholdMember {
  id: string;
  name: string;
  role: 'owner' | 'finance' | 'member';
  roleLabel: string;
  roleBadgeColor: 'warning' | 'info' | 'success';
  avatar: string;
}

export interface HouseholdProfile {
  id: string;
  name: string;
  houseType: 'apartment' | 'townhouse' | 'villa';
  houseTypeLabel: string;
  floors: number;
  location: string;
  areas: string[];
  inviteCode: string;
  members: HouseholdMember[];
}

export interface DashboardTask {
  id: string;
  title: string;
  category: 'water' | 'food' | 'bill';
  badgeType: 'wrench' | 'cart' | 'calendar';
  iconColor: string;
  bgColor: string;
  actionText?: string;
}

export const initialHousehold: HouseholdProfile = {
  id: 'hh-01',
  name: 'Nhà Mạnh',
  houseType: 'townhouse',
  houseTypeLabel: 'Nhà phố',
  floors: 2,
  location: 'Đà Nẵng',
  areas: ['Phòng khách', 'Nhà bếp', 'Phòng ngủ'],
  inviteCode: 'HAMI26',
  members: [
    {
      id: 'm1',
      name: 'Mạnh',
      role: 'owner',
      roleLabel: 'Quản lý chính',
      roleBadgeColor: 'warning',
      avatar: '👨',
    },
    {
      id: 'm2',
      name: 'Trang',
      role: 'finance',
      roleLabel: 'Quản lý chi tiêu',
      roleBadgeColor: 'info',
      avatar: '👩',
    },
    {
      id: 'm3',
      name: 'Bé An',
      role: 'member',
      roleLabel: 'Thành viên',
      roleBadgeColor: 'success',
      avatar: '👦',
    },
  ],
};

export const todayTasks: DashboardTask[] = [
  {
    id: 't1',
    title: 'Máy lọc nước cần bảo dưỡng',
    category: 'water',
    badgeType: 'wrench',
    iconColor: '#0284C7',
    bgColor: '#E0F2FE',
  },
  {
    id: 't2',
    title: 'Sữa còn 1 hộp',
    category: 'food',
    badgeType: 'cart',
    iconColor: '#2563EB',
    bgColor: '#DBEAFE',
  },
  {
    id: 't3',
    title: 'Tiền điện chưa thanh toán',
    category: 'bill',
    badgeType: 'calendar',
    iconColor: '#16A34A',
    bgColor: '#DCFCE7',
  },
];

export const monthlySpendingSummary = {
  spentFormatted: '8,4 triệu',
  spentValue: 8400000,
  projectedFormatted: '6,6 triệu',
  projectedValue: 6600000,
  totalBudgetFormatted: '15 triệu',
  totalBudgetValue: 15000000,
  aiStatusText: 'Gia đình đang đi đúng kế hoạch.',
};
