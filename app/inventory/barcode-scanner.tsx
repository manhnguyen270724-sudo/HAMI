import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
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
  ScanBarcode,
  Image as ImageIcon,
  Check,
  Package,
  MapPin,
  Calendar,
  ChevronDown,
  Minus,
  Plus,
  Bell,
  Info,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory } from '../../src/context/InventoryContext';

export default function BarcodeScannerScreen() {
  const router = useRouter();
  const { addItem } = useInventory();

  const [quantity, setQuantity] = useState(1);
  const [location, setLocation] = useState('Tủ lạnh');
  const [expiryDate] = useState('18/11/2026');
  const [remindLowStock, setRemindLowStock] = useState(true);

  // Animated laser scan line
  const laserAnim = useSharedValue(0);

  useEffect(() => {
    laserAnim.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, []);

  const laserStyle = useAnimatedStyle(() => {
    const translateY = interpolate(laserAnim.value, [0, 1], [15, 170]);
    return {
      transform: [{ translateY }],
    };
  });

  const handleConfirmAdd = () => {
    addItem({
      name: 'Sữa tươi không đường',
      category: 'food',
      categoryLabel: 'Thực phẩm',
      quantity,
      unit: 'Hộp',
      location,
      expiryDate,
      purchaseDate: '09/11/2026',
      price: 36000,
      isLowStock: remindLowStock,
      isExpiringSoon: true,
    });

    Alert.alert('Thành công', 'Đã thêm Sữa tươi không đường vào kho!', [
      { text: 'OK', onPress: () => router.replace('/(tabs)/inventory') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <HamiHeader title="Quét sản phẩm" showBack showNotification />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascot top right decoration */}
        <View style={styles.topBarRow}>
          {/* Segment Toggle */}
          <View style={styles.segmentContainer}>
            <TouchableOpacity style={styles.segmentActive} activeOpacity={0.8}>
              <ScanBarcode size={18} color="#FFFFFF" />
              <Text style={styles.segmentActiveText}>Mã vạch</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.segmentInactive}
              activeOpacity={0.8}
              onPress={() => router.replace('/inventory/image-recognition')}
            >
              <ImageIcon size={18} color={colors.navy[900]} />
              <Text style={styles.segmentInactiveText}>Nhận diện hình ảnh</Text>
            </TouchableOpacity>
          </View>

          <Mascot name="happy" size={56} />
        </View>

        {/* Viewfinder Frame with Milk Box & Barcode */}
        <View style={styles.viewfinderCard}>
          <View style={styles.productVisual}>
            <Text style={styles.milkBoxEmoji}>🥛</Text>
            {/* Barcode Graphic */}
            <View style={styles.barcodeBox}>
              <View style={styles.barcodeLines}>
                {[4, 2, 6, 2, 8, 3, 5, 2, 7, 3, 2, 6, 4, 3, 8, 2, 4].map((w, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.barLine,
                      { width: w, backgroundColor: idx % 2 === 0 ? '#0F2942' : 'transparent' },
                    ]}
                  />
                ))}
              </View>
              <Text style={styles.barcodeDigits}>8 936047 800128</Text>
            </View>
          </View>

          {/* Viewfinder Corners */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />

          {/* Animated Laser Scanning Beam */}
          <Animated.View style={[styles.laserBeam, laserStyle]}>
            <View style={styles.laserGlow} />
          </Animated.View>
        </View>

        {/* Scanned Result Card */}
        <View style={styles.resultCard}>
          <View style={styles.productInfoRow}>
            <View style={styles.productThumb}>
              <Text style={styles.productEmoji}>🥛</Text>
            </View>

            <View style={styles.productDetails}>
              <Text style={styles.productTitle}>Sữa tươi không đường</Text>
              <View style={styles.badgeRecognized}>
                <Check size={14} color="#16A34A" strokeWidth={3} />
                <Text style={styles.badgeRecognizedText}>Đã nhận diện</Text>
              </View>
            </View>
          </View>

          <View style={styles.cardDivider} />

          {/* Field: Số lượng */}
          <View style={styles.fieldRow}>
            <View style={styles.fieldLabelBox}>
              <Package size={18} color={colors.navy[900]} />
              <Text style={styles.fieldLabel}>Số lượng</Text>
            </View>

            <View style={styles.counterBox}>
              <TouchableOpacity
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                style={styles.counterBtn}
              >
                <Minus size={16} color={colors.navy[900]} strokeWidth={2.5} />
              </TouchableOpacity>
              <Text style={styles.counterVal}>{quantity}</Text>
              <TouchableOpacity
                onPress={() => setQuantity(quantity + 1)}
                style={styles.counterBtn}
              >
                <Plus size={16} color={colors.navy[900]} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardDivider} />

          {/* Field: Vị trí */}
          <View style={styles.fieldRow}>
            <View style={styles.fieldLabelBox}>
              <MapPin size={18} color={colors.navy[900]} />
              <Text style={styles.fieldLabel}>Vị trí</Text>
            </View>

            <View style={styles.dropdownBox}>
              <Text style={styles.dropdownVal}>{location}</Text>
              <ChevronDown size={18} color={colors.navy[900]} />
            </View>
          </View>

          <View style={styles.cardDivider} />

          {/* Field: Hạn dùng */}
          <View style={styles.fieldRow}>
            <View style={styles.fieldLabelBox}>
              <Calendar size={18} color={colors.navy[900]} />
              <Text style={styles.fieldLabel}>Hạn dùng</Text>
            </View>

            <View style={styles.dropdownBox}>
              <Text style={styles.dropdownVal}>{expiryDate}</Text>
              <Calendar size={16} color={colors.navy[900]} />
            </View>
          </View>

          <View style={styles.cardDivider} />

          {/* Toggle Remind */}
          <View style={styles.fieldRow}>
            <View style={styles.fieldLabelBox}>
              <Bell size={18} color={colors.navy[900]} />
              <Text style={styles.fieldLabel}>Nhắc khi sắp hết</Text>
            </View>

            <Switch
              value={remindLowStock}
              onValueChange={setRemindLowStock}
              trackColor={{ false: '#CBD5E1', true: colors.primary.DEFAULT }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Info size={16} color={colors.navy[900]} />
          <Text style={styles.infoText}>Kiểm tra thông tin trước khi lưu.</Text>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.addBtn}
          activeOpacity={0.85}
          onPress={handleConfirmAdd}
        >
          <Plus size={20} color="#FFFFFF" strokeWidth={2.8} />
          <Text style={styles.addBtnText}>Thêm vào kho</Text>
        </TouchableOpacity>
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
    paddingTop: 4,
    paddingBottom: 24,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  segmentContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#EAF2F9',
    borderRadius: radius.full,
    padding: 4,
    marginRight: 12,
  },
  segmentActive: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: radius.full,
    paddingVertical: 10,
    ...shadows.primaryGlow,
  },
  segmentActiveText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  segmentInactive: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  segmentInactiveText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  viewfinderCard: {
    width: '100%',
    height: 220,
    borderRadius: 24,
    backgroundColor: '#F3F8FC',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  productVisual: {
    alignItems: 'center',
  },
  milkBoxEmoji: {
    fontSize: 54,
    marginBottom: 8,
  },
  barcodeBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2EDF7',
  },
  barcodeLines: {
    flexDirection: 'row',
    height: 36,
    alignItems: 'center',
    gap: 2,
  },
  barLine: {
    height: '100%',
  },
  barcodeDigits: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    letterSpacing: 2,
    marginTop: 2,
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#FFFFFF',
  },
  cornerTL: {
    top: 14,
    left: 14,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 10,
  },
  cornerTR: {
    top: 14,
    right: 14,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 10,
  },
  cornerBL: {
    bottom: 14,
    left: 14,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 10,
  },
  cornerBR: {
    bottom: 14,
    right: 14,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 10,
  },
  laserBeam: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: 0,
    height: 2.5,
    backgroundColor: '#FF7A1A',
  },
  laserGlow: {
    height: 14,
    backgroundColor: 'rgba(255, 122, 26, 0.45)',
    marginTop: -6,
  },
  resultCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 14,
    gap: 8,
    ...shadows.subtle,
  },
  productInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  productThumb: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#EBF4FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productEmoji: {
    fontSize: 28,
  },
  productDetails: {
    flex: 1,
  },
  productTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    marginBottom: 4,
  },
  badgeRecognized: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    borderRadius: radius.full,
    paddingVertical: 3,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  badgeRecognizedText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#15803D',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F5FA',
    marginVertical: 4,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  fieldLabelBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fieldLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F7FA',
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 38,
    gap: 12,
  },
  counterBtn: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterVal: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    minWidth: 16,
    textAlign: 'center',
  },
  dropdownBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F3F7FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dropdownVal: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF6FD',
    borderRadius: radius.xl,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  infoText: {
    fontSize: typography.sizes.xs,
    color: colors.navy[900],
    fontWeight: typography.weights.medium,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 54,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: radius.full,
    ...shadows.primaryGlow,
  },
  addBtnText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
});
