import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Plus,
  Target,
  Calendar,
  Users,
  ChevronRight,
  Sparkles,
  TrendingUp,
  X,
  DollarSign,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useFinance } from '../../src/context/FinanceContext';

export default function SharedGoalsScreen() {
  const router = useRouter();
  const { goals } = useFinance();

  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newDeadline, setNewDeadline] = useState('31/12/2027');

  const totalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalPercent = Math.round((totalCurrent / totalTarget) * 100);

  const handleCreateGoal = () => {
    if (!newTitle.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên mục tiêu.');
      return;
    }
    setModalVisible(false);
    setNewTitle('');
    setNewTarget('');
    Alert.alert('Thành công', 'Đã thêm mục tiêu chung mới cho gia đình!');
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
        <Text style={styles.headerTitle}>Mục tiêu chung</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Plus size={20} color={colors.primaryOrange} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Total Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>Tổng tích lũy hiện tại</Text>
              <Text style={styles.summaryCurrent}>
                {(totalCurrent / 1000000).toLocaleString('vi-VN')}{' '}
                <Text style={styles.millionUnit}>triệu</Text>
              </Text>
            </View>
            <View style={styles.percentBadge}>
              <Text style={styles.percentText}>{totalPercent}%</Text>
            </View>
          </View>

          <Text style={styles.summaryTarget}>
            Kế hoạch tổng: {(totalTarget / 1000000).toLocaleString('vi-VN')} triệu cho {goals.length} mục tiêu
          </Text>

          {/* Progress Bar */}
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${totalPercent}%` }]} />
          </View>
        </View>

        {/* Goals List */}
        <Text style={styles.sectionHeading}>Danh sách mục tiêu gia đình</Text>
        <View style={styles.goalsList}>
          {goals.map((goal) => {
            const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            return (
              <TouchableOpacity
                key={goal.id}
                style={styles.goalCard}
                onPress={() => router.push('/finance/goal-detail')}
                activeOpacity={0.8}
              >
                <View style={styles.goalHeader}>
                  <View style={styles.goalTitleRow}>
                    <View style={styles.goalIconBox}>
                      <Target size={20} color={colors.primaryOrange} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.goalTitle}>{goal.title}</Text>
                      <View style={styles.metaRow}>
                        <Calendar size={12} color={colors.neutralGray} />
                        <Text style={styles.metaText}>Hạn: {goal.deadline}</Text>
                      </View>
                    </View>
                  </View>
                  <ChevronRight size={20} color={colors.neutralGray} />
                </View>

                {/* Progress bar inside card */}
                <View style={styles.goalProgressSection}>
                  <View style={styles.progressLabels}>
                    <Text style={styles.progressCurrent}>
                      {(goal.currentAmount / 1000000).toLocaleString('vi-VN')} triệu
                    </Text>
                    <Text style={styles.progressTarget}>
                      / {(goal.targetAmount / 1000000).toLocaleString('vi-VN')} triệu ({percent}%)
                    </Text>
                  </View>
                  <View style={styles.itemBarBg}>
                    <View style={[styles.itemBarFill, { width: `${percent}%` }]} />
                  </View>
                </View>

                {/* Members contributing */}
                <View style={styles.membersRow}>
                  <View style={styles.avatarsRow}>
                    <View style={[styles.avatarCircle, { backgroundColor: '#FFEDD5' }]}>
                      <Text style={styles.avatarLetter}>M</Text>
                    </View>
                    <View style={[styles.avatarCircle, { backgroundColor: '#DBEAFE', marginLeft: -8 }]}>
                      <Text style={styles.avatarLetter}>T</Text>
                    </View>
                    <View style={[styles.avatarCircle, { backgroundColor: '#E0E7FF', marginLeft: -8 }]}>
                      <Text style={styles.avatarLetter}>A</Text>
                    </View>
                  </View>
                  <Text style={styles.contributorsCount}>
                    {goal.contributions.length} thành viên tham gia
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* AI Mascot Insight */}
        <View style={styles.aiInsightBox}>
          <Mascot name="cheering" size={54} style={styles.insightMascot} />
          <View style={styles.insightContent}>
            <View style={styles.insightHeader}>
              <Sparkles size={16} color={colors.primaryOrange} />
              <Text style={styles.insightTitle}>HAMI đánh giá tiến độ</Text>
            </View>
            <Text style={styles.insightText}>
              Gia đình đang duy trì tốc độ đóng góp rất tốt! Với mức tiết kiệm 2 triệu/tháng, Quỹ học tập cho bé chắc chắn sẽ cán đích đúng dự kiến.
            </Text>
          </View>
        </View>

        {/* CTA Create Goal */}
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Plus size={20} color="#FFFFFF" />
          <Text style={styles.ctaButtonText}>Tạo mục tiêu chung mới</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Add Goal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tạo mục tiêu chung mới</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={colors.neutralGray} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Tên mục tiêu</Text>
              <TextInput
                style={styles.modalTextInput}
                value={newTitle}
                onChangeText={setNewTitle}
                placeholder="Ví dụ: Đổi xe máy mới, Sửa phòng ngủ..."
                placeholderTextColor={colors.neutralGray}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Số tiền mục tiêu (VNĐ)</Text>
              <TextInput
                style={styles.modalTextInput}
                value={newTarget}
                onChangeText={setNewTarget}
                keyboardType="numeric"
                placeholder="20.000.000"
                placeholderTextColor={colors.neutralGray}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Hạn hoàn thành</Text>
              <TextInput
                style={styles.modalTextInput}
                value={newDeadline}
                onChangeText={setNewDeadline}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.neutralGray}
              />
            </View>

            <TouchableOpacity
              style={styles.modalSubmitBtn}
              onPress={handleCreateGoal}
              activeOpacity={0.85}
            >
              <Text style={styles.modalSubmitText}>Lưu mục tiêu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: colors.primaryNavy,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 4,
  },
  summaryCurrent: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  millionUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primaryOrange,
  },
  percentBadge: {
    backgroundColor: colors.primaryOrange,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  percentText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryTarget: {
    fontSize: 13,
    color: '#CBD5E1',
    marginBottom: spacing.md,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primaryOrange,
    borderRadius: radius.full,
  },
  sectionHeading: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  goalsList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  goalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  goalIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  goalProgressSection: {
    marginBottom: spacing.md,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  progressCurrent: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  progressTarget: {
    fontSize: 13,
    color: colors.neutralGray,
    marginLeft: 4,
  },
  itemBarBg: {
    height: 6,
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  itemBarFill: {
    height: '100%',
    backgroundColor: colors.primaryOrange,
    borderRadius: radius.full,
  },
  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  avatarLetter: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  contributorsCount: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  aiInsightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.xl,
  },
  insightMascot: {
    marginRight: spacing.md,
  },
  insightContent: {
    flex: 1,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  insightTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  insightText: {
    fontSize: 12,
    color: '#9A3412',
    lineHeight: 16,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    gap: 8,
    ...shadows.primaryGlow,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    padding: spacing.xl,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  modalInputGroup: {
    marginBottom: spacing.md,
  },
  modalInputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 6,
  },
  modalTextInput: {
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    height: 48,
    fontSize: 14,
    color: colors.primaryNavy,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  modalSubmitBtn: {
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    marginTop: spacing.md,
    ...shadows.primaryGlow,
  },
  modalSubmitText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
