import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Home, Link2, Check, ShieldCheck } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius } from '../../src/theme/tokens';
import { HamiButton } from '../../src/components/common/HamiButton';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function CreateOrJoinScreen() {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState<'create' | 'join'>('create');

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header with Progress */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color={colors.navy[900]} strokeWidth={2.5} />
        </TouchableOpacity>

        <View style={styles.stepIndicatorContainer}>
          <Text style={styles.stepText}>Bước 1/4</Text>
          <View style={styles.progressBarRow}>
            <View style={[styles.progressSegment, styles.progressActive]} />
            <View style={styles.progressSegment} />
            <View style={styles.progressSegment} />
            <View style={styles.progressSegment} />
          </View>
        </View>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Bắt đầu với gia đình của bạn</Text>
          <View style={styles.orangeUnderline}>
            <Svg width={130} height={8} viewBox="0 0 130 8">
              <Path
                d="M 4 4 Q 65 8 126 4"
                stroke={colors.primary.DEFAULT}
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
          <Text style={styles.subtitle}>
            Mỗi gia đình dùng chung một không gian dữ liệu riêng.
          </Text>
        </View>

        {/* Mascot Center */}
        <View style={styles.mascotContainer}>
          <Mascot name="happy" size={150} />
        </View>

        {/* 2 Options Cards */}
        <View style={styles.optionsList}>
          {/* Option 1: Tạo gia đình mới */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setSelectedOption('create')}
            style={[
              styles.optionCard,
              selectedOption === 'create' && styles.optionCardSelected,
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: '#FFF2E5' }]}>
              <Home size={26} color={colors.primary.DEFAULT} strokeWidth={2} />
            </View>

            <View style={styles.cardTextContent}>
              <Text style={styles.cardTitle}>Tạo gia đình mới</Text>
              <Text style={styles.cardSubtitle}>
                Thiết lập ngôi nhà và mời thành viên
              </Text>
            </View>

            <View
              style={[
                styles.radioCircle,
                selectedOption === 'create' && styles.radioCircleSelected,
              ]}
            >
              {selectedOption === 'create' && (
                <Check size={16} color="#FFFFFF" strokeWidth={3} />
              )}
            </View>
          </TouchableOpacity>

          {/* Option 2: Tham gia gia đình */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setSelectedOption('join')}
            style={[
              styles.optionCard,
              selectedOption === 'join' && styles.optionCardSelected,
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: '#EBF4FF' }]}>
              <Link2 size={26} color={colors.navy[900]} strokeWidth={2} />
            </View>

            <View style={styles.cardTextContent}>
              <Text style={styles.cardTitle}>Tham gia gia đình</Text>
              <Text style={styles.cardSubtitle}>
                Dùng link hoặc mã được chia sẻ
              </Text>
            </View>

            <View
              style={[
                styles.radioCircle,
                selectedOption === 'join' && styles.radioCircleSelected,
              ]}
            >
              {selectedOption === 'join' && (
                <Check size={16} color="#FFFFFF" strokeWidth={3} />
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Security Note Banner */}
        <View style={styles.securityBanner}>
          <ShieldCheck size={20} color={colors.navy[900]} strokeWidth={2} />
          <View style={styles.bannerDivider} />
          <Text style={styles.securityText}>
            Chỉ thành viên được cấp quyền mới xem được dữ liệu.
          </Text>
        </View>

        {/* Next Button */}
        <View style={styles.footerSection}>
          <HamiButton
            title="Tiếp tục"
            size="lg"
            variant="primary"
            onPress={() => router.push('/(onboarding)/household-profile')}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIndicatorContainer: {
    alignItems: 'center',
  },
  stepText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    marginBottom: 6,
  },
  progressBarRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressSegment: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DCEBFA',
  },
  progressActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  headerPlaceholder: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 32,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 8,
  },
  title: {
    fontSize: 25,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    textAlign: 'center',
  },
  orangeUnderline: {
    marginTop: -3,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  mascotContainer: {
    alignItems: 'center',
    marginVertical: 18,
  },
  optionsList: {
    width: '100%',
    gap: 14,
    marginVertical: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
  },
  optionCardSelected: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
    backgroundColor: '#FFFDFB',
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardTextContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    marginBottom: 3,
  },
  cardSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  radioCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#C7DDF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  radioCircleSelected: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF6FD',
    borderRadius: radius.xl,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 14,
    marginBottom: 24,
  },
  bannerDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#CBDCEE',
    marginHorizontal: 10,
  },
  securityText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
  footerSection: {
    width: '100%',
  },
});
