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
  Bell,
  User,
  Car,
  Wrench,
  Calendar,
  Gauge,
  FileCheck,
  ShieldCheck,
  Fuel,
  FileText,
  Check,
  Circle,
  X,
  Plus,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAssets } from '../../src/context/AssetContext';

export default function VehicleScreen() {
  const router = useRouter();
  const { assets, logFuel } = useAssets();

  const vehicle = assets.find((a) => a.category === 'vehicle') || assets[3];
  const vehicleData = vehicle?.vehicleData || {
    plateNumber: '30H-868.99',
    odo: 39380,
    nextServiceKm: 40000,
    remainingKm: 620,
    registrationDate: '18/03/2027',
    insuranceDate: '30/06/2027',
    timeline: [
      { id: '1', type: 'oil' as const, title: 'Thay dầu', desc: '38.000 km', isDone: true },
      { id: '2', type: 'gas' as const, title: 'Đổ xăng', desc: '850.000đ – 28/10', isDone: true },
      { id: '3', type: 'maintenance' as const, title: 'Bảo dưỡng tiếp theo', desc: '40.000 km', isDone: false },
    ],
  };

  const [fuelModalVisible, setFuelModalVisible] = useState(false);
  const [fuelAmount, setFuelAmount] = useState('800000');
  const [currentOdo, setCurrentOdo] = useState((vehicleData.odo + 120).toString());

  const handleSaveFuel = () => {
    const cleanAmount = parseInt(fuelAmount.replace(/\D/g, ''), 10) || 800000;
    const cleanOdo = parseInt(currentOdo.replace(/\D/g, ''), 10) || 39500;
    logFuel(vehicle.id, cleanAmount, cleanOdo);
    setFuelModalVisible(false);
    Alert.alert(
      'Ghi nhận thành công',
      `Đã cập nhật số km: ${cleanOdo.toLocaleString('vi-VN')} km và chi phí xăng ${(cleanAmount / 1000).toLocaleString('vi-VN')}k!`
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
        <Text style={styles.headerTitle}>Xe của gia đình</Text>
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
        {/* Hero Banner with Mascot & Vehicle Graphic */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Mascot name="happy" size={88} style={styles.heroMascot} />
            <View style={styles.carGraphicBox}>
              <Car size={56} color={colors.primaryNavy} />
              <Text style={styles.carModelName}>{vehicle.name || 'Toyota Vios 2021'}</Text>
              <Text style={styles.plateText}>{vehicleData.plateNumber}</Text>
            </View>
          </View>
        </View>

        {/* Maintenance Alert Card */}
        <View style={styles.maintenanceCard}>
          <View style={styles.wrenchCircle}>
            <Wrench size={26} color={colors.primaryOrange} />
          </View>
          <View style={styles.maintenanceTextWrap}>
            <Text style={styles.maintenanceHeading}>
              Còn <Text style={styles.highlightKm}>{vehicleData.remainingKm} km</Text>
            </Text>
            <Text style={styles.maintenanceSub}>đến kỳ bảo dưỡng</Text>
          </View>
          <View style={styles.calendarIconBox}>
            <Calendar size={28} color={colors.primaryNavy} />
          </View>
        </View>

        {/* Quick Stats (Odo, Đăng kiểm, Bảo hiểm) */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <View style={styles.statTop}>
              <Gauge size={16} color={colors.primaryNavy} />
              <Text style={styles.statLabel}>Odo</Text>
            </View>
            <Text style={styles.statValue}>{vehicleData.odo.toLocaleString('vi-VN')} km</Text>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statTop}>
              <FileCheck size={16} color={colors.primaryNavy} />
              <Text style={styles.statLabel}>Đăng kiểm</Text>
            </View>
            <Text style={styles.statValue}>{vehicleData.registrationDate}</Text>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statTop}>
              <ShieldCheck size={16} color={colors.primaryNavy} />
              <Text style={styles.statLabel}>Bảo hiểm</Text>
            </View>
            <Text style={styles.statValue}>{vehicleData.insuranceDate}</Text>
          </View>
        </View>

        {/* Timeline Checklist */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineHeader}>Lịch sử và kế hoạch dịch vụ</Text>

          <View style={styles.timelineList}>
            {vehicleData.timeline.map((item, idx) => (
              <View key={item.id} style={styles.timelineItem}>
                <View style={styles.timelineLeftCol}>
                  <View style={[styles.timelineNode, item.isDone && styles.timelineNodeDone]}>
                    {item.isDone ? (
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    ) : (
                      <Circle size={8} color={colors.primaryOrange} />
                    )}
                  </View>
                  {idx < vehicleData.timeline.length - 1 && <View style={styles.timelineLine} />}
                </View>

                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineTitle, !item.isDone && styles.timelineTitlePending]}>
                    {item.title}
                  </Text>
                  <Text style={styles.timelineDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.fuelBtn}
            onPress={() => setFuelModalVisible(true)}
            activeOpacity={0.85}
          >
            <Fuel size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.fuelBtnText}>Ghi đổ xăng / cập nhật km</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.historyBtn}
            onPress={() => router.push('/assets/maintenance')}
            activeOpacity={0.7}
          >
            <FileText size={18} color={colors.primaryNavy} style={{ marginRight: 6 }} />
            <Text style={styles.historyBtnText}>Xem lịch sử xe & bảo dưỡng</Text>
          </TouchableOpacity>
        </View>

        {/* Mascot Footer Note */}
        <View style={styles.footerNote}>
          <Mascot name="peace-of-mind" size={40} style={{ marginRight: 10 }} />
          <Text style={styles.footerNoteText}>
            HAMI: Dựa trên số km và lịch sử sử dụng thực tế của gia đình.
          </Text>
        </View>
      </ScrollView>

      {/* Fuel Log Modal */}
      <Modal visible={fuelModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ghi đổ xăng / Cập nhật Odo</Text>
              <TouchableOpacity onPress={() => setFuelModalVisible(false)}>
                <X size={22} color={colors.neutralGray} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Số km hiện tại (Odo)</Text>
              <TextInput
                style={styles.modalTextInput}
                value={currentOdo}
                onChangeText={setCurrentOdo}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Tiền xăng (VNĐ)</Text>
              <TextInput
                style={styles.modalTextInput}
                value={fuelAmount}
                onChangeText={setFuelAmount}
                keyboardType="numeric"
              />
            </View>

            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSaveFuel}
              activeOpacity={0.85}
            >
              <Text style={styles.modalSaveBtnText}>Lưu thông tin</Text>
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
  heroCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroMascot: {
    marginRight: spacing.sm,
  },
  carGraphicBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    ...shadows.subtle,
  },
  carModelName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryNavy,
    marginTop: 6,
  },
  plateText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.neutralGray,
    marginTop: 2,
  },
  maintenanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  wrenchCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.subtle,
  },
  maintenanceTextWrap: {
    flex: 1,
  },
  maintenanceHeading: {
    fontSize: 16,
    color: colors.primaryNavy,
    fontWeight: '600',
  },
  highlightKm: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  maintenanceSub: {
    fontSize: 13,
    color: colors.neutralGray,
  },
  calendarIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: colors.neutralGray,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  timelineHeader: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  timelineList: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 52,
  },
  timelineLeftCol: {
    alignItems: 'center',
    width: 28,
  },
  timelineNode: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineNodeDone: {
    backgroundColor: '#16A34A',
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#E2E8F0',
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    paddingLeft: spacing.sm,
    paddingBottom: spacing.sm,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  timelineTitlePending: {
    color: colors.primaryOrange,
  },
  timelineDesc: {
    fontSize: 12,
    color: colors.neutralGray,
    marginTop: 2,
  },
  actionButtons: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  fuelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 15,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
  },
  fuelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  historyBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  footerNoteText: {
    flex: 1,
    fontSize: 12,
    color: colors.neutralGray,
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
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  modalSaveBtn: {
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    marginTop: spacing.md,
    ...shadows.primaryGlow,
  },
  modalSaveBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
