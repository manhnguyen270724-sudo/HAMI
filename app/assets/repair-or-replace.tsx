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
  Bell,
  User,
  Wrench,
  RotateCcw,
  Zap,
  Check,
  Target,
  ShoppingCart,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function RepairOrReplaceScreen() {
  const router = useRouter();

  const handleChooseReplace = () => {
    Alert.alert(
      'Phương án thay thế',
      'HAMI đã lọc ra 3 mẫu máy giặt tiết kiệm điện Inverter đời mới phù hợp nhất với ngân sách gia đình!',
      [
        {
          text: 'Hỏi HAMI tư vấn',
          onPress: () => router.push('/(tabs)/ask-hami'),
        },
        { text: 'Xong' },
      ]
    );
  };

  const handleBookRepair = () => {
    Alert.alert(
      'Đặt lịch sửa chữa',
      'Đã ghi nhận yêu cầu đặt lịch thợ sửa máy giặt. HAMI sẽ lưu hóa đơn sửa chữa để theo dõi chi phí!',
      [
        {
          text: 'Về trang chủ',
          onPress: () => router.push('/(tabs)'),
        },
        { text: 'Đóng' },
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
        <Text style={styles.headerTitle}>Sửa hay thay?</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/notifications')}
            activeOpacity={0.7}
          >
            <Bell size={20} color={colors.primaryNavy} />
            <View style={styles.bellDot} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/(tabs)/family')}
            activeOpacity={0.7}
          >
            <User size={20} color={colors.primaryNavy} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Device Info Card (Electrolux 8 years) */}
        <View style={styles.deviceCard}>
          <View style={styles.devicePlaceholderBox}>
            <Layers size={54} color={colors.primaryNavy} />
            <Text style={styles.devicePlaceholderText}>Máy giặt Electrolux cũ</Text>
          </View>

          <View style={styles.deviceInfoCol}>
            <Text style={styles.deviceName}>Máy giặt Electrolux</Text>
            <View style={styles.badgeRow}>
              <View style={styles.badgeItem}>
                <Calendar size={13} color={colors.primaryNavy} />
                <Text style={styles.badgeText}>Đã dùng 8 năm</Text>
              </View>
              <View style={[styles.badgeItem, styles.badgeRed]}>
                <ShieldAlert size={13} color="#DC2626" />
                <Text style={styles.badgeRedText}>Bảo hành đã hết</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Cost & Consumption Breakdown */}
        <View style={styles.statsCard}>
          {/* Sửa chữa */}
          <View style={styles.statItem}>
            <View style={styles.statLabelRow}>
              <View style={styles.iconCircleOrange}>
                <Wrench size={16} color={colors.primaryOrange} />
              </View>
              <Text style={styles.statTitle}>Chi phí sửa dự kiến</Text>
            </View>
            <Text style={styles.statNumberOrange}>3,2 triệu</Text>
          </View>
          <View style={styles.barContainer}>
            <View style={[styles.barFill, { width: '38%', backgroundColor: colors.primaryOrange }]} />
          </View>

          <View style={styles.statDivider} />

          {/* Thay mới */}
          <View style={styles.statItem}>
            <View style={styles.statLabelRow}>
              <View style={styles.iconCircleNavy}>
                <RotateCcw size={16} color={colors.primaryNavy} />
              </View>
              <Text style={styles.statTitle}>Thay mới từ</Text>
            </View>
            <Text style={styles.statNumberNavy}>8,5 triệu</Text>
          </View>
          <View style={styles.barContainer}>
            <View style={[styles.barFill, { width: '100%', backgroundColor: colors.primaryNavy }]} />
          </View>

          <View style={styles.statDivider} />

          {/* Mức hao điện */}
          <View style={styles.statItem}>
            <View style={styles.statLabelRow}>
              <View style={styles.iconCircleRed}>
                <Zap size={16} color="#DC2626" />
              </View>
              <Text style={styles.statTitle}>Điện tiêu thụ cao hơn</Text>
            </View>
            <Text style={styles.statNumberRed}>28%</Text>
          </View>
        </View>

        {/* HAMI Recommendation Card */}
        <View style={styles.aiAdviceCard}>
          <View style={styles.aiAdviceTop}>
            <Mascot name="excited" size={64} style={styles.aiMascot} />
            <View style={styles.aiAdviceTextWrap}>
              <Text style={styles.aiBadgeLabel}>✦ HAMI khuyên:</Text>
              <Text style={styles.aiRecommendationHeadline}>Nên thay mới</Text>
            </View>
          </View>

          {/* Reason Box */}
          <View style={styles.reasonBox}>
            <View style={styles.reasonCheckWrap}>
              <Check size={16} color="#FFFFFF" strokeWidth={3} />
            </View>
            <Text style={styles.reasonText}>
              Chi phí sửa bằng <Text style={{ fontWeight: '800' }}>38% giá máy mới</Text>, thiết bị đã gần hết vòng đời.
            </Text>
          </View>

          {/* Confidence Pill */}
          <View style={styles.confidenceRow}>
            <View style={styles.confidenceLeft}>
              <Target size={18} color={colors.primaryNavy} />
              <Text style={styles.confidenceLabel}>Độ chắc chắn</Text>
            </View>
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceBadgeText}>84%</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsWrap}>
          <TouchableOpacity
            style={styles.replaceBtn}
            onPress={handleChooseReplace}
            activeOpacity={0.85}
          >
            <ShoppingCart size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.replaceBtnText}>Xem phương án thay thế</Text>
            <ArrowRight size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.repairBtn}
            onPress={handleBookRepair}
            activeOpacity={0.7}
          >
            <Calendar size={18} color={colors.primaryNavy} style={{ marginRight: 6 }} />
            <Text style={styles.repairBtnText}>Vẫn đặt lịch sửa</Text>
          </TouchableOpacity>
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
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryOrange,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  deviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
  },
  devicePlaceholderBox: {
    height: 140,
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  devicePlaceholderText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  deviceInfoCol: {
    gap: 6,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    gap: 4,
  },
  badgeRed: {
    backgroundColor: '#FEE2E2',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  badgeRedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircleOrange: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleNavy: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleRed: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  statNumberOrange: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  statNumberNavy: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  statNumberRed: {
    fontSize: 18,
    fontWeight: '800',
    color: '#DC2626',
  },
  barContainer: {
    height: 8,
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  barFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  statDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  aiAdviceCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: spacing.xl,
  },
  aiAdviceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  aiMascot: {
    marginRight: spacing.md,
  },
  aiAdviceTextWrap: {
    flex: 1,
  },
  aiBadgeLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryOrange,
    marginBottom: 2,
  },
  aiRecommendationHeadline: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.primaryNavy,
  },
  reasonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  reasonCheckWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonText: {
    flex: 1,
    fontSize: 13,
    color: colors.primaryNavy,
    lineHeight: 18,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  confidenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confidenceLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  confidenceBadge: {
    backgroundColor: colors.primaryOrange,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  confidenceBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  actionsWrap: {
    gap: spacing.sm,
  },
  replaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
  },
  replaceBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  repairBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  repairBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
});
