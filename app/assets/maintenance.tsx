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
  MoreHorizontal,
  Bell,
  User,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Wrench,
  CheckCircle2,
  Gauge,
  Plus,
  Zap,
  Car,
  Droplets,
  X,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAssets } from '../../src/context/AssetContext';

export default function MaintenanceScheduleScreen() {
  const router = useRouter();
  const { maintenanceEvents, addMaintenanceEvent, completeMaintenanceEvent } = useAssets();

  const [selectedDay, setSelectedDay] = useState(12);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newDueText, setNewDueText] = useState('Còn 15 ngày');

  const daysOfWeek = [
    { day: 'T2', num: 9 },
    { day: 'T3', num: 10 },
    { day: 'T4', num: 11 },
    { day: 'T5', num: 12 },
    { day: 'T6', num: 13 },
    { day: 'T7', num: 14 },
    { day: 'CN', num: 15 },
  ];

  const upcomingEvents = maintenanceEvents.filter((e) => !e.isCompleted);
  const completedEvents = maintenanceEvents.filter((e) => e.isCompleted);

  const handleAddSubmit = () => {
    if (!newAssetName.trim() || !newTask.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên thiết bị và nội dung bảo trì.');
      return;
    }
    addMaintenanceEvent({
      assetName: newAssetName,
      task: newTask,
      dueText: newDueText,
      isCompleted: false,
    });
    setModalVisible(false);
    setNewAssetName('');
    setNewTask('');
    Alert.alert('Thành công', 'Đã thêm lịch bảo trì mới vào kế hoạch gia đình!');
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
        <Text style={styles.headerTitle}>Lịch bảo trì</Text>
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
        {/* Calendar Strip Header with Mascot */}
        <View style={styles.calendarCard}>
          <View style={styles.calendarTopRow}>
            <Mascot name="calendar" size={60} style={styles.calMascot} />
            <TouchableOpacity style={styles.monthPickerBtn} activeOpacity={0.7}>
              <Calendar size={18} color={colors.primaryOrange} style={{ marginRight: 6 }} />
              <Text style={styles.monthPickerText}>Tháng 11/2026 ▾</Text>
            </TouchableOpacity>
          </View>

          {/* Weekday Row */}
          <View style={styles.weekRow}>
            <TouchableOpacity style={styles.weekArrow}>
              <ChevronLeft size={18} color={colors.neutralGray} />
            </TouchableOpacity>

            <View style={styles.daysContainer}>
              {daysOfWeek.map((d) => {
                const isSelected = selectedDay === d.num;
                return (
                  <TouchableOpacity
                    key={d.num}
                    style={[styles.dayItem, isSelected && styles.dayItemSelected]}
                    onPress={() => setSelectedDay(d.num)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dayName, isSelected && styles.dayNameSelected]}>
                      {d.day}
                    </Text>
                    <Text style={[styles.dayNum, isSelected && styles.dayNumSelected]}>
                      {d.num < 10 ? `0${d.num}` : d.num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.weekArrow}>
              <ChevronRight size={18} color={colors.neutralGray} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Sắp tới */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionTitleRow}>
            <Calendar size={18} color={colors.primaryOrange} />
            <Text style={styles.sectionHeading}>Sắp tới</Text>
          </View>

          <View style={styles.eventsList}>
            {upcomingEvents.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.eventCard}
                onPress={() => {
                  Alert.alert(
                    item.assetName,
                    `Nội dung: ${item.task}\nThời hạn: ${item.dueText}`,
                    [
                      {
                        text: 'Đánh dấu đã hoàn thành',
                        onPress: () => completeMaintenanceEvent(item.id),
                      },
                      { text: 'Đóng' },
                    ]
                  );
                }}
                activeOpacity={0.8}
              >
                <View style={styles.eventIconBox}>
                  {item.assetName.includes('Toyota') || item.assetName.includes('Xe') ? (
                    <Car size={26} color={colors.primaryNavy} />
                  ) : item.assetName.includes('lọc nước') ? (
                    <Droplets size={26} color="#0284C7" />
                  ) : (
                    <Zap size={26} color={colors.primaryOrange} />
                  )}
                </View>

                <View style={styles.eventInfo}>
                  <Text style={styles.eventAssetName}>{item.assetName}</Text>
                  <View style={styles.taskRow}>
                    <Wrench size={12} color={colors.neutralGray} />
                    <Text style={styles.eventTaskText}>{item.task}</Text>
                  </View>
                </View>

                <View style={styles.dueBadge}>
                  {item.kmRemaining ? (
                    <Gauge size={14} color={colors.primaryNavy} />
                  ) : (
                    <Calendar size={14} color={colors.primaryOrange} />
                  )}
                  <Text
                    style={[
                      styles.dueBadgeText,
                      Boolean(item.kmRemaining) && { color: colors.primaryNavy },
                    ]}
                  >
                    {item.dueText}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section Đã hoàn thành */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionTitleRow}>
            <CheckCircle2 size={18} color="#16A34A" />
            <Text style={styles.sectionHeading}>Đã hoàn thành</Text>
          </View>

          <View style={styles.eventsList}>
            {completedEvents.map((item) => (
              <View key={item.id} style={[styles.eventCard, styles.eventCardDone]}>
                <View style={styles.eventIconBox}>
                  <Zap size={26} color="#16A34A" />
                </View>

                <View style={styles.eventInfo}>
                  <Text style={styles.eventAssetName}>{item.assetName}</Text>
                  <View style={styles.taskRow}>
                    <CheckCircle2 size={12} color="#16A34A" />
                    <Text style={[styles.eventTaskText, { color: '#16A34A' }]}>
                      {item.task}
                    </Text>
                  </View>
                </View>

                <View style={styles.completedBadge}>
                  <CheckCircle2 size={13} color="#16A34A" />
                  <Text style={styles.completedBadgeText}>Đã hoàn thành</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Add Maintenance Button */}
        <TouchableOpacity
          style={styles.addMaintenanceBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Plus size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.addMaintenanceBtnText}>Thêm lịch bảo trì</Text>
        </TouchableOpacity>

        {/* Mascot Advice Footer */}
        <View style={styles.aiFooterCard}>
          <Mascot name="peace-of-mind" size={44} style={{ marginRight: 10 }} />
          <Text style={styles.aiFooterText}>
            HAMI: Bảo trì đúng hạn giúp thiết bị tiết kiệm điện và kéo dài tuổi thọ bền bỉ.
          </Text>
        </View>
      </ScrollView>

      {/* Add Maintenance Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thêm lịch bảo trì mới</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={colors.neutralGray} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Tên thiết bị / xe</Text>
              <TextInput
                style={styles.modalTextInput}
                value={newAssetName}
                onChangeText={setNewAssetName}
                placeholder="Ví dụ: Máy lạnh phòng ngủ, Xe máy..."
                placeholderTextColor={colors.neutralGray}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Nội dung bảo trì</Text>
              <TextInput
                style={styles.modalTextInput}
                value={newTask}
                onChangeText={setNewTask}
                placeholder="Ví dụ: Vệ sinh lưới lọc, Thay dầu nhớt..."
                placeholderTextColor={colors.neutralGray}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Thời gian nhắc</Text>
              <TextInput
                style={styles.modalTextInput}
                value={newDueText}
                onChangeText={setNewDueText}
                placeholder="Còn 15 ngày"
                placeholderTextColor={colors.neutralGray}
              />
            </View>

            <TouchableOpacity
              style={styles.modalSubmitBtn}
              onPress={handleAddSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.modalSubmitText}>Lưu lịch hẹn</Text>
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
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  calendarTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  calMascot: {
    marginLeft: spacing.xs,
  },
  monthPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  monthPickerText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekArrow: {
    padding: 4,
  },
  daysContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  dayItem: {
    width: 36,
    paddingVertical: 6,
    borderRadius: radius.md,
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
  },
  dayItemSelected: {
    backgroundColor: colors.primaryOrange,
  },
  dayName: {
    fontSize: 10,
    color: colors.neutralGray,
    marginBottom: 2,
  },
  dayNameSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  dayNumSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  sectionWrap: {
    marginBottom: spacing.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.sm,
  },
  sectionHeading: {
    ...typography.h4,
    color: colors.primaryNavy,
  },
  eventsList: {
    gap: spacing.sm,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: spacing.sm,
  },
  eventCardDone: {
    backgroundColor: '#F8FAFC',
    opacity: 0.9,
  },
  eventIconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventInfo: {
    flex: 1,
  },
  eventAssetName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventTaskText: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 4,
  },
  dueBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryOrange,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.md,
    gap: 4,
  },
  completedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  addMaintenanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    ...shadows.primaryGlow,
  },
  addMaintenanceBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  aiFooterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  aiFooterText: {
    flex: 1,
    fontSize: 12,
    color: '#0369A1',
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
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
