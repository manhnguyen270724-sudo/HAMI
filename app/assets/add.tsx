import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreHorizontal,
  Camera,
  Sparkles,
  CheckCircle2,
  Calendar,
  ChevronDown,
  UploadCloud,
  Mic,
  Save,
  Plus,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAssets } from '../../src/context/AssetContext';

export default function AddAssetScreen() {
  const router = useRouter();
  const { addAsset } = useAssets();

  const [assetName, setAssetName] = useState('Máy lạnh phòng khách');
  const [model, setModel] = useState('Daikin FTKA35');
  const [purchaseDate, setPurchaseDate] = useState('10/04/2021');
  const [purchasePrice, setPurchasePrice] = useState('12.500.000');
  const [location, setLocation] = useState('Phòng khách');
  const [hasReceipt, setHasReceipt] = useState(false);

  const locations = ['Phòng khách', 'Nhà bếp', 'Phòng ngủ', 'Phòng giặt', 'Gara', 'Sân thượng'];

  const handleSave = () => {
    if (!assetName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên tài sản.');
      return;
    }
    const cleanPrice = parseInt(purchasePrice.replace(/\D/g, ''), 10) || 12500000;
    addAsset({
      name: assetName,
      category: 'electrical',
      categoryLabel: 'Đồ điện',
      location,
      model,
      purchaseDate,
      purchasePrice: cleanPrice,
      status: 'maintenance_soon',
      statusText: 'Sắp đến lịch bảo trì (Sau 15 ngày)',
      daysUntilMaintenance: 15,
      maintenanceTask: 'Vệ sinh định kỳ',
      yearsUsed: 3,
      warrantyStatus: 'Bảo hành còn 1 năm',
      documents: hasReceipt
        ? [{ name: 'Hóa đơn bảo hành', type: 'PDF' }]
        : [{ name: 'Phiếu mua hàng', type: 'Ảnh' }],
    });

    Alert.alert('Thành công', 'Đã lưu tài sản và tự động lên lịch nhắc bảo trì!', [
      { text: 'OK', onPress: () => router.push('/assets') },
    ]);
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
        <Text style={styles.headerTitle}>Thêm tài sản</Text>
        <TouchableOpacity style={styles.headerBtn} activeOpacity={0.7}>
          <MoreHorizontal size={20} color={colors.primaryNavy} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Camera / Scan Preview Box */}
        <View style={styles.cameraBox}>
          {/* Brackets Overlay */}
          <View style={[styles.cornerBracket, styles.bracketTL]} />
          <View style={[styles.cornerBracket, styles.bracketTR]} />
          <View style={[styles.cornerBracket, styles.bracketBL]} />
          <View style={[styles.cornerBracket, styles.bracketBR]} />

          {/* Center Graphic Simulator */}
          <View style={styles.devicePreview}>
            <Text style={styles.brandText}>DAIKIN</Text>
            <Text style={styles.tempText}>26°</Text>
          </View>

          {/* Capture Button */}
          <TouchableOpacity
            style={styles.captureBtn}
            onPress={() => Alert.alert('Camera AI', 'Đã chụp ảnh và nhận diện xong thiết bị!')}
            activeOpacity={0.85}
          >
            <Camera size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.captureBtnText}>Chụp ảnh hoặc quét sản phẩm</Text>
          </TouchableOpacity>
        </View>

        {/* AI Recognition Badge */}
        <View style={styles.aiBadgeCard}>
          <View style={styles.aiBadgeLeft}>
            <Sparkles size={16} color={colors.primaryOrange} />
            <Text style={styles.aiBadgeText}>AI Đã nhận diện: </Text>
            <Text style={styles.aiBadgeResult}>Máy lạnh</Text>
          </View>
          <CheckCircle2 size={18} color="#16A34A" />
        </View>

        {/* Form Fields */}
        <View style={styles.formCard}>
          {/* Tên tài sản */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tên tài sản</Text>
            <TextInput
              style={styles.textInput}
              value={assetName}
              onChangeText={setAssetName}
              placeholder="Nhập tên tài sản..."
              placeholderTextColor={colors.neutralGray}
            />
          </View>

          {/* Model */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Model</Text>
            <TextInput
              style={styles.textInput}
              value={model}
              onChangeText={setModel}
              placeholder="Ví dụ: Daikin FTKA35..."
              placeholderTextColor={colors.neutralGray}
            />
          </View>

          {/* Ngày mua */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Ngày mua</Text>
            <View style={styles.inputWithIcon}>
              <TextInput
                style={[styles.textInput, { flex: 1, borderWidth: 0 }]}
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.neutralGray}
              />
              <Calendar size={18} color={colors.neutralGray} style={{ marginRight: 12 }} />
            </View>
          </View>

          {/* Giá mua */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Giá mua (VNĐ)</Text>
            <TextInput
              style={styles.textInput}
              value={purchasePrice}
              onChangeText={setPurchasePrice}
              keyboardType="numeric"
              placeholder="12.500.000"
              placeholderTextColor={colors.neutralGray}
            />
          </View>

          {/* Vị trí */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Vị trí</Text>
            <View style={styles.pickerWrap}>
              {locations.map((loc) => {
                const isSelected = location === loc;
                return (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.locChip, isSelected && styles.locChipSelected]}
                    onPress={() => setLocation(loc)}
                  >
                    <Text style={[styles.locChipText, isSelected && styles.locChipTextSelected]}>
                      {loc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Upload Dotted Box */}
        <TouchableOpacity
          style={styles.uploadDropzone}
          onPress={() => {
            setHasReceipt(true);
            Alert.alert('Đính kèm', 'Đã chọn tệp Phiếu bảo hành & Hóa đơn VAT (PDF 2.4MB)');
          }}
          activeOpacity={0.7}
        >
          <View style={styles.uploadIconWrap}>
            <UploadCloud size={24} color={colors.primaryOrange} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.uploadTitle}>
              {hasReceipt ? '✔ Đã đính kèm Hóa đơn / Bảo hành' : 'Thêm hóa đơn / bảo hành'}
            </Text>
            <Text style={styles.uploadSub}>Tải ảnh hoặc PDF (tối đa 10MB)</Text>
          </View>
          <View style={styles.plusBtnCircle}>
            <Plus size={16} color={colors.primaryOrange} />
          </View>
        </TouchableOpacity>

        {/* Voice Input Bar */}
        <TouchableOpacity
          style={styles.voiceBar}
          onPress={() => Alert.alert('Ghi âm', 'Đang lắng nghe: "Máy lạnh Daikin 1.5 ngựa phòng khách..."')}
          activeOpacity={0.8}
        >
          <View style={styles.voiceIconWrap}>
            <Mic size={18} color={colors.primaryOrange} />
          </View>
          <Text style={styles.voiceText}>Nói để nhập nhanh</Text>
          <View style={styles.waveformSimulator}>
            <View style={[styles.waveBar, { height: 10 }]} />
            <View style={[styles.waveBar, { height: 18 }]} />
            <View style={[styles.waveBar, { height: 14 }]} />
            <View style={[styles.waveBar, { height: 22 }]} />
            <View style={[styles.waveBar, { height: 8 }]} />
          </View>
        </TouchableOpacity>

        {/* Mascot Helper Note */}
        <View style={styles.mascotNoteWrap}>
          <Mascot name="happy" size={54} />
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>Mình sẽ nhắc lịch bảo trì cho bạn.</Text>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Save size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.saveBtnText}>Lưu tài sản</Text>
        </TouchableOpacity>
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
  cameraBox: {
    height: 180,
    backgroundColor: '#E2E8F0',
    borderRadius: radius.xl,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cornerBracket: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#FFFFFF',
  },
  bracketTL: {
    top: 16,
    left: 16,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  bracketTR: {
    top: 16,
    right: 16,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bracketBL: {
    bottom: 16,
    left: 16,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bracketBR: {
    bottom: 16,
    right: 16,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  devicePreview: {
    width: 220,
    height: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    ...shadows.subtle,
    marginBottom: spacing.md,
  },
  brandText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryNavy,
  },
  tempText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0284C7',
  },
  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 41, 66, 0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  captureBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  aiBadgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.md,
  },
  aiBadgeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aiBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  aiBadgeResult: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 6,
  },
  textInput: {
    height: 46,
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.primaryNavy,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    height: 46,
  },
  pickerWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  locChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundLight,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  locChipSelected: {
    backgroundColor: colors.primaryOrange,
    borderColor: colors.primaryOrange,
  },
  locChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  locChipTextSelected: {
    color: '#FFFFFF',
  },
  uploadDropzone: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  uploadIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  uploadSub: {
    fontSize: 11,
    color: colors.neutralGray,
  },
  plusBtnCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.subtle,
    marginBottom: spacing.lg,
  },
  voiceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  voiceText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
    flex: 1,
  },
  waveformSimulator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  waveBar: {
    width: 3,
    backgroundColor: colors.primaryOrange,
    borderRadius: 2,
  },
  mascotNoteWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.subtle,
  },
  speechText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
