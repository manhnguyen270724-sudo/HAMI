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
  ClipPath,
} from 'react-native-svg';

export type HamiOrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface HamiAiOrbProps {
  size?: number;
  state?: HamiOrbState;
  showFace?: boolean; // Kept for API compatibility across screens
  showOrbit?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const HamiAiOrb: React.FC<HamiAiOrbProps> = ({
  size = 120,
  state = 'idle',
  showOrbit,
  style,
}) => {
  const breathAnim = useSharedValue(0);
  const swirlCwAnim = useSharedValue(0);
  const swirlCcwAnim = useSharedValue(0);
  const waveAnim = useSharedValue(0);
  const floatAnim = useSharedValue(0);
  const orbitAnim = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(breathAnim);
    cancelAnimation(swirlCwAnim);
    cancelAnimation(swirlCcwAnim);
    cancelAnimation(waveAnim);
    cancelAnimation(floatAnim);
    cancelAnimation(orbitAnim);

    floatAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    if (state === 'idle') {
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      swirlCwAnim.value = withRepeat(
        withTiming(360, { duration: 14000, easing: Easing.linear }),
        -1,
        false
      );
      swirlCcwAnim.value = withRepeat(
        withTiming(-360, { duration: 19000, easing: Easing.linear }),
        -1,
        false
      );
    } else if (state === 'listening') {
      waveAnim.value = withRepeat(
        withTiming(1, { duration: 1500, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 750, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 750, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      );
      swirlCwAnim.value = withRepeat(
        withTiming(360, { duration: 6000, easing: Easing.linear }),
        -1,
        false
      );
      swirlCcwAnim.value = withRepeat(
        withTiming(-360, { duration: 8500, easing: Easing.linear }),
        -1,
        false
      );
    } else if (state === 'thinking') {
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 550, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 550, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      swirlCwAnim.value = withRepeat(
        withTiming(360, { duration: 3600, easing: Easing.linear }),
        -1,
        false
      );
      swirlCcwAnim.value = withRepeat(
        withTiming(-360, { duration: 4800, easing: Easing.linear }),
        -1,
        false
      );
      orbitAnim.value = withRepeat(
        withTiming(360, { duration: 3200, easing: Easing.linear }),
        -1,
        false
      );
    } else if (state === 'speaking') {
      breathAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 380, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.25, { duration: 320, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.85, { duration: 420, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 340, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      );
      swirlCwAnim.value = withRepeat(
        withTiming(360, { duration: 5000, easing: Easing.linear }),
        -1,
        false
      );
      swirlCcwAnim.value = withRepeat(
        withTiming(-360, { duration: 7000, easing: Easing.linear }),
        -1,
        false
      );
    }
  }, [state]);

  const orbScaleStyle = useAnimatedStyle(() => {
    let scale = 1;
    if (state === 'idle') {
      scale = interpolate(breathAnim.value, [0, 1], [0.985, 1.025]);
    } else if (state === 'listening') {
      scale = interpolate(breathAnim.value, [0, 1], [0.96, 1.05]);
    } else if (state === 'thinking') {
      scale = interpolate(breathAnim.value, [0, 1], [0.96, 1.04]);
    } else if (state === 'speaking') {
      scale = interpolate(breathAnim.value, [0, 1], [0.95, 1.08]);
    }

    const translateY = interpolate(floatAnim.value, [0, 1], [-2.5, 2.5]);
    return {
      transform: [{ scale }, { translateY }],
    };
  });

  const swirlCwStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swirlCwAnim.value}deg` }],
  }));

  const swirlCcwStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swirlCcwAnim.value}deg` }],
  }));

  const auraWaveStyle = useAnimatedStyle(() => {
    const scale = interpolate(waveAnim.value, [0, 1], [0.85, 1.38]);
    const opacity = interpolate(waveAnim.value, [0, 0.3, 1], [0.75, 0.4, 0]);
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const shadowStyle = useAnimatedStyle(() => {
    const scaleX = interpolate(floatAnim.value, [0, 1], [0.92, 1.08]);
    const opacity = interpolate(floatAnim.value, [0, 1], [0.45, 0.75]);
    return {
      transform: [{ scaleX }],
      opacity,
    };
  });

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbitAnim.value}deg` }],
  }));

  const isOrbiting = showOrbit ?? state === 'thinking';
  const isCompact = size < 70;
  const wrapperSize = isCompact ? size * 1.18 : size * 1.32;
  const shadowWidth = size * 0.7;
  const shadowHeight = isCompact ? 0 : Math.max(12, size * 0.14);

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: wrapperSize,
          height: wrapperSize + (isCompact ? 0 : shadowHeight * 0.6),
        },
        style,
      ]}
    >
      {/* 1. Soft Smooth Radial Glow Aura (no hard solid ring) */}
      <View pointerEvents="none" style={[styles.absCenter, { width: wrapperSize, height: wrapperSize }]}>
        <Svg width={wrapperSize} height={wrapperSize} viewBox="0 0 120 120">
          <Defs>
            <RadialGradient id="smoothOuterAura" cx="50%" cy="50%" r="50%">
              <Stop offset="38%" stopColor="#38BDF8" stopOpacity="0.24" />
              <Stop offset="62%" stopColor="#FF7A1A" stopOpacity="0.16" />
              <Stop offset="82%" stopColor="#818CF8" stopOpacity="0.06" />
              <Stop offset="100%" stopColor="#FF7A1A" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="60" cy="60" r="59" fill="url(#smoothOuterAura)" />
        </Svg>
      </View>

      {/* 2. Listening Pulse Wave (active in listening state) */}
      {state === 'listening' && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.absCenter,
            {
              width: size * 1.15,
              height: size * 1.15,
              borderRadius: (size * 1.15) / 2,
              borderWidth: 1.5,
              borderColor: 'rgba(56, 189, 248, 0.55)',
              backgroundColor: 'rgba(56, 189, 248, 0.08)',
            },
            auraWaveStyle,
          ]}
        />
      )}

      {/* 3. Main 3D Hologram Energy Sphere */}
      <Animated.View style={[styles.orbContainer, { width: size, height: size }, orbScaleStyle]}>
        {/* Base Cosmic Deep Glass Sphere */}
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Defs>
            {/* 3D Spherical Shading (Lit top-left, deep cosmic bottom-right) */}
            <RadialGradient id="holoSphereBase" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#38BDF8" />
              <Stop offset="28%" stopColor="#1D4ED8" />
              <Stop offset="64%" stopColor="#0F2942" />
              <Stop offset="100%" stopColor="#061224" />
            </RadialGradient>

            {/* Warm Inner Core Aura */}
            <RadialGradient id="warmCenterAura" cx="52%" cy="54%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <Stop offset="25%" stopColor="#FFB74D" stopOpacity="0.48" />
              <Stop offset="60%" stopColor="#FF7A1A" stopOpacity="0.18" />
              <Stop offset="100%" stopColor="#FF7A1A" stopOpacity="0" />
            </RadialGradient>
          </Defs>

          <Circle cx="50" cy="50" r="46" fill="url(#holoSphereBase)" />
          <Circle cx="50" cy="50" r="46" fill="url(#warmCenterAura)" />
        </Svg>

        {/* Swirling Plasma Layer 1 (Clockwise - Cyan / Indigo / Violet Hologram Waves) */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.clippedSphereLayer,
            { borderRadius: size / 2 },
            swirlCwStyle,
          ]}
        >
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Defs>
              <ClipPath id="clipOrb1">
                <Circle cx="50" cy="50" r="45.5" />
              </ClipPath>
              <LinearGradient id="plasmaWave1" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#67E8F9" stopOpacity="0.85" />
                <Stop offset="48%" stopColor="#6366F1" stopOpacity="0.65" />
                <Stop offset="100%" stopColor="#FF7A1A" stopOpacity="0.85" />
              </LinearGradient>
              <LinearGradient id="plasmaRibbon1" x1="100%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                <Stop offset="50%" stopColor="#38BDF8" stopOpacity="0.45" />
                <Stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <G clipPath="url(#clipOrb1)">
              <Path
                d="M -10 55 Q 25 18 55 52 T 110 42 Q 85 95 35 88 Z"
                fill="url(#plasmaWave1)"
                opacity={0.78}
              />
              <Path
                d="M 5 35 C 32 10, 68 75, 96 38 C 75 68, 35 45, 5 35 Z"
                fill="url(#plasmaRibbon1)"
                opacity={0.85}
              />
            </G>
          </Svg>
        </Animated.View>

        {/* Swirling Plasma Layer 2 (Counter-Clockwise - Radiant Amber & Pure White Hologram Filaments) */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.clippedSphereLayer,
            { borderRadius: size / 2 },
            swirlCcwStyle,
          ]}
        >
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <Defs>
              <ClipPath id="clipOrb2">
                <Circle cx="50" cy="50" r="45.5" />
              </ClipPath>
              <LinearGradient id="plasmaWave2" x1="0%" y1="100%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#FF6B00" stopOpacity="0.92" />
                <Stop offset="45%" stopColor="#FFA726" stopOpacity="0.6" />
                <Stop offset="80%" stopColor="#A5F3FC" stopOpacity="0.55" />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
              </LinearGradient>
              <LinearGradient id="filamentGlow" x1="0%" y1="50%" x2="100%" y2="50%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
                <Stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <G clipPath="url(#clipOrb2)">
              <Path
                d="M 10 85 Q 35 35 72 62 T 98 20 Q 92 78 52 94 Z"
                fill="url(#plasmaWave2)"
                opacity={0.76}
              />
              <Path
                d="M 8 52 Q 50 22 92 52 Q 50 78 8 52 Z"
                fill="none"
                stroke="url(#filamentGlow)"
                strokeWidth="2.2"
                opacity={0.85}
              />
              <Ellipse
                cx="50"
                cy="50"
                rx="38"
                ry="16"
                fill="none"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth="1.2"
                transform="rotate(35 50 50)"
              />
            </G>
          </Svg>
        </Animated.View>

        {/* Static 3D Glass Refraction Overlay: Specular Highlight, Core Nucleus & Holographic Rim */}
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Defs>
            {/* Glowing Hologram Core Nucleus */}
            <RadialGradient id="nucleusGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="32%" stopColor="#E0F2FE" stopOpacity="0.65" />
              <Stop offset="65%" stopColor="#FF9800" stopOpacity="0.22" />
              <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </RadialGradient>

            {/* Top-Left 3D Glass Dome Highlight */}
            <RadialGradient id="glassSpecular" cx="30%" cy="24%" r="48%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <Stop offset="42%" stopColor="#E0F2FE" stopOpacity="0.22" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>

            {/* Bottom Caustic Bounce Reflection */}
            <RadialGradient id="bottomCaustic" cx="62%" cy="82%" r="40%">
              <Stop offset="0%" stopColor="#FFBE6B" stopOpacity="0.55" />
              <Stop offset="60%" stopColor="#38BDF8" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </RadialGradient>

            {/* Iridescent Fresnel Edge Rim */}
            <LinearGradient id="fresnelRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <Stop offset="35%" stopColor="#7DD3FC" stopOpacity="0.55" />
              <Stop offset="70%" stopColor="#818CF8" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#FF9800" stopOpacity="0.75" />
            </LinearGradient>
          </Defs>

          {/* Subtle Hologram Equatorial Rings for 3D Spatial Depth */}
          <Ellipse
            cx="50"
            cy="50"
            rx="44"
            ry="13"
            fill="none"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="0.8"
            transform="rotate(-18 50 50)"
          />
          <Ellipse
            cx="50"
            cy="50"
            rx="44"
            ry="13"
            fill="none"
            stroke="rgba(125, 211, 252, 0.28)"
            strokeWidth="0.8"
            transform="rotate(24 50 50)"
          />

          {/* Central Luminous Energy Nucleus */}
          <Circle cx="50" cy="50" r="24" fill="url(#nucleusGlow)" />

          {/* Bottom Caustic Reflection */}
          <Circle cx="50" cy="50" r="45.5" fill="url(#bottomCaustic)" />

          {/* Top-Left 3D Specular Glass Highlight */}
          <Ellipse
            cx="36"
            cy="28"
            rx="24"
            ry="14"
            fill="url(#glassSpecular)"
            transform="rotate(-28 36 28)"
          />

          {/* Crisp Outer Fresnel Rim */}
          <Circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="url(#fresnelRim)"
            strokeWidth="1.6"
          />
        </Svg>

        {/* Orbital Energy Ring for 'thinking' state */}
        {isOrbiting && (
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.orbitRingContainer, orbitStyle]}
          >
            <Svg width={size * 1.28} height={size * 1.28} viewBox="0 0 130 130">
              <Defs>
                <LinearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
                  <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.3" />
                  <Stop offset="100%" stopColor="#FF7A1A" stopOpacity="0.85" />
                </LinearGradient>
              </Defs>
              <Ellipse
                cx="65"
                cy="65"
                rx="60"
                ry="22"
                stroke="url(#orbitGrad)"
                strokeWidth="1.6"
                fill="none"
                transform="rotate(-24 65 65)"
              />
              <Circle cx="120" cy="56" r="3.5" fill="#FFFFFF" />
              <Circle cx="120" cy="56" r="7" fill="rgba(56, 189, 248, 0.45)" />
            </Svg>
          </Animated.View>
        )}
      </Animated.View>

      {/* 4. Soft Atmospheric Ground Shadow (Only on full-size hero orbs, smooth radial fade) */}
      {!isCompact && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.groundShadow,
            {
              width: shadowWidth,
              height: shadowHeight,
              bottom: 0,
            },
            shadowStyle,
          ]}
        >
          <Svg width={shadowWidth} height={shadowHeight} viewBox="0 0 100 20">
            <Defs>
              <RadialGradient id="softGroundShadow" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#0F2942" stopOpacity="0.22" />
                <Stop offset="60%" stopColor="#0F2942" stopOpacity="0.08" />
                <Stop offset="100%" stopColor="#0F2942" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Ellipse cx="50" cy="10" rx="48" ry="9" fill="url(#softGroundShadow)" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  absCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  orbContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  clippedSphereLayer: {
    overflow: 'hidden',
  },
  groundShadow: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  orbitRingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HamiAiOrb;
