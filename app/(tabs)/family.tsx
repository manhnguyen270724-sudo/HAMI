import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Crown,
  Coins,
  Users,
  Copy,
  Check,
  ChevronRight,
  ShieldCheck,
  Share2,
  Plus,
  X,
  Trash2,
} from 'lucide-react-native';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { HamiButton } from '../../src/components/common/HamiButton';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useHousehold, HouseholdMember } from '../../src/context/HouseholdContext';

const AVATAR_OPTIONS = ['👨', '👩', '👦', '👧', '👴', '👵', '🧑', '👶'];

export default function FamilyScreen() {
  const {
    familyName,
    houseTypeLabel,
    floors,
    location,
    inviteCode,
    members,
    areas,
    addMember,
    updateMember,
    removeMember,
    addArea,
    removeArea,
  } = useHousehold();

  const [copied, setCopied] = useState(false);

  // Member Modal
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<HouseholdMember | null>(null);
  const [memberNameInput, setMemberNameInput] = useState('');
  const [memberRoleInput, setMemberRoleInput] = useState<'owner' | 'finance' | 'member'>('member');
  const [memberAvatarInput, setMemberAvatarInput] = useState('🧑');

  // Area Modal
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [areaInput, setAreaInput] = useState('');

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Mời bạn tham gia quản lý gia đình ${familyName} trên HAMI! Mã gia đình: ${inviteCode}`,
      });
    } catch {
      // Ignored
    }
  };

  const openAddMemberModal = () => {
    setEditingMember(null);
    setMemberNameInput('');
    setMemberRoleInput('member');
    setMemberAvatarInput('🧑');
    setShowMemberModal(true);
  };

  const openEditMemberModal = (member: HouseholdMember) => {
    setEditingMember(member);
    setMemberNameInput(member.name);
    setMemberRoleInput(member.role);
    setMemberAvatarInput(member.avatar);
    setShowMemberModal(true);
  };

  const handleSaveMember = () => {
    if (!memberNameInput.trim()) return;

    if (editingMember) {
      updateMember(editingMember.id, {
        name: memberNameInput.trim(),
        role: memberRoleInput,
        avatar: memberAvatarInput,
      });
    } else {
      addMember(memberNameInput.trim(), memberRoleInput, memberAvatarInput);
    }
    setShowMemberModal(false);
  };

  const handleDeleteMember = (member: HouseholdMember) => {
    if (members.length <= 1) {
      Alert.alert('Lưu ý', 'Gia đình cần có ít nhất 1 thành viên.');
      return;
    }
    removeMember(member.id);
    setShowMemberModal(false);
  };

  const handleAddArea = () => {
    if (areaInput.trim()) {
      addArea(areaInput.trim());
      setAreaInput('');
      setShowAreaModal(false);
    }
  };

  const getRoleIcon = (role: 'owner' | 'finance' | 'member') => {
    switch (role) {
      case 'owner':
        return <Crown size={14} color="#D97706" strokeWidth={2.2} />;
      case 'finance':
        return <Coins size={14} color="#0284C7" strokeWidth={2.2} />;
      case 'member':
        return <Users size={14} color="#16A34A" strokeWidth={2.2} />;
    }
  };

  const getRoleBadgeStyle = (role: 'owner' | 'finance' | 'member') => {
    switch (role) {
      case 'owner':
        return { bg: '#FEF3C7', text: '#B45309' };
      case 'finance':
        return { bg: '#E0F2FE', text: '#0369A1' };
      case 'member':
        return { bg: '#DCFCE7', text: '#15803D' };
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HamiHeader
        showLogo
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        showNotification
        hasNotificationDot
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Household Info Card */}
        <View style={styles.householdCard}>
          <View style={styles.householdTop}>
            <Mascot name="family-happy" size={88} />
            <View style={styles.householdInfo}>
              <Text style={styles.householdName}>{familyName}</Text>
              <Text style={styles.householdType}>
                {houseTypeLabel} • {floors} tầng
              </Text>
              <Text style={styles.householdLocation}>📍 {location}</Text>
            </View>
          </View>

          <View style={styles.inviteRow}>
            <View style={styles.inviteCodeBox}>
              <Text style={styles.inviteCodeLabel}>Mã gia đình:</Text>
              <Text style={styles.inviteCodeText}>{inviteCode}</Text>
            </View>

            <View style={styles.inviteActions}>
              <TouchableOpacity
                onPress={handleCopy}
                style={styles.smallActionBtn}
                activeOpacity={0.7}
              >
                {copied ? (
                  <Check size={18} color={colors.status.success} strokeWidth={2.4} />
                ) : (
                  <Copy size={18} color={colors.navy[900]} strokeWidth={2} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleShare}
                style={[styles.smallActionBtn, styles.shareBtn]}
                activeOpacity={0.7}
              >
                <Share2 size={18} color="#FFFFFF" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Members & Roles Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Thành viên & vai trò</Text>
          <TouchableOpacity
            onPress={openAddMemberModal}
            style={styles.addSmallBtn}
            activeOpacity={0.8}
          >
            <Plus size={16} color={colors.primary.DEFAULT} strokeWidth={2.5} />
            <Text style={styles.addSmallText}>Thêm người</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.membersCard}>
          {members.map((member, index) => {
            const roleStyle = getRoleBadgeStyle(member.role);
            return (
              <React.Fragment key={member.id}>
                {index > 0 && <View style={styles.rowDivider} />}
                <TouchableOpacity
                  style={styles.memberRow}
                  activeOpacity={0.7}
                  onPress={() => openEditMemberModal(member)}
                >
                  <View style={styles.avatarBox}>
                    <Text style={styles.avatarEmoji}>{member.avatar}</Text>
                  </View>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{member.name}</Text>
                  </View>
                  <View
                    style={[
                      styles.roleBadge,
                      { backgroundColor: roleStyle.bg },
                    ]}
                  >
                    {getRoleIcon(member.role)}
                    <Text style={[styles.roleText, { color: roleStyle.text }]}>
                      {member.roleLabel}
                    </Text>
                  </View>
                  <ChevronRight size={18} color="#94A3B8" />
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {/* Household Areas */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Khu vực trong nhà</Text>
          <TouchableOpacity
            onPress={() => setShowAreaModal(true)}
            style={styles.addSmallBtn}
            activeOpacity={0.8}
          >
            <Plus size={16} color={colors.primary.DEFAULT} strokeWidth={2.5} />
            <Text style={styles.addSmallText}>Thêm khu vực</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.areasCard}>
          <View style={styles.tagsContainer}>
            {areas.map((area) => (
              <View key={area} style={styles.areaTag}>
                <Text style={styles.areaTagText}>{area}</Text>
                <TouchableOpacity
                  onPress={() => removeArea(area)}
                  style={styles.tagCloseBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <X size={14} color={colors.navy[900]} strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Security Info */}
        <View style={styles.securityCard}>
          <ShieldCheck size={20} color={colors.navy[900]} strokeWidth={2} />
          <Text style={styles.securityText}>
            Dữ liệu ngôi nhà được mã hóa và chỉ chia sẻ cho các thành viên được cấp quyền.
          </Text>
        </View>
      </ScrollView>

      {/* --- MODAL THÊM / SỬA THÀNH VIÊN --- */}
      <Modal
        visible={showMemberModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMemberModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingMember ? 'Sửa thông tin thành viên' : 'Thêm thành viên mới'}
              </Text>
              <TouchableOpacity
                onPress={() => setShowMemberModal(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={colors.navy[900]} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Tên thành viên:</Text>
            <View style={styles.modalInputBox}>
              <TextInput
                value={memberNameInput}
                onChangeText={setMemberNameInput}
                placeholder="Ví dụ: Ba Tuấn, Mẹ Lan..."
                placeholderTextColor={colors.text.muted}
                style={styles.modalTextInput}
                autoFocus
              />
            </View>

            <Text style={styles.inputLabel}>Chọn hình đại diện:</Text>
            <View style={styles.avatarPickerRow}>
              {AVATAR_OPTIONS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  onPress={() => setMemberAvatarInput(emoji)}
                  style={[
                    styles.avatarSelectOption,
                    memberAvatarInput === emoji && styles.avatarSelectOptionActive,
                  ]}
                >
                  <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Phân quyền / Vai trò:</Text>
            <View style={styles.rolePickerList}>
              <TouchableOpacity
                onPress={() => setMemberRoleInput('owner')}
                style={[
                  styles.roleOptionCard,
                  memberRoleInput === 'owner' && styles.roleOptionCardActive,
                ]}
              >
                <Crown size={20} color="#D97706" />
                <View style={styles.roleOptionText}>
                  <Text style={styles.roleOptionName}>Quản lý chính</Text>
                  <Text style={styles.roleOptionDesc}>Toàn quyền quản lý nhà và chi tiêu</Text>
                </View>
                {memberRoleInput === 'owner' && (
                  <Check size={18} color={colors.primary.DEFAULT} strokeWidth={3} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setMemberRoleInput('finance')}
                style={[
                  styles.roleOptionCard,
                  memberRoleInput === 'finance' && styles.roleOptionCardActive,
                ]}
              >
                <Coins size={20} color="#0284C7" />
                <View style={styles.roleOptionText}>
                  <Text style={styles.roleOptionName}>Quản lý chi tiêu</Text>
                  <Text style={styles.roleOptionDesc}>Theo dõi và cập nhật ngân sách</Text>
                </View>
                {memberRoleInput === 'finance' && (
                  <Check size={18} color={colors.primary.DEFAULT} strokeWidth={3} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setMemberRoleInput('member')}
                style={[
                  styles.roleOptionCard,
                  memberRoleInput === 'member' && styles.roleOptionCardActive,
                ]}
              >
                <Users size={20} color="#16A34A" />
                <View style={styles.roleOptionText}>
                  <Text style={styles.roleOptionName}>Thành viên</Text>
                  <Text style={styles.roleOptionDesc}>Xem và cập nhật đồ dùng trong kho</Text>
                </View>
                {memberRoleInput === 'member' && (
                  <Check size={18} color={colors.primary.DEFAULT} strokeWidth={3} />
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.modalActionButtons}>
              {editingMember && (
                <TouchableOpacity
                  onPress={() => handleDeleteMember(editingMember)}
                  style={styles.deleteBtn}
                  activeOpacity={0.8}
                >
                  <Trash2 size={20} color={colors.status.danger} />
                </TouchableOpacity>
              )}
              <HamiButton
                title={editingMember ? 'Cập nhật' : 'Thêm thành viên'}
                variant="primary"
                onPress={handleSaveMember}
                style={editingMember ? { flex: 1 } : { width: '100%' }}
                disabled={!memberNameInput.trim()}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* --- MODAL THÊM KHU VỰC --- */}
      <Modal
        visible={showAreaModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAreaModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thêm khu vực trong nhà</Text>
              <TouchableOpacity
                onPress={() => setShowAreaModal(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={colors.navy[900]} />
              </TouchableOpacity>
            </View>

            <View style={styles.customAreaRow}>
              <TextInput
                value={areaInput}
                onChangeText={setAreaInput}
                placeholder="Nhập tên khu vực (VD: Sân thượng, Kho...)"
                placeholderTextColor={colors.text.muted}
                style={styles.customAreaInput}
                autoFocus
              />
              <TouchableOpacity
                onPress={handleAddArea}
                style={[styles.addCustomBtn, !areaInput.trim() && styles.btnDisabled]}
                disabled={!areaInput.trim()}
              >
                <Text style={styles.addCustomBtnText}>Thêm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scrollContent: {
    paddingHorizontal: spacing.base,
    paddingTop: 8,
    paddingBottom: 24,
  },
  householdCard: {
    backgroundColor: '#F5F9FD',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 20,
    ...shadows.subtle,
  },
  householdTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  householdInfo: {
    flex: 1,
  },
  householdName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    marginBottom: 4,
  },
  householdType: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.navy[700],
    marginBottom: 2,
  },
  householdLocation: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  inviteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D8E7F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 14,
  },
  inviteCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inviteCodeLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  inviteCodeText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.heavy,
    color: colors.primary.DEFAULT,
    letterSpacing: 1.5,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F5FA',
    borderWidth: 1,
    borderColor: '#D8E7F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareBtn: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF2E5',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radius.full,
  },
  addSmallText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary.DEFAULT,
  },
  membersCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 20,
    ...shadows.subtle,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  avatarBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F0F5FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    marginRight: 8,
  },
  roleText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#EBF2F8',
    marginVertical: 4,
  },
  areasCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  areaTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EBF4FD',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  areaTagText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  tagCloseBtn: {
    padding: 2,
  },
  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EEF6FD',
    borderRadius: radius.xl,
    padding: 14,
  },
  securityText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
    lineHeight: 18,
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.bg.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    marginTop: 10,
    marginBottom: 6,
  },
  modalInputBox: {
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    justifyContent: 'center',
  },
  modalTextInput: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
  avatarPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 6,
  },
  avatarSelectOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F8FC',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarSelectOptionActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: '#FFF2E5',
  },
  avatarOptionEmoji: {
    fontSize: 22,
  },
  rolePickerList: {
    gap: 8,
    marginVertical: 8,
  },
  roleOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F5F9FD',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    borderRadius: 14,
    padding: 12,
  },
  roleOptionCardActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: '#FFFBF5',
  },
  roleOptionText: {
    flex: 1,
  },
  roleOptionName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  roleOptionDesc: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  modalActionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    alignItems: 'center',
  },
  deleteBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customAreaRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 12,
  },
  customAreaInput: {
    flex: 1,
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
  addCustomBtn: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCustomBtnText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.5,
  },
});
