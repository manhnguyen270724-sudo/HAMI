export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'expense' | 'income';
  category: 'essential' | 'shopping' | 'home' | 'food' | 'transport' | 'other';
  categoryLabel: string;
  date: string;
  dateGroup: 'Hôm nay' | '08/11' | '05/11' | 'Trước đó';
  addedBy: string;
  hasReceipt?: boolean;
}

export interface SharedGoal {
  id: string;
  title: string;
  currentAmount: number;
  targetAmount: number;
  deadline: string;
  imageThumbnail: 'education' | 'emergency' | 'travel';
  monthlyPlan: number;
  contributions: {
    memberName: string;
    amount: number;
    percent: number;
    avatar: string;
  }[];
  history: {
    id: string;
    timeAgo: string;
    text: string;
  }[];
}

export interface SpecialEvent {
  id: string;
  title: string;
  date: string;
  budget: number;
  tags: string[];
  impactAmount: number;
  remainingProjected: number;
  isYearly: boolean;
}

export const initialTransactions: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Siêu thị WinMart',
    amount: 402000,
    type: 'expense',
    category: 'essential',
    categoryLabel: 'Thiết yếu',
    date: '10/11/2026',
    dateGroup: 'Hôm nay',
    addedBy: 'Trang',
    hasReceipt: true,
  },
  {
    id: 'tx-2',
    title: 'Tiền điện EVN',
    amount: 1250000,
    type: 'expense',
    category: 'home',
    categoryLabel: 'Nhà cửa',
    date: '10/11/2026',
    dateGroup: 'Hôm nay',
    addedBy: 'Mạnh',
    hasReceipt: true,
  },
  {
    id: 'tx-3',
    title: 'Đổ xăng Petrolimex',
    amount: 850000,
    type: 'expense',
    category: 'transport',
    categoryLabel: 'Đi lại',
    date: '08/11/2026',
    dateGroup: '08/11',
    addedBy: 'Mạnh',
  },
  {
    id: 'tx-4',
    title: 'Sách phát triển cho bé',
    amount: 320000,
    type: 'expense',
    category: 'shopping',
    categoryLabel: 'Mua sắm',
    date: '08/11/2026',
    dateGroup: '08/11',
    addedBy: 'Mạnh',
  },
  {
    id: 'tx-5',
    title: 'Bảo dưỡng máy lọc nước',
    amount: 450000,
    type: 'expense',
    category: 'home',
    categoryLabel: 'Nhà cửa',
    date: '05/11/2026',
    dateGroup: '05/11',
    addedBy: 'Mạnh',
    hasReceipt: true,
  },
];

export const initialGoals: SharedGoal[] = [
  {
    id: 'goal-edu',
    title: 'Quỹ học tập cho bé',
    currentAmount: 18000000,
    targetAmount: 30000000,
    deadline: '30/04/2027',
    imageThumbnail: 'education',
    monthlyPlan: 2000000,
    contributions: [
      { memberName: 'Mạnh', amount: 10000000, percent: 33, avatar: '👨' },
      { memberName: 'Trang', amount: 7000000, percent: 23, avatar: '👩' },
      { memberName: 'Quỹ chung', amount: 1000000, percent: 3, avatar: '💰' },
    ],
    history: [
      { id: 'h1', timeAgo: 'Hôm qua', text: 'Mạnh đã góp 2 triệu' },
      { id: 'h2', timeAgo: '3 ngày trước', text: 'Trang đã góp 1 triệu' },
      { id: 'h3', timeAgo: '5 ngày trước', text: 'Quỹ chung đã góp 500.000đ' },
    ],
  },
  {
    id: 'goal-emergency',
    title: 'Quỹ dự phòng khẩn cấp',
    currentAmount: 12000000,
    targetAmount: 20000000,
    deadline: '31/12/2026',
    imageThumbnail: 'emergency',
    monthlyPlan: 1500000,
    contributions: [
      { memberName: 'Mạnh', amount: 7000000, percent: 35, avatar: '👨' },
      { memberName: 'Trang', amount: 5000000, percent: 25, avatar: '👩' },
    ],
    history: [
      { id: 'h4', timeAgo: 'Tuần trước', text: 'Trang đã góp 2 triệu' },
    ],
  },
  {
    id: 'goal-travel',
    title: 'Du lịch hè cả nhà',
    currentAmount: 12000000,
    targetAmount: 25000000,
    deadline: '15/08/2027',
    imageThumbnail: 'travel',
    monthlyPlan: 1000000,
    contributions: [
      { memberName: 'Mạnh', amount: 6000000, percent: 24, avatar: '👨' },
      { memberName: 'Trang', amount: 6000000, percent: 24, avatar: '👩' },
    ],
    history: [
      { id: 'h5', timeAgo: '2 tuần trước', text: 'Mạnh đã góp 1,5 triệu' },
    ],
  },
];
