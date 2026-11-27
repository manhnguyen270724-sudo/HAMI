import React from 'react';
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
  Calendar,
  Sparkles,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useFinance } from '../../src/context/FinanceContext';

export default function NextMonthForecastScreen() {
  const router = useRouter();
  const { specialEvents } = useFinance();

  const income = 30000000;
  const projectedExpense = 22500000;
  const remaining = income - projectedExpense;

  const tiers = [
    {
      category: 'Chi phí thiết yếu',
      amount: 14200000,
      percent: 64,
      color: colors.primaryNavy,
      type: 'Cố định',
      items: 'Tiền nhà, điện nước, ăn uống cơ bản, học phí',
    },
    {
      category: 'Sinh hoạt gia đình',
      amount: 5100000,
      percent: 23,
      color: colors.primaryOrange,
      type: 'Biến động nhẹ',
      items: 'Xăng xe, mua sắm đồ dùng gia đình, giải trí',
    },
    {
      category: 'Mua sắm & Phát sinh',
      amount: 3200000,
      percent: 13,
      color: '#8B5CF6',
      type: 'Dự báo ước tính',
      items: 'Mua sắm online, quà tặng, gặp gỡ bạn bè',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dự báo tháng 12</Text>
        <TouchableOpacity
          style={styles.headerRight}
          onPress={() => router.push('/finance/savings-scenarios')}
          activeOpacity={0.7}
        >
          <Sparkles size={20} color={colors.primaryOrange} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Forecast Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <View>
              <Text style={styles.balanceLabel}>Dự kiến còn lại</Text>
              <Text style={styles.balanceRemaining}>
                {(remaining / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })}{' '}
                <Text style={styles.millionUnit}>triệu</Text>
              </Text>
            </View>
            <View style={styles.confidencePill}>
              <ShieldCheck size={14} color="#16A34A" />
              <Text style={styles.confidenceText}>82% tin cậy</Text>
            </View>
          </View>

          <View style={styles.balanceDivider} />

          <View style={styles.flowRow}>
            <View style={styles.flowItem}>
              <Text style={styles.flowLabel}>Thu nhập dự kiến</Text>
              <Text style={styles.flowIncome}>+30,0 triệu</Text>
            </View>
            <View style={styles.flowSeparator} />
            <View style={styles.flowItem}>
              <Text style={styles.flowLabel}>Chi tiêu dự kiến</Text>
              <Text style={styles.flowExpense}>-22,5 triệu</Text>
            </View>
          </View>
        </View>

        {/* Stacked Category Progress Bar */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Cơ cấu chi tiêu dự báo</Text>
          <Text style={styles.sectionSubtitle}>
            Tổng chi dự kiến 22,5 triệu được chia theo 3 nhóm chi phí
          </Text>

          {/* Segmented Bar */}
          <View style={styles.stackedBarContainer}>
            <View style={[styles.barSegment, { flex: 64, backgroundColor: colors.primaryNavy }]} />
            <View style={[styles.barSegment, { flex: 23, backgroundColor: colors.primaryOrange, marginLeft: 2 }]} />
            <View style={[styles.barSegment, { flex: 13, backgroundColor: '#8B5CF6', marginLeft: 2 }]} />
          </View>

          {/* Legend Items */}
          <View style={styles.tiersList}>
            {tiers.map((t, index) => (
              <View key={index} style={styles.tierItem}>
                <View style={[styles.tierDot, { backgroundColor: t.color }]} />
                <View style={styles.tierInfo}>
                  <View style={styles.tierHeader}>
                    <Text style={styles.tierName}>{t.category}</Text>
                    <Text style={styles.tierAmount}>
                      {(t.amount / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })} tr ({t.percent}%)
                    </Text>
                  </View>
                  <Text style={styles.tierItemsText}>{t.items}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Special Event Banner */}
        <TouchableOpacity
          style={styles.eventBanner}
          onPress={() => router.push('/finance/special-event')}
          activeOpacity={0.8}
        >
          <View style={styles.eventIconBox}>
            <Calendar size={22} color={colors.primaryOrange} />
          </View>
          <View style={styles.eventInfo}>
            <View style={styles.eventHeaderRow}>
              <Text style={styles.eventTitle}>Sự kiện: {specialEvents[0]?.title || 'Khai trường'}</Text>
              <View style={styles.eventBadge}>
                <Text style={styles.eventBadgeText}>Tháng 12</Text>
              </View>
            </View>
            <Text style={styles.eventDesc}>
              Dự kiến tăng thêm +1,8 triệu vào danh mục Mua sắm
            </Text>
          </View>
          <ChevronRight size={18} color={colors.neutralGray} />
        </TouchableOpacity>

        {/* Two Forecast Confidence Tiers */}
        <View style={styles.tiersCard}>
          <Text style={styles.sectionTitle}>Mức độ chắc chắn của dự báo</Text>

          <View style={styles.tierRow}>
            <View style={styles.tierIconContainer}>
              <CheckCircle2 size={20} color="#16A34A" />
            </View>
            <View style={styles.tierTextWrap}>
              <View style={styles.tierTitleRow}>
                <Text style={styles.tierTitle}>Khoản chắc chắn</Text>
                <View style={styles.tagActual}>
                  <Text style={styles.tagActualText}>Thực tế</Text>
                </View>
              </View>
              <Text style={styles.tierSub}>
                16,8 triệu – Tiền thuê nhà, học phí, hóa đơn định kỳ đã xác nhận
              </Text>
            </View>
          </View>

          <View style={styles.tierDivider} />

          <View style={styles.tierRow}>
            <View style={styles.tierIconContainer}>
              <HelpCircle size={20} color="#EAB308" />
            </View>
            <View style={styles.tierTextWrap}>
              <View style={styles.tierTitleRow}>
                <Text style={styles.tierTitle}>Khoản dự báo biến động</Text>
                <View style={styles.tagForecast}>
                  <Text style={styles.tagForecastText}>Dự báo</Text>
                </View>
              </View>
              <Text style={styles.tierSub}>
                5,7 triệu – Chi ăn uống ngoài, mua sắm đồ chơi bé, phát sinh
              </Text>
            </View>
          </View>
        </View>

        {/* AI Mascot Insight */}
        <View style={styles.aiCard}>
          <Mascot name="cheering" size={60} style={styles.mascotImg} />
          <View style={styles.aiTextContainer}>
            <Text style={styles.aiTitle}>HAMI gợi ý</Text>
            <Text style={styles.aiContent}>
              Nếu gia đình tối ưu chi phí ăn ngoài và săn sale đồ dùng, dự kiến sẽ tiết kiệm thêm được 800k – 1,3 triệu cho Quỹ học tập!
            </Text>
          </View>
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => router.push('/finance/savings-scenarios')}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaButtonText}>Xem kịch bản tiết kiệm</Text>
          <TrendingUp size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
        </TouchableOpacity>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  headerRight: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF5EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  balanceLabel: {
    ...typography.caption,
    color: colors.neutralGray,
    marginBottom: 4,
  },
  balanceRemaining: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  millionUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primaryOrange,
  },
  confidencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    gap: 4,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  balanceDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flowItem: {
    flex: 1,
  },
  flowSeparator: {
    width: 1,
    height: 32,
    backgroundColor: colors.borderLight,
    marginHorizontal: spacing.md,
  },
  flowLabel: {
    fontSize: 12,
    color: colors.neutralGray,
    marginBottom: 2,
  },
  flowIncome: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16A34A',
  },
  flowExpense: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: 4,
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.neutralGray,
    marginBottom: spacing.md,
  },
  stackedBarContainer: {
    flexDirection: 'row',
    height: 14,
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
    marginBottom: spacing.lg,
  },
  barSegment: {
    height: '100%',
  },
  tiersList: {
    gap: spacing.md,
  },
  tierItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tierDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
    marginRight: spacing.sm,
  },
  tierInfo: {
    flex: 1,
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  tierName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  tierAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  tierItemsText: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 16,
  },
  eventBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.lg,
  },
  eventIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    ...shadows.subtle,
  },
  eventInfo: {
    flex: 1,
  },
  eventHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 2,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  eventBadge: {
    backgroundColor: colors.primaryOrange,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  eventBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  eventDesc: {
    fontSize: 12,
    color: '#9A3412',
  },
  tiersCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs,
  },
  tierIconContainer: {
    marginTop: 2,
    marginRight: spacing.sm,
  },
  tierTextWrap: {
    flex: 1,
  },
  tierTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  tierTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  tagActual: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  tagActualText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  tagForecast: {
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  tagForecastText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#854D0E',
  },
  tierSub: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 18,
  },
  tierDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  aiCard: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    alignItems: 'center',
  },
  mascotImg: {
    marginRight: spacing.md,
  },
  aiTextContainer: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 4,
  },
  aiContent: {
    fontSize: 12,
    color: '#0369A1',
    lineHeight: 18,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
