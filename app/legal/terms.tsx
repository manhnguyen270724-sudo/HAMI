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
import { ArrowLeft, Shield, FileText, CheckCircle2 } from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';

export default function TermsOfServiceScreen() {
  const router = useRouter();

  const sections = [
    {
      title: '1. Giới thiệu về ứng dụng HAMI',
      content:
        'HAMI là nền tảng trợ lý thông minh dành riêng cho gia đình Việt Nam, hỗ trợ quản lý kho thực phẩm, tài sản thiết bị gia dụng và kế hoạch tài chính - mục tiêu chung của các thành viên trong gia đình.',
    },
    {
      title: '2. Tài khoản và Thành viên gia đình',
      content:
        'Người tạo hồ sơ nhà (Chủ hộ) có toàn quyền phân quyền cho các thành viên (Bố/Mẹ, Con cái, Người giúp việc). Mỗi thành viên có trách nhiệm bảo mật thông tin đăng nhập của mình. Bất kỳ hành vi thêm hóa đơn, điều chỉnh số dư hay xóa tài sản đều được ghi nhận lịch sử minh bạch.',
    },
    {
      title: '3. Quyền sở hữu dữ liệu gia đình',
      content:
        'Toàn bộ hình ảnh hóa đơn, dữ liệu kho thực phẩm, danh mục tài sản và thông tin thu chi là tài sản thuộc quyền sở hữu tuyệt đối của gia đình bạn. HAMI cam kết không bao giờ bán, cho thuê hoặc chuyển nhượng dữ liệu này cho bất kỳ bên thứ ba nào vì mục đích thương mại.',
    },
    {
      title: '4. Đăng ký gói cước & Thanh toán',
      content:
        'Các gói nâng cao (HAMI Pro, Gói Hộ gia đình) được thanh toán an toàn trực tiếp qua hệ thống Apple App Store hoặc Google Play Store. HAMI hoàn toàn không thu thập và không lưu trữ thông tin thẻ ngân hàng hay số CVV của bạn. Bạn có thể hủy gia hạn bất kỳ lúc nào tại mục Quản lý đăng ký.',
    },
    {
      title: '5. Tính chất tư vấn của HAMI AI',
      content:
        'Các đề xuất từ HAMI (như "Nên thay máy mới hay sửa", "Nên hoãn mua TV", "Kịch bản tiết kiệm") được sinh ra bởi thuật toán phân tích dữ liệu kho nhà và dòng tiền. Đây là các khuyến nghị mang tính tham khảo giúp gia đình đưa ra quyết định tiêu dùng thông minh nhất.',
    },
    {
      title: '6. Quyền xóa dữ liệu (Right to be Forgotten)',
      content:
        'Chủ hộ có quyền xuất toàn bộ dữ liệu hoặc yêu cầu xóa vĩnh viễn hồ sơ nhà và toàn bộ dữ liệu liên quan khỏi hệ thống máy chủ của HAMI bất kỳ lúc nào.',
    },
    {
      title: '7. Liên hệ hỗ trợ',
      content:
        'Mọi câu hỏi hoặc yêu cầu hỗ trợ về điều khoản sử dụng, vui lòng liên hệ đội ngũ HAMI qua email hotro@hami.app hoặc đường dây nóng 1900 8888.',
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
        <Text style={styles.headerTitle}>Điều khoản dịch vụ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner */}
        <View style={styles.bannerCard}>
          <FileText size={28} color={colors.primaryOrange} />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerTitle}>Điều khoản minh bạch & Rõ ràng</Text>
            <Text style={styles.bannerDate}>Cập nhật lần cuối: Ngày 20/11/2026</Text>
          </View>
        </View>

        {/* Sections */}
        <View style={styles.sectionsContainer}>
          {sections.map((sec, idx) => (
            <View key={idx} style={styles.sectionItem}>
              <Text style={styles.sectionHeading}>{sec.title}</Text>
              <Text style={styles.sectionBody}>{sec.content}</Text>
            </View>
          ))}
        </View>

        {/* Mascot Trust Card */}
        <View style={styles.trustCard}>
          <Mascot name="confident" size={56} />
          <View style={styles.trustContent}>
            <Text style={styles.trustTitle}>Cam kết từ HAMI</Text>
            <Text style={styles.trustText}>
              Bảo vệ quyền lợi và sự riêng tư của gia đình bạn luôn là ưu tiên cao nhất của chúng tôi.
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
          <Text style={styles.confirmBtnText}>Tôi đã hiểu và đồng ý</Text>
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
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: spacing.md,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 2,
  },
  bannerDate: {
    fontSize: 12,
    color: colors.neutralGray,
  },
  sectionsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: spacing.lg,
  },
  sectionItem: {
    gap: 4,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    lineHeight: 20,
  },
  sectionBody: {
    fontSize: 13,
    color: colors.neutralGray,
    lineHeight: 20,
  },
  trustCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  trustContent: {
    flex: 1,
  },
  trustTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0369A1',
    marginBottom: 2,
  },
  trustText: {
    fontSize: 12,
    color: '#0284C7',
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
