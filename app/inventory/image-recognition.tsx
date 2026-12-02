import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Image,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Check,
  Package,
  Tag,
  MapPin,
  Activity,
  Calendar,
  Coins,
  Camera,
  ChevronRight,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory, InventoryCategory } from '../../src/context/InventoryContext';
import { useHousehold } from '../../src/context/HouseholdContext';
import { geminiAiService } from '../../src/services';

const primaryColor = colors.primary.DEFAULT;
const navyColor = colors.navy[900];
const textMutedColor = colors.text.muted;

const CONDITIONS = ['Đang dùng tốt', 'Mới mua', 'Cần vệ sinh / kiểm tra'];

export default function ImageRecognitionScreen() {
  const router = useRouter();
  const { addItem } = useInventory();
  const { areas } = useHousehold();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);

  // Real captured/selected image & AI analyzing state
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasRecognized, setHasRecognized] = useState(false);

  // Editable fields auto-filled by AI Vision
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<InventoryCategory>('devices');
  const [categoryLabel, setCategoryLabel] = useState('Thiết bị');
  const [location, setLocation] = useState(areas[0] || 'Phòng khách');
  const [condition, setCondition] = useState('Đang dùng tốt');
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toLocaleDateString('vi-VN')
  );
  const [price, setPrice] = useState('');

  // Pickers
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showConditionPicker, setShowConditionPicker] = useState(false);

  const runAiVisionRecognition = async (uri: string, base64?: string | null) => {
    setPhotoUri(uri);
    setHasRecognized(false);

    if (!base64) {
      Alert.alert('Lỗi ảnh', 'Không lấy được dữ liệu ảnh. Bạn có thể tự điền thông tin bên dưới.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await geminiAiService.recognizeObjectImage(base64, 'image/jpeg');
      setProductName(result.productName);
      setBrand(result.brand);
      setCategory(result.category);
      setCategoryLabel(result.categoryLabel);
      setLocation(result.location);
      setCondition(result.condition);
      setPrice(
        result.estimatedPrice > 0
          ? result.estimatedPrice.toLocaleString('vi-VN')
          : ''
      );
      setHasRecognized(true);
    } catch (err: any) {
      if (err?.message === 'MISSING_GEMINI_API_KEY') {
        Alert.alert(
          'Ảnh thật đã sẵn sàng!',
          'Chưa tìm thấy EXPO_PUBLIC_GEMINI_API_KEY trong .env nên HAMI chưa thể tự động gọi AI Vision. Bạn hãy nhập thông tin đồ vật bên dưới để lưu vào kho nhé.'
        );
      } else {
        Alert.alert(
          'Chưa nhận diện tự động được',
          'Bạn có thể chụp lại góc sáng hơn hoặc điền trực tiếp thông tin bên dưới.'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCapturePhoto = async () => {
    if (isAnalyzing) return;

    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          'Cần quyền Camera',
          'Vui lòng cấp quyền Camera để chụp ảnh đồ vật thực tế.',
          [
            { text: 'Đóng', style: 'cancel' },
            { text: 'Mở Cài đặt', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }
    }

    if (!cameraRef.current || !cameraReady) {
      // Fallback to native ImagePicker camera if inline viewfinder not ready
      const camRes = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.75,
        base64: true,
      });
      if (!camRes.canceled && camRes.assets?.[0]) {
        await runAiVisionRecognition(camRes.assets[0].uri, camRes.assets[0].base64);
      }
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.75,
        base64: true,
      });
      if (photo?.uri) {
        await runAiVisionRecognition(photo.uri, photo.base64);
      }
    } catch {
      Alert.alert('Lỗi chụp ảnh', 'Không thể chụp ảnh. Hãy thử lại hoặc chọn ảnh từ thư viện.');
    }
  };

  const handlePickFromGallery = async () => {
    if (isAnalyzing) return;

    const libPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!libPerm.granted) {
      Alert.alert(
        'Cần quyền Thư viện ảnh',
        'HAMI cần quyền truy cập thư viện ảnh để chọn ảnh đồ dùng.',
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
      base64: true,
    });

    if (!res.canceled && res.assets?.[0]) {
      await runAiVisionRecognition(res.assets[0].uri, res.assets[0].base64);
    }
  };

  const handleConfirm = () => {
    if (!productName.trim()) {
      Alert.alert('Thiếu tên đồ vật', 'Hãy chụp/chọn ảnh hoặc nhập Loại đồ trước khi lưu.');
      return;
    }

    const numericPrice = parseInt(price.replace(/\D/g, ''), 10) || 0;
    addItem({
      name: brand.trim() && brand !== 'Chưa rõ' && brand !== 'Không rõ'
        ? `${productName.trim()} (${brand.trim()})`
        : productName.trim(),
      category,
      categoryLabel,
      quantity: 1,
      unit: category === 'food' ? 'Món' : 'Chiếc',
      location,
      purchaseDate: purchaseDate || new Date().toLocaleDateString('vi-VN'),
      price: numericPrice,
      isLowStock: false,
      isExpiringSoon: false,
      image: photoUri || undefined,
      notes: `Tình trạng: ${condition}`,
    });

    Alert.alert(
      'Thành công! 🎉',
      `Đã thêm "${productName.trim()}" vào vị trí ${location} trong kho gia đình.`,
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
      {/* Top App Header synchronized with Home */}
      <HamiHeader
        showLogo
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        showNotification
        hasNotificationDot
      />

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

        {/* Real Camera / Real Captured Photo Viewfinder */}
        <View style={styles.viewfinderCard}>
          <View style={styles.photoContainer}>
            {photoUri ? (
              <Image
                source={{ uri: photoUri }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : permission?.granted ? (
              <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="back"
                onCameraReady={() => setCameraReady(true)}
              />
            ) : (
              <View style={styles.permissionFallback}>
                <Camera size={34} color={primaryColor} />
                <Text style={styles.permissionText}>
                  {!permission
                    ? 'Đang kiểm tra quyền Camera...'
                    : 'Cấp quyền Camera để chụp ảnh đồ vật thực tế'}
                </Text>
                {permission && (
                  <TouchableOpacity
                    style={styles.grantBtn}
                    onPress={() =>
                      permission.canAskAgain ? requestPermission() : Linking.openSettings()
                    }
                  >
                    <Text style={styles.grantBtnText}>
                      {permission.canAskAgain ? 'Bật Camera' : 'Mở Cài đặt'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Glowing Orange Corner Brackets */}
            <View style={[styles.cornerBracket, styles.bracketTL]} pointerEvents="none" />
            <View style={[styles.cornerBracket, styles.bracketTR]} pointerEvents="none" />
            <View style={[styles.cornerBracket, styles.bracketBL]} pointerEvents="none" />
            <View style={[styles.cornerBracket, styles.bracketBR]} pointerEvents="none" />

            {/* Analyzing Overlay */}
            {isAnalyzing && (
              <View style={styles.analyzingOverlay}>
                <ActivityIndicator size="large" color={primaryColor} />
                <Text style={styles.analyzingText}>HAMI AI đang phân tích ảnh...</Text>
              </View>
            )}
          </View>

          {/* Direct Camera / Gallery Controls Bar */}
          <View style={styles.cameraToolbar}>
            <TouchableOpacity
              style={styles.toolbarBtnPrimary}
              onPress={photoUri ? () => setPhotoUri(null) : handleCapturePhoto}
              disabled={isAnalyzing}
            >
              <Camera size={16} color="#FFFFFF" />
              <Text style={styles.toolbarBtnPrimaryText}>
                {photoUri ? 'Mở Camera chụp mới' : 'Chụp ảnh nhận diện'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toolbarBtnSecondary}
              onPress={handlePickFromGallery}
              disabled={isAnalyzing}
            >
              <ImageIcon size={16} color={navyColor} />
              <Text style={styles.toolbarBtnSecondaryText}>Thư viện</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recognition Status Badge */}
        <View style={styles.recognizedBadgeContainer}>
          {hasRecognized ? (
            <>
              <View style={styles.recognizedBadge}>
                <View style={styles.checkCircle}>
                  <Check size={14} color="#FFFFFF" strokeWidth={3} />
                </View>
                <Text style={styles.recognizedText}>HAMI đã nhận diện từ ảnh</Text>
              </View>
              <Svg width={20} height={18} viewBox="0 0 20 18" style={styles.raySvg}>
                <Path d="M4 14 L1 16" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
                <Path d="M9 8 L9 4" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
                <Path d="M15 12 L18 10" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
              </Svg>
            </>
          ) : (
            <View style={styles.pendingBadge}>
              <Sparkles size={14} color={primaryColor} />
              <Text style={styles.pendingText}>
                {photoUri
                  ? 'Kiểm tra hoặc chỉnh sửa thông tin bên dưới'
                  : 'Hướng camera vào đồ vật và bấm Chụp ảnh'}
              </Text>
            </View>
          )}
        </View>

        {/* Info Card (Editable Fields) */}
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
                placeholder="VD: Nồi chiên không dầu"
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
                placeholder="VD: Philips, Sony..."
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
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => setShowConditionPicker(!showConditionPicker)}
            activeOpacity={0.7}
          >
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
          </TouchableOpacity>

          {showConditionPicker && (
            <View style={styles.pickerBox}>
              {CONDITIONS.map((cond) => (
                <TouchableOpacity
                  key={cond}
                  style={[
                    styles.pickerOption,
                    condition === cond && styles.pickerOptionActive,
                  ]}
                  onPress={() => {
                    setCondition(cond);
                    setShowConditionPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      condition === cond && styles.pickerOptionTextActive,
                    ]}
                  >
                    {cond}
                  </Text>
                  {condition === cond && <Check size={16} color={primaryColor} />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* Row 5: Ngày mua */}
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
                placeholder="DD/MM/YYYY"
                placeholderTextColor={textMutedColor}
              />
              <Calendar size={16} color={textMutedColor} />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 6: Giá mua */}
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
                placeholder="VD: 1.890.000"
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
              Chụp rõ mặt trước sản phẩm hoặc tem nhãn để HAMI nhận diện chính xác hơn.
            </Text>
          </View>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.retakeBtn}
            onPress={() => {
              setPhotoUri(null);
              setHasRecognized(false);
            }}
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
            <Text style={styles.continueBtnText}>Lưu vào kho</Text>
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
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F243D',
  },
  permissionFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  permissionText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  grantBtn: {
    backgroundColor: primaryColor,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  grantBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 41, 66, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  analyzingText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  cameraToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 8,
    backgroundColor: '#FFFFFF',
  },
  toolbarBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: primaryColor,
    paddingVertical: 10,
    borderRadius: 12,
  },
  toolbarBtnPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  toolbarBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F0F6FB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  toolbarBtnSecondaryText: {
    color: navyColor,
    fontWeight: '700',
    fontSize: 13,
  },
  cornerBracket: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#FF7A1A',
  },
  bracketTL: {
    top: 16,
    left: 24,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  bracketTR: {
    top: 16,
    right: 24,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  bracketBL: {
    bottom: 16,
    left: 24,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  bracketBR: {
    bottom: 16,
    right: 24,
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
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  pendingText: {
    fontSize: 13,
    fontWeight: '600',
    color: navyColor,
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
    minWidth: 130,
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
