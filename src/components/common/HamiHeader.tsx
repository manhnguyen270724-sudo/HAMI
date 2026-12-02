import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Bell, History } from 'lucide-react-native';
import { colors, typography, spacing } from '../../theme/tokens';
import { HamiLogo } from './HamiLogo';
import { useNotifications } from '../../context/NotificationContext';

export interface HamiHeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showLogo?: boolean;
  showNotification?: boolean;
  showHistory?: boolean;
  onNotificationPress?: () => void;
  onHistoryPress?: () => void;
  hasNotificationDot?: boolean;
  rightAction?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const HamiHeader: React.FC<HamiHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  showLogo = false,
  showNotification = false,
  showHistory = false,
  onNotificationPress,
  onHistoryPress,
  hasNotificationDot = true,
  rightAction,
  style,
}) => {
  const router = useRouter();
  let hasUnread = true;
  try {
    const notif = useNotifications();
    hasUnread = notif.unreadCount > 0;
  } catch {
    hasUnread = true;
  }

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  const handleNotification = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      router.push('/notifications');
    }
  };

  return (
    <View style={[styles.headerContainer, style]}>
      {/* Left side */}
      <View style={[styles.leftContainer, showLogo && styles.leftContainerLogo]}>
        {showBack && (
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.7}
            style={styles.backButton}
          >
            <ChevronLeft size={24} color={colors.navy[900]} strokeWidth={2.5} />
          </TouchableOpacity>
        )}

        {showLogo && (
          <HamiLogo size="sm" showSubtitle={Boolean(subtitle)} subtitle={subtitle} />
        )}
      </View>

      {/* Middle Title (if not logo) */}
      {!showLogo && title && (
        <View style={styles.centerContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      )}

      {/* Right side */}
      <View style={styles.rightContainer}>
        {rightAction ? (
          rightAction
        ) : (
          <View style={styles.rightButtonsRow}>
            {showHistory && (
              <TouchableOpacity
                onPress={onHistoryPress}
                activeOpacity={0.7}
                style={styles.iconButton}
              >
                <History size={22} color={colors.navy[900]} strokeWidth={2} />
              </TouchableOpacity>
            )}

            {showNotification && (
              <TouchableOpacity
                onPress={handleNotification}
                activeOpacity={0.7}
                style={styles.iconButton}
              >
                <Bell size={22} color={colors.navy[900]} strokeWidth={2} />
                {hasNotificationDot && hasUnread && <View style={styles.notificationDot} />}
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    backgroundColor: 'transparent',
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 44,
    gap: 8,
  },
  leftContainerLogo: {
    flex: 1,
    flexShrink: 1,
    marginRight: 8,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 44,
  },
  rightButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.light,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
  },
});

export default HamiHeader;
