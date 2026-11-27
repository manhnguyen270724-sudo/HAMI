import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  History,
  ShieldCheck,
  Tv,
  Coins,
  Tag,
  Calendar,
  CheckCircle2,
  Ban,
  Check,
  Target,
  Lock,
} from 'lucide-react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function ActionApprovalScreen() {
  const router = useRouter();
  const { adviceData, approvePlan } = useAskHami();
  const [agreed, setAgreed] = useState(true);

  const handleConfirmPlan = () => {
    if (!agreed) {
      Alert.alert('Chưa xác nhận', 'Vui lòng tích chọn đồng ý tạo mục tiêu và lời nhắc.');
      return;
    }

    approvePlan();

    Alert.alert(
      'Kế hoạch đã được kích hoạt! 🎉',
      `HAMI đã tạo mục tiêu tiết kiệm 12 triệu và đặt lịch nhắc nhở vào ngày ${adviceData.actionPlan.remindDate}.`,
      [
        {
          text: 'Về trang chủ',
          onPress: () => router.push('/(tabs)'),
        },
        {
          text: 'Xem mục tiêu',
          onPress: () => router.push('/(tabs)/finance'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={colors.navy[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Xác nhận kế hoạch</Text>
        <TouchableOpacity style={styles.historyBtn} activeOpacity={0.7}>
          <History size={20} color={colors.navy[900]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascot & Transparency Banner */}
        <View style={styles.transparencyRow}>
          <Mascot name="achievement-unlocked" size={72} />
          <View style={styles.transparencyCol}>
            <View style={styles.shieldTitleRow}>
              <View style={styles.shieldIconBox}>
                <ShieldCheck size={18} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.shieldTitle}>
                Kế hoạch được tạo{'\n'}minh bạch với AI
              </Text>
            </View>
            <Text style={styles.shieldSub}>
              Bạn kiểm soát mục tiêu, nhắc nhở và mọi hành động của HAMI.
            </Text>
          </View>
        </View>

        {/* Action Plan Main Card */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <View style={styles.tvIconBox}>
              <Tv size={20} color={colors.primary.DEFAULT} strokeWidth={2.4} />
            </View>
            <Text style={styles.planMainTitle}>
              {adviceData.actionPlan.title}
            </Text>
          </View>

          <View style={styles.planDivider} />

          {/* Row 1: Đặt ngân sách */}
          <View style={styles.planItemRow}>
            <View style={[styles.miniCircle, { backgroundColor: '#E0F2FE' }]}>
              <Coins size={16} color="#0284C7" />
            </View>
            <Text style={styles.planItemText}>
              Đặt ngân sách mục tiêu <Text style={styles.boldText}>{adviceData.actionPlan.targetBudget}</Text>
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Row 2: Theo dõi giá */}
          <View style={styles.planItemRow}>
            <View style={[styles.miniCircle, { backgroundColor: '#E0F2FE' }]}>
              <Tag size={16} color="#0284C7" />
            </View>
            <Text style={styles.planItemText}>
              Theo dõi giá <Text style={styles.boldText}>{adviceData.actionPlan.trackingProduct}</Text>
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Row 3: Nhắc lại ngày */}
          <View style={styles.planItemRow}>
            <View style={[styles.miniCircle, { backgroundColor: '#E0F2FE' }]}>
              <Calendar size={16} color="#0284C7" />
            </View>
            <Text style={styles.planItemText}>
              Nhắc lại ngày <Text style={styles.boldText}>{adviceData.actionPlan.remindDate}</Text>
            </Text>
          </View>
        </View>

        {/* Card: HAMI sẽ làm */}
        <View style={styles.willDoCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.checkIconBox}>
              <CheckCircle2 size={18} color="#16A34A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.willDoTitle}>HAMI sẽ làm</Text>
              <Text style={styles.cardSub}>
                Những hành động HAMI sẽ thực hiện cho kế hoạch này.
              </Text>
            </View>
          </View>

          <View style={styles.willDoContentRow}>
            <View style={styles.actionsList}>
              <View style={styles.actionItem}>
                <Check size={16} color="#16A34A" strokeWidth={3} />
                <Text style={styles.actionItemText}>Tạo mục tiêu tiết kiệm</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.actionItem}>
                <Check size={16} color="#16A34A" strokeWidth={3} />
                <Text style={styles.actionItemText}>Tạo lời nhắc</Text>
              </View>
            </View>

            {/* Target Illustration */}
            <View style={styles.targetGraphic}>
              <Svg width={60} height={60} viewBox="0 0 60 60">
                <Circle cx="30" cy="30" r="26" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
                <Circle cx="30" cy="30" r="18" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2" />
                <Circle cx="30" cy="30" r="10" fill="#EF4444" />
                {/* Arrow */}
                <Path d="M 45 15 L 30 30" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
                <Path d="M 45 15 L 50 10 L 40 10 Z" fill="#0284C7" />
              </Svg>
            </View>
          </View>
        </View>

        {/* Card: HAMI sẽ không làm */}
        <View style={styles.wontDoCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.banIconBox}>
              <Ban size={18} color="#EF4444" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.wontDoTitle}>HAMI sẽ không làm</Text>
              <Text style={styles.cardSub}>
                Để bạn luôn chủ động và an toàn.
              </Text>
            </View>
          </View>

          <View style={styles.willDoContentRow}>
            <View style={styles.actionsList}>
              <View style={styles.actionItem}>
                <Ban size={16} color="#EF4444" strokeWidth={2.5} />
                <Text style={styles.actionItemText}>Không tự đặt hàng</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.actionItem}>
                <Ban size={16} color="#EF4444" strokeWidth={2.5} />
                <Text style={styles.actionItemText}>Không tự thanh toán</Text>
              </View>
            </View>

            {/* Safe Wallet Illustration */}
            <View style={styles.targetGraphic}>
              <Svg width={60} height={60} viewBox="0 0 60 60">
                <Defs>
                  <SvgLinearGradient id="walletGrad" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0%" stopColor="#FDBA74" />
                    <Stop offset="100%" stopColor="#EA580C" />
                  </SvgLinearGradient>
                </Defs>
                <Rect x="8" y="16" width="44" height="32" rx="8" fill="url(#walletGrad)" />
                <Circle cx="40" cy="32" r="5" fill="#FFFFFF" />
                {/* Shield with lock */}
                <Circle cx="20" cy="40" r="10" fill="#0284C7" />
                <Rect x="17" y="38" width="6" height="5" rx="1" fill="#FFFFFF" />
                <Path d="M 18 38 L 18 36 C 18 34, 22 34, 22 36 L 22 38" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
              </Svg>
            </View>
          </View>
        </View>

        {/* Agreement Checkbox */}
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setAgreed(!agreed)}
          activeOpacity={0.7}
        >
          <View style={[styles.checkboxSquare, agreed && styles.checkboxActive]}>
            {agreed && <Check size={16} color="#FFFFFF" strokeWidth={3} />}
          </View>
          <Text style={styles.checkboxLabel}>
            Tôi đồng ý tạo mục tiêu và lời nhắc
          </Text>
        </TouchableOpacity>

        {/* Action Buttons Row */}
        <View style={styles.bottomButtonsRow}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Hủy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.confirmPlanBtn}
            onPress={handleConfirmPlan}
            activeOpacity={0.85}
          >
            <Text style={styles.confirmPlanText}>Xác nhận tạo kế hoạch</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E8F2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.navy[900],
  },
  historyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
    alignItems: 'center',
  },
  transparencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.md,
    gap: 12,
  },
  transparencyCol: {
    flex: 1,
  },
  shieldTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  shieldIconBox: {
    marginTop: 2,
  },
  shieldTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.navy[900],
    lineHeight: 22,
  },
  shieldSub: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    fontWeight: '500',
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
    ...shadows.card,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.xs,
  },
  tvIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planMainTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.navy[900],
  },
  planDivider: {
    height: 1,
    backgroundColor: '#E2EDF7',
    marginVertical: spacing.xs,
  },
  planItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  miniCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planItemText: {
    fontSize: 14,
    color: colors.navy[900],
    fontWeight: '500',
    flex: 1,
  },
  boldText: {
    fontWeight: '900',
    color: colors.navy[900],
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  willDoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  wontDoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: spacing.xs,
  },
  checkIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6F8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  banIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  willDoTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.navy[900],
  },
  wontDoTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.navy[900],
  },
  cardSub: {
    fontSize: 11,
    color: colors.text.secondary,
    fontWeight: '500',
    marginTop: 1,
  },
  willDoContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  actionsList: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2EDF7',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  actionItemText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  targetGraphic: {
    marginLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    width: '100%',
    gap: 12,
    marginBottom: spacing.lg,
    ...shadows.subtle,
  },
  checkboxSquare: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
    flex: 1,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
  confirmPlanBtn: {
    flex: 1.6,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
  confirmPlanText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
