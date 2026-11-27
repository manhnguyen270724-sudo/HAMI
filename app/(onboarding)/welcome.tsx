import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Package, ShoppingCart, Calendar } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius } from '../../src/theme/tokens';
import { HamiLogo } from '../../src/components/common/HamiLogo';
import { HamiButton } from '../../src/components/common/HamiButton';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function WelcomeScreen() {
  const router = useRouter();

  const features = [
    {
      id: 'f1',
      title: 'Biết nhà đang có gì',
      icon: <Package size={24} color={colors.navy[900]} strokeWidth={2} />,
    },
    {
      id: 'f2',
      title: 'Hỏi trước khi mua',
      icon: <ShoppingCart size={24} color={colors.navy[900]} strokeWidth={2} />,
    },
    {
      id: 'f3',
      title: 'Nhắc việc đúng lúc',
      icon: <Calendar size={24} color={colors.navy[900]} strokeWidth={2} />,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Logo Header */}
        <View style={styles.logoHeader}>
          <HamiLogo size="md" />
        </View>

        {/* Mascot Illustration with Rays */}
        <View style={styles.mascotContainer}>
          <View style={styles.mascotWrapper}>
            <Mascot name="happy" size={170} />
            {/* Orange energy rays */}
            <View style={styles.rays}>
              <Svg width={36} height={36} viewBox="0 0 36 36">
                <Path d="M 8 18 L 2 16" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 12 10 L 6 6" stroke={colors.primary.DEFAULT} strokeWidth="3.2" strokeLinecap="round" />
                <Path d="M 20 6 L 18 0" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
              </Svg>
            </View>
          </View>
        </View>

        {/* Main Heading & Underline */}
        <View style={styles.headingSection}>
          <Text style={styles.title}>
            Quản lý ngôi nhà{'\n'}nhẹ nhàng hơn
          </Text>
          <View style={styles.orangeUnderline}>
            <Svg width={140} height={10} viewBox="0 0 140 10">
              <Path
                d="M 5 4 Q 70 9 135 4"
                stroke={colors.primary.DEFAULT}
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>

          <Text style={styles.subtitle}>
            HAMI giúp gia đình theo dõi đồ dùng,{'\n'}chi tiêu và đưa ra quyết định tốt hơn.
          </Text>
        </View>

        {/* 3 Feature Cards */}
        <View style={styles.featuresList}>
          {features.map((feat) => (
            <View key={feat.id} style={styles.featureCard}>
              <View style={styles.featureIconContainer}>{feat.icon}</View>
              <Text style={styles.featureText}>{feat.title}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonSection}>
          <HamiButton
            title="Bắt đầu"
            size="lg"
            variant="primary"
            onPress={() => router.push('/(onboarding)/create-or-join')}
          />
          <HamiButton
            title="Tôi đã có tài khoản"
            size="lg"
            variant="secondary"
            style={styles.secondaryButton}
            onPress={() => router.replace('/(tabs)')}
          />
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
    paddingHorizontal: spacing.lg,
    paddingTop: 16,
    paddingBottom: 32,
    alignItems: 'center',
  },
  logoHeader: {
    alignItems: 'center',
    marginBottom: 8,
  },
  mascotContainer: {
    marginVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotWrapper: {
    position: 'relative',
  },
  rays: {
    position: 'absolute',
    top: -8,
    left: -20,
  },
  headingSection: {
    alignItems: 'center',
    marginVertical: 12,
  },
  title: {
    fontSize: 27,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    textAlign: 'center',
    lineHeight: 34,
  },
  orangeUnderline: {
    marginTop: -4,
    marginBottom: 10,
    alignItems: 'center',
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 4,
  },
  featuresList: {
    width: '100%',
    marginVertical: 18,
    gap: 12,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFD',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: '#FFF5EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  buttonSection: {
    width: '100%',
    marginTop: 10,
    gap: 12,
  },
  secondaryButton: {
    backgroundColor: '#EDF5FC',
    borderColor: '#D7E6F4',
  },
});
