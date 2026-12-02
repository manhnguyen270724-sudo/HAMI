import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  User,
  Coins,
  Calendar,
  TrendingUp,
  Utensils,
  ShoppingBag,
  Home,
  GraduationCap,
  ChevronRight,
  ChevronDown,
} from 'lucide-react-native';
import Svg, { Path, Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useFinance } from '../../src/context/FinanceContext';

export default function FinanceOverviewScreen() {
  const router = useRouter();
  const { totalIncome, totalExpense, remainingActual, essentialRemaining, usableAmount, goals } =
    useFinance();

  const [selectedMonth, setSelectedMonth] = useState('Tháng 11/2026');

  const mainGoal = goals[0];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header synchronized with Home */}
      <HamiHeader
        showLogo
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        rightAction={
          <View style={styles.topActions}>
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => router.push('/notifications')}
            >
              <Bell size={20} color={colors.navy[900]} />
              <View style={styles.bellDot} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => router.push('/(tabs)/family')}
            >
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
        <View style={styles.headerSection}>
          <View style={styles.titleCol}>
            <View style={styles.titleIconRow}>
              <View style={styles.titleIconBox}>
                <Coins size={22} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.pageTitle}>Tài chính gia đình</Text>
            </View>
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

            {/* Month selector pill */}
            <TouchableOpacity
              style={styles.monthPill}
              onPress={() =>
                Alert.alert('Chọn kỳ tài chính', 'Đang hiển thị dữ liệu Tháng 11/2026')
              }
              activeOpacity={0.7}
            >
              <Calendar size={14} color={colors.navy[900]} />
              <Text style={styles.monthPillText}>{selectedMonth}</Text>
              <ChevronDown size={14} color={colors.navy[900]} />
            </TouchableOpacity>
          </View>

          {/* Mascot Happy with Energy Rays */}
          <View style={styles.mascotBox}>
            <Mascot name="happy" size={82} />
            <Svg width={22} height={20} viewBox="0 0 22 20" style={styles.mascotRays}>
              <Path d="M4 16 L2 18" stroke={colors.primary.DEFAULT} strokeWidth={2.5} strokeLinecap="round" />
              <Path d="M10 8 L10 2" stroke={colors.primary.DEFAULT} strokeWidth={2.5} strokeLinecap="round" />
              <Path d="M18 14 L21 12" stroke={colors.primary.DEFAULT} strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
          </View>
        </View>

        {/* 1. Dark Navy Balance Card */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/finance/transactions')}
        >
          <LinearGradient
            colors={[colors.navy[900], '#163A5F']}
            style={styles.balanceCard}
          >
            <View style={styles.balanceCols}>
              {/* Thu nhập */}
              <View style={styles.balanceCol}>
                <Text style={styles.balanceLabel}>Thu nhập</Text>
                <Text style={styles.balanceVal}>
                  {(totalIncome / 1000000).toLocaleString('vi-VN')} triệu
                </Text>
              </View>

              <Text style={styles.operatorText}>−</Text>

              {/* Đã chi */}
              <View style={styles.balanceCol}>
                <Text style={styles.balanceLabel}>Đã chi</Text>
                <Text style={styles.balanceVal}>
                  {(totalExpense / 1000000).toFixed(1).replace('.', ',')} triệu
                </Text>
              </View>

              <Text style={styles.operatorText}>=</Text>

              {/* Còn lại thực tế */}
              <View style={styles.remainingPillContainer}>
                <Text style={styles.remainingPillLabel}>Còn lại thực tế</Text>
                <Text style={styles.remainingPillVal}>
                  {(remainingActual / 1000000).toFixed(1).replace('.', ',')} triệu
                </Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* 2. Projection Split Card (Soft Blue) */}
        <TouchableOpacity
          style={styles.projectionCard}
          activeOpacity={0.85}
          onPress={() => router.push('/finance/next-month-forecast')}
        >
          {/* Left: Chi thiết yếu còn lại */}
          <View style={styles.projCol}>
            <View style={styles.projIconRow}>
              <View style={[styles.projIconBox, { backgroundColor: '#E0F2FE' }]}>
                <TrendingUp size={16} color="#0284C7" />
              </View>
              <Text style={styles.projLabel}>Chi thiết yếu còn lại</Text>
            </View>
            <Text style={styles.projVal}>
              {(essentialRemaining / 1000000).toLocaleString('vi-VN')} triệu
            </Text>
          </View>

          <View style={styles.projDivider} />

          {/* Right: Có thể sử dụng */}
          <View style={styles.projCol}>
            <View style={styles.projIconRow}>
              <Text style={{ fontSize: 18 }}>👛</Text>
              <Text style={styles.projLabel}>Có thể sử dụng</Text>
            </View>
            <Text style={[styles.projVal, { color: colors.primary.DEFAULT }]}>
              {(usableAmount / 1000000).toFixed(1).replace('.', ',')} triệu
            </Text>
          </View>
        </TouchableOpacity>

        {/* 3. Top Spending Categories Card */}
        <TouchableOpacity
          style={styles.categoriesCard}
          activeOpacity={0.85}
          onPress={() => router.push('/finance/spending-categories')}
        >
          {/* Row 1: Ăn uống */}
          <View style={styles.catRow}>
            <View style={[styles.catIconBox, { backgroundColor: '#FFF0E5' }]}>
              <Utensils size={18} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.catTitle}>Ăn uống</Text>
            <View style={styles.progressContainer}>
              <View style={[styles.progressBarFill, { width: '64%' }]} />
            </View>
            <Text style={styles.catPercent}>64%</Text>
            <Text style={styles.catAmount}>3,2 triệu</Text>
            <ChevronRight size={16} color="#94A3B8" />
          </View>

          <View style={styles.divider} />

          {/* Row 2: Mua sắm */}
          <View style={styles.catRow}>
            <View style={[styles.catIconBox, { backgroundColor: '#E0F2FE' }]}>
              <ShoppingBag size={18} color="#0284C7" />
            </View>
            <Text style={styles.catTitle}>Mua sắm</Text>
            <View style={styles.progressContainer}>
              <View style={[styles.progressBarFill, { width: '45%' }]} />
            </View>
            <Text style={styles.catPercent}>45%</Text>
            <Text style={styles.catAmount}>1,8 triệu</Text>
            <ChevronRight size={16} color="#94A3B8" />
          </View>

          <View style={styles.divider} />

          {/* Row 3: Nhà cửa */}
          <View style={styles.catRow}>
            <View style={[styles.catIconBox, { backgroundColor: '#DCFCE7' }]}>
              <Home size={18} color="#16A34A" />
            </View>
            <Text style={styles.catTitle}>Nhà cửa</Text>
            <View style={styles.progressContainer}>
              <View style={[styles.progressBarFill, { width: '60%' }]} />
            </View>
            <Text style={styles.catPercent}>60%</Text>
            <Text style={styles.catAmount}>2,4 triệu</Text>
            <ChevronRight size={16} color="#94A3B8" />
          </View>
        </TouchableOpacity>

        {/* 4. Mục tiêu chung Card */}
        <TouchableOpacity
          style={styles.goalCard}
          activeOpacity={0.85}
          onPress={() => router.push('/finance/shared-goals')}
        >
          <View style={styles.goalHeaderRow}>
            <View style={styles.goalHeaderIcon}>
              <Calendar size={18} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.goalHeaderTitle}>Mục tiêu chung</Text>
          </View>

          <View style={styles.goalItemBox}>
            <View style={styles.goalLeftRow}>
              <View style={[styles.catIconBox, { backgroundColor: '#E0F2FE' }]}>
                <GraduationCap size={20} color="#0284C7" />
              </View>
              <Text style={styles.goalItemTitle}>{mainGoal.title}</Text>
            </View>
            <View style={styles.goalRightRow}>
              <Text style={styles.goalScoreText}>
                <Text style={{ color: colors.primary.DEFAULT }}>
                  {mainGoal.currentAmount / 1000000}
                </Text>
                /{mainGoal.targetAmount / 1000000} triệu
              </Text>
              <ChevronRight size={16} color="#0284C7" />
            </View>
          </View>

          {/* Goal progress bar */}
          <View style={styles.goalProgressBar}>
            <View
              style={[
                styles.goalBarFill,
                {
                  width: `${(mainGoal.currentAmount / mainGoal.targetAmount) * 100}%`,
                },
              ]}
            />
          </View>
        </TouchableOpacity>

        {/* 5. AI Insight Card */}
        <TouchableOpacity
          style={styles.aiCard}
          activeOpacity={0.85}
          onPress={() => router.push('/finance/advice-impact')}
        >
          <HamiAiOrb size={46} state="idle" showFace={true} />
          <View style={styles.aiDivider} />
          <Text style={styles.aiText}>Chi tiêu đang trong kế hoạch.</Text>
        </TouchableOpacity>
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
  headerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.xs,
  },
  titleCol: {
    flex: 1,
  },
  titleIconRow: {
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
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
  },
  brushSvg: {
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    alignSelf: 'flex-start',
    gap: 6,
    ...shadows.subtle,
  },
  monthPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy[900],
  },
  mascotBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotRays: {
    position: 'absolute',
    top: -5,
    right: -8,
  },
  balanceCard: {
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 14,
    marginVertical: spacing.md,
    ...shadows.card,
  },
  balanceCols: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceCol: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 4,
  },
  balanceVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  operatorText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 12,
  },
  remainingPillContainer: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  remainingPillLabel: {
    fontSize: 11,
    color: '#FFF0E5',
    fontWeight: '700',
    marginBottom: 2,
  },
  remainingPillVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  projectionCard: {
    flexDirection: 'row',
    backgroundColor: '#EDF5FB',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4E8F8',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  projCol: {
    flex: 1,
    alignItems: 'center',
  },
  projIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  projIconBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.navy[900],
  },
  projVal: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.navy[900],
  },
  projDivider: {
    width: 1,
    height: '80%',
    backgroundColor: '#CBDCEE',
    alignSelf: 'center',
  },
  categoriesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },
  catIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
    width: 65,
  },
  progressContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E2EDF7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 4,
  },
  catPercent: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    width: 32,
    textAlign: 'right',
  },
  catAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
    minWidth: 55,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  goalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  goalHeaderIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
  },
  goalItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  goalLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  goalItemTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
  },
  goalRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goalScoreText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
  },
  goalProgressBar: {
    height: 8,
    backgroundColor: '#E2EDF7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: '100%',
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 4,
  },
  aiCard: {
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
    height: 32,
    backgroundColor: '#BAE6FD',
  },
  aiText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
  },
});
