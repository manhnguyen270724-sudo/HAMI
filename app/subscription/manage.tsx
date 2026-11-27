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
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Crown,
  CreditCard,
  Receipt,
  CalendarX,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useSubscription } from '../../src/context/SubscriptionContext';

export default function ManageSubscriptionScreen() {
  const router = useRouter();
  const { currentPlan, renewalDate, isActive, cancelSubscription, upgradePlan } = useSubscription();

  const handleSwitchFamily = () => {
    Alert.alert(
      'Nâng cấp Gói Hộ gia đình',
      'Chỉ với 499.000đ/năm, cả gia đình 6 thành viên sẽ cùng sử dụng không giới hạn!',
      [
        {
          text: 'Xác nhận nâng cấp',
          onPress: () => {
            upgradePlan('family');
            Alert.alert('Thành công', 'Đã chuyển sang Gói Hộ gia đình thành công!');
          },
        },
        { text: 'Hủy' },
      ]
    );
  };

  const handleUpdatePayment = () => {
    Alert.alert(
      'Phương thức thanh toán',
      'Phương thức thanh toán được quản lý bảo mật thông qua Apple App Store hoặc Google Play Store.',
      [{ text: 'Đã hiểu' }]
    );
  };

  const handleViewInvoices = () => {
    Alert.alert(
      'Hóa đơn điện tử',
      `• Hóa đơn #HMI-8921: 89.000đ (20/11/2026 - Thành công)\n• Hóa đơn #HMI-7412: 89.000đ (20/10/2026 - Thành công)`,
      [{ text: 'Tải PDF' }, { text: 'Đóng' }]
    );
  };

  const handleCancelAutoRenew = () => {
    Alert.alert(
      'Hủy gia hạn tự động',
      'Bạn có chắc chắn muốn hủy gia hạn tự động không? Bạn vẫn có thể tiếp tục sử dụng quyền lợi HAMI Pro cho đến hết ngày 20/12/2026.',
      [
        {
          text: 'Xác nhận hủy',
          style: 'destructive',
          onPress: () => {
            cancelSubscription();
            Alert.alert('Đã hủy gia hạn', 'Gói cước sẽ không tự động gia hạn vào kỳ tiếp theo.');
          },
        },
        { text: 'Giữ lại gói cước' },
      ]
    );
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
        <Text style={styles.headerTitle}>Quản lý đăng ký</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner with Mascot */}
        <View style={styles.bannerCard}>
          <Mascot name="happy" size={72} style={styles.bannerMascot} />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerTitle}>
              {currentPlan === 'family' ? 'Gói Hộ gia đình' : 'HAMI Pro'}{' '}
              {isActive ? 'đang hoạt động' : '(Đã hủy gia hạn)'}
            </Text>
            <Text style={styles.bannerSub}>Mọi quyền lợi cao cấp đã sẵn sàng</Text>
          </View>
        </View>

        {/* Dual Info Boxes */}
        <View style={styles.dualBoxRow}>
          <View style={styles.infoBox}>
            <View style={styles.boxTop}>
              <CheckCircle2 size={16} color={colors.primaryOrange} />
              <Text style={styles.boxTitle}>
                {currentPlan === 'family' ? 'Hộ gia đình' : 'HAMI Pro'}
              </Text>
            </View>
            <Text style={styles.boxPrice}>
              {currentPlan === 'family' ? '499.000đ' : '89.000đ/tháng'}
            </Text>
            <Text style={styles.boxSub}>Gói hiện tại của bạn</Text>
          </View>

          <View style={styles.infoBox}>
            <View style={styles.boxTop}>
              <Calendar size={16} color={colors.primaryOrange} />
              <Text style={styles.boxTitle}>Gia hạn tiếp theo</Text>
            </View>
            <Text style={styles.boxDate}>{renewalDate}</Text>
            <Text style={styles.boxSub}>{isActive ? 'Tự động gia hạn' : 'Hết hạn vào ngày này'}</Text>
          </View>
        </View>

        {/* Section Gói của bạn */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Gói của bạn</Text>
            <View style={[styles.statusBadge, !isActive && styles.statusBadgeInactive]}>
              <View style={[styles.statusDot, !isActive && styles.statusDotInactive]} />
              <Text style={[styles.statusText, !isActive && styles.statusTextInactive]}>
                {isActive ? 'Đang hoạt động' : 'Chờ hết hạn'}
              </Text>
            </View>
          </View>

          {/* Plan Item Info */}
          <View style={styles.planCardItem}>
            <View style={styles.crownBox}>
              <Crown size={24} color={colors.primaryOrange} />
            </View>
            <View style={styles.planItemInfo}>
              <Text style={styles.planItemName}>
                {currentPlan === 'family' ? 'Gói Hộ gia đình' : 'HAMI Pro'}
              </Text>
              <Text style={styles.planItemDesc}>
                {currentPlan === 'family'
                  ? 'Gói dành cho tối đa 6 người'
                  : 'Gói dành cho một tài khoản'}
              </Text>
            </View>
            <Text style={styles.planItemPrice}>
              {currentPlan === 'family' ? '499.000đ' : '89.000đ/tháng'}
            </Text>
          </View>

          <View style={styles.cardDivider} />

          {/* Action List */}
          <View style={styles.actionsList}>
            {currentPlan !== 'family' && (
              <>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={handleSwitchFamily}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionLeft}>
                    <Crown size={20} color={colors.primaryOrange} />
                    <Text style={styles.actionTextBold}>
                      Đổi sang Gói Hộ gia đình – 499.000đ
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.neutralGray} />
                </TouchableOpacity>
                <View style={styles.itemDivider} />
              </>
            )}

            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleUpdatePayment}
              activeOpacity={0.7}
            >
              <View style={styles.actionLeft}>
                <CreditCard size={20} color="#0284C7" />
                <Text style={styles.actionText}>Cập nhật phương thức thanh toán</Text>
              </View>
              <ChevronRight size={18} color={colors.neutralGray} />
            </TouchableOpacity>

            <View style={styles.itemDivider} />

            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleViewInvoices}
              activeOpacity={0.7}
            >
              <View style={styles.actionLeft}>
                <Receipt size={20} color="#16A34A" />
                <Text style={styles.actionText}>Xem hóa đơn</Text>
              </View>
              <ChevronRight size={18} color={colors.neutralGray} />
            </TouchableOpacity>

            {isActive && (
              <>
                <View style={styles.itemDivider} />
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={handleCancelAutoRenew}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionLeft}>
                    <CalendarX size={20} color="#DC2626" />
                    <Text style={[styles.actionText, { color: '#DC2626' }]}>
                      Hủy gia hạn
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.neutralGray} />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Warning Note */}
        <View style={styles.warningNote}>
          <AlertTriangle size={18} color={colors.primaryOrange} style={{ marginRight: 8 }} />
          <Text style={styles.warningText}>
            Bạn vẫn dùng Pro đến hết chu kỳ đã thanh toán.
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
    marginBottom: spacing.md,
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
    fontSize: 17,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  bannerSub: {
    fontSize: 12,
    color: '#0369A1',
  },
  dualBoxRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  infoBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  boxTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  boxTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.neutralGray,
  },
  boxPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryOrange,
    marginBottom: 2,
  },
  boxDate: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  boxSub: {
    fontSize: 10,
    color: colors.neutralGray,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    gap: 4,
  },
  statusBadgeInactive: {
    backgroundColor: '#FEF9C3',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  statusDotInactive: {
    backgroundColor: '#CA8A04',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  statusTextInactive: {
    color: '#CA8A04',
  },
  planCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  crownBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planItemInfo: {
    flex: 1,
  },
  planItemName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  planItemDesc: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  planItemPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  actionsList: {
    gap: 0,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  actionTextBold: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  itemDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
  },
  warningNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  warningText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9A3412',
    flex: 1,
  },
});
