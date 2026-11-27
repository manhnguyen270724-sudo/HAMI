import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  DollarSign,
  Package,
  Wrench,
  Target,
  Sparkles,
  Moon,
  Bell,
  ShieldCheck,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useNotifications } from '../../src/context/NotificationContext';

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const { settings, updateSettings } = useNotifications();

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
        <Text style={styles.headerTitle}>Cài đặt thông báo</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionSubtitle}>
          Tùy chỉnh thông báo giúp bạn chủ động nắm bắt công việc nhà mà không bị làm phiền.
        </Text>

        {/* Group 1: Tài chính */}
        <View style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <DollarSign size={18} color={colors.primaryOrange} />
            <Text style={styles.groupTitle}>Tài chính & Ngân sách</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Cảnh báo vượt ngân sách</Text>
              <Text style={styles.settingDesc}>
                Nhận cảnh báo ngay khi chi tiêu một nhóm vượt 10% hạn mức dự báo.
              </Text>
            </View>
            <Switch
              value={settings.overspendingAlert}
              onValueChange={(val) => updateSettings({ overspendingAlert: val })}
              trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Cập nhật mục tiêu chung</Text>
              <Text style={styles.settingDesc}>
                Thông báo khi thành viên gia đình nộp quỹ hoặc đạt cột mốc mới.
              </Text>
            </View>
            <Switch
              value={settings.sharedGoalUpdate}
              onValueChange={(val) => updateSettings({ sharedGoalUpdate: val })}
              trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Group 2: Kho nhà & Thiết bị */}
        <View style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <Package size={18} color="#3B82F6" />
            <Text style={styles.groupTitle}>Kho nhà & Thiết bị</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Nhắc hạn dùng thực phẩm</Text>
              <Text style={styles.settingDesc}>
                Cảnh báo trước 2-3 ngày khi đồ ăn trong tủ lạnh sắp hết hạn.
              </Text>
            </View>
            <Switch
              value={settings.foodExpiryReminder}
              onValueChange={(val) => updateSettings({ foodExpiryReminder: val })}
              trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Lịch bảo trì thiết bị & xe</Text>
              <Text style={styles.settingDesc}>
                Nhắc nhở vệ sinh máy lạnh, máy giặt hoặc bảo dưỡng xe đúng hạn.
              </Text>
            </View>
            <Switch
              value={settings.deviceMaintenance}
              onValueChange={(val) => updateSettings({ deviceMaintenance: val })}
              trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Group 3: Trợ lý AI & Không làm phiền */}
        <View style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <Sparkles size={18} color="#8B5CF6" />
            <Text style={styles.groupTitle}>Trợ lý AI & Thời gian nghỉ</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Lời khuyên tiết kiệm hàng tuần</Text>
              <Text style={styles.settingDesc}>
                Nhận phân tích và kịch bản chi tiêu thông minh từ HAMI AI vào sáng thứ Hai.
              </Text>
            </View>
            <Switch
              value={settings.aiInsights}
              onValueChange={(val) => updateSettings({ aiInsights: val })}
              trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Chế độ yên tĩnh (22:00 - 07:00)</Text>
              <Text style={styles.settingDesc}>
                Tắt toàn bộ âm thanh và rung thông báo trong khung giờ nghỉ ngơi của gia đình.
              </Text>
            </View>
            <Switch
              value={settings.quietHours}
              onValueChange={(val) => updateSettings({ quietHours: val })}
              trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Mascot note */}
        <View style={styles.mascotCard}>
          <Mascot name="peace-of-mind" size={54} />
          <View style={styles.mascotTextWrap}>
            <Text style={styles.mascotTitle}>Yên tâm cùng HAMI</Text>
            <Text style={styles.mascotDesc}>
              HAMI chỉ gửi thông báo khi thực sự có việc quan trọng cần bạn xử lý, không làm phiền bạn với quảng cáo.
            </Text>
          </View>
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
  sectionSubtitle: {
    fontSize: 13,
    color: colors.neutralGray,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  groupTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  settingInfo: {
    flex: 1,
    paddingRight: spacing.md,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  mascotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    gap: spacing.md,
  },
  mascotTextWrap: {
    flex: 1,
  },
  mascotTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 2,
  },
  mascotDesc: {
    fontSize: 12,
    color: '#15803D',
    lineHeight: 16,
  },
});
