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
import Svg, { Path, Defs, LinearGradient, Stop, Circle as SvgCircle } from 'react-native-svg';
import {
  ArrowLeft,
  TrendingDown,
  Sparkles,
  ShoppingBag,
  Layers,
  PiggyBank,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function AdviceImpactScreen() {
  const router = useRouter();

  const metrics = [
    {
      title: 'Lãng phí thực phẩm',
      value: '-22%',
      desc: 'Nhờ tính năng cảnh báo hạn dùng và gợi ý nấu ăn',
      icon: ShoppingBag,
      color: '#16A34A',
    },
    {
      title: 'Mua trùng đồ dùng',
      value: '-4 lần',
      desc: 'Nhờ tra cứu kho nhà thông minh trước khi ra siêu thị',
      icon: Layers,
      color: colors.primaryOrange,
    },
    {
      title: 'Tích lũy tăng thêm',
      value: '+3,9 tr',
      desc: 'Được chuyển thẳng vào Quỹ học tập cho bé',
      icon: PiggyBank,
      color: '#3B82F6',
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
        <Text style={styles.headerTitle}>Hiệu quả tư vấn HAMI</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Hero Savings Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Chi ngoài kế hoạch giảm</Text>
              <Text style={styles.heroSavings}>
                1,3 <Text style={styles.millionUnit}>triệu / tháng</Text>
              </Text>
            </View>
            <View style={styles.percentPill}>
              <TrendingDown size={16} color="#16A34A" />
              <Text style={styles.percentPillText}>-41%</Text>
            </View>
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.compareRow}>
            <View style={styles.compareItem}>
              <Text style={styles.compareLabel}>Trước khi dùng HAMI</Text>
              <Text style={styles.compareBefore}>3,2 triệu</Text>
            </View>
            <View style={styles.compareSeparator} />
            <View style={styles.compareItem}>
              <Text style={styles.compareLabel}>Sau khi có HAMI</Text>
              <Text style={styles.compareAfter}>1,9 triệu</Text>
            </View>
          </View>
        </View>

        {/* 3 Impact Metrics */}
        <Text style={styles.sectionHeading}>Những thay đổi tích cực rõ rệt</Text>
        <View style={styles.metricsList}>
          {metrics.map((m, idx) => {
            const IconComp = m.icon;
            return (
              <View key={idx} style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: `${m.color}15` }]}>
                  <IconComp size={22} color={m.color} />
                </View>
                <View style={styles.metricInfo}>
                  <View style={styles.metricHeader}>
                    <Text style={styles.metricTitle}>{m.title}</Text>
                    <Text style={[styles.metricVal, { color: m.color }]}>{m.value}</Text>
                  </View>
                  <Text style={styles.metricDesc}>{m.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* 6-Month Trend Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Xu hướng chi ngoài kế hoạch</Text>
              <Text style={styles.chartSubtitle}>Qua 6 tháng gần nhất (đơn vị: triệu đồng)</Text>
            </View>
            <View style={styles.badgeSuccess}>
              <ShieldCheck size={12} color="#16A34A" />
              <Text style={styles.badgeSuccessText}>Xu hướng giảm</Text>
            </View>
          </View>

          {/* SVG Trend Line */}
          <View style={styles.svgWrap}>
            <Svg width="100%" height={160} viewBox="0 0 320 160">
              <Defs>
                <LinearGradient id="gradientImpact" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor={colors.primaryOrange} stopOpacity="0.3" />
                  <Stop offset="100%" stopColor={colors.primaryOrange} stopOpacity="0.0" />
                </LinearGradient>
              </Defs>

              {/* Shaded Area */}
              <Path
                d="M 20 30 L 70 38 L 120 32 L 180 85 L 240 102 L 300 115 L 300 150 L 20 150 Z"
                fill="url(#gradientImpact)"
              />

              {/* Line */}
              <Path
                d="M 20 30 L 70 38 L 120 32 L 180 85 L 240 102 L 300 115"
                fill="none"
                stroke={colors.primaryOrange}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Points */}
              <SvgCircle cx={20} cy={30} r={4} fill={colors.primaryNavy} />
              <SvgCircle cx={70} cy={38} r={4} fill={colors.primaryNavy} />
              <SvgCircle cx={120} cy={32} r={4} fill={colors.primaryNavy} />
              <SvgCircle cx={180} cy={85} r={4} fill={colors.primaryOrange} />
              <SvgCircle cx={240} cy={102} r={4} fill={colors.primaryOrange} />
              <SvgCircle cx={300} cy={115} r={5} fill={colors.primaryOrange} />
            </Svg>

            {/* Labels below chart */}
            <View style={styles.chartLabelsRow}>
              <Text style={styles.chartMonth}>T6</Text>
              <Text style={styles.chartMonth}>T7</Text>
              <Text style={styles.chartMonth}>T8</Text>
              <Text style={[styles.chartMonth, styles.chartMonthActive]}>T9 (HAMI)</Text>
              <Text style={[styles.chartMonth, styles.chartMonthActive]}>T10</Text>
              <Text style={[styles.chartMonth, styles.chartMonthActive]}>T11</Text>
            </View>
          </View>
        </View>

        {/* AI Insight */}
        <View style={styles.aiReviewCard}>
          <Mascot name="cheering" size={60} style={styles.mascotImg} />
          <View style={styles.aiReviewContent}>
            <View style={styles.aiReviewHeader}>
              <Sparkles size={16} color={colors.primaryOrange} />
              <Text style={styles.aiReviewTitle}>Đánh giá từ HAMI</Text>
            </View>
            <Text style={styles.aiReviewText}>
              Thói quen hỏi HAMI trước khi mua sắm các thiết bị lớn và quét hóa đơn kho nhà đã giúp cả nhà kiểm soát ngân sách rất vững vàng!
            </Text>
          </View>
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => router.push('/finance/spending-categories')}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaButtonText}>Xem chi tiết cơ cấu chi tiêu</Text>
          <ArrowRight size={20} color="#FFFFFF" />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroLabel: {
    fontSize: 12,
    color: colors.neutralGray,
    marginBottom: 4,
  },
  heroSavings: {
    fontSize: 32,
    fontWeight: '800',
    color: '#16A34A',
  },
  millionUnit: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  percentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    gap: 4,
  },
  percentPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#16A34A',
  },
  heroDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compareItem: {
    flex: 1,
  },
  compareSeparator: {
    width: 1,
    height: 32,
    backgroundColor: colors.borderLight,
    marginHorizontal: spacing.md,
  },
  compareLabel: {
    fontSize: 11,
    color: colors.neutralGray,
    marginBottom: 2,
  },
  compareBefore: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.neutralGray,
    textDecorationLine: 'line-through',
  },
  compareAfter: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  sectionHeading: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  metricsList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  metricIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  metricInfo: {
    flex: 1,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  metricVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  metricDesc: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 16,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  chartSubtitle: {
    fontSize: 11,
    color: colors.neutralGray,
  },
  badgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    gap: 4,
  },
  badgeSuccessText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },
  svgWrap: {
    alignItems: 'center',
  },
  chartLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 8,
    marginTop: spacing.xs,
  },
  chartMonth: {
    fontSize: 11,
    color: colors.neutralGray,
    fontWeight: '600',
  },
  chartMonthActive: {
    color: colors.primaryOrange,
    fontWeight: '700',
  },
  aiReviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.xl,
  },
  mascotImg: {
    marginRight: spacing.md,
  },
  aiReviewContent: {
    flex: 1,
  },
  aiReviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  aiReviewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  aiReviewText: {
    fontSize: 12,
    color: '#9A3412',
    lineHeight: 16,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    gap: 8,
    ...shadows.primaryGlow,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
