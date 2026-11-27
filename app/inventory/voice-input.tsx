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
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Mic,
  RotateCcw,
  Check,
  Edit2,
  Minus,
  Plus,
  Volume2,
} from 'lucide-react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useInventory, InventoryItem } from '../../src/context/InventoryContext';

const primaryColor = colors.primary.DEFAULT;
const navyColor = colors.navy[900];
const textMutedColor = colors.text.muted;

interface VoiceItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: 'food' | 'supplies' | 'devices' | 'vehicles';
  categoryLabel: string;
  location: string;
  price: number;
  type: 'milk' | 'oil' | 'paper';
}

export default function VoiceInputScreen() {
  const router = useRouter();
  const { addMultipleItems } = useInventory();

  // Voice recognition extracted items
  const [items, setItems] = useState<VoiceItem[]>([
    {
      id: 'v1',
      name: 'Sữa',
      quantity: 2,
      unit: 'Hộp',
      category: 'food',
      categoryLabel: 'Thực phẩm',
      location: 'Tủ lạnh',
      price: 36000,
      type: 'milk',
    },
    {
      id: 'v2',
      name: 'Dầu ăn',
      quantity: 1,
      unit: 'Chai',
      category: 'supplies',
      categoryLabel: 'Vật tư',
      location: 'Nhà bếp',
      price: 65000,
      type: 'oil',
    },
    {
      id: 'v3',
      name: 'Giấy vệ sinh',
      quantity: 3,
      unit: 'Cuộn',
      category: 'supplies',
      categoryLabel: 'Vật tư',
      location: 'Kho tầng 1',
      price: 45000,
      type: 'paper',
    },
  ]);

  const [transcript, setTranscript] = useState(
    'Nhà vừa mua hai hộp sữa, một chai dầu ăn và còn ba cuộn giấy vệ sinh.'
  );

  // Edit item modal state
  const [editingItem, setEditingItem] = useState<VoiceItem | null>(null);

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === id) {
          const newQty = Math.max(1, it.quantity + delta);
          return { ...it, quantity: newQty };
        }
        return it;
      })
    );
  };

  const handleConfirmAll = () => {
    const newItems: Omit<InventoryItem, 'id'>[] = items.map((it) => ({
      name: it.name,
      category: it.category,
      categoryLabel: it.categoryLabel,
      quantity: it.quantity,
      unit: it.unit,
      location: it.location,
      purchaseDate: '10/11/2026',
      price: it.price,
      isLowStock: false,
      isExpiringSoon: it.type === 'milk',
    }));

    addMultipleItems(newItems);

    Alert.alert(
      'Thành công! 🎉',
      `Đã thêm ${items.length} món đồ từ giọng nói vào kho gia đình.`,
      [
        {
          text: 'Xem kho đồ',
          onPress: () => router.push('/(tabs)/inventory'),
        },
      ]
    );
  };

  const renderThumbnail = (type: 'milk' | 'oil' | 'paper') => {
    switch (type) {
      case 'milk':
        return (
          <Svg width={90} height={60} viewBox="0 0 90 60">
            <Defs>
              <SvgLinearGradient id="woodBg" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#F5ECE1" />
                <Stop offset="100%" stopColor="#E2D4C3" />
              </SvgLinearGradient>
            </Defs>
            <Rect width={90} height={60} rx={10} fill="url(#woodBg)" />
            {/* 2 milk cartons */}
            <Rect x="24" y="14" width="20" height="38" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
            <Path d="M24 22 L44 22 L44 32 L24 32 Z" fill="#3B82F6" />
            <Rect x="48" y="14" width="20" height="38" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
            <Path d="M48 22 L68 22 L68 32 L48 32 Z" fill="#3B82F6" />
          </Svg>
        );
      case 'oil':
        return (
          <Svg width={90} height={60} viewBox="0 0 90 60">
            <Defs>
              <SvgLinearGradient id="oilBg" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#FBF7EE" />
                <Stop offset="100%" stopColor="#EFE6D5" />
              </SvgLinearGradient>
              <SvgLinearGradient id="oilColor" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0%" stopColor="#FBBF24" />
                <Stop offset="50%" stopColor="#F59E0B" />
                <Stop offset="100%" stopColor="#D97706" />
              </SvgLinearGradient>
            </Defs>
            <Rect width={90} height={60} rx={10} fill="url(#oilBg)" />
            {/* Cooking oil bottle */}
            <Rect x="36" y="8" width="18" height="8" rx="2" fill="#EAB308" />
            <Rect x="34" y="16" width="22" height="38" rx="6" fill="url(#oilColor)" />
          </Svg>
        );
      case 'paper':
        return (
          <Svg width={90} height={60} viewBox="0 0 90 60">
            <Defs>
              <SvgLinearGradient id="paperBg" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#F3F4F6" />
                <Stop offset="100%" stopColor="#E5E7EB" />
              </SvgLinearGradient>
            </Defs>
            <Rect width={90} height={60} rx={10} fill="url(#paperBg)" />
            {/* 3 toilet paper rolls pyramid */}
            <Circle cx="32" cy="40" r="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
            <Circle cx="32" cy="40" r="4" fill="#E2E8F0" />
            <Circle cx="58" cy="40" r="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
            <Circle cx="58" cy="40" r="4" fill="#E2E8F0" />
            <Circle cx="45" cy="22" r="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
            <Circle cx="45" cy="22" r="4" fill="#E2E8F0" />
          </Svg>
        );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header */}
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
        {/* Title row with Mascot waving on top right */}
        <View style={styles.titleSection}>
          <View style={styles.titleCol}>
            <Text style={styles.pageTitle}>Nói để thêm đồ</Text>
            {/* Orange brush underline */}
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
            {/* Spark rays */}
            <Svg width={22} height={20} viewBox="0 0 22 20" style={styles.sparkMascot}>
              <Path d="M4 16 L2 18" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
              <Path d="M10 8 L10 2" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
              <Path d="M18 14 L21 12" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
          </View>
        </View>

        {/* Center AI Orb with Soundwaves */}
        <View style={styles.aiOrbSection}>
          {/* Left soundwave */}
          <View style={styles.soundwaveGroup}>
            <View style={[styles.soundwaveBar, { height: 18, backgroundColor: '#38BDF8' }]} />
            <View style={[styles.soundwaveBar, { height: 32, backgroundColor: primaryColor }]} />
            <View style={[styles.soundwaveBar, { height: 22, backgroundColor: '#38BDF8' }]} />
          </View>

          {/* AI Hologram Orb */}
          <View style={styles.orbWrapper}>
            <HamiAiOrb state="speaking" size={130} showFace={true} />
            {/* Mic pill badge in front */}
            <View style={styles.micBadge}>
              <Mic size={20} color={primaryColor} strokeWidth={2.5} />
            </View>
          </View>

          {/* Right soundwave */}
          <View style={styles.soundwaveGroup}>
            <View style={[styles.soundwaveBar, { height: 26, backgroundColor: primaryColor }]} />
            <View style={[styles.soundwaveBar, { height: 38, backgroundColor: '#38BDF8' }]} />
            <View style={[styles.soundwaveBar, { height: 18, backgroundColor: primaryColor }]} />
          </View>
        </View>

        {/* Voice Transcript Card */}
        <View style={styles.transcriptCard}>
          <View style={styles.transcriptIconBox}>
            <Volume2 size={20} color="#2A6B9C" />
          </View>
          <Text style={styles.transcriptText}>{transcript}</Text>
        </View>

        {/* Section title "HAMI hiểu như sau" */}
        <View style={styles.sectionHeaderRow}>
          <Svg width={18} height={18} viewBox="0 0 18 18">
            <Path d="M3 13 L1 15" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M8 7 L8 2" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M14 11 L17 9" stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
          <Text style={styles.sectionTitle}>HAMI hiểu như sau</Text>
        </View>

        {/* Extracted Items List */}
        <View style={styles.itemsList}>
          {items.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              {/* Product photo thumbnail */}
              <View style={styles.thumbnailWrapper}>
                {renderThumbnail(item.type)}
              </View>

              {/* Product Info */}
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.categoryLabel} • {item.location}
                </Text>
              </View>

              {/* Quantity badge / stepper */}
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
            </View>
          ))}
        </View>

        {/* "Chỉnh lại" link button */}
        <TouchableOpacity
          style={styles.editLinkBtn}
          onPress={() => {
            setEditingItem(items[0]);
          }}
          activeOpacity={0.7}
        >
          <Edit2 size={16} color="#0284C7" />
          <Text style={styles.editLinkText}>Chỉnh lại</Text>
        </TouchableOpacity>

        {/* Bottom Actions Row */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.reRecordBtn}
            onPress={() => {
              Alert.alert('Ghi âm lại', 'Đang lắng nghe giọng nói của bạn...');
            }}
            activeOpacity={0.7}
          >
            <RotateCcw size={18} color={navyColor} />
            <Text style={styles.reRecordText}>Nói lại</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.confirmBtn}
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
    marginVertical: spacing.md,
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
    bottom: -6,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF0E5',
    ...shadows.sm,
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
    width: 90,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: spacing.md,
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
