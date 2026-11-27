import React, { useState } from 'react';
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
  ArrowLeft,
  AlertTriangle,
  TrendingUp,
  Receipt,
  PlusCircle,
  HelpCircle,
  ShoppingBag,
  Utensils,
  Home,
  Check,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function OverspendingAlertScreen() {
  const router = useRouter();
  const [selectedReason, setSelectedReason] = useState<string>('Khai trường');

  const reasons = [
    { id: 'school', label: 'Khai trường' },
    { id: 'birthday', label: 'Sinh nhật' },
    { id: 'repair', label: 'Sửa chữa nhà' },
    { id: 'none', label: 'Không có phát sinh' },
  ];

  const overspendCategories = [
    {
      name: 'Mua sắm đồ dùng',
      actual: 3800000,
      diff: 1100000,
      percent: 35,
      icon: ShoppingBag,
      color: '#8B5CF6',
    },
    {
      name: 'Ăn uống & Cafe',
      actual: 4150000,
      diff: 650000,
      percent: 15,
      icon: Utensils,
      color: colors.primaryOrange,
    },
    {
      name: 'Nhà cửa & Tiện ích',
      actual: 2250000,
      diff: 450000,
      percent: 10,
      icon: Home,
      color: '#3B82F6',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cảnh báo chi tiêu</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascot + Alert Header */}
        <View style={styles.mascotSection}>
          <View style={styles.mascotWrapper}>
            <Mascot name="surprised" size={90} />
            <View style={styles.alertBadgeBubble}>
              <AlertTriangle size={18} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.alertHeading}>Chi tiêu vượt dự báo +18%</Text>
          <Text style={styles.alertSub}>
            Tính đến ngày 21/11, gia đình đã chi 14,3 triệu (dự kiến 12,1 triệu)
          </Text>
        </View>

        {/* Top Comparison Card */}
        <View style={styles.alertCard}>
          <View style={styles.diffRow}>
            <View style={styles.diffBox}>
              <Text style={styles.diffLabel}>Chi thực tế</Text>
              <Text style={styles.diffActual}>14,3 triệu</Text>
            </View>
            <View style={styles.diffDivider} />
            <View style={styles.diffBox}>
              <Text style={styles.diffLabel}>Kế hoạch</Text>
              <Text style={styles.diffPlan}>12,1 triệu</Text>
            </View>
            <View style={styles.diffDivider} />
            <View style={styles.diffBox}>
              <Text style={styles.diffLabel}>Chênh lệch</Text>
              <Text style={styles.diffOver}>+2,2 triệu</Text>
            </View>
          </View>
        </View>

        {/* Driving Categories */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Các nhóm chi vượt định mức</Text>
          <Text style={styles.sectionSubtitle}>
            Ba nhóm chi phí có mức chi tăng cao nhất tuần qua
          </Text>

          <View style={styles.categoriesList}>
            {overspendCategories.map((cat, idx) => {
              const IconComp = cat.icon;
              return (
                <View key={idx} style={styles.categoryItem}>
                  <View style={[styles.iconWrap, { backgroundColor: `${cat.color}15` }]}>
                    <IconComp size={20} color={cat.color} />
                  </View>
                  <View style={styles.catContent}>
                    <View style={styles.catTopLine}>
                      <Text style={styles.catName}>{cat.name}</Text>
                      <Text style={styles.catPercent}>+{cat.percent}%</Text>
                    </View>
                    <View style={styles.catBottomLine}>
                      <Text style={styles.catActualText}>
                        Đã chi: {(cat.actual / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })} tr
                      </Text>
                      <Text style={styles.catDiffText}>
                        Vượt +{(cat.diff / 1000).toLocaleString('vi-VN')}k
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Interactive Prompt with HAMI */}
        <View style={styles.interactiveBox}>
          <View style={styles.promptHeader}>
            <HelpCircle size={20} color={colors.primaryOrange} />
            <Text style={styles.promptTitle}>HAMI hỏi thăm</Text>
          </View>
          <Text style={styles.promptDesc}>
            Gia đình có phát sinh sự kiện hoặc khoản chi bất thường nào trong tháng này không?
          </Text>

          {/* Chips */}
          <View style={styles.chipsRow}>
            {reasons.map((r) => {
              const isSelected = selectedReason === r.label;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => setSelectedReason(r.label)}
                  activeOpacity={0.7}
                >
                  {isSelected && <Check size={14} color="#FFFFFF" style={{ marginRight: 4 }} />}
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={() => router.push('/finance/special-event')}
            activeOpacity={0.85}
          >
            <PlusCircle size={20} color="#FFFFFF" />
            <Text style={styles.primaryActionText}>Ghi nhận sự kiện đặc biệt</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={() => router.push('/finance/transactions')}
            activeOpacity={0.7}
          >
            <Receipt size={18} color={colors.primaryNavy} />
            <Text style={styles.secondaryActionText}>Xem danh sách giao dịch</Text>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  mascotSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  mascotWrapper: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  alertBadgeBubble: {
    position: 'absolute',
    top: 0,
    right: -6,
    backgroundColor: '#EF4444',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...shadows.subtle,
  },
  alertHeading: {
    ...typography.h3,
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 4,
  },
  alertSub: {
    ...typography.caption,
    color: colors.neutralGray,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  alertCard: {
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
    ...shadows.card,
  },
  diffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  diffBox: {
    alignItems: 'center',
  },
  diffDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#FED7AA',
  },
  diffLabel: {
    fontSize: 12,
    color: colors.neutralGray,
    marginBottom: 2,
  },
  diffActual: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
  },
  diffPlan: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  diffOver: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: 4,
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.neutralGray,
    marginBottom: spacing.md,
  },
  categoriesList: {
    gap: spacing.md,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  catContent: {
    flex: 1,
  },
  catTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  catName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  catPercent: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
  catBottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catActualText: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  catDiffText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EA580C',
  },
  interactiveBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  promptTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  promptDesc: {
    fontSize: 13,
    color: colors.neutralGray,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  chipSelected: {
    backgroundColor: colors.primaryOrange,
    borderColor: colors.primaryOrange,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  actionsContainer: {
    gap: spacing.sm,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    gap: 8,
    ...shadows.primaryGlow,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 8,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
});
