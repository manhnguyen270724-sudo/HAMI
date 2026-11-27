import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import { colors, radius, typography, shadows } from '../../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'dark' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface HamiButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
}

export const HamiButton: React.FC<HamiButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  iconLeft,
  iconRight,
  disabled = false,
  loading = false,
  style,
  textStyle,
  fullWidth = true,
}) => {
  const getContainerStyle = () => {
    const list: ViewStyle[] = [styles.base];

    // Sizes
    if (size === 'sm') list.push(styles.sizeSm);
    else if (size === 'lg') list.push(styles.sizeLg);
    else list.push(styles.sizeMd);

    // Variants
    switch (variant) {
      case 'primary':
        list.push(styles.primary);
        break;
      case 'secondary':
        list.push(styles.secondary);
        break;
      case 'outline':
        list.push(styles.outline);
        break;
      case 'dark':
        list.push(styles.dark);
        break;
      case 'ghost':
        list.push(styles.ghost);
        break;
    }

    if (fullWidth) list.push(styles.fullWidth);
    if (disabled) list.push(styles.disabled);

    return list;
  };

  const getTextStyle = () => {
    const list: TextStyle[] = [styles.baseText];

    if (size === 'sm') list.push(styles.textSm);
    else if (size === 'lg') list.push(styles.textLg);
    else list.push(styles.textMd);

    switch (variant) {
      case 'primary':
      case 'dark':
        list.push(styles.textWhite);
        break;
      case 'secondary':
      case 'outline':
      case 'ghost':
        list.push(styles.textNavy);
        break;
    }

    if (disabled) list.push(styles.textDisabled);

    return list;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'dark' ? '#FFFFFF' : colors.primary.DEFAULT}
        />
      ) : (
        <View style={styles.contentRow}>
          {iconLeft && <View style={styles.iconLeft}>{iconLeft}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  sizeSm: {
    height: 40,
    paddingHorizontal: 16,
  },
  sizeMd: {
    height: 52,
    paddingHorizontal: 24,
  },
  sizeLg: {
    height: 58,
    paddingHorizontal: 28,
  },
  primary: {
    backgroundColor: colors.primary.DEFAULT,
    ...shadows.primaryGlow,
  },
  secondary: {
    backgroundColor: '#EBF3FA',
    borderWidth: 1,
    borderColor: '#D8E7F5',
  },
  outline: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
  },
  dark: {
    backgroundColor: colors.navy[900],
    ...shadows.card,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
  baseText: {
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  textSm: {
    fontSize: typography.sizes.sm,
  },
  textMd: {
    fontSize: typography.sizes.md,
  },
  textLg: {
    fontSize: typography.sizes.lg,
  },
  textWhite: {
    color: colors.text.inverse,
  },
  textNavy: {
    color: colors.text.primary,
  },
  textDisabled: {
    color: colors.text.muted,
  },
});

export default HamiButton;
