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
import Svg, { Circle } from 'react-native-svg';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Plus,
  Edit3,
  CheckCircle2,
  Users,
  DollarSign,
  X,
  History,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { useFinance } from '../../src/context/FinanceContext';
import { useHousehold } from '../../src/context/HouseholdContext';

export default function GoalDetailScreen() {
  const router = useRouter();
  const { goals, contributeToGoal } = useFinance();
  const { members } = useHousehold();

  const goal = goals[0] || {
    id: 'g-1',
    title: 'Quỹ học tập cho bé',
    targetAmount: 30000000,
    currentAmount: 18000000,
    deadline: '30/04/2027',
    monthlyPlan: 2000000,
    imageThumbnail: 'education' as const,
    contributions: [
      { memberName: 'Mạnh', amount: 10000000, percent: 55, avatar: 'manh' },
      { memberName: 'Trang', amount: 7000000, percent: 39, avatar: 'trang' },
      { memberName: 'Quỹ chung', amount: 1000000, percent: 6, avatar: 'shared' },
    ],
    history: [
      { id: 'h-1', timeAgo: '15/11/2026', text: 'Bố Mạnh đã góp 1.000.000đ' },
      { id: 'h-2', timeAgo: '05/11/2026', text: 'Mẹ Trang đã góp 1.000.000đ' },
      { id: 'h-3', timeAgo: '28/10/2026', text: 'Quỹ chung thưởng đã góp 500.000đ' },
    ],
  };

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState(members[0]?.name || 'Mạnh');
  const [contributeAmount, setContributeAmount] = useState('1000000');

  const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

  // SVG Ring calculation
  const size = 160;
  const strokeWidth = 14;
  const radiusVal = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radiusVal;
  const strokeDashoffset = circumference - (circumference * percent) / 100;

  const handleContributeSubmit = () => {
    const cleanAmount = parseInt(contributeAmount.replace(/\D/g, ''), 10);
    if (!cleanAmount || cleanAmount <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ.');
      return;
    }
    contributeToGoal(goal.id, selectedMember, cleanAmount);
    setModalVisible(false);
    Alert.alert('Thành công', `Đã ghi nhận ${selectedMember} đóng góp ${(cleanAmount / 1000).toLocaleString('vi-VN')}k vào quỹ!`);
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
        <Text style={styles.headerTitle}>{goal.title}</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => Alert.alert('Chỉnh sửa', 'Tính năng điều chỉnh hạn mức và kế hoạch đang hoạt động.')}
          activeOpacity={0.7}
        >
          <Edit3 size={18} color={colors.primaryNavy} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress Ring Card */}
        <View style={styles.ringCard}>
          <View style={styles.ringContainer}>
            <Svg width={size} height={size}>
              <Circle
                stroke="#F1F5F9"
                fill="none"
                cx={size / 2}
                cy={size / 2}
                r={radiusVal}
                strokeWidth={strokeWidth}
              />
              <Circle
                stroke={colors.primaryOrange}
                fill="none"
                cx={size / 2}
                cy={size / 2}
                r={radiusVal}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            </Svg>
            <View style={styles.ringInnerContent}>
              <Text style={styles.ringPercentText}>{percent}%</Text>
              <Text style={styles.ringStatusText}>Hoàn thành</Text>
            </View>
          </View>

          <View style={styles.ringSummary}>
            <Text style={styles.currentAmountText}>
              {(goal.currentAmount / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })}{' '}
              <Text style={styles.unitText}>triệu</Text>
            </Text>
            <Text style={styles.targetAmountText}>
              Mục tiêu: {(goal.targetAmount / 1000000).toLocaleString('vi-VN')} triệu
            </Text>
            <View style={styles.remainingBadge}>
              <Text style={styles.remainingBadgeText}>
                Còn thiếu: {(remaining / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })} triệu
              </Text>
            </View>
          </View>
        </View>

        {/* Monthly Plan Target */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <View style={styles.planIconBox}>
              <CheckCircle2 size={20} color="#16A34A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.planTitle}>Kế hoạch tháng 11</Text>
              <Text style={styles.planSub}>
                Đã đạt chỉ tiêu 2.000.000đ / tháng
              </Text>
            </View>
            <View style={styles.deadlinePill}>
              <Calendar size={12} color={colors.neutralGray} />
              <Text style={styles.deadlineText}>{goal.deadline}</Text>
            </View>
          </View>
        </View>

        {/* Member Breakdown */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Phân bổ đóng góp thành viên</Text>
          <View style={styles.contributorsList}>
            {(goal.contributions || []).map((c, idx) => {
              const cPercent = Math.round((c.amount / goal.currentAmount) * 100) || c.percent || 0;
              const color = idx === 0 ? colors.primaryNavy : idx === 1 ? colors.primaryOrange : '#10B981';
              return (
                <View key={idx} style={styles.contributorItem}>
                  <View style={styles.contributorLeft}>
                    <View style={[styles.avatarBox, { backgroundColor: `${color}20` }]}>
                      <Text style={[styles.avatarInitial, { color }]}>{c.memberName[0]}</Text>
                    </View>
                    <View>
                      <Text style={styles.contributorName}>{c.memberName}</Text>
                      <Text style={styles.contributorPercent}>{cPercent}% tổng quỹ</Text>
                    </View>
                  </View>
                  <Text style={styles.contributorAmount}>
                    {(c.amount / 1000000).toLocaleString('vi-VN', { minimumFractionDigits: 1 })} tr
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* History Timeline */}
        <View style={styles.sectionCard}>
          <View style={styles.historyHeader}>
            <History size={18} color={colors.primaryNavy} />
            <Text style={styles.sectionTitle}>Lịch sử đóng góp gần đây</Text>
          </View>

          <View style={styles.historyList}>
            {goal.history.map((h, idx) => (
              <View key={h.id || idx} style={styles.historyItem}>
                <View style={styles.timelineDot} />
                <View style={styles.historyContent}>
                  <Text style={styles.historyText}>{h.text}</Text>
                  <Text style={styles.historyTime}>{h.timeAgo}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.contributeBtn}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.85}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.contributeBtnText}>Góp vào quỹ</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Contribute Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Góp tiền vào quỹ</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={colors.neutralGray} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalInputLabel}>Chọn thành viên đóng góp:</Text>
            <View style={styles.memberPickerRow}>
              {['Mạnh', 'Trang', 'Quỹ chung'].map((m) => {
                const isSelected = selectedMember === m;
                return (
                  <TouchableOpacity
                    key={m}
                    style={[styles.memberChip, isSelected && styles.memberChipSelected]}
                    onPress={() => setSelectedMember(m)}
                  >
                    <Text style={[styles.memberChipText, isSelected && styles.memberChipTextSelected]}>
                      {m}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalInputLabel}>Số tiền đóng góp (VNĐ):</Text>
            <TextInput
              style={styles.modalAmountInput}
              value={contributeAmount}
              onChangeText={setContributeAmount}
              keyboardType="numeric"
            />

            <View style={styles.presetAmounts}>
              {['500000', '1000000', '2000000', '5000000'].map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.presetBtn}
                  onPress={() => setContributeAmount(amt)}
                >
                  <Text style={styles.presetBtnText}>
                    {(parseInt(amt) / 1000).toLocaleString('vi-VN')}k
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.modalConfirmBtn}
              onPress={handleContributeSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.modalConfirmText}>Xác nhận đóng góp</Text>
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
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundLight,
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
  ringCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  ringContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  ringInnerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercentText: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  ringStatusText: {
    fontSize: 12,
    color: colors.neutralGray,
    fontWeight: '600',
  },
  ringSummary: {
    alignItems: 'center',
  },
  currentAmountText: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryOrange,
  },
  targetAmountText: {
    fontSize: 13,
    color: colors.neutralGray,
    marginBottom: spacing.sm,
  },
  remainingBadge: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  remainingBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryOrange,
  },
  planCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  planIconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#166534',
  },
  planSub: {
    fontSize: 12,
    color: '#15803D',
  },
  deadlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
    gap: 4,
  },
  deadlineText: {
    fontSize: 11,
    color: colors.neutralGray,
    fontWeight: '600',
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
    marginBottom: spacing.md,
  },
  contributorsList: {
    gap: spacing.md,
  },
  contributorItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contributorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatarBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 15,
    fontWeight: '700',
  },
  contributorName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  contributorPercent: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  contributorAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.md,
  },
  historyList: {
    gap: spacing.md,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryOrange,
    marginTop: 6,
  },
  historyContent: {
    flex: 1,
  },
  historyText: {
    fontSize: 13,
    color: colors.primaryNavy,
    fontWeight: '600',
  },
  historyTime: {
    fontSize: 11,
    color: colors.neutralGray,
    marginTop: 2,
  },
  actionsRow: {
    marginTop: spacing.xs,
  },
  contributeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    gap: 8,
    ...shadows.primaryGlow,
  },
  contributeBtnText: {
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
  modalInputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 8,
  },
  memberPickerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  memberChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundLight,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  memberChipSelected: {
    backgroundColor: colors.primaryOrange,
    borderColor: colors.primaryOrange,
  },
  memberChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  memberChipTextSelected: {
    color: '#FFFFFF',
  },
  modalAmountInput: {
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    height: 48,
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryNavy,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.sm,
  },
  presetAmounts: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFF7ED',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  presetBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryOrange,
  },
  modalConfirmBtn: {
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    ...shadows.primaryGlow,
  },
  modalConfirmText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
