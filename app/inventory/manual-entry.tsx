import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
  Image,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Tag,
  Package,
  Layers,
  FlaskConical,
  MapPin,
  Calendar,
  Bell,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Camera,
  FileText,
  Check,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory, InventoryCategory } from '../../src/context/InventoryContext';
import { useHousehold } from '../../src/context/HouseholdContext';

const DEFAULT_PRODUCT_PHOTO = require('../../assets/images/item-dishsoap.jpg');

const primaryColor = colors.primary.DEFAULT;
const navyColor = colors.navy[900];
const textMutedColor = colors.text.muted;

const CATEGORIES: { label: string; value: InventoryCategory }[] = [
  { label: 'Vật tư', value: 'supplies' },
  { label: 'Thực phẩm', value: 'food' },
  { label: 'Thiết bị', value: 'devices' },
  { label: 'Phương tiện', value: 'vehicles' },
];

const UNITS = ['Chai', 'Hộp', 'Chiếc', 'Cuộn', 'Gói', 'Kg', 'Lít'];

export default function ManualEntryScreen() {
  const router = useRouter();
  const { addItem } = useInventory();
  const { areas } = useHousehold();

  // Form states
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState<{ label: string; value: InventoryCategory }>(
    CATEGORIES[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState('Chai');
  const [location, setLocation] = useState(areas[0] || 'Nhà bếp');
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toLocaleDateString('vi-VN')
  );
  const [remindLowStock, setRemindLowStock] = useState(true);

  // Additional info collapsible
  const [isExpanded, setIsExpanded] = useState(false);
  const [price, setPrice] = useState('');
  const [brand, setBrand] = useState('');
  const [notes, setNotes] = useState('');

  // Dropdown toggles
  const [openDropdown, setOpenDropdown] = useState<'category' | 'unit' | 'location' | null>(null);

  const handleTakeCameraPhoto = async () => {
    const camPerm = await ImagePicker.requestCameraPermissionsAsync();
    if (!camPerm.granted) {
      Alert.alert(
        'Cần quyền Camera',
        'HAMI cần quyền truy cập Camera để chụp ảnh sản phẩm.',
        [
          { text: 'Đóng', style: 'cancel' },
          { text: 'Mở Cài đặt', onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setPhotoUri(res.assets[0].uri);
    }
  };

  const handlePickGalleryPhoto = async () => {
    const libPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!libPerm.granted) {
      Alert.alert(
        'Cần quyền Thư viện ảnh',
        'HAMI cần quyền truy cập Thư viện ảnh để chọn ảnh sản phẩm.',
        [
          { text: 'Đóng', style: 'cancel' },
          { text: 'Mở Cài đặt', onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setPhotoUri(res.assets[0].uri);
    }
  };

  const handleOpenPhotoPicker = () => {
    Alert.alert('Thêm ảnh sản phẩm', 'Chọn nguồn ảnh thật cho món đồ của bạn:', [
      { text: 'Chụp ảnh (Camera)', onPress: handleTakeCameraPhoto },
      { text: 'Chọn từ thư viện', onPress: handlePickGalleryPhoto },
      { text: 'Hủy', style: 'cancel' },
    ]);
  };

  const handleConfirm = () => {
    if (!productName.trim()) {
      Alert.alert('Thiếu tên sản phẩm', 'Vui lòng nhập tên sản phẩm trước khi lưu vào kho.');
      return;
    }

    const numericPrice = parseInt(price.replace(/\D/g, ''), 10) || 0;

    addItem({
      name: productName.trim(),
      category: category.value,
      categoryLabel: category.label,
      quantity,
      unit,
      location,
      purchaseDate: purchaseDate || new Date().toLocaleDateString('vi-VN'),
      price: numericPrice,
      isLowStock: remindLowStock,
      isExpiringSoon: false,
      image: photoUri || undefined,
      notes: [brand.trim(), notes.trim()].filter(Boolean).join(' - ') || undefined,
    });

    Alert.alert(
      'Thành công! 🎉',
      `Đã thêm "${productName.trim()}" (${quantity} ${unit}) vào kho gia đình.`,
      [
        {
          text: 'Xem kho đồ',
          onPress: () => router.replace('/(tabs)/inventory'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={navyColor} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thêm thủ công</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascot Tip Banner */}
        <View style={styles.tipBanner}>
          <Mascot name="happy" size={62} style={styles.tipMascot} />
          <View style={styles.tipTextCol}>
            <Text style={styles.tipText}>
              Nhập thông tin đồ dùng{'\n'}để thêm vào kho gia đình nhé!
            </Text>
            {/* Orange brush underline under "để thêm vào kho" */}
            <Svg width={130} height={6} viewBox="0 0 130 6" style={styles.brushUnderline}>
              <Path
                d="M2 4 Q 65 1, 128 3"
                stroke={primaryColor}
                strokeWidth={4}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
        </View>

        {/* Photo Container Card with Real Product Photo & "Thêm ảnh" button */}
        <View style={styles.photoContainerCard}>
          <TouchableOpacity
            style={styles.photoView}
            onPress={handleOpenPhotoPicker}
            activeOpacity={0.85}
          >
            <Image
              source={photoUri ? { uri: photoUri } : DEFAULT_PRODUCT_PHOTO}
              style={styles.realPhotoPreview}
              resizeMode="cover"
            />
            {!photoUri && (
              <View style={styles.photoHintOverlay}>
                <Text style={styles.photoHintText}>Ảnh mẫu • Bấm để đổi</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* "Thêm ảnh" button */}
          <TouchableOpacity
            style={styles.addPhotoBtn}
            onPress={handleOpenPhotoPicker}
            activeOpacity={0.8}
          >
            <Camera size={18} color="#0284C7" />
            <Text style={styles.addPhotoText}>{photoUri ? 'Đổi ảnh' : 'Thêm ảnh'}</Text>
          </TouchableOpacity>
        </View>

        {/* Main Form Card */}
        <View style={styles.formCard}>
          {/* Row 1: Tên sản phẩm */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Tag size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Tên sản phẩm</Text>
            </View>
            <View style={styles.textInputBox}>
              <TextInput
                style={styles.formTextInput}
                value={productName}
                onChangeText={setProductName}
                placeholder="Nhập tên sản phẩm"
                placeholderTextColor={textMutedColor}
              />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 2: Nhóm */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Package size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Nhóm</Text>
            </View>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() =>
                setOpenDropdown(openDropdown === 'category' ? null : 'category')
              }
              activeOpacity={0.7}
            >
              <Text style={styles.dropdownBtnText}>{category.label}</Text>
              <ChevronDown size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          {/* Category Dropdown options */}
          {openDropdown === 'category' && (
            <View style={styles.dropdownMenu}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  style={[
                    styles.dropdownOption,
                    category.value === cat.value && styles.dropdownOptionActive,
                  ]}
                  onPress={() => {
                    setCategory(cat);
                    setOpenDropdown(null);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      category.value === cat.value && styles.dropdownOptionTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                  {category.value === cat.value && (
                    <Check size={16} color={primaryColor} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* Row 3: Số lượng Stepper */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#EBF8F2' }]}>
                <Layers size={18} color="#16A34A" />
              </View>
              <Text style={styles.rowLabel}>Số lượng</Text>
            </View>
            <View style={styles.stepperContainer}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus size={16} color={navyColor} />
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Plus size={16} color={navyColor} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 4: Đơn vị */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <FlaskConical size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Đơn vị</Text>
            </View>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() =>
                setOpenDropdown(openDropdown === 'unit' ? null : 'unit')
              }
              activeOpacity={0.7}
            >
              <Text style={styles.dropdownBtnText}>{unit}</Text>
              <ChevronDown size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          {/* Unit Dropdown options */}
          {openDropdown === 'unit' && (
            <View style={styles.dropdownMenu}>
              {UNITS.map((u) => (
                <TouchableOpacity
                  key={u}
                  style={[
                    styles.dropdownOption,
                    unit === u && styles.dropdownOptionActive,
                  ]}
                  onPress={() => {
                    setUnit(u);
                    setOpenDropdown(null);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      unit === u && styles.dropdownOptionTextActive,
                    ]}
                  >
                    {u}
                  </Text>
                  {unit === u && <Check size={16} color={primaryColor} />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* Row 5: Vị trí */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF0E5' }]}>
                <MapPin size={18} color={primaryColor} />
              </View>
              <Text style={styles.rowLabel}>Vị trí</Text>
            </View>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() =>
                setOpenDropdown(openDropdown === 'location' ? null : 'location')
              }
              activeOpacity={0.7}
            >
              <Text style={styles.dropdownBtnText}>{location}</Text>
              <ChevronDown size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          {/* Location Dropdown options */}
          {openDropdown === 'location' && (
            <View style={styles.dropdownMenu}>
              {areas.map((ar) => (
                <TouchableOpacity
                  key={ar}
                  style={[
                    styles.dropdownOption,
                    location === ar && styles.dropdownOptionActive,
                  ]}
                  onPress={() => {
                    setLocation(ar);
                    setOpenDropdown(null);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      location === ar && styles.dropdownOptionTextActive,
                    ]}
                  >
                    {ar}
                  </Text>
                  {location === ar && <Check size={16} color={primaryColor} />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* Row 6: Ngày mua (tùy chọn) */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Calendar size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Ngày mua <Text style={styles.subLabel}>(tùy chọn)</Text></Text>
            </View>
            <View style={styles.dateInputBox}>
              <TextInput
                style={styles.dateTextInput}
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                placeholder="DD/MM/YYYY"
              />
              <Calendar size={16} color="#64748B" />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 7: Nhắc khi sắp hết Switch */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#EBF8F2' }]}>
                <Bell size={18} color="#16A34A" />
              </View>
              <Text style={styles.rowLabel}>Nhắc khi sắp hết</Text>
            </View>
            <Switch
              value={remindLowStock}
              onValueChange={setRemindLowStock}
              trackColor={{ false: '#CBD5E1', true: primaryColor }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Collapsible Card: Thông tin bổ sung */}
        <View style={styles.collapsibleCard}>
          <TouchableOpacity
            style={styles.collapsibleHeader}
            onPress={() => setIsExpanded(!isExpanded)}
            activeOpacity={0.7}
          >
            <View style={styles.collapsibleLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <FileText size={18} color="#2A6B9C" />
              </View>
              <View>
                <Text style={styles.collapsibleTitle}>Thông tin bổ sung</Text>
                <Text style={styles.collapsibleSub}>Giá, thương hiệu và ghi chú (tùy chọn)</Text>
              </View>
            </View>
            {isExpanded ? (
              <ChevronUp size={20} color="#0284C7" />
            ) : (
              <ChevronDown size={20} color="#0284C7" />
            )}
          </TouchableOpacity>

          {isExpanded && (
            <View style={styles.collapsibleBody}>
              <View style={styles.extraFieldRow}>
                <Text style={styles.extraFieldLabel}>Giá mua</Text>
                <View style={styles.extraInputBox}>
                  <TextInput
                    style={styles.extraInput}
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="numeric"
                    placeholder="0"
                  />
                  <Text style={styles.currencySuffix}>đ</Text>
                </View>
              </View>

              <View style={styles.extraFieldRow}>
                <Text style={styles.extraFieldLabel}>Thương hiệu</Text>
                <TextInput
                  style={[styles.extraInputBox, styles.extraInputFull]}
                  value={brand}
                  onChangeText={setBrand}
                  placeholder="Nhập tên thương hiệu"
                />
              </View>

              <View style={styles.extraFieldRow}>
                <Text style={styles.extraFieldLabel}>Ghi chú</Text>
                <TextInput
                  style={[styles.extraInputBox, styles.extraInputFull]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Ghi chú thêm..."
                />
              </View>
            </View>
          )}
        </View>

        {/* Big Orange Confirm Button */}
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirm}
          activeOpacity={0.8}
        >
          <Text style={styles.plusIcon}>+</Text>
          <Text style={styles.confirmBtnText}>Xác nhận thêm vào kho</Text>
        </TouchableOpacity>

        {/* Caption */}
        <Text style={styles.bottomCaption}>Bạn có thể chỉnh sửa sau.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: navyColor,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 18,
    padding: spacing.md,
    marginBottom: spacing.md,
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
    fontSize: 14,
    fontWeight: '700',
    color: '#0369A1',
    lineHeight: 20,
  },
  brushUnderline: {
    marginTop: 2,
  },
  photoContainerCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  photoView: {
    width: '65%',
    height: 120,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F1F5F9',
  },
  realPhotoPreview: {
    width: '100%',
    height: '100%',
  },
  photoHintOverlay: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(15, 41, 66, 0.72)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  photoHintText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  addPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: '#D4E8F8',
  },
  addPhotoText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: navyColor,
  },
  subLabel: {
    fontWeight: '400',
    color: textMutedColor,
    fontSize: 12,
  },
  textInputBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 140,
  },
  formTextInput: {
    fontSize: 14,
    fontWeight: '700',
    color: navyColor,
    paddingVertical: 0,
    textAlign: 'right',
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 8,
    minWidth: 140,
    justifyContent: 'space-between',
  },
  dropdownBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: navyColor,
  },
  dropdownMenu: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: spacing.xs,
    marginBottom: spacing.xs,
    gap: 4,
  },
  dropdownOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  dropdownOptionActive: {
    backgroundColor: '#FFF0E5',
  },
  dropdownOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: navyColor,
  },
  dropdownOptionTextActive: {
    color: primaryColor,
    fontWeight: '700',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  stepperValue: {
    minWidth: 40,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    color: navyColor,
  },
  dateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
    minWidth: 140,
    justifyContent: 'space-between',
  },
  dateTextInput: {
    fontSize: 14,
    fontWeight: '600',
    color: navyColor,
    paddingVertical: 0,
    textAlign: 'right',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  collapsibleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  collapsibleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapsibleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  collapsibleTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: navyColor,
  },
  collapsibleSub: {
    fontSize: 12,
    color: textMutedColor,
    marginTop: 2,
  },
  collapsibleBody: {
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: spacing.sm,
  },
  extraFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  extraFieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: navyColor,
    width: 90,
  },
  extraInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flex: 1,
  },
  extraInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: navyColor,
    paddingVertical: 0,
    textAlign: 'right',
  },
  currencySuffix: {
    fontSize: 13,
    fontWeight: '700',
    color: textMutedColor,
    marginLeft: 4,
  },
  extraInputFull: {
    fontSize: 14,
    fontWeight: '500',
    color: navyColor,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: primaryColor,
    height: 54,
    borderRadius: 27,
    gap: 8,
    marginBottom: spacing.xs,
    ...shadows.md,
  },
  plusIcon: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: -2,
  },
  confirmBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  bottomCaption: {
    textAlign: 'center',
    fontSize: 12,
    color: textMutedColor,
    fontWeight: '500',
  },
});
