import React from 'react';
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
import {
  History,
  MessageSquare,
  Mic,
  Tv,
  Milk,
  Carrot,
  Airplay,
  ShieldCheck,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function AskHamiHomeScreen() {
  const router = useRouter();
  const { sendMessage } = useAskHami();

  const handleQuickQuestion = (query: string, route?: string) => {
    if (route) {
      router.push(route as any);
    } else {
      sendMessage(query);
      router.push('/ask-hami/text-chat');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <View style={styles.logoRow}>
          <Text style={styles.logoHami}>HAMI</Text>
          <Text style={styles.logoSub}>Trợ lý AI tiêu dùng cho gia đình Việt</Text>
        </View>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => router.push('/ask-hami/text-chat')}
          activeOpacity={0.7}
        >
          <History size={22} color={colors.navy[900]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text style={styles.headerTitle}>Hỏi HAMI</Text>

        {/* 3D AI Hologram Orb Center */}
        <View style={styles.orbWrapper}>
          <HamiAiOrb size={170} state="idle" showFace={true} />
        </View>

        {/* Heading question with orange brush */}
        <View style={styles.headingBox}>
          <Text style={styles.mainHeading}>Bạn muốn hỏi gì hôm nay?</Text>
          {/* Orange brush underline */}
          <Svg width={180} height={8} viewBox="0 0 180 8" style={styles.brushSvg}>
            <Path
              d="M3 5 Q 90 2, 177 4"
              stroke={colors.primary.DEFAULT}
              strokeWidth={5}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </View>

        {/* Big Search / Ask Input Bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity
            style={styles.inputLeft}
            activeOpacity={0.7}
            onPress={() => router.push('/ask-hami/text-chat')}
          >
            <MessageSquare size={20} color={colors.navy[900]} />
            <Text style={styles.inputPlaceholder}>
              Nhập câu hỏi hoặc nhấn micro
            </Text>
          </TouchableOpacity>

          <View style={styles.inputDivider} />

          <TouchableOpacity
            style={styles.micCircleBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/ask-hami/voice-listening')}
          >
            <Mic size={22} color="#FFFFFF" strokeWidth={2.4} />
          </TouchableOpacity>
        </View>

        {/* 4 Suggestion Cards (2x2 Grid) */}
        <View style={styles.suggestionsGrid}>
          {/* 1. Mua TV */}
          <TouchableOpacity
            style={styles.suggestionCard}
            activeOpacity={0.75}
            onPress={() =>
              handleQuickQuestion(
                'Tháng này mua TV được không?',
                '/ask-hami/purchase-advice-input'
              )
            }
          >
            <View style={[styles.suggestionIconBox, { backgroundColor: '#E0F2FE' }]}>
              <Tv size={22} color="#0284C7" strokeWidth={2} />
            </View>
            <Text style={styles.suggestionText}>Tháng này mua{'\n'}TV được không?</Text>
          </TouchableOpacity>

          {/* 2. Bao nhiêu sữa */}
          <TouchableOpacity
            style={styles.suggestionCard}
            activeOpacity={0.75}
            onPress={() => handleQuickQuestion('Nhà còn bao nhiêu sữa?')}
          >
            <View style={[styles.suggestionIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Milk size={22} color="#D97706" strokeWidth={2} />
            </View>
            <Text style={styles.suggestionText}>Nhà còn{'\n'}bao nhiêu sữa?</Text>
          </TouchableOpacity>

          {/* 3. Món nào sắp hết hạn */}
          <TouchableOpacity
            style={styles.suggestionCard}
            activeOpacity={0.75}
            onPress={() => handleQuickQuestion('Món nào sắp hết hạn?')}
          >
            <View style={[styles.suggestionIconBox, { backgroundColor: '#DCFCE7' }]}>
              <Carrot size={22} color="#16A34A" strokeWidth={2} />
            </View>
            <Text style={styles.suggestionText}>Món nào{'\n'}sắp hết hạn?</Text>
          </TouchableOpacity>

          {/* 4. Máy lạnh nên sửa hay thay */}
          <TouchableOpacity
            style={styles.suggestionCard}
            activeOpacity={0.75}
            onPress={() => handleQuickQuestion('Máy lạnh nên sửa hay thay?')}
          >
            <View style={[styles.suggestionIconBox, { backgroundColor: '#E0F2FE' }]}>
              <Airplay size={22} color="#0284C7" strokeWidth={2} />
            </View>
            <Text style={styles.suggestionText}>Máy lạnh nên{'\n'}sửa hay thay?</Text>
          </TouchableOpacity>
        </View>

        {/* Mascot Mascot Happy at the bottom */}
        <View style={styles.mascotSection}>
          <Mascot name="happy" size={94} />
          {/* Energy rays */}
          <Svg width={24} height={24} viewBox="0 0 24 24" style={styles.mascotRays}>
            <Path d="M4 18 L2 20" stroke={colors.primary.DEFAULT} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M12 10 L12 4" stroke={colors.primary.DEFAULT} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M20 16 L22 14" stroke={colors.primary.DEFAULT} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
        </View>

        {/* Privacy reassurance badge */}
        <View style={styles.privacyCard}>
          <ShieldCheck size={18} color="#64748B" />
          <Text style={styles.privacyText}>
            HAMI chỉ dùng dữ liệu gia đình bạn cho câu trả lời này.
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
  historyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.navy[900],
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  orbWrapper: {
    marginVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingBox: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  mainHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
    textAlign: 'center',
  },
  brushSvg: {
    marginTop: 2,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    width: '100%',
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  inputLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  inputPlaceholder: {
    fontSize: 14,
    fontWeight: '500',
    color: '#94A3B8',
    flex: 1,
  },
  inputDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E2EDF7',
    marginHorizontal: 8,
  },
  micCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    width: '100%',
    marginBottom: spacing.lg,
  },
  suggestionCard: {
    width: '47.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    ...shadows.sm,
  },
  suggestionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
    lineHeight: 20,
  },
  mascotSection: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: spacing.xs,
  },
  mascotRays: {
    position: 'absolute',
    top: 0,
    right: -10,
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  privacyText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
  },
});
