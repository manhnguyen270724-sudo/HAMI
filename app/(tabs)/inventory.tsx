import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Plus,
  Apple,
  FlaskConical,
  Tv,
  Car,
  AlertTriangle,
  Calendar,
  Package,
  Wrench,
  ChevronRight,
  X,
  Minus,
  Trash2,
  CheckCircle2,
  MapPin,
} from 'lucide-react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { colors, typography, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useInventory, InventoryItem, InventoryCategory } from '../../src/context/InventoryContext';

export default function InventoryOverviewScreen() {
  const router = useRouter();
  const { stats, items, updateItem, deleteItem } = useInventory();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Category Modal state
  const [selectedCategory, setSelectedCategory] = useState<InventoryCategory | null>(null);

  // Attention Modals
  const [activeAttentionModal, setActiveAttentionModal] = useState<
    'expiring' | 'lowStock' | 'maintenance' | null
  >(null);

  // Filtered search items
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query)
    );
  }, [items, searchQuery]);

  // Items for selected category modal
  const categoryItems = useMemo(() => {
    if (!selectedCategory) return [];
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const getCategoryTitle = (cat: InventoryCategory) => {
    switch (cat) {
      case 'food':
        return 'Thực phẩm';
      case 'supplies':
        return 'Vật tư gia đình';
      case 'devices':
        return 'Thiết bị & Đồ dùng';
      case 'vehicles':
        return 'Phương tiện di chuyển';
    }
  };

  const handleDeleteItem = (item: InventoryItem) => {
    Alert.alert(
      'Xóa đồ dùng',
      `Bạn có chắc muốn xóa "${item.name}" khỏi kho gia đình?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => deleteItem(item.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <HamiHeader
        showLogo
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        showNotification
        hasNotificationDot
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Mascot Row */}
        <View style={styles.headerRow}>
          <View style={styles.mascotWrapper}>
            <Mascot name="happy" size={96} />
            <View style={styles.rays}>
              <Svg width={28} height={28} viewBox="0 0 28 28">
                <Path d="M 6 14 L 2 13" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 9 8 L 4 5" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
                <Path d="M 16 6 L 15 2" stroke={colors.primary.DEFAULT} strokeWidth="3" strokeLinecap="round" />
              </Svg>
            </View>
          </View>

          <View style={styles.titleContent}>
            <Text style={styles.title}>Kho nhà</Text>
            <Text style={styles.subtitle}>Mọi thứ gia đình đang có</Text>
            <View style={styles.orangeUnderline}>
              <Svg width={120} height={8} viewBox="0 0 120 8">
                <Path
                  d="M 2 4 Q 60 8 118 4"
                  stroke={colors.primary.DEFAULT}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </Svg>
            </View>
          </View>
        </View>

        {/* Search & Add Button Bar */}
        <View style={styles.searchBarRow}>
          <View style={styles.searchBox}>
            <Search size={20} color="#94A3B8" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Tìm đồ trong nhà..."
              placeholderTextColor={colors.text.muted}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={18} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.addBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/inventory/add-methods')}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.8} />
            <Text style={styles.addBtnText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {/* Live Search Results (appears when user searches) */}
        {searchQuery.trim().length > 0 && (
          <View style={styles.searchResultsContainer}>
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsTitle}>
                Kết quả tìm kiếm ({searchResults.length})
              </Text>
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.closeSearchText}>Đóng</Text>
              </TouchableOpacity>
            </View>

            {searchResults.length === 0 ? (
              <View style={styles.emptySearchBox}>
                <Text style={styles.emptySearchText}>
                  Không tìm thấy món đồ nào khớp với "{searchQuery}".
                </Text>
                <TouchableOpacity
                  style={styles.quickAddBtn}
                  onPress={() => router.push('/inventory/manual-entry')}
                >
                  <Text style={styles.quickAddText}>+ Thêm đồ mới vào kho</Text>
                </TouchableOpacity>
              </View>
            ) : (
              searchResults.map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemNameText}>{item.name}</Text>
                    <View style={styles.itemTagRow}>
                      <View style={styles.itemTagBadge}>
                        <Text style={styles.itemTagText}>{item.categoryLabel}</Text>
                      </View>
                      <View style={styles.locationBadge}>
                        <MapPin size={10} color="#64748B" />
                        <Text style={styles.locationText}>{item.location}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Quantity Stepper */}
                  <View style={styles.stepperMini}>
                    <TouchableOpacity
                      style={styles.stepperMiniBtn}
                      onPress={() =>
                        updateItem(item.id, {
                          quantity: Math.max(1, item.quantity - 1),
                        })
                      }
                    >
                      <Minus size={12} color={colors.navy[900]} />
                    </TouchableOpacity>
                    <Text style={styles.stepperMiniValue}>
                      {item.quantity} {item.unit}
                    </Text>
                    <TouchableOpacity
                      style={styles.stepperMiniBtn}
                      onPress={() =>
                        updateItem(item.id, { quantity: item.quantity + 1 })
                      }
                    >
                      <Plus size={12} color={colors.navy[900]} />
                    </TouchableOpacity>
                  </View>

                  {/* Delete button */}
                  <TouchableOpacity
                    style={styles.deleteMiniBtn}
                    onPress={() => handleDeleteItem(item)}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* 4 Category Cards (2x2 Grid) */}
        <View style={styles.categoryGrid}>
          {/* 1. Thực phẩm */}
          <TouchableOpacity
            style={styles.categoryCard}
            activeOpacity={0.8}
            onPress={() => setSelectedCategory('food')}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.catIconBox}>
                <Apple size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
            </View>
            <Text style={styles.catTitle}>Thực phẩm</Text>
            <Text style={styles.catCount}>{stats.foodCount} món</Text>
            <View style={styles.photoContainer}>
              <Svg width="100%" height={70} viewBox="0 0 140 70">
                <Defs>
                  <SvgLinearGradient id="fridgeBg" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#F1F5F9" />
                    <Stop offset="100%" stopColor="#E2E8F0" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width={140} height={70} rx={10} fill="url(#fridgeBg)" />
                {/* Fridge shelves artwork */}
                <Rect x="10" y="32" width="120" height="2" fill="#CBD5E1" />
                <Circle cx="28" cy="22" r="10" fill="#22C55E" />
                <Circle cx="50" cy="22" r="9" fill="#EF4444" />
                <Circle cx="70" cy="22" r="8" fill="#F59E0B" />
                <Rect x="20" y="42" width="45" height="18" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={1} />
                <Circle cx="32" cy="51" r="5" fill="#FBBF24" />
                <Circle cx="44" cy="51" r="5" fill="#FBBF24" />
                <Circle cx="56" cy="51" r="5" fill="#FBBF24" />
                <Rect x="75" y="38" width="45" height="24" rx="4" fill="#E2E8F0" />
              </Svg>
            </View>
          </TouchableOpacity>

          {/* 2. Vật tư */}
          <TouchableOpacity
            style={styles.categoryCard}
            activeOpacity={0.8}
            onPress={() => setSelectedCategory('supplies')}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.catIconBox}>
                <FlaskConical size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
            </View>
            <Text style={styles.catTitle}>Vật tư</Text>
            <Text style={styles.catCount}>{stats.suppliesCount} món</Text>
            <View style={styles.photoContainer}>
              <Svg width="100%" height={70} viewBox="0 0 140 70">
                <Defs>
                  <SvgLinearGradient id="shelfBg" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#FAF5EE" />
                    <Stop offset="100%" stopColor="#EFE5D5" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width={140} height={70} rx={10} fill="url(#shelfBg)" />
                {/* Toilet paper rolls & bottle */}
                <Circle cx="30" cy="38" r="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
                <Circle cx="30" cy="38" r="4" fill="#E2E8F0" />
                <Circle cx="55" cy="38" r="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
                <Circle cx="55" cy="38" r="4" fill="#E2E8F0" />
                <Rect x="85" y="16" width="28" height="44" rx="8" fill="#3B82F6" />
                <Rect x="93" y="10" width="12" height="8" rx="2" fill="#E2E8F0" />
              </Svg>
            </View>
          </TouchableOpacity>

          {/* 3. Thiết bị */}
          <TouchableOpacity
            style={styles.categoryCard}
            activeOpacity={0.8}
            onPress={() => setSelectedCategory('devices')}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.catIconBox}>
                <Tv size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
            </View>
            <Text style={styles.catTitle}>Thiết bị</Text>
            <Text style={styles.catCount}>{stats.devicesCount} tài sản</Text>
            <View style={styles.photoContainer}>
              <Svg width="100%" height={70} viewBox="0 0 140 70">
                <Defs>
                  <SvgLinearGradient id="roomBg" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#F8FAFC" />
                    <Stop offset="100%" stopColor="#E2E8F0" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width={140} height={70} rx={10} fill="url(#roomBg)" />
                {/* AC unit on wall */}
                <Rect x="20" y="16" width="100" height="32" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1} />
                <Rect x="25" y="38" width="90" height="4" rx="2" fill="#38BDF8" opacity="0.6" />
                {/* Wind breeze rays */}
                <Path d="M 40 46 Q 35 58 25 64" stroke="#38BDF8" strokeWidth={1.5} strokeLinecap="round" />
                <Path d="M 70 46 Q 70 58 68 64" stroke="#38BDF8" strokeWidth={1.5} strokeLinecap="round" />
                <Path d="M 100 46 Q 105 58 115 64" stroke="#38BDF8" strokeWidth={1.5} strokeLinecap="round" />
              </Svg>
            </View>
          </TouchableOpacity>

          {/* 4. Xe */}
          <TouchableOpacity
            style={styles.categoryCard}
            activeOpacity={0.8}
            onPress={() => setSelectedCategory('vehicles')}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.catIconBox}>
                <Car size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
            </View>
            <Text style={styles.catTitle}>Xe</Text>
            <Text style={styles.catCount}>{stats.vehiclesCount} xe</Text>
            <View style={styles.photoContainer}>
              <Svg width="100%" height={70} viewBox="0 0 140 70">
                <Defs>
                  <SvgLinearGradient id="roadBg" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#E2E8F0" />
                    <Stop offset="100%" stopColor="#CBD5E1" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width={140} height={70} rx={10} fill="url(#roadBg)" />
                {/* Car body */}
                <Path
                  d="M 25 45 C 30 35, 45 22, 65 22 C 85 22, 95 32, 115 38 L 120 48 L 20 48 Z"
                  fill="#FFFFFF"
                  stroke="#475569"
                  strokeWidth={1}
                />
                {/* Wheels */}
                <Circle cx="40" cy="50" r="10" fill="#1E293B" />
                <Circle cx="40" cy="50" r="4" fill="#94A3B8" />
                <Circle cx="100" cy="50" r="10" fill="#1E293B" />
                <Circle cx="100" cy="50" r="4" fill="#94A3B8" />
              </Svg>
            </View>
          </TouchableOpacity>
        </View>

        {/* Section: Cần chú ý (Clickable interactive items) */}
        <View style={styles.attentionCard}>
          <View style={styles.attentionHeader}>
            <View style={styles.alertIconBox}>
              <AlertTriangle size={18} color="#EA580C" strokeWidth={2.4} />
            </View>
            <Text style={styles.attentionTitle}>Cần chú ý</Text>
          </View>

          <View style={styles.attentionList}>
            {/* Row 1: Sắp hết hạn */}
            <TouchableOpacity
              style={styles.attentionRow}
              activeOpacity={0.7}
              onPress={() => setActiveAttentionModal('expiring')}
            >
              <View style={[styles.attentionIconCircle, { backgroundColor: '#FFF2E5' }]}>
                <Calendar size={18} color={colors.primary.DEFAULT} strokeWidth={2.2} />
              </View>
              <Text style={styles.attentionText}>
                {stats.expiringSoonCount} thực phẩm sắp hết hạn
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.attentionDivider} />

            {/* Row 2: Vật tư sắp hết */}
            <TouchableOpacity
              style={styles.attentionRow}
              activeOpacity={0.7}
              onPress={() => setActiveAttentionModal('lowStock')}
            >
              <View style={[styles.attentionIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <Package size={18} color="#0284C7" strokeWidth={2.2} />
              </View>
              <Text style={styles.attentionText}>
                {stats.lowStockCount} vật tư sắp hết
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.attentionDivider} />

            {/* Row 3: Bảo dưỡng */}
            <TouchableOpacity
              style={styles.attentionRow}
              activeOpacity={0.7}
              onPress={() => setActiveAttentionModal('maintenance')}
            >
              <View style={[styles.attentionIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Wrench size={18} color="#16A34A" strokeWidth={2.2} />
              </View>
              <Text style={styles.attentionText}>
                Máy lọc nước cần bảo dưỡng
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        </View>

        {/* AI Insight Card */}
        <View style={styles.aiInsightCard}>
          <HamiAiOrb size={52} state="idle" showFace={true} />
          <View style={styles.aiDivider} />
          <Text style={styles.aiInsightText}>
            Kho nhà đã được cập nhật {stats.updatedPercent}%.
          </Text>
        </View>
      </ScrollView>

      {/* 1. Modal: Danh sách món đồ theo nhóm Category */}
      {selectedCategory && (
        <Modal
          visible={!!selectedCategory}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedCategory(null)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalCategoryTitle}>
                  {getCategoryTitle(selectedCategory)}
                </Text>
                <Text style={styles.modalCategorySub}>
                  Hiện có {categoryItems.length} đồ dùng trong danh mục
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeModalBtn}
                onPress={() => setSelectedCategory(null)}
              >
                <X size={22} color={colors.navy[900]} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
              {categoryItems.map((item) => (
                <View key={item.id} style={styles.categoryItemCard}>
                  <View style={styles.itemMainCol}>
                    <Text style={styles.categoryItemName}>{item.name}</Text>
                    <View style={styles.itemMetaRow}>
                      <View style={styles.locationBadge}>
                        <MapPin size={11} color="#64748B" />
                        <Text style={styles.locationText}>{item.location}</Text>
                      </View>
                      {item.expiryDate && (
                        <Text style={styles.expiryBadgeText}>
                          HSD: {item.expiryDate}
                        </Text>
                      )}
                    </View>
                    {item.notes && (
                      <Text style={styles.notesText}>💡 {item.notes}</Text>
                    )}
                  </View>

                  {/* Quantity Stepper */}
                  <View style={styles.modalStepper}>
                    <TouchableOpacity
                      style={styles.modalStepBtn}
                      onPress={() =>
                        updateItem(item.id, {
                          quantity: Math.max(1, item.quantity - 1),
                        })
                      }
                    >
                      <Minus size={14} color={colors.navy[900]} />
                    </TouchableOpacity>
                    <Text style={styles.modalStepVal}>
                      {item.quantity} {item.unit}
                    </Text>
                    <TouchableOpacity
                      style={styles.modalStepBtn}
                      onPress={() =>
                        updateItem(item.id, { quantity: item.quantity + 1 })
                      }
                    >
                      <Plus size={14} color={colors.navy[900]} />
                    </TouchableOpacity>
                  </View>

                  {/* Delete Item */}
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteItem(item)}
                  >
                    <Trash2 size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Add item button */}
              <TouchableOpacity
                style={styles.modalAddNewBtn}
                onPress={() => {
                  setSelectedCategory(null);
                  router.push('/inventory/manual-entry');
                }}
              >
                <Plus size={18} color="#FFFFFF" />
                <Text style={styles.modalAddNewText}>+ Thêm món vào nhóm này</Text>
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}

      {/* 2. Modal: Cần chú ý (Expiring, Low stock, Maintenance) */}
      {activeAttentionModal && (
        <Modal
          visible={!!activeAttentionModal}
          transparent
          animationType="fade"
          onRequestClose={() => setActiveAttentionModal(null)}
        >
          <View style={styles.attentionModalOverlay}>
            <View style={styles.attentionModalCard}>
              <View style={styles.attentionModalHeader}>
                <Text style={styles.attentionModalTitle}>
                  {activeAttentionModal === 'expiring' && '⚠️ Thực phẩm sắp hết hạn'}
                  {activeAttentionModal === 'lowStock' && '📦 Vật tư sắp hết trong nhà'}
                  {activeAttentionModal === 'maintenance' && '🔧 Bảo dưỡng thiết bị'}
                </Text>
                <TouchableOpacity onPress={() => setActiveAttentionModal(null)}>
                  <X size={20} color={colors.navy[900]} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 320 }}>
                {activeAttentionModal === 'expiring' && (
                  <View style={styles.attentionItemList}>
                    {items
                      .filter((i) => i.isExpiringSoon)
                      .map((item) => (
                        <View key={item.id} style={styles.attentionDetailRow}>
                          <View>
                            <Text style={styles.attentionDetailName}>{item.name}</Text>
                            <Text style={styles.attentionDetailSub}>
                              HSD: {item.expiryDate} • Vị trí: {item.location}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.usedActionBtn}
                            onPress={() => {
                              deleteItem(item.id);
                              Alert.alert('Đã xử lý', `Đã đánh dấu dùng hết "${item.name}".`);
                            }}
                          >
                            <Text style={styles.usedActionText}>Đã dùng hết</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                  </View>
                )}

                {activeAttentionModal === 'lowStock' && (
                  <View style={styles.attentionItemList}>
                    {items
                      .filter((i) => i.isLowStock)
                      .map((item) => (
                        <View key={item.id} style={styles.attentionDetailRow}>
                          <View>
                            <Text style={styles.attentionDetailName}>{item.name}</Text>
                            <Text style={styles.attentionDetailSub}>
                              Còn lại: {item.quantity} {item.unit} • {item.location}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.restockActionBtn}
                            onPress={() => {
                              updateItem(item.id, {
                                quantity: item.quantity + 2,
                                isLowStock: false,
                              });
                              Alert.alert('Đã cập nhật', `Đã thêm +2 ${item.unit} cho "${item.name}".`);
                            }}
                          >
                            <Text style={styles.restockActionText}>+ Mua thêm</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                  </View>
                )}

                {activeAttentionModal === 'maintenance' && (
                  <View style={styles.maintenanceContent}>
                    <Text style={styles.maintenanceHeading}>
                      Máy lọc nước Karofi 9 lõi
                    </Text>
                    <Text style={styles.maintenanceDesc}>
                      Vị trí: Nhà bếp{'\n'}
                      Khuyến nghị: Cần thay lõi lọc số 1 & 2 sau 6 tháng sử dụng để đảm bảo chất lượng nước cho cả nhà.
                    </Text>
                    <TouchableOpacity
                      style={styles.maintenanceDoneBtn}
                      onPress={() => {
                        Alert.alert('Hoàn tất! 🎉', 'Đã lưu lịch sử bảo dưỡng máy lọc nước.');
                        setActiveAttentionModal(null);
                      }}
                    >
                      <CheckCircle2 size={18} color="#FFFFFF" />
                      <Text style={styles.maintenanceDoneText}>Đánh dấu đã hoàn thành</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  mascotWrapper: {
    position: 'relative',
  },
  rays: {
    position: 'absolute',
    top: -6,
    right: -10,
  },
  titleContent: {
    position: 'relative',
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.navy[900],
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  orangeUnderline: {
    position: 'absolute',
    bottom: -6,
    left: 0,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  searchBox: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    ...shadows.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.navy[900],
    fontWeight: '500',
    paddingVertical: 0,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 48,
    paddingHorizontal: 18,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: radius.full,
    ...shadows.primaryGlow,
  },
  addBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchResultsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  searchResultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: spacing.xs,
  },
  searchResultsTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
  },
  closeSearchText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary.DEFAULT,
  },
  emptySearchBox: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  emptySearchText: {
    fontSize: 13,
    color: colors.text.muted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  quickAddBtn: {
    backgroundColor: '#FFF0E5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  quickAddText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary.DEFAULT,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    gap: 8,
  },
  itemInfo: {
    flex: 1,
  },
  itemNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
    marginBottom: 2,
  },
  itemTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemTagBadge: {
    backgroundColor: '#EDF5FB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  itemTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  locationText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  stepperMini: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 4,
    gap: 6,
  },
  stepperMiniBtn: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperMiniValue: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.navy[900],
    minWidth: 40,
    textAlign: 'center',
  },
  deleteMiniBtn: {
    padding: 6,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  categoryCard: {
    width: '47.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    ...shadows.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  catIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F6FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.navy[900],
  },
  catCount: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  photoContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 4,
  },
  attentionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  attentionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  alertIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attentionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.navy[900],
  },
  attentionList: {
    gap: 4,
  },
  attentionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  attentionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attentionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  attentionDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  aiInsightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.card,
  },
  aiDivider: {
    width: 2,
    height: 36,
    backgroundColor: '#CBDCEE',
    borderRadius: 1,
  },
  aiInsightText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
    letterSpacing: -0.2,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E2EDF7',
    backgroundColor: '#FFFFFF',
  },
  modalCategoryTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.navy[900],
  },
  modalCategorySub: {
    fontSize: 12,
    color: colors.text.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  closeModalBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalList: {
    flex: 1,
    padding: spacing.lg,
  },
  categoryItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    marginBottom: spacing.sm,
    gap: 8,
    ...shadows.subtle,
  },
  itemMainCol: {
    flex: 1,
  },
  categoryItemName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
    marginBottom: 4,
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expiryBadgeText: {
    fontSize: 11,
    color: '#D97706',
    fontWeight: '700',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  notesText: {
    fontSize: 11,
    color: '#0284C7',
    fontWeight: '600',
    marginTop: 4,
  },
  modalStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 8,
    overflow: 'hidden',
  },
  modalStepBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  modalStepVal: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.navy[900],
    minWidth: 46,
    textAlign: 'center',
  },
  deleteBtn: {
    padding: 6,
  },
  modalAddNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary.DEFAULT,
    marginVertical: spacing.lg,
    ...shadows.primaryGlow,
  },
  modalAddNewText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  attentionModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  attentionModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: spacing.lg,
    ...shadows.floating,
  },
  attentionModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: spacing.sm,
  },
  attentionModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.navy[900],
  },
  attentionItemList: {
    gap: spacing.sm,
  },
  attentionDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  attentionDetailName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy[900],
  },
  attentionDetailSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  usedActionBtn: {
    backgroundColor: '#E6F8EF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  usedActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  restockActionBtn: {
    backgroundColor: '#FFF0E5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  restockActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary.DEFAULT,
  },
  maintenanceContent: {
    paddingVertical: spacing.sm,
  },
  maintenanceHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.navy[900],
    marginBottom: 6,
  },
  maintenanceDesc: {
    fontSize: 13,
    color: colors.navy[700],
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  maintenanceDoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    height: 48,
    borderRadius: 24,
    gap: 8,
  },
  maintenanceDoneText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
