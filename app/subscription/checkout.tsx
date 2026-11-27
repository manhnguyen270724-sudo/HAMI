import React, { useState } from 'react';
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
  ArrowLeft,
  Crown,
  Tag,
  Layers,
  Wallet,
  CheckSquare,
  Square,
  Lock,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useSubscription } from '../../src/context/SubscriptionContext';

export default function CheckoutScreen() {
  const router = useRouter();
  const { upgradePlan } = useSubscription();

  const [agreed, setAgreed] = useState(true);

  const handleCheckout = () => {
    if (!agreed) {
      Alert.alert('Chưa đồng ý điều khoản', 'Vui lòng tích chọn đồng ý Điều khoản sử dụng và Chính sách bảo mật.');
      return;
    }
    upgradePlan('pro');
    router.push('/subscription/success');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Xác nhận đăng ký</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner with Mascot */}
        <View style={styles.bannerCard}>
          <Mascot name="excited" size={72} style={styles.bannerMascot} />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerTitle}>
              Hoàn tất đăng ký{'\n'}HAMI Pro ngay thôi!
            </Text>
          </View>
        </View>

        {/* Selected Plan Card */}
        <View style={styles.planCard}>
          <View style={styles.radioOuter}>
            <View style={styles.radioInner} />
          </View>

          <View style={styles.planInfo}>
            <Text style={styles.planName}>HAMI Pro</Text>
            <Text style={styles.planPrice}>89.000đ/tháng</Text>
            <Text style={styles.planAccount}>1 tài khoản</Text>
          </View>

          <View style={styles.crownBox}>
            <Crown size={28} color={colors.primaryOrange} />
          </View>
        </View>

        {/* Payment Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Thông tin thanh toán</Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryRowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF7ED' }]}>
                <Tag size={18} color={colors.primaryOrange} />
              </View>
              <Text style={styles.rowLabel}>Giá gói</Text>
            </View>
            <Text style={styles.rowValue}>89.000đ</Text>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.summaryRow}>
            <View style={styles.summaryRowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#F0F9FF' }]}>
                <Layers size={18} color="#0284C7" />
              </View>
              <Text style={styles.rowLabel}>Phí Store</Text>
            </View>
            <Text style={styles.rowValueSub}>Đã bao gồm</Text>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.summaryRow}>
            <View style={styles.summaryRowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Wallet size={18} color="#16A34A" />
              </View>
              <Text style={styles.rowLabelHighlight}>Thanh toán hôm nay</Text>
            </View>
            <Text style={styles.rowValueHighlight}>89.000đ</Text>
          </View>
        </View>

        {/* Legal Checkbox Row */}
        <View style={styles.legalRow}>
          <TouchableOpacity
            style={styles.checkboxTouch}
            onPress={() => setAgreed(!agreed)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {agreed ? (
              <CheckSquare size={22} color={colors.primaryOrange} />
            ) : (
              <Square size={22} color={colors.neutralGray} />
            )}
          </TouchableOpacity>

          <Text style={styles.legalText}>
            Tôi đồng ý{' '}
            <Text
              style={styles.legalLink}
              onPress={() => router.push('/legal/terms')}
            >
              Điều khoản sử dụng
            </Text>{' '}
            và{' '}
            <Text
              style={styles.legalLink}
              onPress={() => router.push('/legal/privacy')}
            >
              Chính sách bảo mật
            </Text>
          </Text>
        </View>

        {/* Checkout Button */}
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={handleCheckout}
          activeOpacity={0.85}
        >
          <Text style={styles.checkoutBtnText}>Tiếp tục thanh toán</Text>
        </TouchableOpacity>

        {/* Safe Badge */}
        <View style={styles.safeFooter}>
          <View style={styles.safeIconBox}>
            <Lock size={16} color={colors.primaryNavy} />
          </View>
          <Text style={styles.safeText}>
            Thanh toán an toàn qua App Store hoặc Google Play
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundCanvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  bannerMascot: {
    marginRight: spacing.md,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryNavy,
    lineHeight: 24,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primaryOrange,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primaryOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primaryOrange,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  planPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  planAccount: {
    fontSize: 12,
    color: colors.neutralGray,
    marginTop: 2,
  },
  crownBox: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.subtle,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  summaryTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  rowValueSub: {
    fontSize: 13,
    color: colors.neutralGray,
  },
  rowLabelHighlight: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  rowValueHighlight: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.primaryOrange,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.xs,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  checkboxTouch: {
    marginTop: 2,
  },
  legalText: {
    flex: 1,
    fontSize: 13,
    color: colors.primaryNavy,
    lineHeight: 18,
  },
  legalLink: {
    fontWeight: '700',
    textDecorationLine: 'underline',
    color: colors.primaryNavy,
  },
  checkoutBtn: {
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    ...shadows.primaryGlow,
    marginBottom: spacing.lg,
  },
  checkoutBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  safeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F9FF',
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 8,
  },
  safeIconBox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryNavy,
    flex: 1,
  },
});
