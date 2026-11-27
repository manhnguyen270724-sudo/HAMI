export interface ChatMessage {
  id: string;
  sender: 'user' | 'hami';
  text: string;
  time: string;
  tags?: string[];
  link?: {
    text: string;
    route: string;
  };
}

export interface PurchaseAdviceData {
  productName: string;
  price: number;
  purpose: string;
  timing: string;
  installment: boolean;
  status: 'analyzing' | 'completed';
  recommendation: 'postpone' | 'buy_now' | 'consider';
  recommendationTitle: string;
  recommendationSub: string;
  remainingBudget: string;
  unpaidBills: string;
  existingItemStatus: string;
  confidencePercent: number;
  evidence: {
    budgetMonth: string;
    essentialExpense: string;
    existingItem: string;
    missingInfo: string;
  };
  actionPlan: {
    title: string;
    targetBudget: string;
    trackingProduct: string;
    remindDate: string;
    hamiWillDo: string[];
    hamiWontDo: string[];
  };
}

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'user',
    text: 'Nhà còn bao nhiêu sữa?',
    time: '08:30',
  },
  {
    id: 'm2',
    sender: 'hami',
    text: 'Hiện còn 3 hộp trong tủ lạnh. Một hộp hết hạn ngày 15/11.',
    time: '08:30',
    tags: ['Kho nhà', 'Cập nhật hôm nay'],
  },
  {
    id: 'm3',
    sender: 'user',
    text: 'Có cần mua thêm không?',
    time: '08:31',
  },
  {
    id: 'm4',
    sender: 'hami',
    text: 'Với mức dùng gần đây, gia đình chưa cần mua thêm trong 4 ngày tới.',
    time: '08:31',
    link: {
      text: 'Xem cách HAMI tính',
      route: '/ask-hami/evidence-confidence',
    },
  },
];

export const defaultAdviceData: PurchaseAdviceData = {
  productName: 'TV 55 inch',
  price: 15000000,
  purpose: 'Thay TV phòng khách',
  timing: 'Tháng này',
  installment: false,
  status: 'completed',
  recommendation: 'postpone',
  recommendationTitle: 'Nên hoãn sang tháng sau',
  recommendationSub: 'Sau chi phí thiết yếu, gia đình dự kiến còn 6,6 triệu. TV hiện tại vẫn hoạt động tốt.',
  remainingBudget: '6,6 triệu',
  unpaidBills: 'Điện và học phí',
  existingItemStatus: 'Hoạt động tốt',
  confidencePercent: 86,
  evidence: {
    budgetMonth: 'Cập nhật hôm nay',
    essentialExpense: 'Dự báo từ 6 tháng',
    existingItem: 'Cập nhật 02/11',
    missingInfo: 'Tình trạng thực tế của TV',
  },
  actionPlan: {
    title: 'Hoãn mua TV đến tháng 12',
    targetBudget: '12 triệu',
    trackingProduct: 'TV 55 inch',
    remindDate: '01/12/2026',
    hamiWillDo: ['Tạo mục tiêu tiết kiệm', 'Tạo lời nhắc'],
    hamiWontDo: ['Không tự đặt hàng', 'Không tự thanh toán'],
  },
};
