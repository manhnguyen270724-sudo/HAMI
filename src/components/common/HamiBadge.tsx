import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { colors, radius, typography } from '../../theme/tokens';

export type BadgeVariant =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'orange';

export interface HamiBadgeProps {
  label: string;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  size?: 'sm' | 'md';
}

export const HamiBadge: React.FC<HamiBadgeProps> = ({
  label,
  variant = 'neutral',
  icon,
  style,
  textStyle,
  size = 'md',
}) => {
  const getBadgeStyle = () => {
    switch (variant) {
      case 'primary':
      case 'orange':
        return {
          bg: colors.primary.light,
          border: colors.primary.border,
          text: colors.primary.DEFAULT,
        };
      case 'success':
        return {
          bg: colors.status.successLight,
          border: colors.status.successBorder,
          text: colors.status.success,
        };
      case 'warning':
        return {
          bg: colors.status.warningLight,
          border: colors.status.warningBorder,
          text: colors.status.warning,
        };
      case 'danger':
        return {
          bg: colors.status.dangerLight,
          border: colors.status.dangerBorder,
          text: colors.status.danger,
        };
      case 'info':
        return {
          bg: colors.status.infoLight,
          border: colors.status.infoBorder,
          text: colors.status.info,
        };
      default:
        return {
          bg: '#EDF3F9',
          border: colors.border.light,
          text: colors.text.secondary,
        };
    }
  };

  const scheme = getBadgeStyle();
  const isSm = size === 'sm';

  return (
    <View
      style={[
        styles.badgeBase,
        {
          backgroundColor: scheme.bg,
          borderColor: scheme.border,
          paddingVertical: isSm ? 2 : 4,
          paddingHorizontal: isSm ? 8 : 10,
        },
        style,
      ]}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text
        style={[
          styles.badgeText,
          {
            color: scheme.text,
            fontSize: isSm ? typography.sizes.xs : typography.sizes.sm,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badgeBase: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    borderWidth: 1,
  },
  iconContainer: {
    marginRight: 4,
  },
  badgeText: {
    fontWeight: typography.weights.semibold,
  },
});

export default HamiBadge;
