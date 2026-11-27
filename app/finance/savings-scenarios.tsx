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
  Sparkles,
  CheckCircle,
  TrendingUp,
  Target,
  ArrowRight,
  ShoppingBag,
  Utensils,
  Zap,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useFinance } from '../../src/context/FinanceContext';

export default function SavingsScenariosScreen() {
  const router = useRouter();
  const { selectedScenario, setSelectedScenario } = useFinance();

  const scenarios = [
    {
      id: 'shopping' as const,
      title: 'Kịch bản 1: Giảm mua sắm online',
      desc: 'Hạn chế các đơn hàng phụ kiện, đồ trang trí không cấp bách.',
      cutAmount: 800000,
      finalAmount: 8300000,
      tag: 'Nhẹ nhàng',
      tagColor: '#3B82F6',
      icon: ShoppingBag,
    },
    {
      id: 'dining' as const,
      title: 'Kịch bản 2: Tự nấu ăn cuối tuần',
      desc: 'Nấu ăn tại nhà thêm 2 bữa/tháng thay vì ra nhà hàng.',
      cutAmount: 500000,
      finalAmount: 8000000,
      tag: 'Dễ thực hiện',
      tagColor: '#10B981',
      icon: Utensils,
    },
    {
      id: 'both' as const,
      title: 'Kịch bản 3: Tối ưu toàn diện',
      desc: 'Kết hợp giảm mua sắm và nấu ăn tại nhà, tối đa hóa dòng tiền.',
      cutAmount: 1300000,
      finalAmount: 8800000,
      tag: 'Khuyên dùng ★',
      tagColor: colors.primaryOrange,
      icon: Zap,
    },
  ];

  const handleApply = () => {
    Alert.alert(
      'Đã áp dụng kịch bản',
      'HAMI sẽ đồng bộ kế hoạch chi tiêu mới và nhắc nhở gia đình theo hạn mức này!',
      [
        {
          text: 'Xem mục tiêu chung',
          onPress: () => router.push('/finance/shared-goals'),
        },
        { text: 'Xong', onPress: () => router.back() },
      ]
    );
  };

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
        <Text style={styles.headerTitle}>Kịch bản tiết kiệm</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Current Projection */}
        <View style={styles.currentCard}>
          <Text style={styles.currentLabel}>Dự kiến còn lại hiện tại</Text>
          <Text style={styles.currentAmount}>
            7,5 <Text style={styles.currentUnit}>triệu / tháng</Text>
          </Text>
          <Text style={styles.currentSub}>
            (Dựa trên thu nhập 30 triệu - chi tiêu dự báo 22,5 triệu)
          </Text>
        </View>

        {/* Section Heading */}
        <Text style={styles.sectionHeading}>Chọn phương án phù hợp với gia đình</Text>

        {/* 3 Scenario Cards */}
        <View style={styles.scenariosList}>
          {scenarios.map((sc) => {
            const isSelected = selectedScenario === sc.id;
            const IconComp = sc.icon;
            return (
              <TouchableOpacity
                key={sc.id}
                style={[styles.scenarioCard, isSelected && styles.scenarioCardSelected]}
                onPress={() => setSelectedScenario(sc.id)}
                activeOpacity={0.8}
              >
                <View style={styles.scenarioHeader}>
                  <View style={styles.scenarioTitleRow}>
                    <View style={[styles.iconBox, { backgroundColor: `${sc.tagColor}15` }]}>
                      <IconComp size={18} color={sc.tagColor} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.scenarioTitle}>{sc.title}</Text>
                      <View style={[styles.tagBadge, { backgroundColor: `${sc.tagColor}20` }]}>
                        <Text style={[styles.tagBadgeText, { color: sc.tagColor }]}>{sc.tag}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={[styles.radioCircle, isSelected && styles.radioCircleActive]}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </View>

                <Text style={styles.scenarioDesc}>{sc.desc}</Text>

                <View style={styles.scenarioDivider} />

                <View style={styles.scenarioBottom}>
                  <View>
                    <Text style={styles.statLabel}>Tiết kiệm thêm</Text>
                    <Text style={styles.statSavings}>
                      +{(sc.cutAmount / 1000).toLocaleString('vi-VN')}k / tháng
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.statLabel}>Còn lại dự kiến</Text>
                    <Text style={styles.statFinal}>
                      {(sc.finalAmount / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })} triệu
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Shared Goal Impact Banner */}
        <View style={styles.goalImpactBanner}>
          <Mascot name="cheering" size={56} style={styles.bannerMascot} />
          <View style={styles.bannerContent}>
            <View style={styles.bannerHeaderRow}>
              <Target size={16} color={colors.primaryOrange} />
              <Text style={styles.bannerTitle}>Tác động đến mục tiêu</Text>
            </View>
            <Text style={styles.bannerDesc}>
              {selectedScenario === 'both'
                ? 'Quỹ học tập cho bé sẽ hoàn thành sớm hơn 1 tháng (tháng 3/2027 thay vì tháng 4)!'
                : selectedScenario === 'shopping'
                ? 'Tiết kiệm thêm 800k/tháng giúp Quỹ dự phòng đạt 80% chỉ sau 3 tháng tới.'
                : 'Tiết kiệm 500k/tháng giúp gia đình có thêm 6 triệu tiền thưởng cuối năm.'}
            </Text>
          </View>
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          style={styles.applyBtn}
          onPress={handleApply}
          activeOpacity={0.85}
        >
          <Text style={styles.applyBtnText}>Áp dụng kịch bản này</Text>
          <ArrowRight size={20} color="#FFFFFF" />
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
  currentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  currentLabel: {
    fontSize: 13,
    color: colors.neutralGray,
    marginBottom: 4,
  },
  currentAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  currentUnit: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryOrange,
  },
  currentSub: {
    fontSize: 12,
    color: colors.neutralGray,
    marginTop: 4,
  },
  sectionHeading: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  scenariosList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  scenarioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.borderLight,
    ...shadows.card,
  },
  scenarioCardSelected: {
    borderColor: colors.primaryOrange,
    backgroundColor: '#FFFDFB',
  },
  scenarioHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  scenarioTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scenarioTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  tagBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  tagBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  radioCircleActive: {
    borderColor: colors.primaryOrange,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primaryOrange,
  },
  scenarioDesc: {
    fontSize: 13,
    color: colors.neutralGray,
    lineHeight: 18,
    marginTop: 4,
  },
  scenarioDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  scenarioBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: colors.neutralGray,
    marginBottom: 2,
  },
  statSavings: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
  },
  statFinal: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  goalImpactBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: spacing.xl,
  },
  bannerMascot: {
    marginRight: spacing.md,
  },
  bannerContent: {
    flex: 1,
  },
  bannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#166534',
  },
  bannerDesc: {
    fontSize: 12,
    color: '#15803D',
    lineHeight: 16,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    gap: 8,
    ...shadows.primaryGlow,
  },
  applyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
