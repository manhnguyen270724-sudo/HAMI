export type NotificationCategory = 'all' | 'financial' | 'inventory' | 'family';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'financial' | 'inventory' | 'family';
  timestamp: string;
  timeAgo: string;
  isRead: boolean;
  route?: string;
  badgeLabel?: string;
  priority?: 'high' | 'normal';
}

export interface NotificationSettings {
  overspendingAlert: boolean;
  foodExpiryReminder: boolean;
  deviceMaintenance: boolean;
  sharedGoalUpdate: boolean;
  aiInsights: boolean;
  quietHours: boolean;
}

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Cảnh báo chi tiêu tháng 11',
    message: 'Chi tiêu tháng này cao hơn dự báo 18% (+2,2 triệu). Nhóm Mua sắm và Ăn uống đang vượt định mức.',
    category: 'financial',
    timestamp: '2026-11-21T02:15:00Z',
    timeAgo: '15 phút trước',
    isRead: false,
    route: '/finance/overspending-alert',
    badgeLabel: 'Tài chính',
    priority: 'high',
  },
  {
    id: 'notif-2',
    title: 'Lịch bảo trì máy lạnh phòng khách',
    message: 'Còn 12 ngày đến hạn bảo trì và vệ sinh định kỳ máy lạnh Daikin phòng khách.',
    category: 'inventory',
    timestamp: '2026-11-20T19:30:00Z',
    timeAgo: '2 giờ trước',
    isRead: false,
    route: '/assets/maintenance',
    badgeLabel: 'Thiết bị',
    priority: 'normal',
  },
  {
    id: 'notif-3',
    title: 'Thực phẩm sắp hết hạn trong tủ lạnh',
    message: 'Sữa tươi thanh trùng Ba Vì và Trứng gà ta sẽ hết hạn trong 2 ngày tới. Hãy ưu tiên dùng sớm!',
    category: 'inventory',
    timestamp: '2026-11-20T14:00:00Z',
    timeAgo: 'Hôm qua',
    isRead: false,
    route: '/(tabs)/inventory',
    badgeLabel: 'Kho nhà',
    priority: 'high',
  },
  {
    id: 'notif-4',
    title: 'Đóng góp mục tiêu Quỹ học tập',
    message: 'Bố Mạnh vừa nộp thêm 1.000.000đ vào Quỹ học tập cho bé. Tiến độ quỹ đạt 60%!',
    category: 'family',
    timestamp: '2026-11-19T10:20:00Z',
    timeAgo: '2 ngày trước',
    isRead: true,
    route: '/finance/goal-detail',
    badgeLabel: 'Mục tiêu',
    priority: 'normal',
  },
  {
    id: 'notif-5',
    title: 'Nhắc bảo dưỡng xe Toyota Vios',
    message: 'Xe còn 620 km đến mốc 40.000 km. Hãy lên lịch hẹn bảo dưỡng chính hãng sớm.',
    category: 'inventory',
    timestamp: '2026-11-18T08:00:00Z',
    timeAgo: '3 ngày trước',
    isRead: true,
    route: '/assets/vehicle',
    badgeLabel: 'Xe cộ',
    priority: 'normal',
  },
  {
    id: 'notif-6',
    title: 'Kịch bản tiết kiệm tháng 12',
    message: 'HAMI đã xây dựng kịch bản tối ưu chi tiêu tháng 12, giúp gia đình tiết kiệm thêm 1,3 triệu.',
    category: 'financial',
    timestamp: '2026-11-17T16:45:00Z',
    timeAgo: '4 ngày trước',
    isRead: true,
    route: '/finance/savings-scenarios',
    badgeLabel: 'HAMI AI',
    priority: 'normal',
  },
];

export const defaultNotificationSettings: NotificationSettings = {
  overspendingAlert: true,
  foodExpiryReminder: true,
  deviceMaintenance: true,
  sharedGoalUpdate: true,
  aiInsights: true,
  quietHours: false,
};
