import { InventoryCategory } from '../data/inventory';
import { apiClient } from './apiClient';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const getGeminiApiKey = (): string => {
  return (process.env.EXPO_PUBLIC_GEMINI_API_KEY || '').trim();
};

export interface ScannedReceiptItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  category: 'food' | 'supplies';
  categoryLabel: string;
  location: string;
  selected: boolean;
}

export interface ReceiptAnalysisResult {
  merchantName: string;
  invoiceDate: string;
  totalAmount: number;
  imageUri?: string;
  items: ScannedReceiptItem[];
}

export interface ObjectRecognitionResult {
  productName: string;
  brand: string;
  category: InventoryCategory;
  categoryLabel: string;
  location: string;
  condition: string;
  estimatedPrice: number;
}

export interface VoiceParsedItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: InventoryCategory;
  categoryLabel: string;
  location: string;
  price: number;
}

export interface VoiceAnalysisResult {
  transcript: string;
  items: VoiceParsedItem[];
}

const cleanJsonText = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
  }
  return trimmed;
};

async function callGemini(parts: any[]): Promise<any> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`GEMINI_API_ERROR (${response.status}): ${errText}`);
  }

  const json = await response.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('GEMINI_EMPTY_RESPONSE');
  }

  return JSON.parse(cleanJsonText(text));
}

const CATEGORY_LABELS: Record<InventoryCategory, string> = {
  food: 'Thực phẩm',
  supplies: 'Vật tư',
  devices: 'Thiết bị',
  vehicles: 'Xe',
};

const normalizeCategory = (raw?: string): InventoryCategory => {
  const val = (raw || '').toLowerCase();
  if (val.includes('device') || val.includes('thiết bị') || val.includes('điện')) return 'devices';
  if (val.includes('vehicle') || val.includes('xe')) return 'vehicles';
  if (val.includes('suppl') || val.includes('vật tư') || val.includes('gia dụng')) return 'supplies';
  return 'food';
};

export const geminiAiService = {
  hasClientApiKey(): boolean {
    return getGeminiApiKey().length > 0;
  },

  /**
   * 1. OCR Hóa đơn thật từ Camera / Thư viện ảnh
   */
  async analyzeReceiptImage(
    base64Data: string,
    mimeType: string = 'image/jpeg',
    imageUri?: string
  ): Promise<ReceiptAnalysisResult> {
    const prompt = `Bạn là AI OCR hóa đơn cho ứng dụng gia đình Việt HAMI.
Hãy đọc ảnh hóa đơn/biên lai đính kèm và trả về JSON đúng cấu trúc sau:
{
  "merchantName": "Tên siêu thị / cửa hàng (VD: WinMart+, Co.opmart...)",
  "invoiceDate": "DD/MM/YYYY (nếu không thấy rõ thì dùng ngày hôm nay)",
  "totalAmount": số nguyên VNĐ,
  "items": [
    {
      "name": "Tên sản phẩm tiếng Việt gọn rõ",
      "quantity": số lượng (number >= 1),
      "unitPrice": đơn giá VNĐ (number >= 0),
      "unit": "Hộp / Chai / Túi / Gói / Cuộn / Kg / Lốc / Chiếc",
      "category": "food" hoặc "supplies",
      "location": "Tủ lạnh" hoặc "Nhà bếp" hoặc "Nhà tắm" hoặc "Phòng giặt"
    }
  ]
}
Chỉ trả về JSON hợp lệ.`;

    try {
      const parsed = await callGemini([
        { text: prompt },
        { inlineData: { mimeType, data: base64Data } },
      ]);

      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      const items: ScannedReceiptItem[] = rawItems.map((it: any, idx: number) => {
        const cat = normalizeCategory(it.category) === 'supplies' ? 'supplies' : 'food';
        return {
          id: `ocr-${Date.now()}-${idx}`,
          name: String(it.name || `Sản phẩm ${idx + 1}`),
          quantity: Math.max(1, Number(it.quantity) || 1),
          unitPrice: Math.max(0, Number(it.unitPrice) || 0),
          unit: String(it.unit || 'Món'),
          category: cat,
          categoryLabel: CATEGORY_LABELS[cat],
          location: String(it.location || (cat === 'food' ? 'Tủ lạnh' : 'Nhà bếp')),
          selected: true,
        };
      });

      return {
        merchantName: String(parsed.merchantName || 'Cửa hàng / Siêu thị'),
        invoiceDate: String(parsed.invoiceDate || new Date().toLocaleDateString('vi-VN')),
        totalAmount: Math.max(
          0,
          Number(parsed.totalAmount) ||
            items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
        ),
        imageUri,
        items,
      };
    } catch (err: any) {
      if (err?.message === 'MISSING_GEMINI_API_KEY') {
        // Thử gọi backend endpoint nếu có backend đang chạy với GEMINI_API_KEY
        try {
          const backendRes = await apiClient.post<any>('/inventory/receipt-ocr-base64', {
            base64Data,
            mimeType,
          });
          if (backendRes?.data?.detectedItems) {
            return {
              merchantName: backendRes.data.merchantName || 'Siêu thị',
              invoiceDate: backendRes.data.invoiceDate || new Date().toLocaleDateString('vi-VN'),
              totalAmount: backendRes.data.totalAmount || 0,
              imageUri,
              items: backendRes.data.detectedItems.map((it: any, idx: number) => ({
                id: `ocr-be-${Date.now()}-${idx}`,
                name: it.itemName,
                quantity: it.quantity || 1,
                unitPrice: it.unitPrice || 0,
                unit: it.unit || 'Món',
                category: it.category === 'supplies' ? 'supplies' : 'food',
                categoryLabel: it.category === 'supplies' ? 'Vật tư' : 'Thực phẩm',
                location: it.location || 'Nhà bếp',
                selected: true,
              })),
            };
          }
        } catch {
          // Throw missing key error so UI guides the user clearly
        }
      }
      throw err;
    }
  },

  /**
   * 2. Nhận diện đồ vật / thiết bị qua ảnh chụp thật (Gemini Vision)
   */
  async recognizeObjectImage(
    base64Data: string,
    mimeType: string = 'image/jpeg'
  ): Promise<ObjectRecognitionResult> {
    const prompt = `Bạn là AI nhận diện đồ dùng gia đình cho ứng dụng HAMI.
Hãy quan sát ảnh chụp thực tế đính kèm và trả về JSON chính xác thông tin món đồ:
{
  "productName": "Tên loại đồ tiếng Việt (VD: Nồi chiên không dầu, Máy lọc không khí, Sữa tươi...)",
  "brand": "Thương hiệu nhìn thấy trên sản phẩm (nếu không thấy rõ ghi 'Không rõ')",
  "category": "food" | "supplies" | "devices" | "vehicles",
  "location": "Vị trí phù hợp trong nhà (VD: Nhà bếp, Phòng khách, Tủ lạnh, Phòng ngủ, Nhà xe)",
  "condition": "Đang dùng tốt" | "Mới mua" | "Cần vệ sinh / kiểm tra",
  "estimatedPrice": giá tham khảo tại Việt Nam bằng VNĐ (số nguyên)
}
Chỉ trả về JSON hợp lệ.`;

    try {
      const parsed = await callGemini([
        { text: prompt },
        { inlineData: { mimeType, data: base64Data } },
      ]);

      const cat = normalizeCategory(parsed.category);
      return {
        productName: String(parsed.productName || 'Đồ dùng gia đình'),
        brand: String(parsed.brand || 'Chưa rõ'),
        category: cat,
        categoryLabel: CATEGORY_LABELS[cat],
        location: String(parsed.location || 'Phòng khách'),
        condition: String(parsed.condition || 'Đang dùng tốt'),
        estimatedPrice: Math.max(0, Number(parsed.estimatedPrice) || 0),
      };
    } catch (err: any) {
      if (err?.message === 'MISSING_GEMINI_API_KEY') {
        try {
          const backendRes = await apiClient.post<any>('/inventory/recognize-image', {
            base64Data,
            mimeType,
          });
          if (backendRes?.data?.productName) {
            const cat = normalizeCategory(backendRes.data.category);
            return {
              productName: backendRes.data.productName,
              brand: backendRes.data.brand || 'Chưa rõ',
              category: cat,
              categoryLabel: CATEGORY_LABELS[cat],
              location: backendRes.data.location || 'Phòng khách',
              condition: backendRes.data.condition || 'Đang dùng tốt',
              estimatedPrice: Number(backendRes.data.estimatedPrice) || 0,
            };
          }
        } catch {
          // Throw missing key error
        }
      }
      throw err;
    }
  },

  /**
   * 3. Chuyển đổi âm thanh giọng nói thật -> Văn bản tiếng Việt + Danh sách đồ dùng
   */
  async transcribeAndParseVoice(
    audioBase64: string,
    mimeType: string = 'audio/mp4'
  ): Promise<VoiceAnalysisResult> {
    const prompt = `Bạn là trợ lý AI tiếng Việt HAMI.
Hãy nghe đoạn ghi âm giọng nói đính kèm, chép lại chính xác lời nói thành tiếng Việt ("transcript") và phân tích ra danh sách đồ dùng gia đình được nhắc tới ("items").
Trả về JSON theo mẫu:
{
  "transcript": "Nội dung chính xác người dùng đã nói bằng tiếng Việt",
  "items": [
    {
      "name": "Tên món đồ (VD: Sữa tươi, Dầu ăn, Giấy vệ sinh...)",
      "quantity": số lượng (number >= 1),
      "unit": "Hộp / Chai / Cuộn / Túi / Gói / Kg / Chiếc",
      "category": "food" | "supplies" | "devices" | "vehicles",
      "location": "Tủ lạnh" | "Nhà bếp" | "Kho tầng 1" | "Phòng khách",
      "price": giá ước tính VNĐ (số nguyên, có thể để 0 nếu không rõ)
    }
  ]
}
Chỉ trả về JSON hợp lệ.`;

    try {
      const parsed = await callGemini([
        { text: prompt },
        { inlineData: { mimeType, data: audioBase64 } },
      ]);

      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      const items: VoiceParsedItem[] = rawItems.map((it: any, idx: number) => {
        const cat = normalizeCategory(it.category);
        return {
          id: `voice-${Date.now()}-${idx}`,
          name: String(it.name || `Món ${idx + 1}`),
          quantity: Math.max(1, Number(it.quantity) || 1),
          unit: String(it.unit || 'Món'),
          category: cat,
          categoryLabel: CATEGORY_LABELS[cat],
          location: String(it.location || (cat === 'food' ? 'Tủ lạnh' : 'Nhà bếp')),
          price: Math.max(0, Number(it.price) || 0),
        };
      });

      return {
        transcript: String(parsed.transcript || '').trim(),
        items,
      };
    } catch (err: any) {
      if (err?.message === 'MISSING_GEMINI_API_KEY') {
        try {
          const backendRes = await apiClient.post<any>('/inventory/voice-transcribe', {
            audioBase64,
            mimeType,
          });
          if (backendRes?.data?.transcript) {
            return {
              transcript: backendRes.data.transcript,
              items: (backendRes.data.items || []).map((it: any, idx: number) => {
                const cat = normalizeCategory(it.category);
                return {
                  id: `voice-be-${Date.now()}-${idx}`,
                  name: it.name,
                  quantity: Math.max(1, Number(it.quantity) || 1),
                  unit: it.unit || 'Món',
                  category: cat,
                  categoryLabel: CATEGORY_LABELS[cat],
                  location: it.location || 'Nhà bếp',
                  price: Number(it.price) || 0,
                };
              }),
            };
          }
        } catch {
          // Throw missing key error
        }
      }
      throw err;
    }
  },

  /**
   * 4. Phân tích chuỗi văn bản tiếng Việt bất kỳ thành danh sách đồ dùng (dùng Gemini hoặc NLP nội bộ khi offline)
   */
  async parseVietnameseTextToItems(transcriptText: string): Promise<VoiceParsedItem[]> {
    const cleanText = transcriptText.trim();
    if (!cleanText) return [];

    // Thử Gemini trước nếu có key
    if (getGeminiApiKey()) {
      try {
        const prompt = `Phân tích câu tiếng Việt sau thành danh sách đồ dùng gia đình để thêm vào kho:
"${cleanText}"
Trả về JSON:
{
  "items": [
    {
      "name": "Tên món đồ",
      "quantity": số lượng (number >= 1),
      "unit": "Hộp / Chai / Cuộn / Túi / Gói / Kg / Chiếc",
      "category": "food" | "supplies" | "devices" | "vehicles",
      "location": "Tủ lạnh" | "Nhà bếp" | "Kho" | "Phòng khách",
      "price": 0
    }
  ]
}`;
        const parsed = await callGemini([{ text: prompt }]);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          return parsed.items.map((it: any, idx: number) => {
            const cat = normalizeCategory(it.category);
            return {
              id: `nlp-${Date.now()}-${idx}`,
              name: String(it.name),
              quantity: Math.max(1, Number(it.quantity) || 1),
              unit: String(it.unit || 'Món'),
              category: cat,
              categoryLabel: CATEGORY_LABELS[cat],
              location: String(it.location || 'Nhà bếp'),
              price: Math.max(0, Number(it.price) || 0),
            };
          });
        }
      } catch {
        // Fallback to local parser below
      }
    }

    // Local Vietnamese deterministic phrase parser
    const WORD_NUMBERS: Record<string, number> = {
      một: 1,
      hai: 2,
      ba: 3,
      bốn: 4,
      tư: 4,
      năm: 5,
      sáu: 6,
      bảy: 7,
      tám: 8,
      chín: 9,
      mười: 10,
    };

    const segments = cleanText
      .replace(/\b(nhà vừa mua|vừa mua|mới mua|mua thêm|còn|có|thêm|và|với)\b/gi, '|')
      .split(/[,.;|]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1);

    const parsedItems: VoiceParsedItem[] = [];
    segments.forEach((seg, idx) => {
      const tokens = seg.split(/\s+/);
      let quantity = 1;
      let startIdx = 0;

      const firstLower = tokens[0]?.toLowerCase() || '';
      if (/^\d+$/.test(firstLower)) {
        quantity = Math.max(1, parseInt(firstLower, 10));
        startIdx = 1;
      } else if (WORD_NUMBERS[firstLower]) {
        quantity = WORD_NUMBERS[firstLower];
        startIdx = 1;
      }

      const knownUnits = ['hộp', 'chai', 'cuộn', 'túi', 'gói', 'kg', 'ký', 'lít', 'lốc', 'bịch', 'chiếc', 'cái', 'quả', 'trái'];
      let unit = 'Món';
      const maybeUnit = tokens[startIdx]?.toLowerCase();
      if (maybeUnit && knownUnits.includes(maybeUnit)) {
        unit = maybeUnit.charAt(0).toUpperCase() + maybeUnit.slice(1);
        startIdx += 1;
      }

      const rawName = tokens.slice(startIdx).join(' ').trim();
      if (!rawName) return;

      const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
      const lowerName = name.toLowerCase();
      const isSupplies = /(giấy|nước rửa|bột giặt|nước giặt|xà phòng|lau sàn|tẩy)/.test(lowerName);
      const isDevice = /(máy|nồi|tivi|quạt|tủ|đèn|lò|bếp)/.test(lowerName);
      const category: InventoryCategory = isDevice ? 'devices' : isSupplies ? 'supplies' : 'food';
      const location =
        category === 'devices'
          ? 'Phòng khách'
          : lowerName.includes('sữa') || lowerName.includes('trứng') || lowerName.includes('thịt') || lowerName.includes('rau')
          ? 'Tủ lạnh'
          : lowerName.includes('giấy')
          ? 'Kho tầng 1'
          : 'Nhà bếp';

      parsedItems.push({
        id: `local-${Date.now()}-${idx}`,
        name,
        quantity,
        unit,
        category,
        categoryLabel: CATEGORY_LABELS[category],
        location,
        price: 0,
      });
    });

    return parsedItems;
  },
};
