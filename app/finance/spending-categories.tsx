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
  Bell,
  User,
  BarChart2,
  Utensils,
  Home,
  ShoppingBag,
  Car,
  MoreHorizontal,
  TrendingUp,
  Calendar,
  ChevronRight,
  Coins,
} from 'lucide-react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';

export default function SpendingCategoriesScreen() {
  const router = useRouter();
  const [period, setPeriod] = useState<'month' | 'quarter'>('month');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header synchronized with Home */}
      <HamiHeader
        showLogo
        showBack
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        rightAction={
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.circleBtn} onPress={() => router.push('/notifications')}>
              <Bell size={20} color={colors.navy[900]} />
              <View style={styles.bellDot} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.circleBtn} onPress={() => router.push('/(tabs)/family')}>
              <User size={20} color={colors.navy[900]} />
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Mascot Row */}
        <View style={styles.titleRow}>
          <View style={styles.titleLeft}>
            <View style={styles.titleIconBox}>
              <BarChart2 size={22} color={colors.primary.DEFAULT} />
            </View>
            <View>
              <Text style={styles.pageTitle}>Chi tiêu theo danh mục</Text>
              {/* Orange brush underline */}
              <Svg width={180} height={6} viewBox="0 0 180 6" style={styles.brushSvg}>
                <Path
                  d="M2 4 Q 90 1, 178 3"
                  stroke={colors.primary.DEFAULT}
                  strokeWidth={4}
                  strokeLinecap="round"
                  fill="none"
                />
              </Svg>
            </View>
          </View>
          <View style={styles.mascotBox}>
            <Mascot name="happy" size={72} />
          </View>
        </View>

        {/* Navy Summary Card */}
        <View style={styles.navyCard}>
          <View style={styles.navyCols}>
            {/* Đã chi */}
            <View style={styles.navyCol}>
              <View style={styles.navyBadge}>
                <Coins size={12} color="#38BDF8" />
                <Text style={styles.navyBadgeText}>Đã chi (thực tế)</Text>
              </View>
              <Text style={styles.navyVal}>15,4 triệu</Text>
            </View>

            <View style={styles.navyDivider} />

            {/* Đã cam kết */}
            <View style={styles.navyCol}>
              <View style={styles.navyBadge}>
                <Calendar size={12} color="#FBBF24" />
                <Text style={styles.navyBadgeText}>Đã cam kết (kế hoạch)</Text>
              </View>
              <Text style={styles.navyVal}>2,8 triệu</Text>
            </View>

            <View style={styles.navyDivider} />

            {/* Dự báo cả tháng */}
            <View style={styles.navyCol}>
              <View style={styles.navyBadge}>
                <TrendingUp size={12} color="#4ADE80" />
                <Text style={styles.navyBadgeText}>Dự báo cả tháng</Text>
              </View>
              <Text style={styles.navyVal}>18,2 triệu</Text>
            </View>
          </View>
        </View>

        {/* Segment Switcher: Tháng / Quý */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, period === 'month' && styles.segmentBtnActive]}
            onPress={() => setPeriod('month')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.segmentText,
                period === 'month' && styles.segmentTextActive,
              ]}
            >
              Tháng
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segmentBtn, period === 'quarter' && styles.segmentBtnActive]}
            onPress={() => setPeriod('quarter')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.segmentText,
                period === 'quarter' && styles.segmentTextActive,
              ]}
            >
              Quý
            </Text>
          </TouchableOpacity>
        </View>

        {/* Donut Chart Card */}
        <View style={styles.donutCard}>
          {/* Donut Chart Graphic */}
          <View style={styles.donutBox}>
            <Svg width={150} height={150} viewBox="0 0 150 150">
              <G rotation="-90" origin="75, 75">
                {/* 1. Ăn uống (Orange, 21%) */}
                <Circle
                  cx="75"
                  cy="75"
                  r="52"
                  stroke="#FF7A1A"
                  strokeWidth="24"
                  strokeDasharray="68 326"
                  strokeDashoffset="0"
                  fill="none"
                />
                {/* 2. Nhà cửa (Cyan, 16%) */}
                <Circle
                  cx="75"
                  cy="75"
                  r="52"
                  stroke="#38BDF8"
                  strokeWidth="24"
                  strokeDasharray="52 326"
                  strokeDashoffset="-70"
                  fill="none"
                />
                {/* 3. Mua sắm (Yellow, 12%) */}
                <Circle
                  cx="75"
                  cy="75"
                  r="52"
                  stroke="#FBBF24"
                  strokeWidth="24"
                  strokeDasharray="38 326"
                  strokeDashoffset="-124"
                  fill="none"
                />
                {/* 4. Đi lại (Green, 10%) */}
                <Circle
                  cx="75"
                  cy="75"
                  r="52"
                  stroke="#86EFAC"
                  strokeWidth="24"
                  strokeDasharray="34 326"
                  strokeDashoffset="-164"
                  fill="none"
                />
                {/* 5. Khác (Muted Navy, 41%) */}
                <Circle
                  cx="75"
                  cy="75"
                  r="52"
                  stroke="#94A3B8"
                  strokeWidth="24"
                  strokeDasharray="128 326"
                  strokeDashoffset="-200"
                  fill="none"
                />
              </G>
            </Svg>
            {/* Center Text */}
            <View style={styles.donutCenter}>
              <Text style={styles.donutVal}>15,4</Text>
              <Text style={styles.donutUnit}>triệu</Text>
            </View>
          </View>

          {/* Legend Rows */}
          <View style={styles.legendCol}>
            {/* Ăn uống */}
            <View style={styles.legendRow}>
              <View style={[styles.legendIconBox, { backgroundColor: '#FFF0E5' }]}>
                <Utensils size={14} color="#FF7A1A" />
              </View>
              <Text style={styles.legendTitle}>Ăn uống</Text>
              <Text style={styles.legendAmount}>3,2tr</Text>
            </View>

            {/* Nhà cửa */}
            <View style={styles.legendRow}>
              <View style={[styles.legendIconBox, { backgroundColor: '#E0F2FE' }]}>
                <Home size={14} color="#0284C7" />
              </View>
              <Text style={styles.legendTitle}>Nhà cửa</Text>
              <Text style={styles.legendAmount}>2,4tr</Text>
            </View>

            {/* Mua sắm */}
            <View style={styles.legendRow}>
              <View style={[styles.legendIconBox, { backgroundColor: '#FEF3C7' }]}>
                <ShoppingBag size={14} color="#D97706" />
              </View>
              <Text style={styles.legendTitle}>Mua sắm</Text>
              <Text style={styles.legendAmount}>1,8tr</Text>
            </View>

            {/* Đi lại */}
            <View style={styles.legendRow}>
              <View style={[styles.legendIconBox, { backgroundColor: '#DCFCE7' }]}>
                <Car size={14} color="#16A34A" />
              </View>
              <Text style={styles.legendTitle}>Đi lại</Text>
              <Text style={styles.legendAmount}>1,6tr</Text>
            </View>

            {/* Khác */}
            <View style={styles.legendRow}>
              <View style={[styles.legendIconBox, { backgroundColor: '#F1F5F9' }]}>
                <MoreHorizontal size={14} color="#64748B" />
              </View>
              <Text style={styles.legendTitle}>Khác</Text>
              <Text style={styles.legendAmount}>6,4tr</Text>
            </View>
          </View>
        </View>

        {/* Trend Pill */}
        <View style={styles.trendPillContainer}>
          <View style={styles.trendPill}>
            <TrendingUp size={16} color="#16A34A" />
            <Text style={styles.trendText}>
              Tăng <Text style={{ fontWeight: '900' }}>8%</Text> so với tháng trước
            </Text>
          </View>
        </View>

        {/* Thay đổi đáng chú ý Card */}
        <View style={styles.notableSection}>
          <View style={styles.notableHeaderRow}>
            <View style={styles.notableIconBox}>
              <Calendar size={18} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.notableHeading}>Thay đổi đáng chú ý</Text>
          </View>

          <TouchableOpacity
            style={styles.notableCard}
            onPress={() => router.push('/finance/transactions')}
            activeOpacity={0.8}
          >
            <View style={styles.notableLeft}>
              <View style={[styles.notableThumb, { backgroundColor: '#E0F2FE' }]}>
                <ShoppingBag size={18} color="#0284C7" />
              </View>
              <Text style={styles.notableText}>
                Mua sắm tăng <Text style={{ color: colors.primary.DEFAULT, fontWeight: '900' }}>650.000đ</Text>
              </Text>
            </View>

            <View style={styles.notableRight}>
              <Text style={styles.viewTxText}>Xem giao dịch</Text>
              <ChevronRight size={16} color="#0284C7" />
            </View>
          </TouchableOpacity>
        </View>

        {/* AI Insight Card */}
        <View style={styles.aiInsightCard}>
          <HamiAiOrb size={44} state="idle" showFace={true} />
          <View style={styles.aiDivider} />
          <Text style={styles.aiInsightText}>
            Phần tăng chủ yếu đến từ đồ dùng khai trường.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  logoRow: {
    flexDirection: 'column',
  },
  logoHami: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: -2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.xs,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.navy[900],
  },
  brushSvg: {
    marginTop: 2,
  },
  mascotBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navyCard: {
    backgroundColor: colors.navy[900],
    borderRadius: 20,
    padding: spacing.md,
    marginVertical: spacing.md,
    ...shadows.card,
  },
  navyCols: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navyCol: {
    alignItems: 'center',
    flex: 1,
  },
  navyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  navyBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
  },
  navyVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  navyDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: 4,
    marginBottom: spacing.md,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 22,
  },
  segmentBtnActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  donutCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.card,
  },
  donutBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 150,
    height: 150,
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  donutVal: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.navy[900],
  },
  donutUnit: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy[900],
    marginTop: -2,
  },
  legendCol: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  legendTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy[900],
    flex: 1,
  },
  legendAmount: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.navy[900],
  },
  trendPillContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F8EF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  trendText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16A34A',
  },
  notableSection: {
    marginBottom: spacing.md,
  },
  notableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.xs,
  },
  notableIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notableHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
  },
  notableCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    ...shadows.sm,
  },
  notableLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  notableThumb: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notableText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  notableRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewTxText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284C7',
  },
  aiInsightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4E8F8',
    padding: spacing.md,
    gap: 12,
    ...shadows.sm,
  },
  aiDivider: {
    width: 2,
    height: 30,
    backgroundColor: '#BAE6FD',
  },
  aiInsightText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy[900],
    lineHeight: 18,
  },
});
