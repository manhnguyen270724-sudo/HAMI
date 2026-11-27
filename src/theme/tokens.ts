/**
 * HAMI Design System Tokens
 * Trích xuất chuẩn xác 100% từ hệ thống UI Mockup HAMI
 */

export const colors = {
  // Thương hiệu HAMI (Cam năng động, ấm áp)
  primary: {
    DEFAULT: '#FF7A1A',
    dark: '#E8680E',
    light: '#FFF2E5',
    subtle: '#FFF8F2',
    border: '#FED7AA',
    alpha15: 'rgba(255, 122, 26, 0.15)',
    alpha30: 'rgba(255, 122, 26, 0.3)',
  },

  // Màu phụ trợ (Navy gia đình tin cậy, vững chãi)
  navy: {
    950: '#0A1B2C',
    900: '#0F2942',
    800: '#163A5F',
    700: '#1E4E7A',
    600: '#2A639B',
    500: '#3D7DBE',
    100: '#E9F1F8',
    50: '#F4F8FC',
  },

  // Nền & Khung
  bg: {
    canvas: '#FAF9F6', // Nền canvas off-white dịu mắt
    surface: '#FFFFFF', // Nền Card, BottomSheet trắng tinh
    surfaceAlt: '#F5F9FD', // Nền card nhạt viền xanh nhẹ
    cardDark: '#0F2942', // Nền thẻ tài chính gradient
    cardDarkEnd: '#163A5F',
  },

  // Đường viền
  border: {
    light: '#E2EDF7', // Viền xanh pastel đặc trưng của HAMI
    subtle: '#EDF3F9',
    strong: '#CBDCEE',
    active: '#FF7A1A',
  },

  // Văn bản
  text: {
    primary: '#0F2942', // Chữ chính navy đậm
    secondary: '#5A6E85', // Chữ mô tả phụ
    muted: '#94A3B8', // Placeholder / chữ mờ
    inverse: '#FFFFFF', // Chữ trắng trên nền đậm
    brand: '#FF7A1A', // Chữ cam nhấn
    success: '#16A34A',
    danger: '#DC2626',
    warning: '#D97706',
  },

  // Trạng thái ngữ nghĩa (Semantic Status)
  status: {
    success: '#16A34A',
    successLight: '#EAF7EE',
    successBorder: '#B8ECC7',

    warning: '#D97706',
    warningLight: '#FEF9E7',
    warningBorder: '#FDE68A',

    danger: '#EF4444',
    dangerLight: '#FEE2E2',
    dangerBorder: '#FECACA',

    info: '#1E6FD9',
    infoLight: '#EBF4FF',
    infoBorder: '#BFDBFE',

    purple: '#7C3AED',
    purpleLight: '#F3E8FF',
  },

  // Màu chuyên biệt cho Quả cầu AI Hologram (HAMI AI Orb)
  orb: {
    deepCore: '#0A1B2C',
    navyMid: '#163A5F',
    indigoGlow: '#1E4E7A',
    radiantAmber: '#FF7A1A',
    warmSun: '#FF9800',
    pureLight: '#FFFFFF',
    creamWave: '#FFF3E0',
    outerAura: 'rgba(255, 122, 26, 0.28)',
    shadowBlue: 'rgba(15, 41, 66, 0.35)',
  },

  // Shorthand aliases for convenience across screens
  primaryOrange: '#FF7A1A',
  primaryNavy: '#0F2942',
  backgroundCanvas: '#FAF9F6',
  backgroundLight: '#F5F9FD',
  borderLight: '#E2EDF7',
  neutralGray: '#5A6E85',
} as const;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
} as const;

export const radius = {
  none: 0,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  card: 22,
  full: 9999,
} as const;

export const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '700' as const, lineHeight: 24 },
  h4: { fontSize: 16, fontWeight: '700' as const, lineHeight: 22 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
} as const;

export const shadows = {
  sm: {
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  subtle: {
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  floating: {
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  primaryGlow: {
    shadowColor: '#FF7A1A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 5,
  },
  orbGlow: {
    shadowColor: '#FF7A1A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;
