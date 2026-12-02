import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Check,
  Calendar,
  Store,
  Minus,
  Plus,
  Info,
  RotateCcw,
  Camera,
  Receipt,
} from 'lucide-react-native';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory } from '../../src/context/InventoryContext';
import { ScannedReceiptItem } from '../../src/services';

const REAL_ITEM_THUMBS = {
  milk: require('../../assets/images/item-milk.jpg'),
  oil: require('../../assets/images/item-oil.jpg'),
  paper: require('../../assets/images/item-paper.jpg'),
  dishsoap: require('../../assets/images/item-dishsoap.jpg'),
  food: require('../../assets/images/cat-food.jpg'),
  supplies: require('../../assets/images/cat-supplies.jpg'),
};

const getItemPhoto = (item: ScannedReceiptItem) => {
  const lower = item.name.toLowerCase();
  if (lower.includes('sữa')) return REAL_ITEM_THUMBS.milk;
  if (lower.includes('dầu')) return REAL_ITEM_THUMBS.oil;
  if (lower.includes('giấy')) return REAL_ITEM_THUMBS.paper;
  if (lower.includes('rửa chén') || lower.includes('nước giặt')) return REAL_ITEM_THUMBS.dishsoap;
  return item.category === 'supplies' ? REAL_ITEM_THUMBS.supplies : REAL_ITEM_THUMBS.food;
};

export default function ReceiptReviewScreen() {
  const router = useRouter();
  const { pendingReceipt, setPendingReceipt, addMultipleItems } = useInventory();

  const [items, setItems] = useState<ScannedReceiptItem[]>(pendingReceipt?.items || []);
  const [merchantName, setMerchantName] = useState<string>(
    pendingReceipt?.merchantName || 'Siêu thị / Cửa hàng'
  );
  const [invoiceDate, setInvoiceDate] = useState<string>(
    pendingReceipt?.invoiceDate || new Date().toLocaleDateString('vi-VN')
  );

  // Quick manual item add row when OCR list is empty or user wants to add a line
  const [quickName, setQuickName] = useState('');
  const [quickPrice, setQuickPrice] = useState('');

  useEffect(() => {
    if (pendingReceipt) {
      setItems(pendingReceipt.items || []);
      setMerchantName(pendingReceipt.merchantName || 'Siêu thị / Cửa hàng');
      setInvoiceDate(pendingReceipt.invoiceDate || new Date().toLocaleDateString('vi-VN'));
    }
  }, [pendingReceipt]);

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

  const handleAddQuickLine = () => {
    if (!quickName.trim()) return;
    const priceNum = parseInt(quickPrice.replace(/\D/g, ''), 10) || 0;
    const lower = quickName.toLowerCase();
    const isSup = /(giấy|nước rửa|giặt|lau|xà phòng)/.test(lower);
    const newLine: ScannedReceiptItem = {
      id: `manual-${Date.now()}`,
      name: quickName.trim(),
      quantity: 1,
      unitPrice: priceNum,
      unit: 'Món',
      category: isSup ? 'supplies' : 'food',
      categoryLabel: isSup ? 'Vật tư' : 'Thực phẩm',
      location: isSup ? 'Nhà bếp' : 'Tủ lạnh',
      selected: true,
    };
    setItems((prev) => [...prev, newLine]);
    setQuickName('');
    setQuickPrice('');
  };

  const selectedCount = items.filter((i) => i.selected).length;
  const totalPrice = items
    .filter((i) => i.selected)
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  const formatVND = (num: number) => num.toLocaleString('vi-VN') + 'đ';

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
        purchaseDate: invoiceDate,
      }))
    );

    setPendingReceipt(null);
    Alert.alert('Thành công! 🎉', `Đã thêm ${selectedItems.length} món từ hóa đơn vào kho nhà!`, [
      { text: 'Xem kho nhà', onPress: () => router.replace('/(tabs)/inventory') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HamiHeader title="Kiểm tra hóa đơn" showBack showNotification />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Summary Banner Card (Real Captured Photo) */}
        <View style={styles.summaryCard}>
          {pendingReceipt?.imageUri ? (
            <Image
              source={{ uri: pendingReceipt.imageUri }}
              style={styles.summaryRealPhoto}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.summaryThumbBox}>
              <Receipt size={24} color={colors.primary.DEFAULT} />
            </View>
          )}

          <View style={styles.summaryInfo}>
            <View style={styles.badgeSuccess}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
              <Text style={styles.badgeSuccessText}>
                Đã nhận diện {items.length} món
              </Text>
            </View>
            <Text style={styles.summaryDesc}>
              Kiểm tra và chỉnh sửa thông tin từ ảnh hóa đơn vừa quét trước khi lưu vào kho.
            </Text>
          </View>

          <Mascot name="happy" size={50} />
        </View>

        {/* Empty OCR Guidance OR Extracted Items List */}
        {items.length === 0 ? (
          <View style={styles.emptyCard}>
            <Camera size={32} color={colors.primary.DEFAULT} />
            <Text style={styles.emptyTitle}>Chưa có món nào được tách từ ảnh</Text>
            <Text style={styles.emptyDesc}>
              Bạn có thể quay lại quét ảnh hóa đơn rõ hơn hoặc thêm nhanh các món bên dưới.
            </Text>
          </View>
        ) : (
          <View style={styles.itemsCard}>
            {items.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 && <View style={styles.itemDivider} />}
                <View style={styles.itemRow}>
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

                  <Image
                    source={getItemPhoto(item)}
                    style={styles.itemRealThumb}
                    resizeMode="cover"
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemSub}>
                      {item.unit} • {item.location}
                    </Text>
                  </View>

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

                  <Text style={styles.itemPrice}>
                    {formatVND(item.quantity * item.unitPrice)}
                  </Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        )}

        {/* Quick Add Line */}
        <View style={styles.quickAddCard}>
          <TextInput
            style={styles.quickNameInput}
            placeholder="Thêm món còn thiếu (VD: Trứng gà)..."
            placeholderTextColor={colors.text.muted}
            value={quickName}
            onChangeText={setQuickName}
          />
          <TextInput
            style={styles.quickPriceInput}
            placeholder="Giá (đ)"
            placeholderTextColor={colors.text.muted}
            keyboardType="numeric"
            value={quickPrice}
            onChangeText={setQuickPrice}
          />
          <TouchableOpacity style={styles.quickAddBtn} onPress={handleAddQuickLine}>
            <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
          </TouchableOpacity>
        </View>

        {/* Editable Date & Store metadata */}
        <View style={styles.metadataCard}>
          <View style={styles.metaRow}>
            <View style={styles.metaLabelBox}>
              <Calendar size={18} color={colors.navy[900]} />
              <Text style={styles.metaLabel}>Ngày mua</Text>
            </View>
            <View style={styles.metaValueBox}>
              <TextInput
                style={styles.metaInputText}
                value={invoiceDate}
                onChangeText={setInvoiceDate}
              />
            </View>
          </View>

          <View style={styles.itemDivider} />

          <View style={styles.metaRow}>
            <View style={styles.metaLabelBox}>
              <Store size={18} color={colors.navy[900]} />
              <Text style={styles.metaLabel}>Nơi mua</Text>
            </View>
            <View style={styles.metaValueBox}>
              <TextInput
                style={styles.metaInputText}
                value={merchantName}
                onChangeText={setMerchantName}
              />
            </View>
          </View>
        </View>

        {/* Total Card */}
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
          <Text style={styles.infoText}>Bạn có thể sửa tên, số lượng, nơi mua trước khi lưu.</Text>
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
            style={[styles.confirmAddBtn, selectedCount === 0 && { opacity: 0.55 }]}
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
  summaryRealPhoto: {
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBDCEE',
  },
  summaryThumbBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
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
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
  emptyDesc: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  itemsCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 14,
    marginBottom: 12,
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
  itemRealThumb: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F3F7FA',
  },
  itemName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  itemSub: {
    fontSize: 11,
    color: colors.text.secondary,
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
    minWidth: 64,
    textAlign: 'right',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#EDF3F9',
  },
  quickAddCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.xl,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  quickNameInput: {
    flex: 1,
    fontSize: 13,
    color: colors.navy[900],
    paddingVertical: 4,
  },
  quickPriceInput: {
    width: 72,
    fontSize: 13,
    color: colors.navy[900],
    backgroundColor: '#F3F7FA',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    textAlign: 'right',
  },
  quickAddBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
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
    paddingVertical: 2,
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
    backgroundColor: '#F3F7FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minWidth: 130,
  },
  metaInputText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    textAlign: 'right',
    paddingVertical: 2,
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
