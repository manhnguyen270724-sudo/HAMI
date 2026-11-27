import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '../../src/theme/tokens';
import { HamiLogo } from '../../src/components/common/HamiLogo';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';

export default function SplashScreen() {
  const router = useRouter();
  const spinVal = useSharedValue(0);

  useEffect(() => {
    spinVal.value = withRepeat(
      withTiming(360, { duration: 1200, easing: Easing.linear }),
      -1,
      false
    );

    // Auto-advance after 2.5 seconds
    const timer = setTimeout(() => {
      router.replace('/(onboarding)/welcome');
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  const spinStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${spinVal.value}deg` }],
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.touchArea}
        activeOpacity={1}
        onPress={() => router.replace('/(onboarding)/welcome')}
      >
        {/* Top: HAMI Brand Logo */}
        <View style={styles.topLogo}>
          <HamiLogo size="lg" />
        </View>

        {/* Center: Glowing 3D AI Hologram Orb */}
        <View style={styles.orbWrapper}>
          <HamiAiOrb size={170} state="idle" showFace={true} />
        </View>

        {/* Subtitle Slogan */}
        <Text style={styles.slogan}>Trợ lý AI cho gia đình Việt</Text>

        {/* Bottom Spinner */}
        <View style={styles.spinnerContainer}>
          <Animated.View style={[styles.spinner, spinStyle]}>
            <Svg width={36} height={36} viewBox="0 0 36 36">
              <Circle
                cx="18"
                cy="18"
                r="15"
                stroke="#E2EDF7"
                strokeWidth="3"
                fill="none"
              />
              <Circle
                cx="18"
                cy="18"
                r="15"
                stroke={colors.primary.DEFAULT}
                strokeWidth="3.2"
                strokeDasharray="25 70"
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </Animated.View>
        </View>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  touchArea: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 50,
  },
  topLogo: {
    marginTop: 40,
    alignItems: 'center',
  },
  orbWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  slogan: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  spinnerContainer: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  spinner: {
    width: 36,
    height: 36,
  },
});
