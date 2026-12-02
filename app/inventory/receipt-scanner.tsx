import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Image,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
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
  Camera,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, radius } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiLogo } from '../../src/components/common/HamiLogo';
import { useInventory } from '../../src/context/InventoryContext';
import { geminiAiService } from '../../src/services';

export default function ReceiptScannerScreen() {
  const router = useRouter();
  const { setPendingReceipt } = useInventory();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [autoCapture, setAutoCapture] = useState(true);
  const [flashlight, setFlashlight] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedPreviewUri, setCapturedPreviewUri] = useState<string | null>(null);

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
    const translateY = interpolate(laserAnim.value, [0, 1], [10, 265]);
    return {
      transform: [{ translateY }],
    };
  });

  const processReceiptImage = async (base64?: string | null, uri?: string) => {
    if (!base64) {
      Alert.alert('Lỗi ảnh', 'Không thể đọc dữ liệu ảnh. Vui lòng chụp lại rõ nét hơn.');
      return;
    }

    if (uri) setCapturedPreviewUri(uri);
    setIsProcessing(true);

    try {
      const result = await geminiAiService.analyzeReceiptImage(base64, 'image/jpeg', uri);
      setPendingReceipt(result);
      setCapturedPreviewUri(null);
      setIsProcessing(false);
      router.push('/inventory/receipt-review');
    } catch (err: any) {
      setIsProcessing(false);
      if (err?.message === 'MISSING_GEMINI_API_KEY') {
        Alert.alert(
          'Chưa cấu hình Gemini API Key',
          'Ảnh hóa đơn thật đã được chụp! Để HAMI AI tự động đọc từng món trên hóa đơn, vui lòng thêm EXPO_PUBLIC_GEMINI_API_KEY vào file .env.\n\nBạn vẫn có thể xem ảnh hóa đơn vừa chụp và tự thêm món ở bước tiếp theo.',
          [
            { text: 'Chụp lại', style: 'cancel', onPress: () => setCapturedPreviewUri(null) },
            {
              text: 'Tiếp tục với ảnh này',
              onPress: () => {
                setPendingReceipt({
                  merchantName: 'Hóa đơn vừa chụp',
                  invoiceDate: new Date().toLocaleDateString('vi-VN'),
                  totalAmount: 0,
                  imageUri: uri,
                  items: [],
                });
                setCapturedPreviewUri(null);
                router.push('/inventory/receipt-review');
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Không đọc được hóa đơn',
          'Ảnh có thể bị mờ hoặc thiếu sáng. Vui lòng giữ thẳng máy và thử lại.',
          [{ text: 'Thử lại', onPress: () => setCapturedPreviewUri(null) }]
        );
      }
    }
  };

  const handleCapture = async () => {
    if (isProcessing) return;

    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          'Cần quyền Camera',
          'Vui lòng cấp quyền Camera trong Cài đặt để chụp hóa đơn trực tiếp.',
          [
            { text: 'Đóng', style: 'cancel' },
            { text: 'Mở Cài đặt', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }
    }

    if (!cameraRef.current || !cameraReady) {
      Alert.alert('Camera chưa sẵn sàng', 'Vui lòng chờ giây lát để camera khởi động.');
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.75,
        base64: true,
      });
      await processReceiptImage(photo?.base64, photo?.uri);
    } catch {
      Alert.alert('Lỗi chụp ảnh', 'Không thể chụp ảnh từ camera. Hãy thử chọn ảnh từ thư viện.');
    }
  };

  const handlePickFromGallery = async () => {
    if (isProcessing) return;

    const libPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!libPerm.granted) {
      Alert.alert(
        'Cần quyền Thư viện ảnh',
        'HAMI cần quyền truy cập thư viện ảnh để chọn ảnh hóa đơn của bạn.',
        [
          { text: 'Đóng', style: 'cancel' },
          { text: 'Mở Cài đặt', onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.75,
      base64: true,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      await processReceiptImage(asset.base64, asset.uri);
    }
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

        <HamiLogo
          variant="light"
          size="sm"
          showSubtitle
          subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        />

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => setFlashlight(!flashlight)}
            style={[styles.circleBtn, flashlight && styles.circleBtnActive]}
            activeOpacity={0.7}
          >
            <Zap size={20} color={flashlight ? colors.primary.DEFAULT : '#FFFFFF'} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.circleBtn}
            activeOpacity={0.7}
            onPress={() =>
              Alert.alert(
                'Mẹo quét hóa đơn',
                'Đặt hóa đơn trên mặt phẳng đủ sáng, tránh bị gập hoặc bóng che để AI đọc chính xác tên hàng, số lượng và đơn giá.'
              )
            }
          >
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

      {/* Real Live Camera Viewfinder Frame */}
      <View style={styles.viewfinderWrapper}>
        <View style={styles.viewfinder}>
          {capturedPreviewUri ? (
            <Image
              source={{ uri: capturedPreviewUri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : permission?.granted ? (
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={flashlight}
              onCameraReady={() => setCameraReady(true)}
            />
          ) : (
            <View style={styles.permissionBox}>
              <Camera size={40} color={colors.primary.DEFAULT} />
              <Text style={styles.permissionTitle}>
                {!permission ? 'Đang kiểm tra quyền Camera...' : 'Cần quyền truy cập Camera'}
              </Text>
              <Text style={styles.permissionDesc}>
                HAMI sử dụng camera thật để quét hóa đơn siêu thị và trích xuất sản phẩm vào kho.
              </Text>
              {permission && (
                <TouchableOpacity
                  style={styles.permissionBtn}
                  onPress={() =>
                    permission.canAskAgain ? requestPermission() : Linking.openSettings()
                  }
                >
                  <Text style={styles.permissionBtnText}>
                    {permission.canAskAgain ? 'Cấp quyền Camera' : 'Mở Cài đặt'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* 4 Corner Markers */}
          <View style={[styles.corner, styles.cornerTL]} pointerEvents="none" />
          <View style={[styles.corner, styles.cornerTR]} pointerEvents="none" />
          <View style={[styles.corner, styles.cornerBL]} pointerEvents="none" />
          <View style={[styles.corner, styles.cornerBR]} pointerEvents="none" />

          {/* Animated Laser Scanning Line */}
          <Animated.View style={[styles.laserLine, laserStyle]} pointerEvents="none">
            <View style={styles.laserGlow} />
          </Animated.View>

          {/* Processing Overlay */}
          {isProcessing && (
            <View style={styles.processingOverlay}>
              <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
              <Text style={styles.processingText}>HAMI AI đang đọc hóa đơn...</Text>
            </View>
          )}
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
        <Text style={styles.autoCaptureLabel}>Tự động nhận diện nét</Text>
        <Switch
          value={autoCapture}
          onValueChange={setAutoCapture}
          trackColor={{ false: '#475569', true: colors.primary.DEFAULT }}
          thumbColor="#FFFFFF"
        />
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        <TouchableOpacity
          style={styles.galleryBtn}
          activeOpacity={0.7}
          onPress={handlePickFromGallery}
          disabled={isProcessing}
        >
          <ImageIcon size={26} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Big Shutter Button */}
        <TouchableOpacity
          style={[styles.shutterOuter, isProcessing && { opacity: 0.5 }]}
          activeOpacity={0.85}
          onPress={handleCapture}
          disabled={isProcessing}
        >
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        <View style={styles.controlPlaceholder} />
      </View>

      {/* Security Privacy Note */}
      <View style={styles.privacyNote}>
        <ShieldCheck size={16} color="#CBD5E1" />
        <Text style={styles.privacyText}>Ảnh hóa đơn chỉ dùng để trích xuất và tự xóa sau xử lý.</Text>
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
    paddingHorizontal: 14,
    paddingTop: 8,
    gap: 8,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBtnActive: {
    backgroundColor: 'rgba(255, 122, 26, 0.28)',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  screenTitle: {
    fontSize: 22,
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
    height: 315,
    borderRadius: 24,
    backgroundColor: '#0F243D',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  permissionBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  permissionDesc: {
    fontSize: 13,
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 18,
  },
  permissionBtn: {
    marginTop: 4,
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  permissionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 28, 48, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  processingText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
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
    marginVertical: 10,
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
    marginTop: 10,
  },
  privacyText: {
    fontSize: typography.sizes.xs,
    color: '#CBD5E1',
  },
});
