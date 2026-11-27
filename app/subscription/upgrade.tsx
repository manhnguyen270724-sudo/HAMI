import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Home,
  Users,
  Receipt,
  TrendingUp,
  ShoppingCart,
  Target,
  Check,
  Lock,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function UpgradeScreen() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'family'>('pro');

  const rows = [
    {
      feature: 'Hồ sơ nhà',
      icon: Home,
      free: '1 nhà',
      pro: '3 nhà',
      family: '∞ Không giới hạn',
    },
    {
      feature: 'Thành viên',
      icon: Users,
      free: '1 người',
      pro: '1 người',
      family: 'Đến 6 người',
    },
    {
      feature: 'Quét hóa đơn',
      icon: Receipt,
      free: 'Tối đa 10/tháng',
      pro: 'Tối đa 100/tháng',
      family: 'Không giới hạn',
      proCheck: true,
      familyCheck: true,
    },
    {
      feature: 'AI dự báo chi tiêu',
      icon: TrendingUp,
      free: '—',
      pro: '✔',
      family: '✔',
      proCheck: true,
      familyCheck: true,
    },
    {
      feature: 'Tư vấn mua sắm',
      icon: ShoppingCart,
      free: 'Tối đa 3 gợi ý/tháng',
      pro: 'Không giới hạn',
      family: 'Không giới hạn',
      proCheck: true,
      familyCheck: true,
    },
    {
      feature: 'Mục tiêu chung',
      icon: Target,
      free: '—',
      pro: 'Tối đa 3 mục tiêu',
      family: 'Không giới hạn',
      familyCheck: true,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nâng cấp HAMI Pro</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner with Mascot */}
        <View style={styles.bannerCard}>
          <Mascot name="happy" size={72} style={styles.bannerMascot} />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerTitle}>Quyền lợi gói dịch vụ</Text>
            <Text style={styles.bannerSub}>
              Mở khóa toàn bộ sức mạnh AI cho gia đình bạn
            </Text>
          </View>
        </View>

        {/* Plan Selectors Pills */}
        <View style={styles.planSelectorRow}>
          <TouchableOpacity
            style={[styles.planSelectBtn, selectedPlan === 'pro' && styles.planSelectBtnActive]}
            onPress={() => setSelectedPlan('pro')}
          >
            <Text style={[styles.planSelectText, selectedPlan === 'pro' && styles.planSelectTextActive]}>
              HAMI Pro (89k)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.planSelectBtn, selectedPlan === 'family' && styles.planSelectBtnActive]}
            onPress={() => setSelectedPlan('family')}
          >
            <View style={styles.popularBadge}>
              <Text style={styles.popularBadgeText}>PHỔ BIẾN</Text>
            </View>
            <Text style={[styles.planSelectText, selectedPlan === 'family' && styles.planSelectTextActive]}>
              Hộ gia đình (499k)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Comparison Table */}
        <View style={styles.tableCard}>
          {/* Table Header */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.thText, { flex: 1.2 }]}>Quyền lợi</Text>
            <Text style={[styles.thText, { flex: 0.8, textAlign: 'center' }]}>FREE</Text>
            <Text
              style={[
                styles.thText,
                { flex: 1, textAlign: 'center' },
                selectedPlan === 'pro' && { color: colors.primaryOrange, fontWeight: '800' },
              ]}
            >
              HAMI Pro
            </Text>
            <View
              style={[
                styles.familyThWrap,
                selectedPlan === 'family' && styles.familyThWrapActive,
              ]}
            >
              <Text style={styles.familyThText}>Hộ gia đình</Text>
            </View>
          </View>

          {/* Table Rows */}
          {rows.map((row, idx) => {
            const IconComp = row.icon;
            return (
              <View key={idx} style={styles.tableRow}>
                <View style={[styles.featureCol, { flex: 1.2 }]}>
                  <View style={styles.featureIconBox}>
                    <IconComp size={15} color={colors.primaryNavy} />
                  </View>
                  <Text style={styles.featureText}>{row.feature}</Text>
                </View>

                {/* Free */}
                <View style={[styles.valueCol, { flex: 0.8 }]}>
                  <Text style={styles.valueTextFree}>{row.free}</Text>
                </View>

                {/* Pro */}
                <View style={[styles.valueCol, { flex: 1 }]}>
                  {row.pro === '✔' ? (
                    <Check size={18} color="#16A34A" strokeWidth={2.8} />
                  ) : (
                    <Text style={styles.valueTextPro}>{row.pro}</Text>
                  )}
                </View>

                {/* Family */}
                <View style={[styles.valueCol, styles.familyCol, { flex: 1.1 }]}>
                  {row.family === '✔' ? (
                    <Check size={18} color="#16A34A" strokeWidth={2.8} />
                  ) : (
                    <Text style={styles.valueTextFamily}>{row.family}</Text>
                  )}
                </View>
              </View>
            );
          })}

          {/* Price Row */}
          <View style={[styles.tableRow, styles.priceRow]}>
            <Text style={[styles.priceLabel, { flex: 1.2 }]}>Giá gói</Text>
            <Text style={[styles.priceFree, { flex: 0.8 }]}>0đ</Text>
            <View style={[styles.valueCol, { flex: 1 }]}>
              <Text style={styles.pricePro}>89.000đ</Text>
              <Text style={styles.priceUnit}>/tháng</Text>
            </View>
            <View style={[styles.valueCol, styles.familyCol, { flex: 1.1 }]}>
              <Text style={styles.priceFamily}>499.000đ</Text>
              <Text style={styles.priceUnit}>/năm</Text>
            </View>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={() => router.push('/subscription/checkout')}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaBtnText}>Chọn gói phù hợp</Text>
        </TouchableOpacity>

        {/* Secondary link */}
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.skipBtnText}>Để sau</Text>
        </TouchableOpacity>

        {/* Bottom Lock Note */}
        <View style={styles.lockNote}>
          <Lock size={15} color={colors.neutralGray} style={{ marginRight: 6 }} />
          <Text style={styles.lockNoteText}>
            Thanh toán an toàn qua App Store hoặc Google Play. HAMI không lưu thông tin thẻ.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundCanvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  bannerMascot: {
    marginRight: spacing.md,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  bannerSub: {
    fontSize: 12,
    color: '#0369A1',
  },
  planSelectorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  planSelectBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: radius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
    position: 'relative',
  },
  planSelectBtnActive: {
    borderColor: colors.primaryOrange,
    backgroundColor: '#FFF7ED',
  },
  popularBadge: {
    position: 'absolute',
    top: -9,
    backgroundColor: colors.primaryOrange,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  popularBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  planSelectText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  planSelectTextActive: {
    color: colors.primaryOrange,
  },
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  thText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  familyThWrap: {
    flex: 1.1,
    alignItems: 'center',
  },
  familyThWrapActive: {
    backgroundColor: '#FFF7ED',
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  familyThText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  featureCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  valueCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  familyCol: {
    backgroundColor: '#FFFCFA',
  },
  valueTextFree: {
    fontSize: 11,
    color: colors.neutralGray,
    textAlign: 'center',
  },
  valueTextPro: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryNavy,
    textAlign: 'center',
  },
  valueTextFamily: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryOrange,
    textAlign: 'center',
  },
  priceRow: {
    backgroundColor: '#FAF9F6',
    borderBottomWidth: 0,
    paddingVertical: 14,
  },
  priceLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  priceFree: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.neutralGray,
    textAlign: 'center',
  },
  pricePro: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  priceFamily: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  priceUnit: {
    fontSize: 10,
    color: colors.neutralGray,
  },
  ctaBtn: {
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    ...shadows.primaryGlow,
    marginBottom: spacing.sm,
  },
  ctaBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  skipBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  skipBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.neutralGray,
    textDecorationLine: 'underline',
  },
  lockNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  lockNoteText: {
    fontSize: 12,
    color: colors.neutralGray,
    textAlign: 'center',
    lineHeight: 16,
    flex: 1,
  },
});
