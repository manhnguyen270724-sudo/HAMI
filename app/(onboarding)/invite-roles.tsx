import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Share,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Copy,
  Link2,
  Share2,
  Crown,
  Coins,
  Users,
  ChevronRight,
  Check,
  Plus,
  X,
  Trash2,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius } from '../../src/theme/tokens';
import { HamiButton } from '../../src/components/common/HamiButton';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useHousehold, HouseholdMember } from '../../src/context/HouseholdContext';

const AVATAR_OPTIONS = ['👨', '👩', '👦', '👧', '👴', '👵', '🧑', '👶'];

export default function InviteRolesScreen() {
  const router = useRouter();
  const { members, addMember, updateMember, removeMember, inviteCode } = useHousehold();

  const [copied, setCopied] = useState(false);

  // Modal Add / Edit Member
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<HouseholdMember | null>(null);
  const [memberNameInput, setMemberNameInput] = useState('');
  const [memberRoleInput, setMemberRoleInput] = useState<'owner' | 'finance' | 'member'>('member');
  const [memberAvatarInput, setMemberAvatarInput] = useState('🧑');

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Mời bạn tham gia quản lý gia đình trên ứng dụng HAMI! Mã gia đình: ${inviteCode}`,
      });
    } catch {
      // Ignored
    }
  };

  const openAddModal = () => {
    setEditingMember(null);
    setMemberNameInput('');
    setMemberRoleInput('member');
    setMemberAvatarInput('🧑');
    setShowMemberModal(true);
  };

  const openEditModal = (member: HouseholdMember) => {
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

  const getRoleIcon = (role: 'owner' | 'finance' | 'member') => {
    switch (role) {
      case 'owner':
        return <Crown size={15} color="#D97706" strokeWidth={2.2} />;
      case 'finance':
        return <Coins size={15} color="#0284C7" strokeWidth={2.2} />;
      case 'member':
        return <Users size={15} color="#16A34A" strokeWidth={2.2} />;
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
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color={colors.navy[900]} strokeWidth={2.5} />
        </TouchableOpacity>

        <View style={styles.stepIndicatorContainer}>
          <Text style={styles.stepText}>Bước 3/4</Text>
          <View style={styles.progressBarRow}>
            <View style={[styles.progressSegment, styles.progressActive]} />
            <View style={[styles.progressSegment, styles.progressActive]} />
            <View style={[styles.progressSegment, styles.progressActive]} />
            <View style={styles.progressSegment} />
          </View>
        </View>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Mời gia đình cùng tham gia</Text>
          <View style={styles.orangeUnderline}>
            <Svg width={140} height={8} viewBox="0 0 140 8">
              <Path
                d="M 4 4 Q 70 8 136 4"
                stroke={colors.primary.DEFAULT}
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
        </View>

        {/* Invite Code Big Card */}
        <View style={styles.inviteCard}>
          <View style={styles.inviteTopRow}>
            <Mascot name="happy" size={96} />
            <View style={styles.inviteDetails}>
              <Text style={styles.inviteDesc}>
                Chia sẻ mã mời để gia đình tham gia vào HAMI
              </Text>
              <TouchableOpacity
                onPress={handleCopy}
                style={styles.codeBox}
                activeOpacity={0.8}
              >
                <Text style={styles.codeText}>{inviteCode}</Text>
                {copied ? (
                  <Check size={20} color={colors.status.success} strokeWidth={2.5} />
                ) : (
                  <Copy size={20} color={colors.navy[900]} strokeWidth={2} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inviteButtonsRow}>
            <TouchableOpacity
              onPress={handleCopy}
              style={styles.linkCopyBtn}
              activeOpacity={0.8}
            >
              <Link2 size={18} color={colors.navy[900]} strokeWidth={2} />
              <Text style={styles.linkCopyText}>Sao chép link</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              style={styles.shareBtn}
              activeOpacity={0.8}
            >
              <Share2 size={18} color="#FFFFFF" strokeWidth={2} />
              <Text style={styles.shareText}>Chia sẻ</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Members & Roles Section Header with Add Button */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Thành viên & vai trò</Text>
          <TouchableOpacity
            onPress={openAddModal}
            style={styles.addMemberSmallBtn}
            activeOpacity={0.8}
          >
            <Plus size={16} color={colors.primary.DEFAULT} strokeWidth={2.5} />
            <Text style={styles.addMemberSmallText}>Thêm người</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Members List */}
        <View style={styles.membersCard}>
          {members.map((member, index) => {
            const roleStyle = getRoleBadgeStyle(member.role);
            return (
              <React.Fragment key={member.id}>
                {index > 0 && <View style={styles.rowDivider} />}
                <TouchableOpacity
                  style={styles.memberRow}
                  activeOpacity={0.7}
                  onPress={() => openEditModal(member)}
                >
                  <View style={styles.avatarBox}>
                    <Text style={styles.avatarEmoji}>{member.avatar}</Text>
                  </View>
                  <Text style={styles.memberName}>{member.name}</Text>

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
                  <ChevronRight size={18} color={colors.navy[900]} />
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {/* Tip Box */}
        <View style={styles.tipCard}>
          <Mascot name="happy" size={48} />
          <View style={styles.tipDivider} />
          <Text style={styles.tipText}>
            Vai trò quyết định ai được xem và thay đổi dữ liệu chi tiêu. Bấm vào thành viên để sửa hoặc đổi vai trò.
          </Text>
        </View>

        {/* 2 Bottom Buttons */}
        <View style={styles.bottomButtonsRow}>
          <HamiButton
            title="Để sau"
            size="lg"
            variant="secondary"
            style={styles.halfBtn}
            onPress={() => router.replace('/(tabs)')}
          />
          <HamiButton
            title="Tiếp tục"
            size="lg"
            variant="primary"
            style={styles.halfBtn}
            onPress={() => router.replace('/(tabs)')}
          />
        </View>
      </ScrollView>

      {/* --- MODAL: THÊM / SỬA THÀNH VIÊN --- */}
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

            {/* Member Name */}
            <Text style={styles.inputLabel}>Tên thành viên:</Text>
            <View style={styles.modalInputBox}>
              <TextInput
                value={memberNameInput}
                onChangeText={setMemberNameInput}
                placeholder="Ví dụ: Ba Tuấn, Mẹ Lan, Bé Bông..."
                placeholderTextColor={colors.text.muted}
                style={styles.modalTextInput}
                autoFocus
              />
            </View>

            {/* Avatar Picker */}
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

            {/* Role Picker */}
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

            {/* Actions: Save or Delete */}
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
    marginTop: 4,
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  orangeUnderline: {
    marginTop: -4,
    marginBottom: 6,
  },
  inviteCard: {
    backgroundColor: '#EEF6FD',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 20,
  },
  inviteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inviteDetails: {
    flex: 1,
  },
  inviteDesc: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
    lineHeight: 20,
    marginBottom: 10,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: '#D4E6F8',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  codeText: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.navy[900],
    letterSpacing: 4,
  },
  inviteButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  linkCopyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: '#D4E6F8',
    borderRadius: radius.full,
    paddingVertical: 12,
  },
  linkCopyText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: radius.full,
    paddingVertical: 12,
  },
  shareText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  addMemberSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF2E5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.full,
  },
  addMemberSmallText: {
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
    marginBottom: 16,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F6FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarEmoji: {
    fontSize: 24,
  },
  memberName: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    marginRight: 8,
  },
  roleText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.border.subtle,
    marginVertical: 4,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF6FD',
    borderRadius: radius.xl,
    padding: 12,
    marginBottom: 20,
  },
  tipDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#D1E3F5',
    marginHorizontal: 10,
  },
  tipText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
    lineHeight: 18,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfBtn: {
    flex: 1,
  },

  // Modal Styles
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
});
