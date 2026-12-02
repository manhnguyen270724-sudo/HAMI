import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography } from '../../theme/tokens';

export interface HamiLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  subtitle?: string;
  variant?: 'dark' | 'light';
}

export const HamiLogo: React.FC<HamiLogoProps> = ({
  size = 'md',
  showSubtitle = false,
  subtitle = 'Trợ lý AI tiêu dùng cho gia đình Việt',
  variant = 'dark',
}) => {
  const isLight = variant === 'light';
  const getScale = () => {
    switch (size) {
      case 'sm':
        return { fontSize: 20, svgScale: 0.8, gap: 8 };
      case 'lg':
        return { fontSize: 34, svgScale: 1.3, gap: 14 };
      default:
        return { fontSize: 24, svgScale: 1.0, gap: 10 };
    }
  };

  const { fontSize, svgScale, gap } = getScale();

  return (
    <View style={styles.container}>
      <View style={styles.logoMarkContainer}>
        {/* Top orange roof accent */}
        <View style={styles.roofContainer}>
          <Svg width={30 * svgScale} height={12 * svgScale} viewBox="0 0 30 12">
            <Path
              d="M 4 10 L 15 3 L 26 10"
              stroke={colors.primary.DEFAULT}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </View>

        {/* HAMI Typography */}
        <Text style={[styles.brandText, { fontSize, color: isLight ? '#FFFFFF' : colors.navy[900] }]}>HAMI</Text>

        {/* Bottom orange smile curve */}
        <View style={styles.smileContainer}>
          <Svg width={38 * svgScale} height={8 * svgScale} viewBox="0 0 38 8">
            <Path
              d="M 4 2 Q 19 8 34 2"
              stroke={colors.primary.DEFAULT}
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </View>
      </View>

      {showSubtitle && (
        <>
          <View
            style={[
              styles.separator,
              {
                height: fontSize * 1.1,
                backgroundColor: isLight ? 'rgba(255,255,255,0.28)' : '#CBDCEE',
              },
            ]}
          />
          <Text
            style={[
              styles.subtitleText,
              {
                fontSize: fontSize * 0.44,
                color: isLight ? 'rgba(255,255,255,0.88)' : colors.text.primary,
              },
            ]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  logoMarkContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  roofContainer: {
    alignSelf: 'flex-end',
    marginRight: 2,
    marginBottom: -4,
  },
  brandText: {
    fontWeight: '900',
    color: colors.navy[900],
    letterSpacing: 0.5,
  },
  smileContainer: {
    marginTop: -2,
  },
  separator: {
    width: 1.5,
    backgroundColor: '#CBDCEE',
    marginHorizontal: 10,
  },
  subtitleText: {
    color: colors.text.primary,
    fontWeight: typography.weights.semibold,
    flexShrink: 1,
    maxWidth: 156,
    lineHeight: 14,
  },
});

export default HamiLogo;
