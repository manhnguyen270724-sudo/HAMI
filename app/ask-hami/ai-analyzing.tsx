import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  History,
  Wallet,
  FileText,
  Package,
  Layers,
  Check,
  Clock,
  RotateCw,
  Volume2,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function AiAnalyzingScreen() {
  const router = useRouter();
  const { adviceData } = useAskHami();

  // Progress simulation of 4 stages
  const [step, setStep] = useState(2); // Step 3 is analyzing

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStep(3); // Step 4 analyzing
    }, 1200);

    const t2 = setTimeout(() => {
      setStep(4); // All done!
      router.push('/ask-hami/advice-result');
    }, 2800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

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
        <Text style={styles.headerTitle}>Hỏi HAMI</Text>
        <TouchableOpacity style={styles.historyBtn} activeOpacity={0.7}>
          <History size={20} color={colors.navy[900]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Bubble */}
        <View style={styles.questionCard}>
          <View style={styles.soundIconBox}>
            <Volume2 size={18} color="#0284C7" />
          </View>
          <Text style={styles.questionText}>
            Tháng này gia đình có thể mua {adviceData.productName} {adviceData.price.toLocaleString('vi-VN')}đ không?
          </Text>
        </View>

        {/* Center Thinking Hologram Orb with Orbit */}
        <View style={styles.orbContainer}>
          <HamiAiOrb size={170} state="thinking" showFace={true} />
        </View>

        {/* Heading title */}
        <View style={styles.titleContainer}>
          <Text style={styles.analyzingTitle}>HAMI đang phân tích</Text>
          {/* Orange brush underline */}
          <Svg width={160} height={6} viewBox="0 0 160 6" style={styles.brushSvg}>
            <Path
              d="M2 4 Q 80 1, 158 3"
              stroke={colors.primary.DEFAULT}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
          <Text style={styles.analyzingSub}>
            Đang xem xét ngân sách, nhu cầu và các lựa chọn phù hợp...
          </Text>
        </View>

        {/* Checklist Card */}
        <View style={styles.checklistCard}>
          {/* Step 1: Ngân sách */}
          <View style={styles.checkRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Wallet size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowTitle}>Kiểm tra ngân sách tháng</Text>
            </View>
            <View style={styles.donePill}>
              <Check size={13} color="#16A34A" strokeWidth={3} />
              <Text style={styles.doneText}>Đã xong</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Step 2: Khoản thiết yếu */}
          <View style={styles.checkRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <FileText size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowTitle}>Kiểm tra khoản thiết yếu</Text>
            </View>
            <View style={styles.donePill}>
              <Check size={13} color="#16A34A" strokeWidth={3} />
              <Text style={styles.doneText}>Đã xong</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Step 3: Tìm đồ tương tự */}
          <View style={styles.checkRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF0E5' }]}>
                <Package size={18} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.rowTitle}>Tìm đồ tương tự trong nhà</Text>
            </View>
            {step >= 3 ? (
              <View style={styles.donePill}>
                <Check size={13} color="#16A34A" strokeWidth={3} />
                <Text style={styles.doneText}>Đã xong</Text>
              </View>
            ) : (
              <View style={styles.checkingPill}>
                <RotateCw size={13} color={colors.primary.DEFAULT} />
                <Text style={styles.checkingText}>Đang kiểm tra</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Step 4: So sánh các kịch bản */}
          <View style={styles.checkRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Layers size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowTitle}>So sánh các kịch bản</Text>
            </View>
            {step >= 4 ? (
              <View style={styles.donePill}>
                <Check size={13} color="#16A34A" strokeWidth={3} />
                <Text style={styles.doneText}>Đã xong</Text>
              </View>
            ) : (
              <View style={styles.waitingPill}>
                <Clock size={13} color="#94A3B8" />
                <Text style={styles.waitingText}>Chờ</Text>
              </View>
            )}
          </View>
        </View>

        {/* Mascot Reminder Banner */}
        <View style={styles.reminderBanner}>
          <Mascot name="encouraging" size={60} style={styles.reminderMascot} />
          <View style={styles.reminderTextCol}>
            <Text style={styles.reminderText}>
              HAMI không tự mua hoặc thanh toán.
            </Text>
          </View>
        </View>

        {/* Stop Button */}
        <TouchableOpacity
          style={styles.stopBtn}
          onPress={() => router.push('/ask-hami/advice-result')}
          activeOpacity={0.7}
        >
          <Text style={styles.stopBtnText}>Dừng phân tích</Text>
        </TouchableOpacity>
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
  questionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 20,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#D4E8F8',
    width: '100%',
    marginBottom: spacing.md,
    gap: 12,
  },
  soundIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0F0FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
    lineHeight: 20,
  },
  orbContainer: {
    marginVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  analyzingTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
  },
  brushSvg: {
    marginTop: 2,
    marginBottom: 6,
  },
  analyzingSub: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  checklistCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F8EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  doneText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  checkingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0E5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  checkingText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary.DEFAULT,
  },
  waitingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  waitingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 18,
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#D4E8F8',
    gap: spacing.sm,
  },
  reminderMascot: {
    marginRight: spacing.xs,
  },
  reminderTextCol: {
    flex: 1,
    borderLeftWidth: 2,
    borderLeftColor: '#BAE6FD',
    paddingLeft: spacing.sm,
  },
  reminderText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  stopBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    ...shadows.sm,
  },
  stopBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
});
