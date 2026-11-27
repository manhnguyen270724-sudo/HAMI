import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  Check,
  Package,
  Tag,
  MapPin,
  Activity,
  Calendar,
  Coins,
  Camera,
  ChevronRight,
} from 'lucide-react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory } from '../../src/context/InventoryContext';
import { useHousehold } from '../../src/context/HouseholdContext';

const primaryColor = colors.primary.DEFAULT;
const navyColor = colors.navy[900];
const textMutedColor = colors.text.muted;

export default function ImageRecognitionScreen() {
  const router = useRouter();
  const { addItem } = useInventory();
  const { areas } = useHousehold();

  // Editable fields from recognition
  const [productName, setProductName] = useState('Nồi chiên không dầu');
  const [brand, setBrand] = useState('Philips');
  const [location, setLocation] = useState(areas[0] || 'Nhà bếp');
  const [condition, setCondition] = useState('Đang dùng tốt');
  const [purchaseDate, setPurchaseDate] = useState('10/11/2026');
  const [price, setPrice] = useState('1.890.000');

  // Location selector state
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const handleConfirm = () => {
    const numericPrice = parseInt(price.replace(/\D/g, ''), 10) || 0;
    addItem({
      name: productName,
      category: 'devices',
      categoryLabel: 'Thiết bị',
      quantity: 1,
      unit: 'Chiếc',
      location,
      purchaseDate: purchaseDate || '10/11/2026',
      price: numericPrice,
      isLowStock: false,
      isExpiringSoon: false,
    });

    Alert.alert(
      'Thành công! 🎉',
      `Đã thêm "${productName}" vào vị trí ${location} trong kho gia đình.`,
      [
        {
          text: 'Xem kho đồ',
          onPress: () => router.push('/(tabs)/inventory'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top App Header */}
      <View style={styles.topBar}>
        <View style={styles.logoRow}>
          <Text style={styles.logoHami}>HAMI</Text>
          <Text style={styles.logoSub}>Trợ lý AI tiêu dùng cho gia đình Việt</Text>
        </View>
        <TouchableOpacity
          style={styles.bellButton}
          onPress={() => Alert.alert('Thông báo', 'Không có thông báo mới.')}
        >
          <Bell size={22} color={navyColor} />
          <View style={styles.bellDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Navigation title with orange brush */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeft size={20} color={navyColor} />
          </TouchableOpacity>
          <View style={styles.titleWrapper}>
            <Text style={styles.pageTitle}>Nhận diện đồ bằng ảnh</Text>
            {/* Orange brush underline */}
            <Svg width={180} height={8} viewBox="0 0 180 8" style={styles.brushUnderline}>
              <Path
                d="M3 5 Q 90 2, 177 4"
                stroke={primaryColor}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
        </View>

        {/* Viewfinder with Photo & Glowing Orange Corner Brackets */}
        <View style={styles.viewfinderCard}>
          {/* Simulated Air Fryer Realistic Artwork */}
          <View style={styles.photoContainer}>
            <Svg width="100%" height={210} viewBox="0 0 320 210">
              <Defs>
                <SvgLinearGradient id="bgWall" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#F5F2EB" />
                  <Stop offset="100%" stopColor="#E8E2D5" />
                </SvgLinearGradient>
                <SvgLinearGradient id="counterTop" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#D9C9B4" />
                  <Stop offset="100%" stopColor="#C4B29B" />
                </SvgLinearGradient>
                <SvgLinearGradient id="fryerBody" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor="#2D3139" />
                  <Stop offset="50%" stopColor="#1A1D24" />
                  <Stop offset="100%" stopColor="#0B0D11" />
                </SvgLinearGradient>
                <SvgLinearGradient id="metalHandle" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0%" stopColor="#E2E8F0" />
                  <Stop offset="50%" stopColor="#CBD5E1" />
                  <Stop offset="100%" stopColor="#94A3B8" />
                </SvgLinearGradient>
              </Defs>

              {/* Background wall & counter */}
              <Rect x="0" y="0" width="320" height="150" fill="url(#bgWall)" />
              <Rect x="0" y="150" width="320" height="60" fill="url(#counterTop)" />

              {/* Plant bowl on left */}
              <Circle cx="45" cy="140" r="22" fill="#E2DAC9" />
              <Circle cx="38" cy="128" r="9" fill="#84CC16" />
              <Circle cx="52" cy="129" r="8" fill="#A3E635" />
              <Circle cx="45" cy="123" r="7" fill="#65A30D" />

              {/* Wooden cutting boards on right */}
              <Rect x="260" y="70" width="40" height="90" rx="8" fill="#B98B58" />
              <Rect x="248" y="90" width="36" height="70" rx="6" fill="#D3A573" />
              <Rect x="235" y="148" width="60" height="14" rx="3" fill="#E2D4C0" />

              {/* Air Fryer Main Body */}
              <Rect x="110" y="50" width="100" height="105" rx="28" fill="url(#fryerBody)" />
              {/* Top digital control panel */}
              <Circle cx="160" cy="72" r="14" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
              <Circle cx="160" cy="72" r="7" fill="#FF7A1A" opacity="0.8" />
              <Circle cx="142" cy="72" r="2" fill="#94A3B8" />
              <Circle cx="142" cy="67" r="2" fill="#94A3B8" />
              <Circle cx="142" cy="77" r="2" fill="#94A3B8" />
              <Circle cx="178" cy="72" r="2" fill="#94A3B8" />
              <Circle cx="178" cy="67" r="2" fill="#94A3B8" />
              <Circle cx="178" cy="77" r="2" fill="#94A3B8" />

              {/* Handle */}
              <Rect x="153" y="98" width="14" height="42" rx="4" fill="url(#metalHandle)" />
              {/* Basket line */}
              <Path d="M 115 95 Q 160 98, 205 95" stroke="#334155" strokeWidth="2" fill="none" />
            </Svg>

            {/* Glowing Orange Corner Brackets ⌜ ⌝ ⌞ ⌟ */}
            <View style={[styles.cornerBracket, styles.bracketTL]} />
            <View style={[styles.cornerBracket, styles.bracketTR]} />
            <View style={[styles.cornerBracket, styles.bracketBL]} />
            <View style={[styles.cornerBracket, styles.bracketBR]} />
          </View>
        </View>

        {/* Badge "HAMI đã nhận diện" with rays */}
        <View style={styles.recognizedBadgeContainer}>
          <View style={styles.recognizedBadge}>
            <View style={styles.checkCircle}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
            </View>
            <Text style={styles.recognizedText}>HAMI đã nhận diện</Text>
          </View>
          {/* Fun little orange rays */}
          <Svg width={20} height={18} viewBox="0 0 20 18" style={styles.raySvg}>
            <Path d="M4 14 L1 16" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M9 8 L9 4" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M15 12 L18 10" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
        </View>

        {/* Info Card (White with structured rows) */}
        <View style={styles.infoCard}>
          {/* Row 1: Loại đồ */}
          <View style={styles.infoRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Package size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Loại đồ</Text>
            </View>
            <View style={styles.rowRight}>
              <TextInput
                style={styles.rowInput}
                value={productName}
                onChangeText={setProductName}
                placeholder="Tên sản phẩm"
                placeholderTextColor={textMutedColor}
              />
              <ChevronRight size={18} color={primaryColor} />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 2: Thương hiệu */}
          <View style={styles.infoRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconCircle, { backgroundColor: '#FFF0E5' }]}>
                <Tag size={18} color={primaryColor} />
              </View>
              <Text style={styles.rowLabel}>Thương hiệu</Text>
            </View>
            <View style={styles.rowRight}>
              <TextInput
                style={styles.rowInput}
                value={brand}
                onChangeText={setBrand}
                placeholder="Chưa xác định"
                placeholderTextColor={textMutedColor}
              />
              <ChevronRight size={18} color={primaryColor} />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 3: Vị trí */}
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => setShowLocationPicker(!showLocationPicker)}
            activeOpacity={0.7}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconCircle, { backgroundColor: '#EBF8F2' }]}>
                <MapPin size={18} color="#16A34A" />
              </View>
              <Text style={styles.rowLabel}>Vị trí</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.rowValueText}>{location}</Text>
              <ChevronRight size={18} color={primaryColor} />
            </View>
          </TouchableOpacity>

          {/* Location picker accordion */}
          {showLocationPicker && (
            <View style={styles.pickerBox}>
              {areas.map((area) => (
                <TouchableOpacity
                  key={area}
                  style={[
                    styles.pickerOption,
                    location === area && styles.pickerOptionActive,
                  ]}
                  onPress={() => {
                    setLocation(area);
                    setShowLocationPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      location === area && styles.pickerOptionTextActive,
                    ]}
                  >
                    {area}
                  </Text>
                  {location === area && <Check size={16} color={primaryColor} />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* Row 4: Tình trạng */}
          <View style={styles.infoRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconCircle, { backgroundColor: '#EBF8F2' }]}>
                <Activity size={18} color="#16A34A" />
              </View>
              <Text style={styles.rowLabel}>Tình trạng</Text>
            </View>
            <View style={styles.rowRight}>
              <View style={styles.conditionPill}>
                <Check size={13} color="#16A34A" strokeWidth={3} />
                <Text style={styles.conditionText}>{condition}</Text>
              </View>
              <ChevronRight size={18} color={primaryColor} />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 5: Ngày mua (tùy chọn) */}
          <View style={styles.infoRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Calendar size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Ngày mua (tùy chọn)</Text>
            </View>
            <View style={styles.inputBoxSmall}>
              <TextInput
                style={styles.inputSmall}
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                placeholder="Chọn ngày"
                placeholderTextColor={textMutedColor}
              />
              <Calendar size={16} color={textMutedColor} />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 6: Giá mua (tùy chọn) */}
          <View style={styles.infoRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Coins size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Giá mua (tùy chọn)</Text>
            </View>
            <View style={styles.inputBoxSmall}>
              <TextInput
                style={styles.inputSmall}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                placeholder="Nhập giá mua"
                placeholderTextColor={textMutedColor}
              />
              <Text style={styles.currencySuffix}>đ</Text>
            </View>
          </View>
        </View>

        {/* Mascot Tip Banner */}
        <View style={styles.tipBanner}>
          <Mascot name="curious" size={60} style={styles.tipMascot} />
          <View style={styles.tipTextCol}>
            <Text style={styles.tipText}>
              Bạn có thể chụp nhãn phía sau để nhận diện model.
            </Text>
          </View>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.retakeBtn}
            onPress={() => router.push('/inventory/add-methods')}
            activeOpacity={0.7}
          >
            <Camera size={18} color={navyColor} />
            <Text style={styles.retakeBtnText}>Chụp lại</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.continueBtn}
            onPress={handleConfirm}
            activeOpacity={0.8}
          >
            <Text style={styles.continueBtnText}>Tiếp tục</Text>
            <Text style={styles.arrowIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  logoRow: {
    flexDirection: 'column',
  },
  logoHami: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F2942',
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: -2,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: primaryColor,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F2FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  titleWrapper: {
    position: 'relative',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: navyColor,
  },
  brushUnderline: {
    marginTop: -2,
  },
  viewfinderCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    backgroundColor: '#FFFFFF',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  photoContainer: {
    position: 'relative',
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cornerBracket: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#FF7A1A',
  },
  bracketTL: {
    top: 25,
    left: 85,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  bracketTR: {
    top: 25,
    right: 85,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  bracketBL: {
    bottom: 25,
    left: 85,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  bracketBR: {
    bottom: 25,
    right: 85,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  recognizedBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  recognizedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F8EF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recognizedText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
  },
  raySvg: {
    marginLeft: 4,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: navyColor,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowInput: {
    fontSize: 14,
    fontWeight: '700',
    color: navyColor,
    textAlign: 'right',
    minWidth: 120,
    paddingVertical: 0,
  },
  rowValueText: {
    fontSize: 14,
    fontWeight: '700',
    color: navyColor,
  },
  conditionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F8EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  conditionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  inputBoxSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    minWidth: 140,
    justifyContent: 'space-between',
  },
  inputSmall: {
    fontSize: 13,
    fontWeight: '600',
    color: navyColor,
    flex: 1,
    paddingVertical: 0,
    textAlign: 'right',
  },
  currencySuffix: {
    fontSize: 13,
    fontWeight: '700',
    color: textMutedColor,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  pickerBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: spacing.xs,
    marginBottom: spacing.xs,
    gap: 4,
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  pickerOptionActive: {
    backgroundColor: '#FFF0E5',
  },
  pickerOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: navyColor,
  },
  pickerOptionTextActive: {
    color: primaryColor,
    fontWeight: '700',
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 18,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#D4E8F8',
    gap: spacing.sm,
  },
  tipMascot: {
    marginRight: spacing.xs,
  },
  tipTextCol: {
    flex: 1,
    borderLeftWidth: 2,
    borderLeftColor: '#BAE6FD',
    paddingLeft: spacing.sm,
  },
  tipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0369A1',
    lineHeight: 18,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  retakeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    ...shadows.sm,
  },
  retakeBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: navyColor,
  },
  continueBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 52,
    borderRadius: 26,
    backgroundColor: primaryColor,
    ...shadows.md,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  arrowIcon: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: -2,
  },
});
