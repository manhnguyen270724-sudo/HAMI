import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Circle,
  Path,
  Ellipse,
} from 'react-native-svg';
import {
  Home,
  Package,
  Coins,
  Users,
} from 'lucide-react-native';
import { colors, typography } from '../../theme/tokens';

export interface CustomTabBarProps {
  state: any;
  descriptors: any;
  navigation?: any;
  emitter?: any;
  navigateToTab?: (routeKey: string) => void;
  insets?: any;
}

/**
 * Miniature 3D Hologram AI Emblem for the Center Tab
 */
const CenterHologramAiBadge: React.FC<{ isFocused: boolean }> = ({ isFocused }) => {
  return (
    <View style={[styles.centerOrbShell, isFocused && styles.centerOrbShellActive]}>
      <Svg width={52} height={52} viewBox="0 0 60 60">
        <Defs>
          {/* Outer Subtle Glow / Rim */}
          <SvgLinearGradient id="tabOrbRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={isFocused ? '#FFF7ED' : '#E0F2FE'} stopOpacity="0.95" />
            <Stop offset="45%" stopColor={isFocused ? '#FF7A1A' : '#38BDF8'} stopOpacity="0.85" />
            <Stop offset="100%" stopColor={isFocused ? '#38BDF8' : '#FF7A1A'} stopOpacity="0.85" />
          </SvgLinearGradient>

          {/* 3D Sphere Interior Gradient */}
          <RadialGradient id="tabOrbBg" cx="35%" cy="28%" r="72%">
            <Stop offset="0%" stopColor={isFocused ? '#FF9F43' : '#2563EB'} />
            <Stop offset="45%" stopColor={isFocused ? '#FF7A1A' : '#0F2942'} />
            <Stop offset="100%" stopColor={isFocused ? '#C2410C' : '#061224'} />
          </RadialGradient>

          {/* Holographic Plasma Highlight Inside */}
          <RadialGradient id="tabOrbCore" cx="50%" cy="55%" r="48%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <Stop offset="55%" stopColor={isFocused ? '#FED7AA' : '#38BDF8'} stopOpacity="0.3" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>

          {/* Specular Glass Dome */}
          <RadialGradient id="tabOrbGlass" cx="32%" cy="24%" r="42%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <Stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.1" />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Sphere Body */}
        <Circle cx="30" cy="30" r="27" fill="url(#tabOrbBg)" />
        <Circle cx="30" cy="30" r="27" fill="url(#tabOrbCore)" />

        {/* Holographic Orbit Ring */}
        <Ellipse
          cx="30"
          cy="30"
          rx="23"
          ry="7.5"
          fill="none"
          stroke={isFocused ? 'rgba(255,255,255,0.45)' : 'rgba(103,232,249,0.42)'}
          strokeWidth="1.2"
          transform="rotate(-24 30 30)"
        />

        {/* Crisp 4-Point AI Energy Star */}
        <Path
          d="M 30 16 C 30.8 24.2 35.8 29.2 44 30 C 35.8 30.8 30.8 35.8 30 44 C 29.2 35.8 24.2 30.8 16 30 C 24.2 29.2 29.2 24.2 30 16 Z"
          fill="#FFFFFF"
        />
        {/* Secondary Micro Accent Spark */}
        <Path
          d="M 41 17 C 41.3 19.2 42.8 20.7 45 21 C 42.8 21.3 41.3 22.8 41 25 C 40.7 22.8 39.2 21.3 37 21 C 39.2 20.7 40.7 19.2 41 17 Z"
          fill={isFocused ? '#FFE0B2' : '#7DD3FC'}
        />

        {/* Top-Left Specular Glass Highlight */}
        <Ellipse
          cx="23"
          cy="19"
          rx="12"
          ry="6.5"
          fill="url(#tabOrbGlass)"
          transform="rotate(-28 23 19)"
        />

        {/* Luminous Fresnel Border Ring */}
        <Circle
          cx="30"
          cy="30"
          r="27"
          fill="none"
          stroke="url(#tabOrbRim)"
          strokeWidth="2"
        />
      </Svg>
    </View>
  );
};

export const CustomTabBar: React.FC<CustomTabBarProps> = ({
  state,
  descriptors,
  navigation,
  navigateToTab,
}) => {
  const insets = useSafeAreaInsets();

  const getTabIcon = (routeName: string, isFocused: boolean) => {
    const iconColor = isFocused ? colors.primary.DEFAULT : colors.text.secondary;
    const strokeWidth = isFocused ? 2.4 : 1.8;
    const size = 22;

    switch (routeName) {
      case 'index':
        return <Home size={size} color={iconColor} strokeWidth={strokeWidth} />;
      case 'inventory':
        return <Package size={size} color={iconColor} strokeWidth={strokeWidth} />;
      case 'finance':
        return <Coins size={size} color={iconColor} strokeWidth={strokeWidth} />;
      case 'family':
        return <Users size={size} color={iconColor} strokeWidth={strokeWidth} />;
      default:
        return <Home size={size} color={iconColor} strokeWidth={strokeWidth} />;
    }
  };

  const getTabLabel = (routeName: string) => {
    switch (routeName) {
      case 'index':
        return 'Trang chủ';
      case 'inventory':
        return 'Kho nhà';
      case 'ask-hami':
        return 'Hỏi HAMI';
      case 'finance':
        return 'Tài chính';
      case 'family':
        return 'Gia đình';
      default:
        return routeName;
    }
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 8),
        },
      ]}
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const isCenter = route.name === 'ask-hami';

        const onPress = () => {
          if (navigateToTab) {
            navigateToTab(route.key);
            return;
          }

          const event = navigation?.emit
            ? navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              })
            : { defaultPrevented: false };

          if (!isFocused && !event.defaultPrevented) {
            navigation?.navigate?.(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation?.emit?.({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        const label =
          options.tabBarLabel !== undefined
            ? (options.tabBarLabel as string)
            : options.title !== undefined
            ? options.title
            : getTabLabel(route.name);

        if (isCenter) {
          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.85}
              style={styles.centerTabItem}
            >
              <View style={styles.centerOrbWrapper}>
                <CenterHologramAiBadge isFocused={isFocused} />
              </View>

              <Text
                style={[
                  styles.tabLabel,
                  styles.centerTabLabel,
                  isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            onLongPress={onLongPress}
            activeOpacity={0.7}
            style={styles.tabItem}
          >
            <View style={[styles.pillContainer, isFocused && styles.pillActive]}>
              {getTabIcon(route.name, isFocused)}
              <Text
                style={[
                  styles.tabLabel,
                  isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: colors.bg.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: 6,
    paddingHorizontal: 4,
    overflow: 'visible',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderRadius: 18,
    minWidth: 52,
  },
  pillActive: {
    backgroundColor: colors.primary.light,
  },
  tabLabel: {
    fontSize: 10.5,
    marginTop: 3,
  },
  tabLabelActive: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.weights.bold,
  },
  tabLabelInactive: {
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },

  // Sleek Floating Hologram AI Tab
  centerTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    paddingBottom: 4,
    zIndex: 10,
  },
  centerOrbWrapper: {
    position: 'absolute',
    top: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOrbShell: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  centerOrbShellActive: {
    shadowColor: colors.primary.DEFAULT,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  centerTabLabel: {
    marginTop: 28,
    fontSize: 11,
  },
});

export default CustomTabBar;
