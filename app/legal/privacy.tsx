import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  EyeOff,
  CreditCard,
  Trash2,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  const privacyPillars = [
    {
      title: 'Không bán dữ liệu',
      desc: 'Dữ liệu mua sắm, kho thực phẩm và tài chính của gia đình bạn sẽ KHÔNG BAO GIỜ bị bán cho các bên quảng cáo hoặc môi giới dữ liệu.',
      icon: EyeOff,
      color: '#16A34A',
    },
    {
      title: 'Mã hóa chuẩn cao cấp',
      desc: 'Mọi thông tin cá nhân, hình ảnh hóa đơn và sổ thu chi đều được mã hóa bảo mật chuẩn AES-256 trong quá trình truyền tải và lưu trữ.',
      icon: Lock,
      color: '#3B82F6',
    },
    {
      title: 'An toàn thanh toán',
      desc: 'HAMI tuyệt đối không lưu trữ thông tin thẻ tín dụng hay tài khoản ngân hàng của bạn. Toàn bộ thanh toán do Apple/Google xử lý.',
      icon: CreditCard,
      color: colors.primaryOrange,
    },
    {
      title: 'Quyền tự chủ dữ liệu',
      desc: 'Bạn có toàn quyền tải về bản sao lưu dữ liệu gia đình hoặc yêu cầu xóa vĩnh viễn hồ sơ bất cứ khi nào bạn muốn.',
      icon: Trash2,
      color: '#8B5CF6',
    },
  ];

  const faqs = [
    {
      q: 'HAMI làm gì với ảnh chụp hóa đơn?',
      a: 'Ảnh chụp hóa đơn chỉ được AI xử lý tức thời để bóc tách tên thực phẩm, số lượng và giá tiền nhằm tự động cập nhật vào kho nhà và sổ chi tiêu, sau đó được lưu trữ an toàn chỉ cho gia đình bạn xem.',
    },
    {
      q: 'Ai có quyền xem thông tin tài chính của nhà tôi?',
      a: 'Chỉ các thành viên được Chủ hộ gửi mã mời tham gia vào gia đình mới có thể xem được dữ liệu, tùy theo phân quyền vai trò (Bố/Mẹ, Con cái, Người giúp việc).',
    },
    {
      q: 'HAMI có chia sẻ dữ liệu với nhãn hàng không?',
      a: 'Không. HAMI hoạt động theo mô hình đăng ký dịch vụ (Subscription) thuần túy vì lợi ích người tiêu dùng, không hoạt động theo mô hình khai thác quảng cáo.',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chính sách bảo mật</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Shield Banner */}
        <View style={styles.shieldBanner}>
          <View style={styles.shieldIconBox}>
            <ShieldCheck size={32} color="#16A34A" />
          </View>
          <View style={styles.shieldContent}>
            <Text style={styles.shieldTitle}>Bảo mật là nền tảng của HAMI</Text>
            <Text style={styles.shieldSub}>
              Chúng tôi bảo vệ không gian sống và sự riêng tư của gia đình bạn như bảo vệ chính ngôi nhà của mình.
            </Text>
          </View>
        </View>

        {/* 4 Pillars */}
        <Text style={styles.sectionHeading}>4 cam kết bảo mật bất biến</Text>
        <View style={styles.pillarsList}>
          {privacyPillars.map((p, idx) => {
            const IconComp = p.icon;
            return (
              <View key={idx} style={styles.pillarCard}>
                <View style={[styles.pillarIconBox, { backgroundColor: `${p.color}15` }]}>
                  <IconComp size={22} color={p.color} />
                </View>
                <View style={styles.pillarTextWrap}>
                  <Text style={styles.pillarTitle}>{p.title}</Text>
                  <Text style={styles.pillarDesc}>{p.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* FAQs */}
        <Text style={styles.sectionHeading}>Câu hỏi thường gặp về bảo mật</Text>
        <View style={styles.faqsCard}>
          {faqs.map((faq, idx) => (
            <View key={idx} style={styles.faqItem}>
              <View style={styles.faqQuestionRow}>
                <HelpCircle size={16} color={colors.primaryOrange} />
                <Text style={styles.faqQuestion}>{faq.q}</Text>
              </View>
              <Text style={styles.faqAnswer}>{faq.a}</Text>
              {idx < faqs.length - 1 && <View style={styles.faqDivider} />}
            </View>
          ))}
        </View>

        {/* Mascot Trust */}
        <View style={styles.mascotCard}>
          <Mascot name="peace-of-mind" size={60} />
          <View style={styles.mascotContent}>
            <Text style={styles.mascotTitle}>Bạn hoàn toàn kiểm soát</Text>
            <Text style={styles.mascotText}>
              Dữ liệu của gia đình, quyền quyết định thuộc về gia đình. HAMI luôn đồng hành với sự minh bạch tuyệt đối.
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <CheckCircle2 size={20} color="#FFFFFF" />
          <Text style={styles.confirmBtnText}>Tôi đã hiểu chính sách</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundCanvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.h3,
    color: colors.primaryNavy,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  shieldBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    gap: spacing.md,
  },
  shieldIconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldContent: {
    flex: 1,
  },
  shieldTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 2,
  },
  shieldSub: {
    fontSize: 12,
    color: '#15803D',
    lineHeight: 16,
  },
  sectionHeading: {
    ...typography.h4,
    color: colors.primaryNavy,
    marginBottom: spacing.md,
  },
  pillarsList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  pillarCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: spacing.md,
  },
  pillarIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarTextWrap: {
    flex: 1,
  },
  pillarTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 4,
  },
  pillarDesc: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 17,
  },
  faqsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  faqItem: {
    paddingVertical: spacing.xs,
  },
  faqQuestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  faqQuestion: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
    flex: 1,
  },
  faqAnswer: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 18,
    paddingLeft: 22,
  },
  faqDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  mascotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  mascotContent: {
    flex: 1,
  },
  mascotTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  mascotText: {
    fontSize: 12,
    color: '#9A3412',
    lineHeight: 16,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    gap: 8,
    ...shadows.primaryGlow,
  },
  confirmBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
