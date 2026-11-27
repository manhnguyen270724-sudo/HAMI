import React, { useEffect } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  cancelAnimation,
  interpolate,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Circle,
  Path,
  G,
  Ellipse,
} from 'react-native-svg';
import { colors } from '../../theme/tokens';

export type HamiOrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface HamiAiOrbProps {
  size?: number;
  state?: HamiOrbState;
  showFace?: boolean;
  showOrbit?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const HamiAiOrb: React.FC<HamiAiOrbProps> = ({
  size = 120,
  state = 'idle',
  showFace = true,
  showOrbit,
  style,
}) => {
  // Shared animation values
  const breathAnim = useSharedValue(0);
  const rotationAnim = useSharedValue(0);
  const waveAnim = useSharedValue(0);
  const pulseAnim = useSharedValue(0);
  const floatAnim = useSharedValue(0);
  const orbitAnim = useSharedValue(0);

  // Configure animations based on state
  useEffect(() => {
    // Stop previous loops
    cancelAnimation(breathAnim);
    cancelAnimation(rotationAnim);
    cancelAnimation(waveAnim);
    cancelAnimation(pulseAnim);
    cancelAnimation(floatAnim);
    cancelAnimation(orbitAnim);

    // 1. Floating animation (gentle floating sensation)
    floatAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    if (state === 'idle') {
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      rotationAnim.value = withRepeat(
        withTiming(360, { duration: 16000, easing: Easing.linear }),
        -1,
        false
      );
    } else if (state === 'listening') {
      // Rapid wave pulse like sound waves
      waveAnim.value = withRepeat(
        withTiming(1, { duration: 1400, easing: Easing.out(Easing.ease) }),
        -1,
        false
      );
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 800, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      );
      rotationAnim.value = withRepeat(
        withTiming(360, { duration: 10000, easing: Easing.linear }),
        -1,
        false
      );
    } else if (state === 'thinking') {
      // Faster rotation + intense pulsing + orbit satellite
      rotationAnim.value = withRepeat(
        withTiming(360, { duration: 4000, easing: Easing.linear }),
        -1,
        false
      );
      pulseAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      orbitAnim.value = withRepeat(
        withTiming(360, { duration: 3200, easing: Easing.linear }),
        -1,
        false
      );
    } else if (state === 'speaking') {
      // Audio reactive bouncy pulse
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 420, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.3, { duration: 380, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.8, { duration: 450, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 350, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      );
      rotationAnim.value = withRepeat(
        withTiming(360, { duration: 8000, easing: Easing.linear }),
        -1,
        false
      );
    }
  }, [state]);

  // Animated styles
  const orbScaleStyle = useAnimatedStyle(() => {
    let scale = 1;
    if (state === 'idle') {
      scale = interpolate(breathAnim.value, [0, 1], [0.98, 1.03]);
    } else if (state === 'listening') {
      scale = interpolate(breathAnim.value, [0, 1], [0.96, 1.05]);
    } else if (state === 'thinking') {
      scale = interpolate(pulseAnim.value, [0, 1], [0.97, 1.04]);
    } else if (state === 'speaking') {
      scale = interpolate(breathAnim.value, [0, 1], [0.95, 1.08]);
    }

    const translateY = interpolate(floatAnim.value, [0, 1], [-3, 3]);

    return {
      transform: [{ scale }, { translateY }],
    };
  });

  const auraWaveStyle = useAnimatedStyle(() => {
    const scale = interpolate(waveAnim.value, [0, 1], [1, 1.45]);
    const opacity = interpolate(waveAnim.value, [0, 0.4, 1], [0.6, 0.35, 0]);
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const shadowStyle = useAnimatedStyle(() => {
    const scaleX = interpolate(floatAnim.value, [0, 1], [0.9, 1.1]);
    const opacity = interpolate(floatAnim.value, [0, 1], [0.3, 0.45]);
    return {
      transform: [{ scaleX }],
      opacity,
    };
  });

  const orbitStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${orbitAnim.value}deg` }],
    };
  });

  const isOrbiting = showOrbit ?? state === 'thinking';

  // Derived dimensions
  const auraSize = size * 1.5;
  const shadowWidth = size * 0.75;
  const shadowHeight = size * 0.16;

  return (
    <View style={[styles.wrapper, { width: auraSize, height: auraSize + shadowHeight }, style]}>
      {/* 1. Outer Soundwave / Aura Ripples (active during listening) */}
      {state === 'listening' && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.auraWave,
            {
              width: size * 1.25,
              height: size * 1.25,
              borderRadius: (size * 1.25) / 2,
            },
            auraWaveStyle,
          ]}
        />
      )}

      {/* 2. Soft Ambient Aura Glow behind the orb */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientAura,
          {
            width: size * 1.2,
            height: size * 1.2,
            borderRadius: (size * 1.2) / 2,
            backgroundColor: colors.orb.outerAura,
          },
        ]}
      />

      {/* 3. Main Animated Orb Container */}
      <Animated.View style={[styles.orbContainer, { width: size, height: size }, orbScaleStyle]}>
        {/* SVG Sphere with 3D Holographic Gradient & House Motif */}
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            {/* Primary Glassmorphism Fluid Base Gradient */}
            <LinearGradient id="orbBaseGrad" x1="20%" y1="0%" x2="80%" y2="100%">
              <Stop offset="0%" stopColor="#122A44" />
              <Stop offset="45%" stopColor="#1B426B" />
              <Stop offset="70%" stopColor="#F97316" />
              <Stop offset="100%" stopColor="#FFAA47" />
            </LinearGradient>

            {/* Inner Fluid Radiant Orange Wave */}
            <LinearGradient id="fluidOrangeWave" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FF6200" stopOpacity="0.95" />
              <Stop offset="40%" stopColor="#FF8F1F" stopOpacity="0.9" />
              <Stop offset="75%" stopColor="#FFBE6B" stopOpacity="0.4" />
              <Stop offset="100%" stopColor="#FFF1DF" stopOpacity="0" />
            </LinearGradient>

            {/* Glowing S-Curve Light Crest */}
            <LinearGradient id="crestGlow" x1="10%" y1="90%" x2="90%" y2="20%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <Stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <Stop offset="70%" stopColor="#FFE0B2" stopOpacity="0.8" />
              <Stop offset="100%" stopColor="#FFA040" stopOpacity="0" />
            </LinearGradient>

            {/* 3D Glass Specular Reflection Highlight (Top-Left) */}
            <RadialGradient id="specularGlow" cx="32%" cy="28%" r="45%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.15" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>

            {/* Subtle Rim Light Gradient */}
            <LinearGradient id="rimLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <Stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#FF9800" stopOpacity="0.5" />
            </LinearGradient>
          </Defs>

          {/* Core Sphere Background */}
          <Circle cx="50" cy="50" r="48" fill="url(#orbBaseGrad)" />

          {/* Fluid S-Curve Energy Swirl */}
          <Path
            d="M 5 50 Q 30 20 60 55 T 95 50 Q 80 85 45 80 Z"
            fill="url(#fluidOrangeWave)"
          />

          {/* Soft White/Cream Glowing Horizon Wave */}
          <Path
            d="M 10 65 Q 40 45 65 60 T 90 40 Q 75 75 40 78 Z"
            fill="url(#crestGlow)"
          />

          {/* Subtle Translucent House Silhouette (Mái nhà HAMI) */}
          <G opacity="0.32">
            <Path
              d="M 50 24 L 74 44 L 70 44 L 70 60 L 30 60 L 30 44 L 26 44 Z"
              fill="#FFFFFF"
            />
            {/* Chimney */}
            <Path d="M 62 28 L 68 33 L 68 28 Z" fill="#FFFFFF" />
          </G>

          {/* Cute Glowing Face (Eyes ^^ and Cheeks) */}
          {showFace && (
            <G>
              {/* Left Eye ^ */}
              <Path
                d="M 36 49 Q 42 43 47 49"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Right Eye ^ */}
              <Path
                d="M 53 49 Q 58 43 64 49"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left Cheek */}
              <Ellipse cx="33" cy="52" rx="4.5" ry="3" fill="#FF7A1A" opacity="0.85" />
              {/* Right Cheek */}
              <Ellipse cx="67" cy="52" rx="4.5" ry="3" fill="#FF7A1A" opacity="0.85" />
            </G>
          )}

          {/* Glass Specular Volume Highlight (Top-Left soft crescent) */}
          <Ellipse
            cx="38"
            cy="32"
            rx="24"
            ry="16"
            fill="url(#specularGlow)"
            transform="rotate(-25 38 32)"
          />

          {/* Outer Glass Rim Light */}
          <Circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke="url(#rimLight)"
            strokeWidth="1.6"
          />
        </Svg>

        {/* Orbit Ring & Satellite for 'thinking' state */}
        {isOrbiting && (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              styles.orbitRingContainer,
              orbitStyle,
            ]}
          >
            <Svg width={size * 1.3} height={size * 1.3} viewBox="0 0 130 130">
              <Ellipse
                cx="65"
                cy="65"
                rx="60"
                ry="26"
                stroke="rgba(255, 152, 0, 0.45)"
                strokeWidth="1.8"
                fill="none"
                transform="rotate(-28 65 65)"
              />
              {/* Orbiting Satellite Glow Dot */}
              <Circle cx="120" cy="58" r="4" fill="#FFFFFF" />
              <Circle cx="120" cy="58" r="7" fill="rgba(255, 122, 26, 0.55)" />
            </Svg>
          </Animated.View>
        )}
      </Animated.View>

      {/* 4. Soft Ground Floating Shadow */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.groundShadow,
          {
            width: shadowWidth,
            height: shadowHeight,
            borderRadius: shadowWidth / 2,
            bottom: size * 0.08,
          },
          shadowStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  orbContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  ambientAura: {
    position: 'absolute',
    zIndex: 1,
  },
  auraWave: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
    backgroundColor: 'rgba(255, 122, 26, 0.12)',
    zIndex: 1,
  },
  groundShadow: {
    position: 'absolute',
    backgroundColor: colors.orb.shadowBlue,
    zIndex: 0,
  },
  orbitRingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HamiAiOrb;
