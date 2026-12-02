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
  Bell,
  User,
  Coins,
  ChevronDown,
  Search,
  ShoppingCart,
  Zap,
  Fuel,
  BookOpen,
  Droplet,
  ChevronRight,
  Plus,
  ShoppingBag,
  Home,
  Check,
  X,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiHeader } from '../../src/components/common/HamiHeader';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useFinance } from '../../src/context/FinanceContext';
import { Transaction } from '../../src/data/finance';

const CATEGORY_CHIPS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'essential', label: 'Thiết yếu', icon: ShoppingCart },
  { id: 'shopping', label: 'Mua sắm', icon: ShoppingBag },
  { id: 'home', label: 'Nhà cửa', icon: Home },
];

export default function TransactionsScreen() {
  const router = useRouter();
  const { transactions, addTransaction } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  // New transaction modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState<'essential' | 'shopping' | 'home'>('essential');

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchSearch =
        tx.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.addedBy.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory =
        activeCategory === 'all' || tx.category === activeCategory;
      return matchSearch && matchCategory;
    });
  }, [transactions, searchQuery, activeCategory]);

  // Group by dateGroup
  const dateGroups = ['Hôm nay', '08/11', '05/11'];

  const getTxIcon = (tx: Transaction) => {
    if (tx.title.includes('Siêu thị')) return ShoppingCart;
    if (tx.title.includes('điện')) return Zap;
    if (tx.title.includes('xăng')) return Fuel;
    if (tx.title.includes('Sách')) return BookOpen;
    return Droplet;
  };

  const handleSaveTransaction = () => {
    if (!newTitle.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên giao dịch.');
      return;
    }
    const amountNum = parseInt(newAmount.replace(/\D/g, ''), 10) || 50000;

    addTransaction({
      title: newTitle.trim(),
      amount: amountNum,
      type: 'expense',
      category: newCategory,
      categoryLabel: newCategory === 'essential' ? 'Thiết yếu' : newCategory === 'shopping' ? 'Mua sắm' : 'Nhà cửa',
      date: '10/11/2026',
      dateGroup: 'Hôm nay',
      addedBy: 'Mạnh',
      hasReceipt: false,
    });

    setNewTitle('');
    setNewAmount('');
    setShowAddModal(false);
    Alert.alert('Thành công! 🎉', 'Giao dịch mới đã được ghi nhận.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header synchronized with Home */}
      <HamiHeader
        showLogo
        showBack
        subtitle="Trợ lý AI tiêu dùng cho gia đình Việt"
        rightAction={
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.circleBtn} onPress={() => router.push('/notifications')}>
              <Bell size={20} color={colors.navy[900]} />
              <View style={styles.bellDot} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.circleBtn} onPress={() => router.push('/(tabs)/family')}>
              <User size={20} color={colors.navy[900]} />
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={styles.titleLeft}>
            <View style={styles.titleIconBox}>
              <Coins size={22} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.pageTitle}>Giao dịch</Text>
            {/* Month dropdown */}
            <TouchableOpacity style={styles.monthPill} activeOpacity={0.7}>
              <Text style={styles.monthPillText}>Tháng 11</Text>
              <ChevronDown size={14} color={colors.navy[900]} />
            </TouchableOpacity>
          </View>
          <View style={styles.mascotBox}>
            <Mascot name="happy" size={72} />
          </View>
        </View>

        {/* Navy Summary Card with 3 Progress Bars */}
        <View style={styles.navySummaryCard}>
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={styles.summaryLabel}>Tổng chi</Text>
              <Text style={styles.summaryTotalVal}>15,4 triệu</Text>
            </View>

            <View style={styles.metricItem}>
              <View style={styles.metricBadge}>
                <Text style={styles.metricBadgeText}>Thực chi</Text>
              </View>
              <Text style={styles.metricVal}>8,4 triệu</Text>
              <View style={styles.metricBar}>
                <View style={[styles.metricBarFill, { width: '70%', backgroundColor: '#38BDF8' }]} />
              </View>
            </View>

            <View style={styles.metricItem}>
              <View style={styles.metricBadge}>
                <Text style={styles.metricBadgeText}>Đã cam kết</Text>
              </View>
              <Text style={styles.metricVal}>4,5 triệu</Text>
              <View style={styles.metricBar}>
                <View style={[styles.metricBarFill, { width: '40%', backgroundColor: colors.primary.DEFAULT }]} />
              </View>
            </View>

            <View style={styles.metricItem}>
              <View style={styles.metricBadge}>
                <Text style={styles.metricBadgeText}>Dự kiến</Text>
              </View>
              <Text style={styles.metricVal}>2,5 triệu</Text>
              <View style={styles.metricBar}>
                <View style={[styles.metricBarFill, { width: '25%', backgroundColor: '#22C55E' }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Search size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm giao dịch"
            placeholderTextColor="#94A3B8"
          />
        </View>

        {/* Filter Chips Scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {CATEGORY_CHIPS.map((chip) => {
            const isActive = activeCategory === chip.id;
            const IconComp = chip.icon;
            return (
              <TouchableOpacity
                key={chip.id}
                style={[styles.chipBtn, isActive && styles.chipBtnActive]}
                onPress={() => setActiveCategory(chip.id)}
                activeOpacity={0.7}
              >
                {IconComp && (
                  <IconComp
                    size={16}
                    color={isActive ? '#FFFFFF' : colors.navy[900]}
                  />
                )}
                <Text
                  style={[styles.chipText, isActive && styles.chipTextActive]}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Grouped Transactions List */}
        {dateGroups.map((group) => {
          const groupTxs = filteredTransactions.filter(
            (t) => t.dateGroup === group
          );
          if (groupTxs.length === 0) return null;

          return (
            <View key={group} style={styles.groupSection}>
              {/* Group Date Header */}
              <View style={styles.groupHeaderRow}>
                <Text style={styles.groupCalendarIcon}>📅</Text>
                <Text style={styles.groupTitle}>{group}</Text>
              </View>

              <View style={styles.groupCard}>
                {groupTxs.map((tx, idx) => {
                  const TxIcon = getTxIcon(tx);
                  return (
                    <React.Fragment key={tx.id}>
                      {idx > 0 && <View style={styles.divider} />}
                      <View style={styles.txRow}>
                        <View style={styles.txLeft}>
                          <View style={styles.txIconBox}>
                            <TxIcon size={18} color="#0284C7" />
                          </View>
                          <View>
                            <Text style={styles.txTitle}>{tx.title}</Text>
                            <View style={styles.txMetaRow}>
                              <Text style={{ fontSize: 13 }}>
                                {tx.addedBy === 'Trang' ? '👩' : tx.addedBy === 'An' ? '👧' : '👨'}
                              </Text>
                              <View style={styles.tagPill}>
                                <Text style={styles.tagPillText}>
                                  {tx.hasReceipt ? 'Hóa đơn' : `${tx.addedBy} thêm`}
                                </Text>
                              </View>
                            </View>
                          </View>
                        </View>

                        <View style={styles.txRight}>
                          <Text style={styles.txAmount}>
                            {tx.amount.toLocaleString('vi-VN')}đ
                          </Text>
                          <ChevronRight size={16} color="#0284C7" />
                        </View>
                      </View>
                    </React.Fragment>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Add Transaction Button */}
      <TouchableOpacity
        style={styles.fabBtn}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.85}
      >
        <Plus size={20} color="#FFFFFF" />
        <Text style={styles.fabText}>Giao dịch</Text>
      </TouchableOpacity>

      {/* Quick Add Transaction Modal */}
      {showAddModal && (
        <Modal transparent animationType="slide" visible={showAddModal}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Thêm giao dịch mới</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <X size={20} color={colors.navy[900]} />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.modalInput}
                value={newTitle}
                onChangeText={setNewTitle}
                placeholder="Tên khoản chi (ví dụ: Cà phê sáng)"
              />

              <TextInput
                style={styles.modalInput}
                value={newAmount}
                onChangeText={setNewAmount}
                keyboardType="numeric"
                placeholder="Số tiền (ví dụ: 50.000đ)"
              />

              <View style={styles.categoryPickerRow}>
                {(['essential', 'shopping', 'home'] as const).map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.catChoiceBtn,
                      newCategory === cat && styles.catChoiceBtnActive,
                    ]}
                    onPress={() => setNewCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.catChoiceText,
                        newCategory === cat && styles.catChoiceTextActive,
                      ]}
                    >
                      {cat === 'essential' ? 'Thiết yếu' : cat === 'shopping' ? 'Mua sắm' : 'Nhà cửa'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.saveTxBtn}
                onPress={handleSaveTransaction}
              >
                <Text style={styles.saveTxText}>Lưu giao dịch</Text>
              </TouchableOpacity>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  logoRow: {
    flexDirection: 'column',
  },
  logoHami: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: -2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.xs,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  titleIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginLeft: 4,
  },
  monthPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy[900],
  },
  mascotBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navySummaryCard: {
    backgroundColor: colors.navy[900],
    borderRadius: 20,
    padding: spacing.md,
    marginVertical: spacing.md,
    ...shadows.card,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 2,
  },
  summaryTotalVal: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  metricItem: {
    alignItems: 'center',
    width: 70,
  },
  metricBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 2,
  },
  metricBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#E2EDF7',
  },
  metricVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  metricBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  metricBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 10,
    marginBottom: spacing.sm,
    ...shadows.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.navy[900],
    paddingVertical: 0,
  },
  chipsScroll: {
    gap: 8,
    paddingBottom: spacing.sm,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    ...shadows.subtle,
  },
  chipBtnActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy[900],
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  groupSection: {
    marginTop: spacing.md,
  },
  groupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.xs,
  },
  groupCalendarIcon: {
    fontSize: 15,
  },
  groupTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.navy[900],
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: spacing.md,
    ...shadows.sm,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  txIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EDF5FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
    marginBottom: 3,
  },
  txMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tagPill: {
    backgroundColor: '#FFF0E5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary.DEFAULT,
  },
  txRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.navy[900],
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  fabBtn: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 6,
    ...shadows.primaryGlow,
  },
  fabText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: spacing.lg,
    ...shadows.floating,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.navy[900],
  },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    borderRadius: 14,
    padding: 12,
    fontSize: 15,
    color: colors.navy[900],
    marginBottom: spacing.md,
  },
  categoryPickerRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.lg,
  },
  catChoiceBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    alignItems: 'center',
  },
  catChoiceBtnActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  catChoiceText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy[900],
  },
  catChoiceTextActive: {
    color: '#FFFFFF',
  },
  saveTxBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
  },
  saveTxText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
