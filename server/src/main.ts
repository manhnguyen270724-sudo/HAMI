import * as http from 'node:http';
import { GuardPipeline } from './common/guards/guards';

const PORT = process.env.PORT || 3000;

async function callServerGemini(parts: any[]) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw { statusCode: 503, errorCode: 'MISSING_GEMINI_API_KEY', message: 'Server chưa cấu hình GEMINI_API_KEY.' };
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
    }),
  });
  if (!resp.ok) {
    throw { statusCode: 502, errorCode: 'GEMINI_UPSTREAM_ERROR', message: 'Gemini API trả về lỗi.' };
  }
  const data: any = await resp.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return JSON.parse(rawText);
}

// Bộ nhớ giả lập máy chủ cho môi trường phát triển (In-Memory Repository)
const db = {
  users: [
    { id: 'u1', phone: '0987654321', full_name: 'Nguyễn Văn A', status: 'active' },
  ],
  households: [
    {
      id: 'hh1',
      name: 'Tổ ấm HAMI',
      housing_type: 'apartment',
      address: 'Chung cư Sunrise City, Q.7, TP.HCM',
      areas: ['Bếp', 'Phòng khách', 'Phòng ngủ', 'Kho', 'Nhà xe'],
    },
  ],
  members: [
    { id: 'm1', household_id: 'hh1', user_id: 'u1', role: 'owner', nickname: 'Bố', color: '#0084FF', status: 'active' },
  ],
  privacy: {
    owner_view_all: true,
    member_view_detailed_expense: false,
    use_receipts_for_recommendations: true,
  },
  inventory: [
    { id: 'item_1', name: 'Sữa tươi TH True Milk 1L', category: 'Tủ lạnh', location: 'Ngăn mát', quantity: 2, unit: 'hộp', unitPrice: 38000, status: 'good' },
    { id: 'item_2', name: 'Trứng gà Ba Huân 10 quả', category: 'Tủ lạnh', location: 'Cánh tủ', quantity: 1, unit: 'hộp', unitPrice: 34000, status: 'good' },
  ],
  assets: [
    { id: 'ast_1', name: 'Tủ lạnh Samsung Inverter', category: 'electronics', location: 'Bếp', purchasePrice: 14900000, status: 'good' },
    { id: 'ast_2', name: 'Máy giặt Electrolux', category: 'electronics', location: 'Phòng giặt', purchasePrice: 8500000, status: 'maintenance_due' },
  ],
  vehicle: {
    id: 'v1',
    name: 'Toyota Vios 2021',
    licensePlate: '51K-123.45',
    currentOdometer: 39380,
    nextMaintenanceKm: 40000,
    registrationExpiry: '2027-03-18',
    insuranceExpiry: '2027-06-30',
  },
  finance: {
    actualBalance: 32500000,
    availableBalance: 24500000,
    monthlySpent: 12450000,
    monthlyBudget: 25000000,
  },
  transactions: [
    { id: 'tx_1', title: 'Đi siêu thị WinMart', category: 'Ăn uống', amount: 425000, type: 'expense', date: '2026-11-28', status: 'completed' },
    { id: 'tx_2', title: 'Đổ xăng xe Vios', category: 'Di chuyển', amount: 850000, type: 'expense', date: '2026-11-28', status: 'completed' },
  ],
  goals: [
    { id: 'g1', title: 'Quỹ mua xe mới', targetAmount: 200000000, currentAmount: 65000000, deadline: '2027-12-31', icon: 'Car', status: 'in_progress' },
    { id: 'g2', title: 'Du lịch Đà Nẵng hè', targetAmount: 25000000, currentAmount: 18000000, deadline: '2027-06-30', icon: 'Palmtree', status: 'in_progress' },
  ],
  notifications: [
    { id: 'n1', category: 'inventory', title: 'Sắp hết sữa tươi', body: 'Trong tủ lạnh chỉ còn 1 hộp sữa tươi TH True Milk.', isRead: false },
    { id: 'n2', category: 'asset', title: 'Bảo dưỡng xe Toyota Vios', body: 'Còn 620 km nữa đến kỳ bảo dưỡng 40.000 km.', isRead: false },
  ],
  subscription: {
    planTier: 'pro',
    status: 'active',
    billingCycle: 'monthly',
    pricePaid: 89000,
    currentPeriodEnd: '2026-12-20T00:00:00.000Z',
    autoRenew: true,
  },
};

const sendJson = (res: http.ServerResponse, statusCode: number, data: any) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Household-Id',
  });
  res.end(JSON.stringify(data));
};

const parseBody = (req: http.IncomingMessage): Promise<any> => {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
};

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Household-Id',
    });
    return res.end();
  }

  const url = req.url || '';
  const method = req.method || 'GET';
  const pathname = url.split('?')[0];

  console.log(`[HAMI API] ${method} ${pathname}`);

  try {
    // -------------------------------------------------------------------------
    // 1. Module Auth & Onboarding
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/auth/request-otp' && method === 'POST') {
      return sendJson(res, 200, { success: true, data: { message: 'Mã OTP đã được gửi', retryAfterSeconds: 60 } });
    }
    if (pathname === '/api/v1/auth/verify-otp' && method === 'POST') {
      return sendJson(res, 200, {
        success: true,
        data: {
          accessToken: 'mock_jwt_access_token_hami_2026',
          refreshToken: 'mock_refresh_token_hami',
          user: db.users[0],
        },
      });
    }

    // -------------------------------------------------------------------------
    // 2. Module Households & Members
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/households' && method === 'POST') {
      const body = await parseBody(req);
      const newHh = { id: `hh_${Date.now()}`, ...body };
      db.households.push(newHh);
      return sendJson(res, 201, { success: true, data: newHh });
    }
    if (pathname === '/api/v1/households/current' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.households[0] });
    }
    if (pathname === '/api/v1/households/current/members' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.members });
    }
    if (pathname === '/api/v1/households/invitations' && method === 'POST') {
      return sendJson(res, 201, { success: true, data: { inviteCode: 'HAMI888', inviteUrl: 'https://hami.app/join?code=HAMI888' } });
    }

    // -------------------------------------------------------------------------
    // 3. Module Privacy & Learned Data (PDF p.2)
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/households/current/privacy' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.privacy });
    }
    if (pathname === '/api/v1/households/current/privacy' && method === 'PATCH') {
      const body = await parseBody(req);
      Object.assign(db.privacy, body);
      return sendJson(res, 200, { success: true, data: db.privacy });
    }
    if (pathname === '/api/v1/households/current/learned-data' && method === 'GET') {
      return sendJson(res, 200, {
        success: true,
        data: [
          { id: 'ld_1', category: 'shopping', content: 'Thường mua sữa tươi TH True Milk ít đường', confidence: 95, isConfirmed: true },
          { id: 'ld_2', category: 'schedule', content: 'Đi chợ vào chiều Chủ Nhật hàng tuần', confidence: 88, isConfirmed: true },
        ],
      });
    }

    // -------------------------------------------------------------------------
    // 4. Module Inventory & Multimodal Input
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/inventory/items' && method === 'GET') {
      return sendJson(res, 200, {
        success: true,
        data: {
          totalItems: db.inventory.length,
          updatedPercentage: 92,
          items: db.inventory,
        },
      });
    }
    if (pathname === '/api/v1/inventory/items' && method === 'POST') {
      const body = await parseBody(req);
      const newItem = { id: `item_${Date.now()}`, status: 'good', ...body };
      db.inventory.push(newItem);
      return sendJson(res, 201, { success: true, data: newItem });
    }
    if (pathname === '/api/v1/inventory/receipt-ocr' && method === 'POST') {
      return sendJson(res, 200, {
        success: true,
        data: {
          receiptId: 'rec_001',
          merchantName: 'WinMart+ Nam Long',
          invoiceDate: '2026-11-28',
          totalAmount: 425000,
          detectedItems: [
            { itemName: 'Sữa tươi TH True Milk 1L', quantity: 2, unitPrice: 38000, totalPrice: 76000 },
            { itemName: 'Trứng gà Ba Huân hộp 10', quantity: 1, unitPrice: 34000, totalPrice: 34000 },
          ],
        },
      });
    }
    if (pathname === '/api/v1/inventory/receipt-ocr-base64' && method === 'POST') {
      const body = await parseBody(req);
      const parsed = await callServerGemini([
        { text: 'Đọc hóa đơn và trả về JSON { merchantName, invoiceDate, totalAmount, detectedItems: [{ itemName, quantity, unitPrice, unit, category, location }] }' },
        { inlineData: { mimeType: body.mimeType || 'image/jpeg', data: body.base64Data } },
      ]);
      return sendJson(res, 200, { success: true, data: parsed });
    }
    if (pathname === '/api/v1/inventory/recognize-image' && method === 'POST') {
      const body = await parseBody(req);
      const parsed = await callServerGemini([
        { text: 'Nhận diện đồ dùng gia đình trong ảnh và trả về JSON { productName, brand, category, location, condition, estimatedPrice }' },
        { inlineData: { mimeType: body.mimeType || 'image/jpeg', data: body.base64Data } },
      ]);
      return sendJson(res, 200, { success: true, data: parsed });
    }
    if (pathname === '/api/v1/inventory/voice-transcribe' && method === 'POST') {
      const body = await parseBody(req);
      const parsed = await callServerGemini([
        { text: 'Nghe audio tiếng Việt và trả về JSON { transcript, items: [{ name, quantity, unit, category, location, price }] }' },
        { inlineData: { mimeType: body.mimeType || 'audio/mp4', data: body.audioBase64 } },
      ]);
      return sendJson(res, 200, { success: true, data: parsed });
    }

    // -------------------------------------------------------------------------
    // 5. Module Assets, Maintenance & Vehicle (PDF p.1)
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/assets' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: { totalAssets: 24, totalValue: 186000000, assets: db.assets } });
    }
    if (pathname.startsWith('/api/v1/vehicles/') && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.vehicle });
    }
    if (pathname.includes('/fuel-logs') && method === 'POST') {
      const body = await parseBody(req);
      db.vehicle.currentOdometer = body.odometer || db.vehicle.currentOdometer;
      return sendJson(res, 201, { success: true, data: { message: 'Đã ghi nhận đổ xăng & cập nhật Odo' } });
    }
    if (pathname.includes('/repair-or-replace') && method === 'POST') {
      return sendJson(res, 200, {
        success: true,
        data: {
          yearsUsed: 8,
          estimatedRepairCost: 3200000,
          newReplacementCost: 8500000,
          powerExcessPercent: 28,
          recommendation: 'replace',
          confidence: 84,
          summary: 'Chi phí sửa bằng 38% giá máy mới, thiết bị đã gần hết vòng đời. HAMI khuyên: Nên thay mới.',
        },
      });
    }

    // -------------------------------------------------------------------------
    // 6. Module Ask HAMI AI (Sprint 3)
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/ask-hami/purchase-advice' && method === 'POST') {
      return sendJson(res, 200, { success: true, data: { sessionId: 'sess_123' } });
    }
    if (pathname.includes('/ask-hami/sessions/') && pathname.endsWith('/result') && method === 'GET') {
      return sendJson(res, 200, {
        success: true,
        data: {
          recommendation: 'dont_buy',
          confidence: 89,
          verdictText: 'Chưa nên mua lúc này',
          reasoning: 'Gia đình đã có lò nướng đối lưu còn hoạt động tốt. Ngân sách tháng 11 đang tiến sát hạn mức.',
          evidences: [
            { title: 'Tồn kho đã có', description: 'Có lò nướng Sunhouse 10L tại Bếp', icon: 'Check' },
            { title: 'Ngân sách còn lại', description: 'Ngân sách chi tiêu tháng 11 chỉ còn 12%', icon: 'AlertCircle' },
          ],
        },
      });
    }

    // -------------------------------------------------------------------------
    // 7. Module Finance, Forecast & Anomalies (PDF p.3, p.4)
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/finance/overview' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.finance });
    }
    if (pathname === '/api/v1/finance/transactions' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.transactions });
    }
    if (pathname === '/api/v1/finance/next-month-forecast' && method === 'GET') {
      return sendJson(res, 200, {
        success: true,
        data: {
          monthYear: '2026-12',
          baselinePredictedAmount: 19800000,
          bufferAmount: 2000000,
          totalForecast: 21800000,
          historicalAverage: 20500000,
          categoryBreakdown: { 'Ăn uống': 9000000, 'Hóa đơn': 4500000, 'Mua sắm': 4000000, 'Di chuyển': 2300000, 'Khác': 2000000 },
        },
      });
    }

    // -------------------------------------------------------------------------
    // 8. Module Shared Goals & Advice Impact (Sprint 4)
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/goals' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.goals });
    }
    if (pathname === '/api/v1/goals/advice-impact' && method === 'GET') {
      return sendJson(res, 200, {
        success: true,
        data: {
          unplannedSpendReducedPct: 35,
          totalMoneySaved: 4850000,
          wasteReducedKg: 8.5,
        },
      });
    }

    // -------------------------------------------------------------------------
    // 9. Module Notifications & Subscriptions
    // -------------------------------------------------------------------------
    if (pathname === '/api/v1/notifications' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.notifications });
    }
    if (pathname === '/api/v1/subscriptions/current' && method === 'GET') {
      return sendJson(res, 200, { success: true, data: db.subscription });
    }

    // Fallback 404
    sendJson(res, 404, {
      success: false,
      statusCode: 404,
      errorCode: 'RESOURCE_NOT_FOUND',
      message: `Đường dẫn [${method} ${pathname}] không tồn tại trên máy chủ HAMI.`,
      path: pathname,
    });
  } catch (error: any) {
    sendJson(res, error.statusCode || 500, {
      success: false,
      statusCode: error.statusCode || 500,
      errorCode: error.errorCode || 'INTERNAL_SERVER_ERROR',
      message: error.message || 'Lỗi xử lý nội bộ máy chủ.',
      path: pathname,
    });
  }
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 HAMI Backend Modular Monolith API Server`);
  console.log(`📡 Đang lắng nghe tại: http://localhost:${PORT}/api/v1`);
  console.log(`📖 Đặc tả API: docs/04-api-specification.md`);
  console.log(`=======================================================`);
});
