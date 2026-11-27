import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Tv,
  Coins,
  Target,
  Calendar,
  Wallet,
  Paperclip,
  Sparkles,
  ChevronDown,
  ChevronRight,
} from 'lucide-react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function PurchaseAdviceInputScreen() {
  const router = useRouter();
  const { adviceData, updateAdviceInput } = useAskHami();

  const [productName, setProductName] = useState(adviceData.productName || 'TV 55 inch');
  const [price, setPrice] = useState('15.000.000đ');
  const [purpose, setPurpose] = useState(adviceData.purpose || 'Thay TV phòng khách');
  const [timing, setTiming] = useState(adviceData.timing || 'Tháng này');
  const [installment, setInstallment] = useState(adviceData.installment || false);

  const handleAnalyze = () => {
    updateAdviceInput({
      productName,
      price: 15000000,
      purpose,
      timing,
      installment,
    });
    router.push('/ask-hami/ai-analyzing');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <View style={styles.logoRow}>
          <Text style={styles.logoHami}>HAMI</Text>
          <Text style={styles.logoSub}>Trợ lý AI tiêu dùng cho gia đình Việt</Text>
        </View>
        <TouchableOpacity
          style={styles.bellButton}
          onPress={() => Alert.alert('Thông báo', 'Không có thông báo mới.')}
        >
          <Bell size={22} color={colors.navy[900]} />
          <View style={styles.bellDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Mascot & Title Row */}
        <View style={styles.headerSection}>
          <HamiAiOrb size={48} state="idle" showFace={true} />
          <View style={styles.headerCenter}>
            <Text style={styles.pageTitle}>Mua được không?</Text>
            {/* Orange brush underline */}
            <Svg width={140} height={6} viewBox="0 0 140 6" style={styles.brushSvg}>
              <Path
                d="M2 4 Q 70 1, 138 3"
                stroke={colors.primary.DEFAULT}
                strokeWidth={4}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
            {/* Speech bubble */}
            <View style={styles.speechBubble}>
              <Text style={styles.speechText}>
                Cho mình biết món đồ{'\n'}và giá dự kiến.
              </Text>
            </View>
          </View>
          <View style={styles.mascotBox}>
            <Mascot name="happy" size={72} />
          </View>
        </View>

        {/* Big TV Photo / Illustration Container */}
        <View style={styles.tvPhotoCard}>
          <Svg width="100%" height={190} viewBox="0 0 320 190">
            <Defs>
              <SvgLinearGradient id="wallBg" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#FAF7F2" />
                <Stop offset="100%" stopColor="#EFE8DD" />
              </SvgLinearGradient>
              <SvgLinearGradient id="screenBg" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#38BDF8" />
                <Stop offset="40%" stopColor="#818CF8" />
                <Stop offset="100%" stopColor="#F97316" />
              </SvgLinearGradient>
              <SvgLinearGradient id="consoleWood" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#D8B48E" />
                <Stop offset="100%" stopColor="#B98B58" />
              </SvgLinearGradient>
            </Defs>

            {/* Living room wall & console */}
            <Rect width={320} height={190} fill="url(#wallBg)" />
            <Rect x="0" y="145" width="320" height="45" fill="url(#consoleWood)" />

            {/* Plant on left */}
            <Rect x="20" y="105" width="30" height="40" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} />
            <Circle cx="35" cy="90" r="14" fill="#22C55E" />
            <Circle cx="25" cy="80" r="10" fill="#16A34A" />
            <Circle cx="45" cy="80" r="10" fill="#4ADE80" />

            {/* Shelf on right with lamp */}
            <Rect x="270" y="20" width="45" height="125" rx="3" fill="#D3A573" />
            <Circle cx="292" cy="115" r="12" fill="#FEF08A" />

            {/* TV Screen 55 inch */}
            <Rect x="75" y="28" width="170" height="105" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <Rect x="80" y="33" width="160" height="95" rx="4" fill="url(#screenBg)" />

            {/* TV Stand Legs */}
            <Rect x="100" y="133" width="6" height="14" rx="2" fill="#0F172A" />
            <Rect x="214" y="133" width="6" height="14" rx="2" fill="#0F172A" />

            {/* Mountains on TV screen */}
            <Path d="M 80 105 L 110 65 L 140 100 L 170 55 L 210 110 L 240 85 L 240 128 L 80 128 Z" fill="#0369A1" opacity="0.8" />
            <Path d="M 120 115 L 150 85 L 190 128 L 120 128 Z" fill="#F97316" opacity="0.6" />

            {/* 55" Badge */}
            <Rect x="205" y="38" width="30" height="18" rx="4" fill="rgba(15, 23, 42, 0.6)" />
          </Svg>
          <View style={styles.tvBadgeContainer}>
            <Text style={styles.tvBadgeText}>55"</Text>
          </View>
        </View>

        {/* Input Form Card */}
        <View style={styles.formCard}>
          {/* Row 1: Sản phẩm */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Tv size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Sản phẩm</Text>
            </View>
            <TouchableOpacity style={styles.dropdownBox} activeOpacity={0.7}>
              <Text style={styles.dropdownText}>{productName}</Text>
              <ChevronDown size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Row 2: Giá */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Coins size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Giá</Text>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.textInput}
                value={price}
                onChangeText={setPrice}
                placeholder="15.000.000đ"
              />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 3: Mục đích */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Target size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Mục đích</Text>
            </View>
            <TouchableOpacity style={styles.dropdownBox} activeOpacity={0.7}>
              <Text style={styles.dropdownText}>{purpose}</Text>
              <ChevronDown size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Row 4: Thời điểm muốn mua */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Calendar size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Thời điểm muốn mua</Text>
            </View>
            <TouchableOpacity style={styles.dropdownBox} activeOpacity={0.7}>
              <Text style={styles.dropdownText}>{timing}</Text>
              <ChevronDown size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Row 5: Xem phương án trả góp */}
          <View style={styles.formRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F2FA' }]}>
                <Wallet size={18} color="#2A6B9C" />
              </View>
              <Text style={styles.rowLabel}>Xem phương án trả góp</Text>
            </View>
            <Switch
              value={installment}
              onValueChange={setInstallment}
              trackColor={{ false: '#CBD5E1', true: colors.primary.DEFAULT }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          {/* Row 6: Chụp sản phẩm hoặc nhập link */}
          <TouchableOpacity
            style={styles.linkRow}
            onPress={() =>
              Alert.alert('Chụp ảnh / Nhập link', 'Bạn có thể tải ảnh hóa đơn hoặc link Shopee/Lazada.')
            }
            activeOpacity={0.7}
          >
            <View style={styles.rowLeft}>
              <Paperclip size={18} color="#0284C7" />
              <Text style={styles.linkTextUnderline}>
                Chụp sản phẩm hoặc nhập link
              </Text>
            </View>
            <ChevronRight size={18} color="#0284C7" />
          </TouchableOpacity>
        </View>

        {/* Primary Action Button */}
        <TouchableOpacity
          style={styles.analyzeBtn}
          onPress={handleAnalyze}
          activeOpacity={0.85}
        >
          <Sparkles size={20} color="#FFFFFF" />
          <Text style={styles.analyzeBtnText}>Nhờ HAMI phân tích</Text>
        </TouchableOpacity>

        {/* AI Reassurance Card */}
        <View style={styles.reassuranceCard}>
          <HamiAiOrb size={40} state="idle" showFace={true} />
          <View style={styles.reassuranceDivider} />
          <Text style={styles.reassuranceText}>
            HAMI sẽ kiểm tra ngân sách, khoản thiết yếu và đồ đang có.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  logoRow: {
    flexDirection: 'column',
  },
  logoHami: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: -2,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.navy[900],
  },
  brushSvg: {
    marginTop: 2,
    marginBottom: 6,
  },
  speechBubble: {
    backgroundColor: '#EDF5FB',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#D4E8F8',
  },
  speechText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
    textAlign: 'center',
    lineHeight: 16,
  },
  mascotBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tvPhotoCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    marginBottom: spacing.md,
    position: 'relative',
    ...shadows.sm,
  },
  tvBadgeContainer: {
    position: 'absolute',
    top: 38,
    right: 85,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tvBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  dropdownBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
    minWidth: 140,
    justifyContent: 'space-between',
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
  },
  inputBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 140,
  },
  textInput: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy[900],
    paddingVertical: 0,
    textAlign: 'right',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  linkTextUnderline: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0284C7',
    textDecorationLine: 'underline',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primary.DEFAULT,
    marginBottom: spacing.md,
    ...shadows.primaryGlow,
  },
  analyzeBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  reassuranceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#D4E8F8',
    gap: spacing.md,
  },
  reassuranceDivider: {
    width: 2,
    height: 32,
    backgroundColor: '#BAE6FD',
  },
  reassuranceText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
    lineHeight: 18,
  },
});
