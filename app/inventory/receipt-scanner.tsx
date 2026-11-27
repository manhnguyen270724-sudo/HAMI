import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import {
  ArrowLeft,
  Zap,
  HelpCircle,
  Image as ImageIcon,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, radius } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiLogo } from '../../src/components/common/HamiLogo';

export default function ReceiptScannerScreen() {
  const router = useRouter();
  const [autoCapture, setAutoCapture] = React.useState(true);
  const [flashlight, setFlashlight] = React.useState(false);

  // Animated laser scan line
  const laserAnim = useSharedValue(0);

  useEffect(() => {
    laserAnim.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, []);

  const laserStyle = useAnimatedStyle(() => {
    const translateY = interpolate(laserAnim.value, [0, 1], [10, 260]);
    return {
      transform: [{ translateY }],
    };
  });

  const handleCapture = () => {
    router.push('/inventory/receipt-review');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.circleBtn}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <HamiLogo size="sm" showSubtitle subtitle="Trợ lý AI tiêu dùng cho gia đình Việt" />

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => setFlashlight(!flashlight)}
            style={[styles.circleBtn, flashlight && styles.circleBtnActive]}
            activeOpacity={0.7}
          >
            <Zap size={20} color={flashlight ? colors.primary.DEFAULT : '#FFFFFF'} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.circleBtn} activeOpacity={0.7}>
            <HelpCircle size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Title */}
      <View style={styles.titleSection}>
        <Text style={styles.screenTitle}>Quét hóa đơn</Text>
        <View style={styles.orangeUnderline}>
          <Svg width={100} height={8} viewBox="0 0 100 8">
            <Path
              d="M 2 4 Q 50 8 98 4"
              stroke={colors.primary.DEFAULT}
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </View>
      </View>

      {/* Viewfinder Frame */}
      <View style={styles.viewfinderWrapper}>
        <View style={styles.viewfinder}>
          {/* Simulated Supermarket Receipt on Wood Table */}
          <View style={styles.receiptPaper}>
            <View style={styles.receiptHeader}>
              <ShoppingCart size={18} color={colors.navy[900]} />
              <Text style={styles.receiptStoreName}>Siêu thị Việt</Text>
            </View>
            <Text style={styles.receiptDocTitle}>HÓA ĐƠN BÁN HÀNG</Text>
            <Text style={styles.receiptMeta}>Số HĐ: HD250116-0342   Ngày: 09/11/2026</Text>
            <View style={styles.receiptDivider} />

            <View style={styles.receiptTableHead}>
              <Text style={[styles.receiptTh, { width: 24 }]}>STT</Text>
              <Text style={[styles.receiptTh, { flex: 1 }]}>Tên hàng</Text>
              <Text style={[styles.receiptTh, { width: 32 }]}>SL</Text>
              <Text style={[styles.receiptTh, { width: 44, textAlign: 'right' }]}>ĐVT</Text>
            </View>

            <View style={styles.receiptRow}>
              <Text style={styles.receiptTd}>1</Text>
              <Text style={styles.receiptTdItem}>Sữa tươi không đường</Text>
              <Text style={styles.receiptTd}>2</Text>
              <Text style={styles.receiptTdUnit}>Hộp</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptTd}>2</Text>
              <Text style={styles.receiptTdItem}>Gạo thơm</Text>
              <Text style={styles.receiptTd}>1</Text>
              <Text style={styles.receiptTdUnit}>Túi</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptTd}>3</Text>
              <Text style={styles.receiptTdItem}>Dầu ăn</Text>
              <Text style={styles.receiptTd}>1</Text>
              <Text style={styles.receiptTdUnit}>Chai</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptTd}>4</Text>
              <Text style={styles.receiptTdItem}>Nước rửa chén</Text>
              <Text style={styles.receiptTd}>1</Text>
              <Text style={styles.receiptTdUnit}>Chai</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptTd}>5</Text>
              <Text style={styles.receiptTdItem}>Giấy vệ sinh 4 cuộn</Text>
              <Text style={styles.receiptTd}>1</Text>
              <Text style={styles.receiptTdUnit}>Lốc</Text>
            </View>

            <View style={styles.receiptDivider} />
            <Text style={styles.receiptThanks}>Cảm ơn Quý khách! Hẹn gặp lại!</Text>
          </View>

          {/* 4 Corner Markers */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />

          {/* Animated Laser Scanning Line */}
          <Animated.View style={[styles.laserLine, laserStyle]}>
            <View style={styles.laserGlow} />
          </Animated.View>
        </View>
      </View>

      {/* Instruction Tip */}
      <View style={styles.tipCard}>
        <Mascot name="happy" size={54} />
        <View style={styles.tipDivider} />
        <Text style={styles.tipText}>Đặt toàn bộ hóa đơn trong khung</Text>
      </View>

      {/* Toggle Auto Capture */}
      <View style={styles.autoCaptureRow}>
        <Text style={styles.autoCaptureLabel}>Tự động chụp</Text>
        <Switch
          value={autoCapture}
          onValueChange={setAutoCapture}
          trackColor={{ false: '#475569', true: colors.primary.DEFAULT }}
          thumbColor="#FFFFFF"
        />
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        <TouchableOpacity style={styles.galleryBtn} activeOpacity={0.7}>
          <ImageIcon size={26} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Big Shutter Button */}
        <TouchableOpacity
          style={styles.shutterOuter}
          activeOpacity={0.85}
          onPress={handleCapture}
        >
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        <View style={styles.controlPlaceholder} />
      </View>

      {/* Security Privacy Note */}
      <View style={styles.privacyNote}>
        <ShieldCheck size={16} color="#CBD5E1" />
        <Text style={styles.privacyText}>Ảnh sẽ được xóa sau khi xử lý.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1C30',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBtnActive: {
    backgroundColor: 'rgba(255, 122, 26, 0.25)',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: typography.weights.heavy,
    color: '#FFFFFF',
  },
  orangeUnderline: {
    marginTop: 2,
  },
  viewfinderWrapper: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  viewfinder: {
    width: '100%',
    height: 310,
    borderRadius: 24,
    backgroundColor: '#1E293B',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  receiptPaper: {
    width: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  receiptStoreName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    fontStyle: 'italic',
  },
  receiptDocTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    textAlign: 'center',
    marginTop: 2,
  },
  receiptMeta: {
    fontSize: 9,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 2,
  },
  receiptDivider: {
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 0.5,
    borderColor: '#CBD5E1',
    marginVertical: 6,
  },
  receiptTableHead: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  receiptTh: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  receiptRow: {
    flexDirection: 'row',
    paddingVertical: 2,
  },
  receiptTd: {
    fontSize: 9,
    color: colors.navy[900],
    width: 24,
  },
  receiptTdItem: {
    fontSize: 9,
    fontWeight: typography.weights.medium,
    color: colors.navy[900],
    flex: 1,
  },
  receiptTdUnit: {
    fontSize: 9,
    color: colors.navy[900],
    width: 44,
    textAlign: 'right',
  },
  receiptThanks: {
    fontSize: 9,
    fontStyle: 'italic',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: colors.primary.DEFAULT,
  },
  cornerTL: {
    top: 14,
    left: 14,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  cornerTR: {
    top: 14,
    right: 14,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  cornerBL: {
    bottom: 14,
    left: 14,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  cornerBR: {
    bottom: 14,
    right: 14,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  laserLine: {
    position: 'absolute',
    left: 18,
    right: 18,
    top: 0,
    height: 2,
    backgroundColor: '#FF7A1A',
  },
  laserGlow: {
    height: 12,
    backgroundColor: 'rgba(255, 122, 26, 0.4)',
    marginTop: -5,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 14,
  },
  tipDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E2EDF7',
    marginHorizontal: 12,
  },
  tipText: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  autoCaptureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 12,
  },
  autoCaptureLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  bottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginTop: 4,
  },
  galleryBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
  },
  controlPlaceholder: {
    width: 48,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  privacyText: {
    fontSize: typography.sizes.xs,
    color: '#CBD5E1',
  },
});
