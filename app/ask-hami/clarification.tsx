import React, { useState } from 'react';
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
  AlertTriangle,
  Maximize2,
  Percent,
  MoreHorizontal,
  Info,
} from 'lucide-react-native';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useAskHami } from '../../src/context/AskHamiContext';

const OPTIONS = [
  { id: 'broken', label: 'TV đang bị lỗi', icon: AlertTriangle, iconColor: '#EA580C', bg: '#FFF0E5' },
  { id: 'bigger', label: 'Muốn màn hình lớn hơn', icon: Maximize2, iconColor: '#0284C7', bg: '#E0F2FE' },
  { id: 'promo', label: 'Có khuyến mãi tốt', icon: Percent, iconColor: '#16A34A', bg: '#DCFCE7' },
  { id: 'other', label: 'Lý do khác', icon: MoreHorizontal, iconColor: '#64748B', bg: '#F1F5F9' },
];

export default function ClarificationScreen() {
  const router = useRouter();
  const { clarificationAnswer, setClarificationAnswer } = useAskHami();
  const [selectedId, setSelectedId] = useState('bigger');

  const handleContinue = () => {
    const opt = OPTIONS.find((o) => o.id === selectedId);
    if (opt) setClarificationAnswer(opt.label);
    router.push('/ask-hami/evidence-confidence');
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
        <Text style={styles.headerTitle}>HAMI cần hỏi thêm</Text>
        <TouchableOpacity style={styles.historyBtn} activeOpacity={0.7}>
          <History size={20} color={colors.navy[900]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascot Thinking with Question Mark + Orb */}
        <View style={styles.mascotSection}>
          <Mascot name="confused" size={96} />
          <View style={styles.orbMini}>
            <HamiAiOrb size={52} state="thinking" showFace={true} />
          </View>
        </View>

        {/* Question Card */}
        <View style={styles.questionCard}>
          <View style={styles.tvIconBox}>
            <Text style={{ fontSize: 20 }}>📺</Text>
          </View>
          <Text style={styles.questionText}>
            Bạn muốn mua TV mới vì TV hiện tại bị lỗi hay muốn nâng cấp trải nghiệm?
          </Text>
        </View>

        {/* Radio Options Card */}
        <View style={styles.optionsCard}>
          {OPTIONS.map((opt, idx) => {
            const IconComp = opt.icon;
            const isSelected = selectedId === opt.id;
            return (
              <React.Fragment key={opt.id}>
                {idx > 0 && <View style={styles.divider} />}
                <TouchableOpacity
                  style={styles.optionRow}
                  onPress={() => setSelectedId(opt.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.optionLeft}>
                    <View style={[styles.optionIconBox, { backgroundColor: opt.bg }]}>
                      <IconComp size={18} color={opt.iconColor} strokeWidth={2.2} />
                    </View>
                    <Text style={styles.optionLabel}>{opt.label}</Text>
                  </View>

                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleActive,
                    ]}
                  >
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {/* Privacy Note */}
        <View style={styles.privacyCard}>
          <Info size={18} color="#0284C7" />
          <Text style={styles.privacyText}>
            Câu trả lời giúp HAMI tư vấn chính xác hơn. HAMI sẽ không tự ghi nhớ nếu bạn chưa đồng ý.
          </Text>
        </View>

        {/* Actions Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Bỏ qua câu hỏi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.continueBtn}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.continueText}>Tiếp tục</Text>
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
  mascotSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
    gap: 16,
  },
  orbMini: {
    alignItems: 'center',
    justifyContent: 'center',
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
  tvIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
    lineHeight: 22,
  },
  optionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: colors.primary.DEFAULT,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary.DEFAULT,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EDF5FB',
    borderRadius: 16,
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.lg,
    gap: 10,
  },
  privacyText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: '#0369A1',
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: spacing.md,
  },
  skipBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
    textDecorationLine: 'underline',
  },
  continueBtn: {
    flex: 1.4,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
  continueText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
