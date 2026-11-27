import React from 'react';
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
  Calendar,
  Wallet,
  FileText,
  Tv,
  ChevronRight,
  Volume2,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function AdviceResultScreen() {
  const router = useRouter();
  const { adviceData } = useAskHami();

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
        <Text style={styles.headerTitle}>Kết quả tư vấn</Text>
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

        {/* Small AI Orb */}
        <View style={styles.orbWrapper}>
          <HamiAiOrb size={64} state="idle" showFace={true} />
        </View>

        <Text style={styles.analyzedLeadText}>
          HAMI đã phân tích tình hình và đưa ra khuyến nghị sau:
        </Text>

        {/* Big Recommendation Card */}
        <View style={styles.recCard}>
          <View style={styles.recHeaderRow}>
            <View style={styles.recIconBox}>
              <Calendar size={22} color={colors.primary.DEFAULT} strokeWidth={2.4} />
            </View>
            <Text style={styles.recLabel}>Khuyến nghị</Text>
          </View>

          <View style={styles.headlineWrapper}>
            <Text style={styles.recHeadline}>{adviceData.recommendationTitle}</Text>
            {/* Orange brush underline */}
            <Svg width={220} height={8} viewBox="0 0 220 8" style={styles.brushSvg}>
              <Path
                d="M3 5 Q 110 2, 217 4"
                stroke={colors.primary.DEFAULT}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>

          <Text style={styles.recSub}>{adviceData.recommendationSub}</Text>

          {/* Metric Rows */}
          <View style={styles.metricsBox}>
            <View style={styles.metricRow}>
              <View style={styles.metricLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: '#E8F2FA' }]}>
                  <Wallet size={16} color="#2A6B9C" />
                </View>
                <Text style={styles.metricLabel}>Ngân sách còn lại</Text>
              </View>
              <Text style={styles.metricVal}>{adviceData.remainingBudget}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metricRow}>
              <View style={styles.metricLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: '#E8F2FA' }]}>
                  <FileText size={16} color="#2A6B9C" />
                </View>
                <Text style={styles.metricLabel}>Khoản chưa thanh toán</Text>
              </View>
              <Text style={styles.metricVal}>{adviceData.unpaidBills}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metricRow}>
              <View style={styles.metricLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: '#E8F2FA' }]}>
                  <Tv size={16} color="#2A6B9C" />
                </View>
                <Text style={styles.metricLabel}>TV đang dùng</Text>
              </View>
              <Text style={styles.metricVal}>{adviceData.existingItemStatus}</Text>
            </View>
          </View>

          {/* Card Footer: Confidence & Evidence link */}
          <View style={styles.cardFooter}>
            <View style={styles.confidencePill}>
              <Text style={styles.confidenceText}>
                Độ chắc chắn <Text style={{ fontWeight: '900' }}>{adviceData.confidencePercent}%</Text>
              </Text>
            </View>

            <TouchableOpacity
              style={styles.evidenceLink}
              onPress={() => router.push('/ask-hami/evidence-confidence')}
              activeOpacity={0.7}
            >
              <Text style={styles.evidenceLinkText}>Xem HAMI dựa vào đâu</Text>
              <ChevronRight size={16} color="#0284C7" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Mascot Center */}
        <View style={styles.mascotSection}>
          <Mascot name="happy" size={96} />
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.askMoreBtn}
            onPress={() => router.push('/ask-hami/clarification')}
            activeOpacity={0.7}
          >
            <Text style={styles.askMoreText}>Hỏi thêm</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.viewPlanBtn}
            onPress={() => router.push('/ask-hami/action-approval')}
            activeOpacity={0.85}
          >
            <Text style={styles.viewPlanText}>Xem kế hoạch</Text>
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
  orbWrapper: {
    marginVertical: spacing.xs,
  },
  analyzedLeadText: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  recCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.lg,
    width: '100%',
    marginBottom: spacing.md,
    ...shadows.card,
  },
  recHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.xs,
  },
  recIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  headlineWrapper: {
    marginVertical: 4,
  },
  recHeadline: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
  },
  brushSvg: {
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  recSub: {
    fontSize: 14,
    color: colors.navy[700],
    lineHeight: 20,
    marginBottom: spacing.md,
    fontWeight: '500',
  },
  metricsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2EDF7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: spacing.md,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  metricLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy[900],
  },
  metricVal: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.navy[900],
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  confidencePill: {
    backgroundColor: '#EDF5FB',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  confidenceText: {
    fontSize: 12,
    color: '#0284C7',
    fontWeight: '600',
  },
  evidenceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  evidenceLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
  },
  mascotSection: {
    marginVertical: spacing.xs,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    marginTop: spacing.xs,
  },
  askMoreBtn: {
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
  askMoreText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
  viewPlanBtn: {
    flex: 1.4,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
  viewPlanText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
