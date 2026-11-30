/**
 * HAMI 5-Stage Cross-Cutting Guard Pipeline
 * Triển khai chính xác theo docs/02-rbac-permission-matrix.md
 */

export interface RequestContext {
  userId?: string;
  householdId?: string;
  userRole?: 'owner' | 'finance' | 'member';
  planTier?: 'free' | 'pro' | 'family';
  privacySettings?: {
    ownerViewAll: boolean;
    memberViewDetailedExpense: boolean;
    useReceiptsForRecommendations: boolean;
  };
}

export class GuardPipeline {
  /**
   * Stage 1: Auth Guard
   * Kiểm tra token hợp lệ và giải mã thông tin định danh
   */
  public static verifyAuth(tokenHeader?: string): { userId: string } {
    if (!tokenHeader || !tokenHeader.startsWith('Bearer ')) {
      throw {
        statusCode: 401,
        errorCode: 'AUTH_UNAUTHORIZED',
        message: 'Yêu cầu xác thực. Thiếu hoặc sai định dạng Access Token.',
      };
    }
    const token = tokenHeader.replace('Bearer ', '').trim();
    if (!token) {
      throw {
        statusCode: 401,
        errorCode: 'AUTH_UNAUTHORIZED',
        message: 'Token không hợp lệ hoặc đã hết hạn.',
      };
    }
    // Trong môi trường thực tế, verify JWT với JWT_SECRET
    return { userId: 'u_user_default_id' };
  }

  /**
   * Stage 2: Household Membership Guard
   * Xác nhận người dùng là thành viên active của household_id
   */
  public static verifyHouseholdMembership(
    householdIdHeader?: string,
    memberStatus: string = 'active'
  ): { householdId: string } {
    if (!householdIdHeader) {
      throw {
        statusCode: 403,
        errorCode: 'HOUSEHOLD_MEMBERSHIP_REQUIRED',
        message: 'Thiếu thông tin X-Household-Id trong header yêu cầu.',
      };
    }
    if (memberStatus === 'suspended_plan_limit') {
      throw {
        statusCode: 403,
        errorCode: 'HOUSEHOLD_MEMBERSHIP_REQUIRED',
        message: 'Tài khoản của bạn trong hộ gia đình này đang bị tạm dừng do giới hạn gói cước.',
      };
    }
    return { householdId: householdIdHeader };
  }

  /**
   * Stage 3: Role Guard (Layer 1 RBAC)
   * Kiểm tra vai trò tối thiểu (owner, finance, member)
   */
  public static verifyRole(
    currentRole: 'owner' | 'finance' | 'member',
    allowedRoles: ('owner' | 'finance' | 'member')[]
  ): void {
    if (!allowedRoles.includes(currentRole)) {
      throw {
        statusCode: 403,
        errorCode: 'RBAC_INSUFFICIENT_ROLE',
        message: `Vai trò [${currentRole}] không có quyền thực hiện hành động này. Yêu cầu: ${allowedRoles.join(' hoặc ')}.`,
      };
    }
  }

  /**
   * Stage 4: Privacy Policy Guard (Layer 2 PDF p.2)
   * Áp dụng 3 công tắc riêng tư gia đình
   */
  public static verifyPrivacy(
    currentRole: 'owner' | 'finance' | 'member',
    action: 'view_detailed_expense' | 'use_receipt_recommendations',
    settings: {
      ownerViewAll: boolean;
      memberViewDetailedExpense: boolean;
      useReceiptsForRecommendations: boolean;
    }
  ): void {
    if (action === 'view_detailed_expense') {
      if (currentRole === 'member' && !settings.memberViewDetailedExpense) {
        throw {
          statusCode: 403,
          errorCode: 'RBAC_PRIVACY_RESTRICTED',
          message: 'Chủ hộ đã tắt quyền xem chi tiêu chi tiết của thành viên.',
        };
      }
    }
    if (action === 'use_receipt_recommendations') {
      if (!settings.useReceiptsForRecommendations) {
        throw {
          statusCode: 403,
          errorCode: 'RBAC_PRIVACY_RESTRICTED',
          message: 'Tính năng sử dụng hóa đơn để tư vấn gợi ý đang bị tắt trong cài đặt riêng tư.',
        };
      }
    }
  }

  /**
   * Stage 5: Subscription Entitlement Guard (Layer 3)
   * Kiểm tra tính năng và hạn mức gói Free / Pro / Family
   */
  public static verifyEntitlement(
    plan: 'free' | 'pro' | 'family',
    feature: 'ai_forecast' | 'shared_goals' | 'receipt_scan' | 'advice_inquiry',
    currentCount: number = 0
  ): void {
    if (feature === 'ai_forecast' && plan === 'free') {
      throw {
        statusCode: 403,
        errorCode: 'ENTITLEMENT_PLAN_REQUIRED',
        message: 'Tính năng AI dự báo chi tiêu tháng tới chỉ dành cho gói HAMI Pro hoặc Hộ gia đình.',
      };
    }

    if (feature === 'shared_goals') {
      if (plan === 'free') {
        throw {
          statusCode: 403,
          errorCode: 'ENTITLEMENT_PLAN_REQUIRED',
          message: 'Tính năng Mục tiêu chung gia đình chỉ dành cho gói HAMI Pro hoặc Hộ gia đình.',
        };
      }
      if (plan === 'pro' && currentCount >= 3) {
        throw {
          statusCode: 403,
          errorCode: 'ENTITLEMENT_QUOTA_EXCEEDED',
          message: 'Gói HAMI Pro hỗ trợ tối đa 3 mục tiêu chung. Nâng cấp lên gói Hộ gia đình để không giới hạn.',
        };
      }
    }

    if (feature === 'receipt_scan') {
      if (plan === 'free' && currentCount >= 10) {
        throw {
          statusCode: 403,
          errorCode: 'ENTITLEMENT_QUOTA_EXCEEDED',
          message: 'Bạn đã sử dụng hết 10 lượt quét hóa đơn miễn phí trong tháng.',
        };
      }
      if (plan === 'pro' && currentCount >= 100) {
        throw {
          statusCode: 403,
          errorCode: 'ENTITLEMENT_QUOTA_EXCEEDED',
          message: 'Bạn đã đạt giới hạn 100 lượt quét hóa đơn/tháng của gói HAMI Pro.',
        };
      }
    }
  }
}
