import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Modal,
  Image,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useAudioRecorder,
  useAudioRecorderState,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from 'expo-audio';
import { File as ExpoFile } from 'expo-file-system';
import {
  Mic,
  Square,
  RotateCcw,
  Check,
  Edit2,
  Minus,
  Plus,
  Volume2,
  Sparkles,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useInventory, InventoryItem, InventoryCategory } from '../../src/context/InventoryContext';
import { geminiAiService, VoiceParsedItem } from '../../src/services';

const primaryColor = colors.primary.DEFAULT;
const navyColor = colors.navy[900];
const textMutedColor = colors.text.muted;

const PRODUCT_PHOTOS = {
  milk: require('../../assets/images/item-milk.jpg'),
  oil: require('../../assets/images/item-oil.jpg'),
  paper: require('../../assets/images/item-paper.jpg'),
  dishsoap: require('../../assets/images/item-dishsoap.jpg'),
  airfryer: require('../../assets/images/item-airfryer.jpg'),
  food: require('../../assets/images/cat-food.jpg'),
  supplies: require('../../assets/images/cat-supplies.jpg'),
  devices: require('../../assets/images/cat-devices.jpg'),
  vehicles: require('../../assets/images/cat-vehicles.jpg'),
};

const getRealProductPhoto = (name: string, category: InventoryCategory) => {
  const lower = name.toLowerCase();
  if (lower.includes('sữa')) return PRODUCT_PHOTOS.milk;
  if (lower.includes('dầu')) return PRODUCT_PHOTOS.oil;
  if (lower.includes('giấy')) return PRODUCT_PHOTOS.paper;
  if (lower.includes('rửa chén') || lower.includes('giặt')) return PRODUCT_PHOTOS.dishsoap;
  if (lower.includes('nồi chiên')) return PRODUCT_PHOTOS.airfryer;
  if (category === 'supplies') return PRODUCT_PHOTOS.supplies;
  if (category === 'devices') return PRODUCT_PHOTOS.devices;
  if (category === 'vehicles') return PRODUCT_PHOTOS.vehicles;
  return PRODUCT_PHOTOS.food;
};

const readBlobAsBase64 = async (uri: string): Promise<string> => {
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export default function VoiceInputScreen() {
  const router = useRouter();
  const { addMultipleItems } = useInventory();

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const [transcript, setTranscript] = useState('');
  const [items, setItems] = useState<VoiceParsedItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Edit transcript / item modal states
  const [editingItem, setEditingItem] = useState<VoiceParsedItem | null>(null);
  const [showTranscriptModal, setShowTranscriptModal] = useState(false);
  const [draftTranscript, setDraftTranscript] = useState('');

  const startVoiceRecording = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Cần quyền Micro',
          'HAMI cần quyền sử dụng Micro để lắng nghe và ghi nhận đồ dùng bạn đọc.',
          [
            { text: 'Đóng', style: 'cancel' },
            { text: 'Mở Cài đặt', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch {
      Alert.alert(
        'Không thể khởi động Micro',
        'Vui lòng kiểm tra quyền Micro hoặc nhập trực tiếp nội dung bằng nút Chỉnh lại.'
      );
    }
  };

  const stopAndProcessRecording = async () => {
    setIsAnalyzing(true);
    try {
      await audioRecorder.stop();
      await setAudioModeAsync({ allowsRecording: false });

      const audioUri = audioRecorder.uri;
      if (!audioUri) {
        throw new Error('NO_AUDIO_URI');
      }

      let base64 = '';
      if (Platform.OS === 'web') {
        base64 = await readBlobAsBase64(audioUri);
      } else {
        const file = new ExpoFile(audioUri);
        base64 = await file.base64();
      }

      const result = await geminiAiService.transcribeAndParseVoice(
        base64,
        Platform.OS === 'web' ? 'audio/webm' : 'audio/mp4'
      );

      setTranscript(result.transcript || '(Không nghe rõ lời nói)');
      setItems(result.items);
    } catch (err: any) {
      if (err?.message === 'MISSING_GEMINI_API_KEY') {
        Alert.alert(
          'Chưa cấu hình Gemini API Key',
          'Micro đã thu âm xong! Để HAMI AI tự chuyển giọng nói tiếng Việt thành chữ, hãy thêm EXPO_PUBLIC_GEMINI_API_KEY vào file .env.\n\nBạn có muốn nhập nhanh câu nói để HAMI tách danh sách đồ ngay không?',
          [
            { text: 'Đóng', style: 'cancel' },
            {
              text: 'Nhập văn bản',
              onPress: () => {
                setDraftTranscript(transcript);
                setShowTranscriptModal(true);
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Không nhận diện được âm thanh',
          'Vui lòng nói rõ hơn gần micro hoặc nhấn "Chỉnh lại" để nhập câu nói.'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleMic = async () => {
    if (isAnalyzing) return;
    if (recorderState.isRecording) {
      await stopAndProcessRecording();
    } else {
      await startVoiceRecording();
    }
  };

  const handleParseDraftTranscript = async () => {
    const clean = draftTranscript.trim();
    setShowTranscriptModal(false);
    if (!clean) return;

    setTranscript(clean);
    setIsAnalyzing(true);
    try {
      const parsed = await geminiAiService.parseVietnameseTextToItems(clean);
      setItems(parsed);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === id) {
          return { ...it, quantity: Math.max(1, it.quantity + delta) };
        }
        return it;
      })
    );
  };

  const handleConfirmAll = () => {
    if (items.length === 0) {
      Alert.alert('Chưa có món nào', 'Hãy nhấn Micro để nói hoặc nhập danh sách đồ cần thêm.');
      return;
    }

    const todayStr = new Date().toLocaleDateString('vi-VN');
    const newItems: Omit<InventoryItem, 'id'>[] = items.map((it) => ({
      name: it.name,
      category: it.category,
      categoryLabel: it.categoryLabel,
      quantity: it.quantity,
      unit: it.unit,
      location: it.location,
      purchaseDate: todayStr,
      price: it.price,
      isLowStock: false,
      isExpiringSoon: it.name.toLowerCase().includes('sữa'),
    }));

    addMultipleItems(newItems);

    Alert.alert(
      'Thành công! 🎉',
      `Đã thêm ${items.length} món đồ từ giọng nói vào kho gia đình.`,
      [
        {
          text: 'Xem kho đồ',
          onPress: () => router.replace('/(tabs)/inventory'),
        },
      ]
    );
  };

  const orbState = isAnalyzing
    ? 'thinking'
    : recorderState.isRecording
    ? 'listening'
    : items.length > 0
    ? 'speaking'
    : 'idle';

  const durationSeconds = Math.floor((recorderState.durationMillis || 0) / 1000);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header synchronized with Home */}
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
        {/* Title row with Mascot */}
        <View style={styles.titleSection}>
          <View style={styles.titleCol}>
            <Text style={styles.pageTitle}>Nói để thêm đồ</Text>
            <Svg width={140} height={8} viewBox="0 0 140 8" style={styles.brushUnderline}>
              <Path
                d="M3 5 Q 70 2, 137 4"
                stroke={primaryColor}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
          <View style={styles.mascotWrapper}>
            <Mascot name="happy" size={72} />
            <Svg width={22} height={20} viewBox="0 0 22 20" style={styles.sparkMascot}>
              <Path d="M4 16 L2 18" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
              <Path d="M10 8 L10 2" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
              <Path d="M18 14 L21 12" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
          </View>
        </View>

        {/* Center 3D Hologram AI Orb with Interactive Micro Trigger */}
        <View style={styles.aiOrbSection}>
          <View style={styles.soundwaveGroup}>
            <View
              style={[
                styles.soundwaveBar,
                { height: recorderState.isRecording ? 28 : 16, backgroundColor: '#38BDF8' },
              ]}
            />
            <View
              style={[
                styles.soundwaveBar,
                { height: recorderState.isRecording ? 42 : 28, backgroundColor: primaryColor },
              ]}
            />
            <View
              style={[
                styles.soundwaveBar,
                { height: recorderState.isRecording ? 24 : 18, backgroundColor: '#38BDF8' },
              ]}
            />
          </View>

          <TouchableOpacity
            style={styles.orbWrapper}
            onPress={handleToggleMic}
            activeOpacity={0.85}
            disabled={isAnalyzing}
          >
            <HamiAiOrb state={orbState} size={132} />
            <View
              style={[
                styles.micBadge,
                recorderState.isRecording && styles.micBadgeActive,
              ]}
            >
              {isAnalyzing ? (
                <ActivityIndicator size="small" color={primaryColor} />
              ) : recorderState.isRecording ? (
                <Square size={16} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <Mic size={20} color={primaryColor} strokeWidth={2.5} />
              )}
            </View>
          </TouchableOpacity>

          <View style={styles.soundwaveGroup}>
            <View
              style={[
                styles.soundwaveBar,
                { height: recorderState.isRecording ? 32 : 22, backgroundColor: primaryColor },
              ]}
            />
            <View
              style={[
                styles.soundwaveBar,
                { height: recorderState.isRecording ? 44 : 30, backgroundColor: '#38BDF8' },
              ]}
            />
            <View
              style={[
                styles.soundwaveBar,
                { height: recorderState.isRecording ? 22 : 16, backgroundColor: primaryColor },
              ]}
            />
          </View>
        </View>

        {/* Recording / Processing Status Caption */}
        <Text style={styles.micHintText}>
          {isAnalyzing
            ? 'Đang chuyển giọng nói thành văn bản và tách sản phẩm...'
            : recorderState.isRecording
            ? `Đang ghi âm (${durationSeconds}s) • Nhấn vào quả cầu để dừng`
            : 'Nhấn vào Micro để bắt đầu nói món đồ vừa mua'}
        </Text>

        {/* Live Voice Transcript Card */}
        <TouchableOpacity
          style={styles.transcriptCard}
          onPress={() => {
            setDraftTranscript(transcript);
            setShowTranscriptModal(true);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.transcriptIconBox}>
            <Volume2 size={20} color="#2A6B9C" />
          </View>
          <Text
            style={[
              styles.transcriptText,
              !transcript && { color: textMutedColor, fontStyle: 'italic', fontWeight: '500' },
            ]}
          >
            {transcript ||
              'Chưa có nội dung ghi âm. Nhấn Micro để nói hoặc chạm vào đây để nhập câu nói...'}
          </Text>
        </TouchableOpacity>

        {/* Section title "HAMI hiểu như sau" */}
        <View style={styles.sectionHeaderRow}>
          <Svg width={18} height={18} viewBox="0 0 18 18">
            <Path d="M3 13 L1 15" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M8 7 L8 2" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M14 11 L17 9" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
          <Text style={styles.sectionTitle}>HAMI hiểu như sau</Text>
        </View>

        {/* Extracted Items List with Real Product Photos */}
        {items.length === 0 ? (
          <View style={styles.emptyItemsCard}>
            <Sparkles size={24} color={primaryColor} />
            <Text style={styles.emptyItemsText}>
              Danh sách món đồ sẽ tự động hiện tại đây sau khi bạn đọc giọng nói (VD: "Mua 2 hộp sữa và 1 chai dầu ăn").
            </Text>
          </View>
        ) : (
          <View style={styles.itemsList}>
            {items.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.itemCard}
                onPress={() => setEditingItem(item)}
                activeOpacity={0.85}
              >
                <View style={styles.thumbnailWrapper}>
                  <Image
                    source={getRealProductPhoto(item.name, item.category)}
                    style={styles.realProductThumb}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    {item.categoryLabel} • {item.location}
                  </Text>
                </View>

                <View style={styles.qtyContainer}>
                  <TouchableOpacity
                    style={styles.qtyMiniBtn}
                    onPress={() => updateQuantity(item.id, -1)}
                  >
                    <Minus size={12} color={navyColor} />
                  </TouchableOpacity>
                  <View style={styles.qtyBadge}>
                    <Text style={styles.qtyText}>× {item.quantity}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.qtyMiniBtn}
                    onPress={() => updateQuantity(item.id, 1)}
                  >
                    <Plus size={12} color={navyColor} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* "Chỉnh lại" link button */}
        <TouchableOpacity
          style={styles.editLinkBtn}
          onPress={() => {
            if (items.length > 0) {
              setEditingItem(items[0]);
            } else {
              setDraftTranscript(transcript);
              setShowTranscriptModal(true);
            }
          }}
          activeOpacity={0.7}
        >
          <Edit2 size={16} color="#0284C7" />
          <Text style={styles.editLinkText}>Chỉnh lại câu / món đồ</Text>
        </TouchableOpacity>

        {/* Bottom Actions Row */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.reRecordBtn}
            onPress={handleToggleMic}
            activeOpacity={0.7}
            disabled={isAnalyzing}
          >
            <RotateCcw size={18} color={navyColor} />
            <Text style={styles.reRecordText}>
              {recorderState.isRecording ? 'Dừng ghi' : 'Nói lại'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.confirmBtn, items.length === 0 && { opacity: 0.55 }]}
            onPress={handleConfirmAll}
            activeOpacity={0.8}
          >
            <View style={styles.checkCircleWhite}>
              <Check size={14} color={primaryColor} strokeWidth={3} />
            </View>
            <Text style={styles.confirmText}>Xác nhận thêm vào kho</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit transcript modal */}
      <Modal transparent animationType="fade" visible={showTranscriptModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Chỉnh sửa câu nói tiếng Việt</Text>
            <TextInput
              style={[styles.modalInput, { minHeight: 80, textAlignVertical: 'top' }]}
              value={draftTranscript}
              onChangeText={setDraftTranscript}
              multiline
              placeholder="VD: Nhà vừa mua hai hộp sữa, một chai dầu ăn và ba cuộn giấy vệ sinh"
              placeholderTextColor={textMutedColor}
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowTranscriptModal(false)}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleParseDraftTranscript}
              >
                <Text style={styles.modalSaveText}>Phân tích món</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick edit item modal */}
      {editingItem && (
        <Modal transparent animationType="fade" visible={!!editingItem}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Chỉnh sửa thông tin món</Text>
              <TextInput
                style={styles.modalInput}
                value={editingItem.name}
                onChangeText={(text) =>
                  setEditingItem({ ...editingItem, name: text })
                }
                placeholder="Tên sản phẩm"
              />
              <TextInput
                style={styles.modalInput}
                value={editingItem.location}
                onChangeText={(text) =>
                  setEditingItem({ ...editingItem, location: text })
                }
                placeholder="Vị trí (VD: Tủ lạnh, Nhà bếp)"
              />
              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEditingItem(null)}
                >
                  <Text style={styles.modalCancelText}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={() => {
                    setItems((prev) =>
                      prev.map((it) =>
                        it.id === editingItem.id ? editingItem : it
                      )
                    );
                    setEditingItem(null);
                  }}
                >
                  <Text style={styles.modalSaveText}>Lưu</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  titleCol: {
    position: 'relative',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: navyColor,
  },
  brushUnderline: {
    marginTop: -2,
  },
  mascotWrapper: {
    position: 'relative',
  },
  sparkMascot: {
    position: 'absolute',
    top: -5,
    left: -12,
  },
  aiOrbSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    gap: spacing.lg,
  },
  soundwaveGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  soundwaveBar: {
    width: 4,
    borderRadius: 2,
  },
  orbWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBadge: {
    position: 'absolute',
    bottom: 4,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF0E5',
    ...shadows.sm,
    zIndex: 10,
  },
  micBadgeActive: {
    backgroundColor: '#EF4444',
    borderColor: '#FECACA',
  },
  micHintText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#0284C7',
    marginBottom: spacing.md,
  },
  transcriptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#D4E8F8',
    marginBottom: spacing.lg,
    gap: 12,
  },
  transcriptIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0F0FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  transcriptText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: navyColor,
    lineHeight: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: navyColor,
  },
  emptyItemsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  emptyItemsText: {
    fontSize: 13,
    color: textMutedColor,
    textAlign: 'center',
    lineHeight: 19,
  },
  itemsList: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: spacing.sm,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    ...shadows.sm,
  },
  thumbnailWrapper: {
    width: 84,
    height: 58,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: spacing.md,
    backgroundColor: '#F1F5F9',
  },
  realProductThumb: {
    width: '100%',
    height: '100%',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '800',
    color: navyColor,
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: 12,
    color: textMutedColor,
    fontWeight: '500',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  qtyMiniBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBadge: {
    backgroundColor: '#EDF5FB',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0369A1',
  },
  editLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  editLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0284C7',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  reRecordBtn: {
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
  reRecordText: {
    fontSize: 15,
    fontWeight: '700',
    color: navyColor,
  },
  confirmBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 26,
    backgroundColor: primaryColor,
    ...shadows.md,
  },
  checkCircleWhite: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 360,
    ...shadows.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: navyColor,
    marginBottom: spacing.md,
  },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 15,
    color: navyColor,
    marginBottom: spacing.md,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalCancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  modalCancelText: {
    color: textMutedColor,
    fontWeight: '600',
  },
  modalSaveBtn: {
    backgroundColor: primaryColor,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
