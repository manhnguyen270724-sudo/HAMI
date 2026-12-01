import React, { createContext, useContext, useState } from 'react';
import {
  ChatMessage,
  PurchaseAdviceData,
  initialChatMessages,
  defaultAdviceData,
} from '../data/askHami';
import { askHamiService } from '../services';

export interface AskHamiContextType {
  messages: ChatMessage[];
  adviceData: PurchaseAdviceData;
  clarificationAnswer: string;
  isPlanApproved: boolean;
  sendMessage: (text: string) => void;
  updateAdviceInput: (updates: Partial<PurchaseAdviceData>) => void;
  setClarificationAnswer: (ans: string) => void;
  approvePlan: () => void;
}

const AskHamiContext = createContext<AskHamiContextType | undefined>(undefined);

export const AskHamiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId] = useState<string>('session-default');
  const [messages, setMessages] = useState<ChatMessage[]>(initialChatMessages);
  const [adviceData, setAdviceData] = useState<PurchaseAdviceData>(defaultAdviceData);
  const [clarificationAnswer, setClarificationAnswer] = useState<string>('Muốn màn hình lớn hơn');
  const [isPlanApproved, setIsPlanApproved] = useState<boolean>(false);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);

    // Send to backend service with graceful local fallback
    askHamiService.sendMessage(sessionId, text.trim())
      .then((data) => {
        if (data && data.content) {
          const hamiMsg: ChatMessage = {
            id: `hami-${Date.now()}`,
            sender: 'hami',
            text: data.content,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            tags: ['Trợ lý HAMI'],
          };
          setMessages((prev) => [...prev, hamiMsg]);
        }
      })
      .catch(() => {
        // Fallback to local intelligent response
        setTimeout(() => {
          let replyText = 'HAMI đã ghi nhận câu hỏi của bạn và đối chiếu với ngân sách gia đình.';
          let tags: string[] | undefined = ['Tư vấn AI'];
          let link: { text: string; route: string } | undefined = undefined;

          const lower = text.toLowerCase();
          if (lower.includes('sữa') || lower.includes('thực phẩm')) {
            replyText = 'Kho nhà hiện còn 3 hộp sữa tươi trong tủ lạnh (1 hộp hạn 15/11). Gia đình chưa cần mua thêm!';
            tags = ['Kho nhà', 'Cập nhật hôm nay'];
          } else if (lower.includes('tv') || lower.includes('tivi') || lower.includes('mua')) {
            replyText = 'Để tư vấn chính xác về việc mua sắm, HAMI đã phân tích ngân sách tháng này và đề xuất bạn nên hoãn sang tháng 12.';
            tags = ['Tài chính', 'Khuyến nghị'];
            link = { text: 'Xem kết quả phân tích', route: '/ask-hami/advice-result' };
          } else if (lower.includes('máy lạnh') || lower.includes('điều hòa') || lower.includes('sửa')) {
            replyText = 'Điều hòa phòng khách của gia đình dùng được 3 năm, máy chỉ cần vệ sinh bảo dưỡng lưới lọc khoảng 150.000đ thay vì thay mới!';
            tags = ['Thiết bị', 'Tiết kiệm'];
          }

          const hamiMsg: ChatMessage = {
            id: `hami-${Date.now()}`,
            sender: 'hami',
            text: replyText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            tags,
            link,
          };

          setMessages((prev) => [...prev, hamiMsg]);
        }, 700);
      });
  };

  const updateAdviceInput = (updates: Partial<PurchaseAdviceData>) => {
    setAdviceData((prev) => ({ ...prev, ...updates }));
  };

  const approvePlan = () => {
    setIsPlanApproved(true);
    askHamiService.decideActionApproval('action-tv-plan', 'approved').catch(() => {});
  };

  return (
    <AskHamiContext.Provider
      value={{
        messages,
        adviceData,
        clarificationAnswer,
        isPlanApproved,
        sendMessage,
        updateAdviceInput,
        setClarificationAnswer,
        approvePlan,
      }}
    >
      {children}
    </AskHamiContext.Provider>
  );
};

export const useAskHami = (): AskHamiContextType => {
  const context = useContext(AskHamiContext);
  if (!context) {
    throw new Error('useAskHami must be used within an AskHamiProvider');
  }
  return context;
};
