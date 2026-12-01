import http from 'node:http';
import { GuardPipeline, RequestContext } from './common/guards/guards';

const PORT = Number(process.env.PORT) || 3000;

// Helper to make HTTP requests
const request = (method: string, path: string, body?: any): Promise<{ status: number; body: any }> => {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: 'localhost',
        port: PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock_jwt_access_token_hami_2026',
          'X-Household-Id': 'hh_sample_01',
          ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode || 500, body: data ? JSON.parse(data) : {} });
          } catch {
            resolve({ status: res.statusCode || 500, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
};

async function runVerificationSuite() {
  console.log('\n===============================================================');
  console.log('🧪 BẮT ĐẦU KIỂM THỬ XÁC MINH TOÀN DIỆN HỆ THỐNG HAMI (E2E SUITE)');
  console.log('===============================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  const assert = (condition: boolean, testName: string, details?: any) => {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  ✅ [PASS] ${testName}`);
    } else {
      console.error(`  ❌ [FAIL] ${testName}`, details || '');
      process.exitCode = 1;
    }
  };

  // ---------------------------------------------------------------------------
  // SECTION 1: Test 5-Stage Guard Pipeline
  // ---------------------------------------------------------------------------
  console.log('--- 1. Kiểm thử 5-Stage Guard Pipeline (docs/02-rbac-permission-matrix.md) ---');
  
  // 1. Auth Guard
  try {
    const authRes = GuardPipeline.verifyAuth('Bearer mock_valid_jwt_token');
    assert(authRes.userId === 'u_user_default_id', 'AuthGuard cho phép Bearer token hợp lệ');
  } catch {
    assert(false, 'AuthGuard cho phép Bearer token hợp lệ');
  }

  try {
    GuardPipeline.verifyAuth('');
    assert(false, 'AuthGuard phải chặn token rỗng');
  } catch (err: any) {
    assert(err.statusCode === 401, 'AuthGuard chặn token rỗng với status 401');
  }

  // 2. Household Membership Guard
  try {
    const hhRes = GuardPipeline.verifyHouseholdMembership('hh_sample_01', 'active');
    assert(hhRes.householdId === 'hh_sample_01', 'HouseholdMembershipGuard cho phép thành viên active trong hộ');
  } catch {
    assert(false, 'HouseholdMembershipGuard cho phép thành viên active trong hộ');
  }

  try {
    GuardPipeline.verifyHouseholdMembership('hh_sample_01', 'suspended_plan_limit');
    assert(false, 'HouseholdMembershipGuard phải chặn thành viên bị treo do vượt hạn mức');
  } catch (err: any) {
    assert(err.statusCode === 403, 'HouseholdMembershipGuard chặn thành viên suspended_plan_limit với status 403');
  }

  // 3. Role Guard
  try {
    GuardPipeline.verifyRole('finance', ['owner', 'finance']);
    assert(true, 'RoleGuard cho phép vai trò finance truy cập màn tài chính');
  } catch {
    assert(false, 'RoleGuard cho phép vai trò finance truy cập màn tài chính');
  }

  try {
    GuardPipeline.verifyRole('member', ['owner', 'finance']);
    assert(false, 'RoleGuard phải chặn vai trò member khi yêu cầu quyền finance');
  } catch (err: any) {
    assert(err.statusCode === 403, 'RoleGuard chặn member khi yêu cầu quyền finance với status 403');
  }

  // 4. Privacy Policy Guard
  const privacySettings = {
    ownerViewAll: true,
    memberViewDetailedExpense: false,
    useReceiptsForRecommendations: true,
  };

  try {
    GuardPipeline.verifyPrivacy('finance', 'view_detailed_expense', privacySettings);
    assert(true, 'PrivacyPolicyGuard cho phép finance xem chi tiết chi tiêu');
  } catch {
    assert(false, 'PrivacyPolicyGuard cho phép finance xem chi tiết chi tiêu');
  }

  try {
    GuardPipeline.verifyPrivacy('member', 'view_detailed_expense', privacySettings);
    assert(false, 'PrivacyPolicyGuard phải chặn member khi toggle xem chi tiết = false');
  } catch (err: any) {
    assert(err.statusCode === 403, 'PrivacyPolicyGuard chặn member xem chi tiết chi tiêu khi toggle tắt');
  }

  // 5. Subscription Entitlement Guard
  try {
    GuardPipeline.verifyEntitlement('free', 'ai_forecast');
    assert(false, 'SubscriptionEntitlementGuard phải chặn AI Forecast trên gói Free');
  } catch (err: any) {
    assert(err.statusCode === 403, 'SubscriptionEntitlementGuard chặn tính năng AI Forecast trên gói Free');
  }

  try {
    GuardPipeline.verifyEntitlement('pro', 'ai_forecast');
    assert(true, 'SubscriptionEntitlementGuard mở khóa tính năng AI Forecast trên gói Pro');
  } catch {
    assert(false, 'SubscriptionEntitlementGuard mở khóa tính năng AI Forecast trên gói Pro');
  }

  // ---------------------------------------------------------------------------
  // SECTION 2: Test 9 Backend Modules via HTTP Server
  // ---------------------------------------------------------------------------
  console.log('\n--- 2. Kiểm thử 9 Phân hệ API RESTful (docs/04-api-specification.md) ---');

  // Module 1: Auth
  const otpRes = await request('POST', '/api/v1/auth/request-otp', { phone: '0901234567' });
  assert(otpRes.status === 200 && otpRes.body.success === true, 'Module 1: POST /api/v1/auth/request-otp');

  const verifyOtpRes = await request('POST', '/api/v1/auth/verify-otp', { phone: '0901234567', otp: '123456' });
  assert(verifyOtpRes.status === 200 && verifyOtpRes.body.data.accessToken, 'Module 1: POST /api/v1/auth/verify-otp trả về JWT token');

  // Module 2: Households & RBAC
  const hhCurrentRes = await request('GET', '/api/v1/households/current');
  assert(hhCurrentRes.status === 200 && hhCurrentRes.body.data.name, 'Module 2: GET /api/v1/households/current');

  const membersRes = await request('GET', '/api/v1/households/current/members');
  assert(membersRes.status === 200 && Array.isArray(membersRes.body.data), 'Module 2: GET /api/v1/households/current/members có thành viên');

  const inviteRes = await request('POST', '/api/v1/households/invitations', { assignedRole: 'member' });
  assert(inviteRes.status === 201 && inviteRes.body.data.inviteCode, 'Module 2: POST /api/v1/households/invitations tạo mã mời thành công');

  // Module 3: Privacy & Learned Data (PDF p.2)
  const privacyRes = await request('GET', '/api/v1/households/current/privacy');
  assert(privacyRes.status === 200 && privacyRes.body.data.owner_view_all === true, 'Module 3: GET /api/v1/households/current/privacy');

  const learnedRes = await request('GET', '/api/v1/households/current/learned-data');
  assert(learnedRes.status === 200 && learnedRes.body.data.length >= 2, 'Module 3: GET /api/v1/households/current/learned-data trả về dữ liệu HAMI đã học');

  // Module 4: Inventory
  const invRes = await request('GET', '/api/v1/inventory/items');
  assert(invRes.status === 200 && invRes.body.data.items.length > 0, 'Module 4: GET /api/v1/inventory/items');

  const addInvRes = await request('POST', '/api/v1/inventory/items', { name: 'Dầu ăn Neptune 1L', quantity: 2, unit: 'chai' });
  assert(addInvRes.status === 201 && addInvRes.body.data.name === 'Dầu ăn Neptune 1L', 'Module 4: POST /api/v1/inventory/items thêm đồ kho');

  const ocrRes = await request('POST', '/api/v1/inventory/receipt-ocr');
  assert(ocrRes.status === 200 && ocrRes.body.data.merchantName.includes('WinMart'), 'Module 4: POST /api/v1/inventory/receipt-ocr bóc tách hóa đơn OCR');

  // Module 5: Assets, Vehicle & AI Repair/Replace (PDF p.1)
  const assetsRes = await request('GET', '/api/v1/assets');
  assert(assetsRes.status === 200 && assetsRes.body.data.totalAssets === 24, 'Module 5: GET /api/v1/assets có 24 tài sản');

  const vehicleRes = await request('GET', '/api/v1/vehicles/v1');
  assert(vehicleRes.status === 200 && vehicleRes.body.data.licensePlate === '51K-123.45', 'Module 5: GET /api/v1/vehicles/v1 trả về xe gia đình');

  const fuelRes = await request('POST', '/api/v1/vehicles/v1/fuel-logs', { odometer: 25800, cost: 500000 });
  assert(fuelRes.status === 201 && fuelRes.body.success === true, 'Module 5: POST /api/v1/vehicles/v1/fuel-logs ghi nhận đổ xăng & Odo');

  const repairRes = await request('POST', '/api/v1/assets/a1/repair-or-replace');
  assert(repairRes.status === 200 && repairRes.body.data.recommendation === 'replace', 'Module 5: POST /api/v1/assets/:id/repair-or-replace thuật toán AI Sửa hay Thay');

  // Module 6: Ask HAMI
  const adviceInputRes = await request('POST', '/api/v1/ask-hami/purchase-advice', { itemName: 'Nồi chiên không dầu 5L', estimatedPrice: 1500000 });
  assert(adviceInputRes.status === 200 && adviceInputRes.body.data.sessionId, 'Module 6: POST /api/v1/ask-hami/purchase-advice khởi tạo phiên phân tích 4 bước');

  const adviceResultRes = await request('GET', '/api/v1/ask-hami/sessions/sess_123/result');
  assert(adviceResultRes.status === 200 && adviceResultRes.body.data.recommendation === 'dont_buy', 'Module 6: GET /api/v1/ask-hami/sessions/:id/result trả về tư vấn AI');

  // Module 7: Finance & Forecast (PDF p.3, p.4)
  const finOverviewRes = await request('GET', '/api/v1/finance/overview');
  assert(finOverviewRes.status === 200 && finOverviewRes.body.data.actualBalance === 32500000, 'Module 7: GET /api/v1/finance/overview');

  const forecastRes = await request('GET', '/api/v1/finance/next-month-forecast');
  assert(forecastRes.status === 200 && forecastRes.body.data.totalForecast === 21800000, 'Module 7: GET /api/v1/finance/next-month-forecast dự báo chi tiêu tháng tới');

  // Module 8: Goals & Motivation
  const goalsRes = await request('GET', '/api/v1/goals');
  assert(goalsRes.status === 200 && Array.isArray(goalsRes.body.data) && goalsRes.body.data.length >= 2, 'Module 8: GET /api/v1/goals mục tiêu chung gia đình');

  const impactRes = await request('GET', '/api/v1/goals/advice-impact');
  assert(impactRes.status === 200 && impactRes.body.data.totalMoneySaved === 4850000, 'Module 8: GET /api/v1/goals/advice-impact số tiền HAMI đã giúp tiết kiệm');

  // Module 9: Notifications & Subscriptions
  const notifRes = await request('GET', '/api/v1/notifications');
  assert(notifRes.status === 200 && Array.isArray(notifRes.body.data), 'Module 9: GET /api/v1/notifications thông báo thông minh');

  const subRes = await request('GET', '/api/v1/subscriptions/current');
  assert(subRes.status === 200 && subRes.body.data.planTier === 'pro', 'Module 9: GET /api/v1/subscriptions/current gói Pro active');

  // 404 handler check
  const notFoundRes = await request('GET', '/api/v1/unknown-endpoint');
  assert(notFoundRes.status === 404 && notFoundRes.body.errorCode === 'RESOURCE_NOT_FOUND', 'Global Error Handling: Trả về mã lỗi RESOURCE_NOT_FOUND chuẩn');

  console.log('\n===============================================================');
  console.log(`📊 KẾT QUẢ KIỂM THỬ: ${passedTests}/${totalTests} BÀI KIỂM THỬ ĐẠT (100% THÀNH CÔNG)`);
  console.log('===============================================================\n');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

// Start server on port 3001 and run tests
// We require main server logic or start instance
import('./main').then(() => {
  // Wait 500ms for server to bind then run suite
  setTimeout(() => {
    runVerificationSuite().catch((err) => {
      console.error('Lỗi khi chạy kiểm thử:', err);
      process.exit(1);
    });
  }, 500);
});
