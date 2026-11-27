import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Home,
  Package,
  Coins,
  Users,
  Sparkles,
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
      case 'ask-hami':
        return <Sparkles size={24} color="#FFFFFF" strokeWidth={2.4} />;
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
              {/* Outer white halo ring */}
              <View style={[styles.centerHalo, isFocused && styles.centerHaloActive]}>
                <LinearGradient
                  colors={
                    isFocused
                      ? ['#FFA043', '#FF7A1A', '#E8680E']
                      : ['#FFAF66', '#FF7A1A']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.centerGradientCircle}
                >
                  <View style={styles.centerIconWrap}>
                    <Sparkles size={24} color="#FFFFFF" strokeWidth={2.5} />
                  </View>
                </LinearGradient>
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
    borderTopWidth: 1.5,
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
    paddingHorizontal: 8,
    borderRadius: 20,
    minWidth: 58,
  },
  pillActive: {
    backgroundColor: colors.primary.light,
  },
  tabLabel: {
    fontSize: 11,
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

  // Floating Center Tab (Hỏi HAMI)
  centerTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
    top: -18, // Lifts the button up above the tab bar top border
    zIndex: 10,
  },
  centerHalo: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF',
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary.DEFAULT,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },
  centerHaloActive: {
    shadowOpacity: 0.65,
    shadowRadius: 14,
    elevation: 12,
  },
  centerGradientCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTabLabel: {
    marginTop: 4,
    fontSize: 11,
  },
});

export default CustomTabBar;
