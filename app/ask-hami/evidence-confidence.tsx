import React from 'react';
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
  Database,
  Wallet,
  FileText,
  Tv,
  Info,
  BarChart2,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function EvidenceConfidenceScreen() {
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
        {/* Mascot & Heading Row */}
        <View style={styles.mascotHeadingRow}>
          <Mascot name="happy" size={72} />
          <View style={styles.headingTextCol}>
            <Text style={styles.headingTitle}>HAMI dựa vào đâu?</Text>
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
            <Text style={styles.headingSub}>
              AI giải thích rõ dữ liệu, bằng chứng và độ chắc chắn của kết luận.
            </Text>
          </View>
        </View>

        {/* Conclusion Card */}
        <View style={styles.conclusionCard}>
          <HamiAiOrb size={50} state="idle" showFace={true} />
          <View style={styles.conclusionTextCol}>
            <Text style={styles.conclusionLabel}>Kết luận:</Text>
            <Text style={styles.conclusionValue}>
              {adviceData.recommendationTitle}
            </Text>
          </View>
        </View>

        {/* Card 1: Dữ liệu đã sử dụng */}
        <View style={styles.cardBox}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
              <Database size={18} color="#0284C7" />
            </View>
            <Text style={styles.cardHeaderTitle}>Dữ liệu đã sử dụng</Text>
          </View>

          <View style={styles.dataRow}>
            <View style={styles.dataLeft}>
              <Wallet size={16} color="#2A6B9C" />
              <Text style={styles.dataLabel}>Ngân sách tháng 11</Text>
            </View>
            <View style={styles.dataBadge}>
              <Text style={styles.dataBadgeText}>{adviceData.evidence.budgetMonth}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.dataRow}>
            <View style={styles.dataLeft}>
              <FileText size={16} color="#2A6B9C" />
              <Text style={styles.dataLabel}>Chi tiêu thiết yếu</Text>
            </View>
            <View style={styles.dataBadge}>
              <Text style={styles.dataBadgeText}>{adviceData.evidence.essentialExpense}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.dataRow}>
            <View style={styles.dataLeft}>
              <Tv size={16} color="#2A6B9C" />
              <Text style={styles.dataLabel}>TV phòng khách</Text>
            </View>
            <View style={styles.dataBadge}>
              <Text style={styles.dataBadgeText}>{adviceData.evidence.existingItem}</Text>
            </View>
          </View>
        </View>

        {/* Card 2: Thông tin còn thiếu */}
        <View style={styles.cardBox}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
              <Info size={18} color="#0284C7" />
            </View>
            <Text style={styles.cardHeaderTitle}>Thông tin còn thiếu</Text>
          </View>

          <View style={styles.missingItemCard}>
            <View style={styles.missingLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF0E5' }]}>
                <Tv size={18} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.missingLabel}>{adviceData.evidence.missingInfo}</Text>
            </View>

            <TouchableOpacity
              style={styles.addInfoBtn}
              onPress={() => router.push('/ask-hami/clarification')}
              activeOpacity={0.7}
            >
              <Text style={styles.addInfoText}>Bổ sung</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Card 3: Độ chắc chắn của kết luận */}
        <View style={styles.cardBox}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
              <BarChart2 size={18} color="#0284C7" />
            </View>
            <Text style={styles.cardHeaderTitle}>Độ chắc chắn của kết luận</Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${adviceData.confidencePercent}%` },
              ]}
            />
          </View>

          <Text style={styles.confidenceScoreText}>
            {adviceData.confidencePercent}% — Khá chắc chắn
          </Text>

          {/* Caption */}
          <View style={styles.captionBox}>
            <Info size={14} color="#0284C7" />
            <Text style={styles.captionText}>
              Độ chắc chắn tăng khi dữ liệu mới và đầy đủ hơn.
            </Text>
          </View>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.editDataBtn}
            onPress={() => router.push('/ask-hami/purchase-advice-input')}
            activeOpacity={0.7}
          >
            <Text style={styles.editDataText}>Sửa dữ liệu</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backResultBtn}
            onPress={() => router.push('/ask-hami/advice-result')}
            activeOpacity={0.85}
          >
            <Text style={styles.backResultText}>Quay lại kết quả</Text>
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
  mascotHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.md,
    gap: 12,
  },
  headingTextCol: {
    flex: 1,
  },
  headingTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
  },
  brushSvg: {
    marginTop: 2,
    marginBottom: 4,
  },
  headingSub: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    fontWeight: '500',
  },
  conclusionCard: {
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
  conclusionTextCol: {
    flex: 1,
    borderLeftWidth: 2,
    borderLeftColor: '#BAE6FD',
    paddingLeft: 10,
  },
  conclusionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy[900],
  },
  conclusionValue: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.navy[900],
    marginTop: 2,
  },
  cardBox: {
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
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  cardHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.navy[900],
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dataLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dataLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy[900],
  },
  dataBadge: {
    backgroundColor: '#EDF5FB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dataBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284C7',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  missingItemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF8F2',
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    borderRadius: 16,
    padding: 10,
    marginTop: 4,
  },
  missingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  missingLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  addInfoBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.primary.DEFAULT,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addInfoText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary.DEFAULT,
  },
  progressContainer: {
    height: 12,
    backgroundColor: '#E0F2FE',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 6,
  },
  confidenceScoreText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
    textAlign: 'right',
    marginBottom: spacing.sm,
  },
  captionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  captionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369A1',
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    marginTop: spacing.xs,
  },
  editDataBtn: {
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
  editDataText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
  backResultBtn: {
    flex: 1.4,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
  backResultText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
