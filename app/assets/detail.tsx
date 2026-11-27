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
  MoreHorizontal,
  Calendar,
  ShieldCheck,
  Utensils,
  Edit2,
  FileText,
  ChevronRight,
  Sparkles,
  Wind,
  Layers,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAssets } from '../../src/context/AssetContext';

export default function AssetDetailScreen() {
  const router = useRouter();
  const { assets } = useAssets();

  const asset = assets.find((a) => a.id === 'asset-2') || assets[0];

  const handleMaintenance = () => {
    Alert.alert(
      'Đặt lịch bảo trì',
      'HAMI đã kết nối lịch bảo trì vào ứng dụng và sẽ gửi thông báo nhắc bạn trước 2 ngày!',
      [
        {
          text: 'Xem lịch bảo trì',
          onPress: () => router.push('/assets/maintenance'),
        },
        { text: 'Xong' },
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
        <Text style={styles.headerTitle}>{asset.name}</Text>
        <TouchableOpacity style={styles.headerBtn} activeOpacity={0.7}>
          <MoreHorizontal size={20} color={colors.primaryNavy} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Device Showcase & Quick Badges */}
        <View style={styles.showcaseCard}>
          <View style={styles.imagePlaceholderBox}>
            <Layers size={64} color={colors.primaryNavy} />
            <Text style={styles.imagePlaceholderText}>Tủ lạnh Samsung Inverter</Text>
          </View>

          <View style={styles.badgesRow}>
            <View style={styles.badgeItem}>
              <Calendar size={14} color={colors.primaryNavy} />
              <Text style={styles.badgeText}>Đã dùng 3 năm</Text>
            </View>
            <View style={[styles.badgeItem, styles.badgeOrange]}>
              <ShieldCheck size={14} color={colors.primaryOrange} />
              <Text style={[styles.badgeText, { color: colors.primaryOrange }]}>
                Bảo hành còn 8 tháng
              </Text>
            </View>
            <View style={styles.badgeItem}>
              <Utensils size={14} color={colors.primaryNavy} />
              <Text style={styles.badgeText}>Bếp</Text>
            </View>
          </View>
        </View>

        {/* Thông tin tài sản */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Thông tin tài sản</Text>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => Alert.alert('Chỉnh sửa', 'Mở form cập nhật thông số tài sản.')}
            >
              <Edit2 size={14} color={colors.primaryNavy} />
              <Text style={styles.editBtnText}>Chỉnh sửa</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Model</Text>
            <Text style={styles.infoValue}>{asset.model || 'RB30N4190B1'}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ngày mua</Text>
            <Text style={styles.infoValue}>{asset.purchaseDate || '15/07/2023'}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Giá mua</Text>
            <Text style={styles.infoValue}>
              {((asset.purchasePrice || 14900000) / 1000000).toLocaleString('vi-VN', {
                minimumFractionDigits: 1,
              })}{' '}
              triệu
            </Text>
          </View>
        </View>

        {/* Tài liệu liên quan */}
        <View style={styles.sectionCard}>
          <View style={styles.docsBanner}>
            <Mascot name="working" size={48} />
            <View style={styles.docsBannerTextWrap}>
              <Text style={styles.docsBannerTitle}>Tài liệu liên quan</Text>
              <Text style={styles.docsBannerSub}>Lưu trữ an toàn trên đám mây gia đình</Text>
            </View>
          </View>

          <View style={styles.docsList}>
            {['Hóa đơn mua hàng', 'Phiếu bảo hành', 'Hướng dẫn sử dụng'].map((doc, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.docItem}
                onPress={() => Alert.alert(doc, `Đang mở tệp tài liệu: ${doc}.pdf`)}
                activeOpacity={0.7}
              >
                <View style={styles.docItemLeft}>
                  <FileText size={18} color={colors.primaryOrange} />
                  <Text style={styles.docItemTitle}>{doc}</Text>
                </View>
                <ChevronRight size={18} color={colors.neutralGray} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Maintenance Countdown Banner */}
        <View style={styles.maintenanceCard}>
          <View style={styles.maintenanceLeft}>
            <Text style={styles.maintenanceLabel}>Vệ sinh dàn lạnh sau</Text>
            <Text style={styles.maintenanceDays}>12 ngày</Text>
          </View>
          <View style={styles.maintenanceIconBox}>
            <Wind size={36} color={colors.primaryOrange} />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={handleMaintenance}
            activeOpacity={0.85}
          >
            <Calendar size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.primaryActionText}>Đặt lịch bảo trì</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={() => router.push('/assets/repair-or-replace')}
            activeOpacity={0.7}
          >
            <Sparkles size={16} color={colors.primaryNavy} style={{ marginRight: 6 }} />
            <Text style={styles.secondaryActionText}>Đánh giá AI</Text>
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
  showcaseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  imagePlaceholderBox: {
    height: 180,
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  imagePlaceholderText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    gap: 4,
  },
  badgeOrange: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.primaryNavy,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.neutralGray,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.xs,
  },
  docsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  docsBannerTextWrap: {
    flex: 1,
  },
  docsBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryOrange,
  },
  docsBannerSub: {
    fontSize: 11,
    color: colors.neutralGray,
  },
  docsList: {
    gap: spacing.xs,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.lg,
  },
  docItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  docItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  maintenanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.xl,
  },
  maintenanceLeft: {
    flex: 1,
  },
  maintenanceLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.neutralGray,
    marginBottom: 4,
  },
  maintenanceDays: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  maintenanceIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.subtle,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  primaryAction: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
});
