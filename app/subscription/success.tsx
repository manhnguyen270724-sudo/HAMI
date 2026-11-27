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
import {
  Crown,
  Receipt,
  TrendingUp,
  ShoppingCart,
  Sparkles,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiLogo } from '../../src/components/common/HamiLogo';
import { useSubscription } from '../../src/context/SubscriptionContext';

export default function UpgradeSuccessScreen() {
  const router = useRouter();
  const { renewalDate } = useSubscription();

  const unlockedFeatures = [
    {
      title: 'Quét hóa đơn không giới hạn',
      icon: Receipt,
      color: colors.primaryOrange,
      bgColor: '#FFF7ED',
    },
    {
      title: 'AI dự báo chi tiêu',
      icon: TrendingUp,
      color: '#0284C7',
      bgColor: '#F0F9FF',
    },
    {
      title: 'Tư vấn mua sắm thông minh',
      icon: ShoppingCart,
      color: '#16A34A',
      bgColor: '#DCFCE7',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Logo */}
        <View style={styles.topLogo}>
          <HamiLogo size="md" />
        </View>

        {/* Confetti & Mascot Hero */}
        <View style={styles.mascotHero}>
          <Mascot name="celebrating" size={130} />
          <Text style={styles.heroTitle}>Nâng cấp thành công!</Text>
          <Text style={styles.heroSub}>Gia đình bạn đã mở khóa HAMI Pro</Text>
        </View>

        {/* Plan Details Card */}
        <View style={styles.planCard}>
          <View style={styles.crownWrap}>
            <Crown size={28} color={colors.primaryOrange} />
          </View>
          <View style={styles.planInfoCol}>
            <Text style={styles.planName}>Gói HAMI Pro</Text>
            <Text style={styles.planPrice}>89.000đ/tháng</Text>
            <Text style={styles.planRenewal}>Gia hạn tiếp theo: {renewalDate}</Text>
          </View>
        </View>

        {/* Unlocked Features */}
        <View style={styles.featuresCard}>
          <Text style={styles.featuresTitle}>Quyền lợi đã mở khóa</Text>

          <View style={styles.featuresList}>
            {unlockedFeatures.map((f, idx) => {
              const IconComp = f.icon;
              return (
                <View key={idx} style={styles.featureItem}>
                  <View style={[styles.iconBox, { backgroundColor: f.bgColor }]}>
                    <IconComp size={20} color={f.color} />
                  </View>
                  <Text style={styles.featureItemText}>{f.title}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={styles.exploreBtn}
          onPress={() => router.push('/subscription/manage')}
          activeOpacity={0.85}
        >
          <Sparkles size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.exploreBtnText}>Khám phá HAMI Pro</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.7}
        >
          <Text style={styles.homeBtnText}>Về trang chủ</Text>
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
    alignItems: 'center',
  },
  topLogo: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  mascotHero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.primaryNavy,
    marginTop: spacing.md,
    marginBottom: 4,
  },
  heroSub: {
    fontSize: 14,
    color: colors.neutralGray,
  },
  planCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    ...shadows.card,
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  crownWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.subtle,
  },
  planInfoCol: {
    flex: 1,
  },
  planName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  planPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.primaryOrange,
  },
  planRenewal: {
    fontSize: 12,
    color: colors.neutralGray,
    marginTop: 2,
  },
  featuresCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.xl,
  },
  featuresTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  featuresList: {
    gap: spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureItemText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  exploreBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
    marginBottom: spacing.md,
  },
  exploreBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  homeBtn: {
    paddingVertical: 10,
  },
  homeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.neutralGray,
    textDecorationLine: 'underline',
  },
});
