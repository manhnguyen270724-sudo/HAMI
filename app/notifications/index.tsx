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
import {
  ArrowLeft,
  Settings,
  CheckCheck,
  Trash2,
  AlertTriangle,
  Wrench,
  ShoppingBag,
  Users,
  Sparkles,
  ChevronRight,
  Bell,
  BellOff,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useNotifications } from '../../src/context/NotificationContext';
import { NotificationCategory, NotificationItem } from '../../src/data/notifications';

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState<NotificationCategory>('all');

  const tabs: { id: NotificationCategory; label: string }[] = [
    { id: 'all', label: 'Tất cả' },
    { id: 'financial', label: 'Tài chính' },
    { id: 'inventory', label: 'Kho & Thiết bị' },
    { id: 'family', label: 'Gia đình' },
  ];

  const filteredNotifications = notifications.filter((item) => {
    if (activeTab === 'all') return true;
    return item.category === activeTab;
  });

  const getCategoryIcon = (category: string, priority?: string) => {
    if (priority === 'high') {
      return <AlertTriangle size={18} color="#DC2626" />;
    }
    switch (category) {
      case 'financial':
        return <Sparkles size={18} color={colors.primaryOrange} />;
      case 'inventory':
        return <Wrench size={18} color="#3B82F6" />;
      case 'family':
        return <Users size={18} color="#10B981" />;
      default:
        return <Bell size={18} color={colors.primaryNavy} />;
    }
  };

  const handlePressItem = (item: NotificationItem) => {
    markAsRead(item.id);
    if (item.route) {
      router.push(item.route as any);
    }
  };

  const handleConfirmDelete = (id: string) => {
    deleteNotification(id);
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

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Thông báo</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadHeaderBadge}>
              <Text style={styles.unreadHeaderText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        <View style={styles.headerRightActions}>
          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={markAllAsRead}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <CheckCheck size={20} color={colors.primaryOrange} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={() => router.push('/notifications/settings')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Settings size={20} color={colors.primaryNavy} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs Filter */}
      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const count =
              tab.id === 'all'
                ? notifications.filter((n) => !n.isRead).length
                : notifications.filter((n) => n.category === tab.id && !n.isRead).length;

            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabChip, isActive && styles.tabChipActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
                {count > 0 && (
                  <View style={[styles.tabBadge, isActive && styles.tabBadgeActive]}>
                    <Text style={[styles.tabBadgeText, isActive && styles.tabBadgeTextActive]}>
                      {count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Notifications List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Mascot name="peace-of-mind" size={110} />
            <Text style={styles.emptyTitle}>Không có thông báo nào</Text>
            <Text style={styles.emptySub}>
              Mọi hoạt động thu chi, kho nhà và lịch bảo dưỡng đều đang diễn ra thuận lợi!
            </Text>
          </View>
        ) : (
          <View style={styles.notificationsList}>
            {filteredNotifications.map((item) => {
              const isUnread = !item.isRead;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.itemCard, isUnread && styles.itemCardUnread]}
                  onPress={() => handlePressItem(item)}
                  activeOpacity={0.75}
                >
                  <View style={styles.itemHeader}>
                    <View style={styles.categoryBadgeWrap}>
                      <View style={styles.iconCircle}>
                        {getCategoryIcon(item.category, item.priority)}
                      </View>
                      <View style={styles.badgeLabel}>
                        <Text style={styles.badgeLabelText}>{item.badgeLabel}</Text>
                      </View>
                    </View>

                    <View style={styles.itemRightRow}>
                      <Text style={styles.timeAgoText}>{item.timeAgo}</Text>
                      <TouchableOpacity
                        onPress={() => handleConfirmDelete(item.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        style={styles.deleteBtn}
                      >
                        <Trash2 size={16} color={colors.neutralGray} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.itemBody}>
                    <View style={styles.titleRow}>
                      {isUnread && <View style={styles.unreadDot} />}
                      <Text style={[styles.itemTitle, isUnread && styles.itemTitleUnread]}>
                        {item.title}
                      </Text>
                    </View>
                    <Text style={styles.itemMessage} numberOfLines={3}>
                      {item.message}
                    </Text>
                  </View>

                  {item.route && (
                    <View style={styles.itemFooter}>
                      <Text style={styles.actionLinkText}>Xem chi tiết</Text>
                      <ChevronRight size={14} color={colors.primaryOrange} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  unreadHeaderBadge: {
    backgroundColor: colors.primaryOrange,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  unreadHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    paddingVertical: spacing.sm,
  },
  tabsScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundLight,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 6,
  },
  tabChipActive: {
    backgroundColor: colors.primaryNavy,
    borderColor: colors.primaryNavy,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryNavy,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.full,
  },
  tabBadgeActive: {
    backgroundColor: colors.primaryOrange,
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.neutralGray,
  },
  tabBadgeTextActive: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  notificationsList: {
    gap: spacing.md,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  itemCardUnread: {
    backgroundColor: '#FFFAF5',
    borderColor: '#FED7AA',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  categoryBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.subtle,
  },
  badgeLabel: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  badgeLabelText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryNavy,
  },
  itemRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timeAgoText: {
    fontSize: 11,
    color: colors.neutralGray,
  },
  deleteBtn: {
    padding: 2,
  },
  itemBody: {
    marginTop: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryOrange,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryNavy,
    flex: 1,
  },
  itemTitleUnread: {
    fontWeight: '800',
  },
  itemMessage: {
    fontSize: 13,
    color: colors.neutralGray,
    lineHeight: 18,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: spacing.sm,
    paddingTop: spacing.xs,
    gap: 2,
  },
  actionLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryOrange,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  emptySub: {
    fontSize: 13,
    color: colors.neutralGray,
    textAlign: 'center',
    lineHeight: 18,
  },
});
