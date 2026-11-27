import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, shadows } from '../../theme/tokens';

export type CardVariant = 'default' | 'dark' | 'tint' | 'flat';

export interface HamiCardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}

export const HamiCard: React.FC<HamiCardProps> = ({
  children,
  variant = 'default',
  onPress,
  style,
  padding = 18,
}) => {
  const isDark = variant === 'dark';

  const content = isDark ? (
    <LinearGradient
      colors={[colors.navy[900], colors.navy[800]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.base, styles.darkCard, { padding }, style]}
    >
      {children}
    </LinearGradient>
  ) : (
    <View
      style={[
        styles.base,
        variant === 'tint' && styles.tintCard,
        variant === 'flat' && styles.flatCard,
        variant === 'default' && styles.defaultCard,
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  defaultCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    ...shadows.card,
  },
  tintCard: {
    backgroundColor: colors.bg.surfaceAlt,
    borderWidth: 1.5,
    borderColor: colors.border.light,
  },
  flatCard: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  darkCard: {
    borderRadius: radius.card,
    ...shadows.card,
  },
});

export default HamiCard;
