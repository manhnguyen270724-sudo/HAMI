import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Check,
  Calendar,
  Store,
  ChevronDown,
  Minus,
  Plus,
  Info,
  RotateCcw,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory } from '../../src/context/InventoryContext';

interface ScannedItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  category: 'food' | 'supplies';
  categoryLabel: string;
  location: string;
  selected: boolean;
  emoji: string;
}

export default function ReceiptReviewScreen() {
  const router = useRouter();
  const { addMultipleItems } = useInventory();

  const [items, setItems] = useState<ScannedItem[]>([
    {
      id: 'r1',
      name: 'Sữa tươi',
      quantity: 2,
      unitPrice: 36000,
      unit: 'Hộp',
      category: 'food',
      categoryLabel: 'Thực phẩm',
      location: 'Tủ lạnh',
      selected: true,
      emoji: '🥛',
    },
    {
      id: 'r2',
      name: 'Trứng gà',
      quantity: 1,
      unitPrice: 38000,
      unit: 'Hộp',
      category: 'food',
      categoryLabel: 'Thực phẩm',
      location: 'Tủ lạnh',
      selected: true,
      emoji: '🥚',
    },
    {
      id: 'r3',
      name: 'Nước giặt',
      quantity: 1,
      unitPrice: 145000,
      unit: 'Túi',
      category: 'supplies',
      categoryLabel: 'Vật tư',
      location: 'Phòng giặt',
      selected: true,
      emoji: '🧴',
    },
    {
      id: 'r4',
      name: 'Dầu ăn',
      quantity: 1,
      unitPrice: 62000,
      unit: 'Chai',
      category: 'food',
      categoryLabel: 'Thực phẩm',
      location: 'Nhà bếp',
      selected: true,
      emoji: '🍳',
    },
    {
      id: 'r5',
      name: 'Giấy vệ sinh',
      quantity: 1,
      unitPrice: 85000,
      unit: 'Lốc',
      category: 'supplies',
      categoryLabel: 'Vật tư',
      location: 'Nhà vệ sinh',
      selected: true,
      emoji: '🧻',
    },
  ]);

  const toggleSelect = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const selectedCount = items.filter((i) => i.selected).length;
  const totalPrice = items
    .filter((i) => i.selected)
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  const formatVND = (num: number) => {
    return num.toLocaleString('vi-VN') + 'đ';
  };

  const handleConfirmAdd = () => {
    const selectedItems = items.filter((i) => i.selected);
    if (selectedItems.length === 0) {
      Alert.alert('Chưa chọn món', 'Vui lòng chọn ít nhất 1 món để thêm vào kho.');
      return;
    }

    addMultipleItems(
      selectedItems.map((item) => ({
        name: item.name,
        category: item.category,
        categoryLabel: item.categoryLabel,
        quantity: item.quantity,
        unit: item.unit,
        location: item.location,
        price: item.quantity * item.unitPrice,
        purchaseDate: '09/11/2026',
      }))
    );

    Alert.alert('Thành công', `Đã thêm ${selectedItems.length} món vào kho nhà!`, [
      { text: 'OK', onPress: () => router.replace('/(tabs)/inventory') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <HamiHeader title="Kiểm tra hóa đơn" showBack showNotification />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Summary Banner Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryThumbBox}>
            <Text style={styles.summaryEmoji}>🧾</Text>
          </View>

          <View style={styles.summaryInfo}>
            <View style={styles.badgeSuccess}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
              <Text style={styles.badgeSuccessText}>
                Đã nhận diện {items.length} món
              </Text>
            </View>
            <Text style={styles.summaryDesc}>
              Kiểm tra và chỉnh sửa thông tin bên dưới trước khi lưu vào kho.
            </Text>
          </View>

          <Mascot name="happy" size={54} />
        </View>

        {/* List of Scanned Items */}
        <View style={styles.itemsCard}>
          {items.map((item, index) => (
            <React.Fragment key={item.id}>
              {index > 0 && <View style={styles.itemDivider} />}
              <View style={styles.itemRow}>
                {/* Checkbox */}
                <TouchableOpacity
                  onPress={() => toggleSelect(item.id)}
                  style={[
                    styles.checkbox,
                    item.selected && styles.checkboxSelected,
                  ]}
                  activeOpacity={0.7}
                >
                  {item.selected && (
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  )}
                </TouchableOpacity>

                {/* Thumb Icon */}
                <View style={styles.itemThumb}>
                  <Text style={styles.itemEmoji}>{item.emoji}</Text>
                </View>

                {/* Name */}
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>

                {/* Counter */}
                <View style={styles.counterBox}>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, -1)}
                    style={styles.counterBtn}
                  >
                    <Minus size={14} color={colors.navy[900]} strokeWidth={2.5} />
                  </TouchableOpacity>
                  <Text style={styles.counterVal}>{item.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, 1)}
                    style={styles.counterBtn}
                  >
                    <Plus size={14} color={colors.navy[900]} strokeWidth={2.5} />
                  </TouchableOpacity>
                </View>

                {/* Price */}
                <Text style={styles.itemPrice}>
                  {formatVND(item.quantity * item.unitPrice)}
                </Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* Date & Store metadata */}
        <View style={styles.metadataCard}>
          <View style={styles.metaRow}>
            <View style={styles.metaLabelBox}>
              <Calendar size={18} color={colors.navy[900]} />
              <Text style={styles.metaLabel}>Ngày mua</Text>
            </View>
            <View style={styles.metaValueBox}>
              <Text style={styles.metaValueText}>09/11/2026</Text>
              <Calendar size={16} color={colors.navy[900]} />
            </View>
          </View>

          <View style={styles.itemDivider} />

          <View style={styles.metaRow}>
            <View style={styles.metaLabelBox}>
              <Store size={18} color={colors.navy[900]} />
              <Text style={styles.metaLabel}>Nơi mua</Text>
            </View>
            <View style={styles.metaValueBox}>
              <Text style={styles.metaValueText}>Siêu thị</Text>
              <ChevronDown size={18} color={colors.navy[900]} />
            </View>
          </View>
        </View>

        {/* Total Card (Dark Navy Gradient) */}
        <LinearGradient
          colors={[colors.navy[900], colors.navy[800]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.totalCard}
        >
          <View style={styles.totalLeft}>
            <Text style={styles.totalLabel}>Tổng đã chọn</Text>
            <View style={styles.totalDivider} />
            <Text style={styles.totalAmount}>{formatVND(totalPrice)}</Text>
          </View>

          <View style={styles.walletBox}>
            <Mascot name="wallet" size={60} />
          </View>
        </LinearGradient>

        {/* Info Tip */}
        <View style={styles.infoBanner}>
          <Info size={16} color={colors.navy[900]} />
          <Text style={styles.infoText}>Bạn có thể sửa trước khi lưu.</Text>
        </View>

        {/* 2 Bottom Buttons */}
        <View style={styles.bottomButtonsRow}>
          <TouchableOpacity
            style={styles.rescanBtn}
            activeOpacity={0.8}
            onPress={() => router.back()}
          >
            <RotateCcw size={18} color={colors.navy[900]} strokeWidth={2.4} />
            <Text style={styles.rescanText}>Quét lại</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.confirmAddBtn}
            activeOpacity={0.85}
            onPress={handleConfirmAdd}
          >
            <Plus size={18} color="#FFFFFF" strokeWidth={2.8} />
            <Text style={styles.confirmAddText}>
              Thêm {selectedCount} món vào kho
            </Text>
          </TouchableOpacity>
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
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF4FD',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  summaryThumbBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryEmoji: {
    fontSize: 26,
  },
  summaryInfo: {
    flex: 1,
  },
  badgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.status.success,
    borderRadius: radius.full,
    paddingVertical: 3,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  badgeSuccessText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  summaryDesc: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  itemsCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 14,
    marginBottom: 16,
    ...shadows.subtle,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBDCEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  itemThumb: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F3F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemEmoji: {
    fontSize: 20,
  },
  itemName: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F7FA',
    borderRadius: 12,
    paddingHorizontal: 6,
    height: 34,
    gap: 8,
  },
  counterBtn: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterVal: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    minWidth: 14,
    textAlign: 'center',
  },
  itemPrice: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
    minWidth: 70,
    textAlign: 'right',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#EDF3F9',
  },
  metadataCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  metaLabelBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  metaValueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F3F7FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  metaValueText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 12,
    ...shadows.card,
  },
  totalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  totalDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 12,
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: typography.weights.heavy,
    color: '#FFFFFF',
  },
  walletBox: {
    marginRight: 4,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF6FD',
    borderRadius: radius.xl,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  infoText: {
    fontSize: typography.sizes.xs,
    color: colors.navy[900],
    fontWeight: typography.weights.medium,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 20,
    height: 52,
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.full,
  },
  rescanText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  confirmAddBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 52,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: radius.full,
    ...shadows.primaryGlow,
  },
  confirmAddText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
});
