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
import { LinearGradient } from 'expo-linear-gradient';
import {
  Calendar,
  Droplet,
  Milk,
  Zap,
  Wrench,
  Mail,
  BarChart2,
  ChevronRight,
  MessageCircle,
  Plus,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { monthlySpendingSummary } from '../../src/data/household';
import { useHousehold } from '../../src/context/HouseholdContext';

export default function HomeDashboardScreen() {
  const router = useRouter();
  const { displayFamilyGreeting } = useHousehold();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* 1. Header with Logo and Notification Bell */}
      <HamiHeader
        showLogo
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        showNotification
        hasNotificationDot
        onNotificationPress={() => router.push('/notifications')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Mascot Greeting (Dynamic Family Name) */}
        <View style={styles.greetingRow}>
          <View style={styles.mascotWrapper}>
            <Mascot name="happy" size={96} />
            <View style={styles.greetingRays}>
              <Svg width={28} height={28} viewBox="0 0 28 28">
                <Path d="M 6 14 L 2 13" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 9 8 L 4 5" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 16 6 L 15 2" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
              </Svg>
            </View>
          </View>

          <View style={styles.greetingTextContainer}>
            <Text style={styles.greetingTitle}>
              Chào buổi sáng,{'\n'}{displayFamilyGreeting}
            </Text>
            <View style={styles.orangeUnderline}>
              <Svg width={120} height={8} viewBox="0 0 120 8">
                <Path
                  d="M 2 4 Q 60 8 118 4"
                  stroke={colors.primary.DEFAULT}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </Svg>
            </View>
          </View>
        </View>

        {/* 3. Card "Hôm nay" */}
        <View style={styles.todayCard}>
          {/* Header */}
          <View style={styles.todayHeader}>
            <View style={styles.calendarIconBox}>
              <Calendar size={20} color={colors.primary.DEFAULT} strokeWidth={2.2} />
            </View>
            <Text style={styles.todayTitle}>Hôm nay</Text>
          </View>

          {/* List items */}
          <View style={styles.todayList}>
            {/* Item 1: Máy lọc nước cần bảo dưỡng */}
            <TouchableOpacity
              style={styles.taskItem}
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/inventory')}
            >
              <View style={[styles.taskIconCircle, { backgroundColor: '#FFF2E5' }]}>
                <Droplet size={18} color={colors.primary.DEFAULT} strokeWidth={2.4} />
              </View>
              <Text style={styles.taskText} numberOfLines={1}>
                Máy lọc nước cần bảo dưỡng
              </Text>
              <View style={[styles.actionBadge, { backgroundColor: '#FEF3C7' }]}>
                <Wrench size={14} color="#D97706" strokeWidth={2.4} />
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.itemDivider} />

            {/* Item 2: Sữa còn 1 hộp */}
            <TouchableOpacity
              style={styles.taskItem}
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/inventory')}
            >
              <View style={[styles.taskIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <Milk size={18} color="#0284C7" strokeWidth={2.4} />
              </View>
              <Text style={styles.taskText} numberOfLines={1}>
                Sữa còn 1 hộp
              </Text>
              <View style={[styles.actionBadge, { backgroundColor: '#E0F2FE' }]}>
                <Mail size={14} color="#0284C7" strokeWidth={2.4} />
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.itemDivider} />

            {/* Item 3: Tiền điện chưa thanh toán */}
            <TouchableOpacity
              style={styles.taskItem}
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/finance')}
            >
              <View style={[styles.taskIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Zap size={18} color="#16A34A" strokeWidth={2.4} />
              </View>
              <Text style={styles.taskText} numberOfLines={1}>
                Tiền điện chưa thanh toán
              </Text>
              <View style={[styles.actionBadge, { backgroundColor: '#DCFCE7' }]}>
                <Calendar size={14} color="#16A34A" strokeWidth={2.4} />
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. Card "Tháng này" (Dark Navy Gradient) */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/(tabs)/finance')}
        >
          <LinearGradient
            colors={[colors.navy[900], colors.navy[800]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.monthlyCard}
          >
            {/* Card Header */}
            <View style={styles.monthlyHeader}>
              <BarChart2 size={18} color="#93C5FD" strokeWidth={2.5} />
              <Text style={styles.monthlyTitle}>Tháng này</Text>
            </View>

            {/* Content Row */}
            <View style={styles.monthlyContentRow}>
              {/* Spent */}
              <View style={styles.metricBlock}>
                <Text style={styles.metricLabel}>Đã chi</Text>
                <Text style={styles.metricValue}>
                  {monthlySpendingSummary.spentFormatted}
                </Text>
              </View>

              <View style={styles.metricDivider} />

              {/* Remaining */}
              <View style={styles.metricBlock}>
                <Text style={styles.metricLabel}>Còn dự kiến</Text>
                <Text style={styles.metricValue}>
                  {monthlySpendingSummary.projectedFormatted}
                </Text>
              </View>

              {/* 3D Wallet Illustration */}
              <View style={styles.walletIllustrationContainer}>
                <View style={styles.walletSparkles}>
                  <Svg width={24} height={24} viewBox="0 0 24 24">
                    <Path d="M 6 12 L 2 11" stroke={colors.primary.DEFAULT} strokeWidth="2.5" strokeLinecap="round" />
                    <Path d="M 8 7 L 4 4" stroke={colors.primary.DEFAULT} strokeWidth="2.5" strokeLinecap="round" />
                    <Path d="M 14 5 L 13 1" stroke={colors.primary.DEFAULT} strokeWidth="2.5" strokeLinecap="round" />
                  </Svg>
                </View>
                <Mascot name="wallet" size={76} />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* 5. AI Summary Card */}
        <View style={styles.aiSummaryCard}>
          <HamiAiOrb size={52} state="idle" showFace={true} />
          <View style={styles.aiDivider} />
          <Text style={styles.aiSummaryText}>
            Gia đình đang đi đúng{'\n'}kế hoạch.
          </Text>
        </View>

        {/* 6. Quick Action Buttons */}
        <View style={styles.actionButtonsRow}>
          {/* Hỏi HAMI */}
          <TouchableOpacity
            style={styles.askHamiBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/(tabs)/ask-hami')}
          >
            <MessageCircle size={20} color={colors.navy[900]} strokeWidth={2.2} />
            <Text style={styles.askHamiBtnText}>Hỏi HAMI</Text>
          </TouchableOpacity>

          {/* Thêm vào kho */}
          <TouchableOpacity
            style={styles.addToInventoryBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/(tabs)/inventory')}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.6} />
            <Text style={styles.addToInventoryBtnText}>Thêm vào kho</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scrollContent: {
    paddingHorizontal: spacing.base,
    paddingTop: 8,
    paddingBottom: 24,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  mascotWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  greetingRays: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  greetingTextContainer: {
    flex: 1,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    lineHeight: 28,
  },
  orangeUnderline: {
    marginTop: 2,
  },
  todayCard: {
    backgroundColor: '#F5F9FD',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 16,
    ...shadows.subtle,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  calendarIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFF2E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  todayList: {
    gap: 10,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  taskIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  taskText: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  actionBadge: {
    width: 36,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#E7F0F8',
  },
  monthlyCard: {
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadows.card,
  },
  monthlyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  monthlyTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  monthlyContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricBlock: {
    flex: 1,
  },
  metricLabel: {
    fontSize: typography.sizes.xs,
    color: '#94A3B8',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: typography.weights.heavy,
    color: '#FFFFFF',
  },
  metricDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: 12,
  },
  walletIllustrationContainer: {
    position: 'relative',
    marginLeft: 8,
  },
  walletSparkles: {
    position: 'absolute',
    top: -6,
    left: -10,
    zIndex: 1,
  },
  aiSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF4FD',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  aiDivider: {
    width: 1.5,
    height: 38,
    backgroundColor: '#CBDCEE',
    marginHorizontal: 14,
  },
  aiSummaryText: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    lineHeight: 22,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  askHamiBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.full,
    ...shadows.subtle,
  },
  askHamiBtnText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  addToInventoryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 52,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: radius.full,
    ...shadows.primaryGlow,
  },
  addToInventoryBtnText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
});
