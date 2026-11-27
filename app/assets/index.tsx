import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreHorizontal,
  Bell,
  User,
  Search,
  Grid,
  Zap,
  Armchair,
  Car,
  ChevronRight,
  Wrench,
  CheckCircle2,
  Plus,
  Home,
  MessageSquare,
  Package,
  Coins,
  Users,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAssets } from '../../src/context/AssetContext';
import { AssetCategory, AssetItem } from '../../src/data/assets';

export default function AssetsHomeScreen() {
  const router = useRouter();
  const { assets, totalAssetsCount, totalValue } = useAssets();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | AssetCategory>('all');

  const filterChips = [
    { id: 'all' as const, label: 'Tất cả', icon: Grid },
    { id: 'electrical' as const, label: 'Đồ điện', icon: Zap },
    { id: 'furniture' as const, label: 'Nội thất', icon: Armchair },
    { id: 'vehicle' as const, label: 'Xe', icon: Car },
  ];

  const filteredAssets = assets.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.model && item.model.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleAssetPress = (item: AssetItem) => {
    if (item.category === 'vehicle') {
      router.push('/assets/vehicle');
    } else if (item.repairData) {
      router.push('/assets/repair-or-replace');
    } else {
      router.push('/assets/detail');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tài sản trong nhà</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/notifications')}
            activeOpacity={0.7}
          >
            <Bell size={20} color={colors.primaryNavy} />
            <View style={styles.bellDot} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/(tabs)/family')}
            activeOpacity={0.7}
          >
            <User size={20} color={colors.primaryNavy} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner with Mascot */}
        <View style={styles.bannerCard}>
          <Mascot name="happy" size={72} style={styles.bannerMascot} />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerCountText}>
              {totalAssetsCount} tài sản • Tổng giá trị
            </Text>
            <Text style={styles.bannerValueText}>
              {(totalValue / 1000000).toLocaleString('vi-VN')} triệu
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Search size={18} color={colors.neutralGray} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm thiết bị, nội thất..."
            placeholderTextColor={colors.neutralGray}
          />
        </View>

        {/* Filter Chips */}
        <View style={styles.filterChipsRow}>
          {filterChips.map((chip) => {
            const isSelected = selectedCategory === chip.id;
            const IconComp = chip.icon;
            return (
              <TouchableOpacity
                key={chip.id}
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => setSelectedCategory(chip.id)}
                activeOpacity={0.7}
              >
                <IconComp
                  size={16}
                  color={isSelected ? '#FFFFFF' : colors.primaryNavy}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Assets Cards List */}
        <View style={styles.assetsList}>
          {filteredAssets.map((item) => {
            const isMaintenanceSoon =
              item.status === 'maintenance_soon' || item.status === 'need_repair';

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.assetCard}
                onPress={() => handleAssetPress(item)}
                activeOpacity={0.8}
              >
                {/* Product Image placeholder box */}
                <View style={styles.imageBox}>
                  {item.category === 'vehicle' ? (
                    <Car size={32} color={colors.primaryNavy} />
                  ) : item.category === 'furniture' ? (
                    <Armchair size={32} color={colors.primaryOrange} />
                  ) : (
                    <Zap size={32} color="#3B82F6" />
                  )}
                </View>

                {/* Details */}
                <View style={styles.cardContent}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.assetName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <ChevronRight size={18} color={colors.neutralGray} />
                  </View>

                  <Text style={styles.assetLocation}>📍 {item.location}</Text>

                  {/* Status Badge */}
                  {isMaintenanceSoon ? (
                    <View style={styles.badgeOrange}>
                      <Wrench size={13} color="#EA580C" />
                      <Text style={styles.badgeOrangeText} numberOfLines={1}>
                        {item.statusText}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.badgeGreen}>
                      <CheckCircle2 size={13} color="#16A34A" />
                      <Text style={styles.badgeGreenText} numberOfLines={1}>
                        {item.statusText}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quick Links */}
        <View style={styles.quickLinksRow}>
          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => router.push('/assets/maintenance')}
            activeOpacity={0.7}
          >
            <Wrench size={16} color={colors.primaryOrange} />
            <Text style={styles.quickLinkText}>Lịch bảo trì gia đình</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => router.push('/assets/vehicle')}
            activeOpacity={0.7}
          >
            <Car size={16} color={colors.primaryNavy} />
            <Text style={styles.quickLinkText}>Xe của gia đình</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Floating Add Asset Button */}
      <View style={styles.bottomBarFixed}>
        <TouchableOpacity
          style={styles.addAssetBtn}
          onPress={() => router.push('/assets/add')}
          activeOpacity={0.85}
        >
          <Plus size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.addAssetBtnText}>Thêm tài sản</Text>
        </TouchableOpacity>
      </View>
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
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryOrange,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  bannerMascot: {
    marginRight: spacing.md,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerCountText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
    marginBottom: 2,
  },
  bannerValueText: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primaryOrange,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    height: 46,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
    ...shadows.subtle,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.primaryNavy,
  },
  filterChipsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  chipActive: {
    backgroundColor: colors.primaryOrange,
    borderColor: colors.primaryOrange,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  assetsList: {
    gap: spacing.md,
  },
  assetCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: spacing.md,
  },
  imageBox: {
    width: 76,
    height: 76,
    borderRadius: radius.lg,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assetName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
    flex: 1,
  },
  assetLocation: {
    fontSize: 12,
    color: colors.neutralGray,
    marginTop: 2,
    marginBottom: 6,
  },
  badgeOrange: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 4,
    alignSelf: 'flex-start',
  },
  badgeOrangeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EA580C',
  },
  badgeGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    gap: 4,
    alignSelf: 'flex-start',
  },
  badgeGreenText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  quickLinksRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  quickLinkBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 6,
  },
  quickLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  bottomBarFixed: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    ...shadows.floating,
  },
  addAssetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 15,
    borderRadius: radius.xl,
    ...shadows.primaryGlow,
  },
  addAssetBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
