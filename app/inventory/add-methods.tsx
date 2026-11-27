import React from 'react';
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
  FileText,
  ScanBarcode,
  Camera,
  Mic,
  PenSquare,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function AddMethodsScreen() {
  const router = useRouter();

  const methods = [
    {
      id: 'receipt',
      title: 'Quét hóa đơn',
      subtitle: 'Thêm nhiều món cùng lúc',
      icon: <FileText size={22} color={colors.navy[900]} strokeWidth={2} />,
      emoji: '🧾',
      route: '/inventory/receipt-scanner' as const,
    },
    {
      id: 'barcode',
      title: 'Quét sản phẩm',
      subtitle: 'Dùng mã vạch',
      icon: <ScanBarcode size={22} color={colors.navy[900]} strokeWidth={2} />,
      emoji: '🧴',
      route: '/inventory/barcode-scanner' as const,
    },
    {
      id: 'camera',
      title: 'Chụp ảnh món đồ',
      subtitle: 'HAMI nhận diện bằng hình ảnh',
      icon: <Camera size={22} color={colors.navy[900]} strokeWidth={2} />,
      emoji: '🍳',
      route: '/inventory/image-recognition' as const,
    },
    {
      id: 'voice',
      title: 'Nhập bằng giọng nói',
      subtitle: 'Nói những gì vừa mua',
      icon: <Mic size={22} color={colors.navy[900]} strokeWidth={2} />,
      emoji: '🎙️',
      route: '/inventory/voice-input' as const,
    },
    {
      id: 'manual',
      title: 'Nhập thủ công',
      subtitle: 'Tự điền thông tin',
      icon: <PenSquare size={22} color={colors.navy[900]} strokeWidth={2} />,
      emoji: '📝',
      route: '/inventory/manual-entry' as const,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HamiHeader title="Thêm vào kho nhà" showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascot & Title Row */}
        <View style={styles.headerRow}>
          <View style={styles.mascotWrapper}>
            <Mascot name="happy" size={96} />
            <View style={styles.rays}>
              <Svg width={28} height={28} viewBox="0 0 28 28">
                <Path d="M 6 14 L 2 13" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 9 8 L 4 5" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 16 6 L 15 2" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
              </Svg>
            </View>
          </View>

          <View style={styles.headerTextContent}>
            <Text style={styles.headerTitle}>
              Chọn cách nhanh nhất{'\n'}cho bạn
            </Text>
            <View style={styles.orangeUnderline}>
              <Svg width={130} height={8} viewBox="0 0 130 8">
                <Path
                  d="M 2 4 Q 65 8 128 4"
                  stroke={colors.primary.DEFAULT}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </Svg>
            </View>
          </View>
        </View>

        {/* 5 Methods Cards */}
        <View style={styles.methodsList}>
          {methods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={styles.methodCard}
              activeOpacity={0.8}
              onPress={() => router.push(method.route)}
            >
              {/* Photo Thumbnail */}
              <View style={styles.thumbBox}>
                <Text style={styles.thumbEmoji}>{method.emoji}</Text>
              </View>

              <View style={styles.divider} />

              {/* Icon & Title */}
              <View style={styles.methodContent}>
                <View style={styles.methodTitleRow}>
                  <Text style={styles.methodTitle}>{method.title}</Text>
                </View>
                <Text style={styles.methodSubtitle}>{method.subtitle}</Text>
              </View>

              {/* Chevron */}
              <ChevronRight size={20} color={colors.primary.DEFAULT} strokeWidth={2.4} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Security Banner */}
        <View style={styles.securityBanner}>
          <ShieldCheck size={20} color={colors.navy[900]} strokeWidth={2} />
          <Text style={styles.securityText}>
            HAMI chỉ lưu sau khi bạn xác nhận.
          </Text>
        </View>
      </ScrollView>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  mascotWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  rays: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  headerTextContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    lineHeight: 28,
  },
  orangeUnderline: {
    marginTop: 2,
  },
  methodsList: {
    gap: 12,
    marginBottom: 20,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 12,
  },
  thumbBox: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#F3F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbEmoji: {
    fontSize: 32,
  },
  divider: {
    width: 1,
    height: 44,
    backgroundColor: '#E5EEF6',
    marginHorizontal: 12,
  },
  methodContent: {
    flex: 1,
  },
  methodTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  methodTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  methodSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EEF6FD',
    borderRadius: radius.xl,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  securityText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
});
