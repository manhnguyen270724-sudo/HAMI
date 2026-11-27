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
  ArrowLeft,
  Calendar,
  Sparkles,
  DollarSign,
  Plus,
  X,
  TrendingDown,
  Info,
} from 'lucide-react-native';
import { colors, shadows, radius, spacing, typography } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useFinance } from '../../src/context/FinanceContext';

export default function SpecialEventScreen() {
  const router = useRouter();
  const { addSpecialEvent } = useFinance();

  const [title, setTitle] = useState('Khai trường');
  const [date, setDate] = useState('20/11/2026');
  const [budget, setBudget] = useState('2.000.000');
  const [tags, setTags] = useState(['Sách vở', 'Quần áo', 'Học phí']);
  const [newTagInput, setNewTagInput] = useState('');
  const [isYearly, setIsYearly] = useState(true);

  const handleAddTag = () => {
    if (newTagInput.trim()) {
      setTags([...tags, newTagInput.trim()]);
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sự kiện.');
      return;
    }
    const cleanBudget = parseInt(budget.replace(/\D/g, ''), 10) || 2000000;
    addSpecialEvent({
      title,
      date,
      budget: cleanBudget,
      tags,
      impactAmount: 1800000,
      remainingProjected: 5700000,
      isYearly,
    });
    Alert.alert('Thành công', 'Đã cập nhật sự kiện vào kế hoạch dự báo tài chính!', [
      { text: 'OK', onPress: () => router.push('/finance/next-month-forecast') },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={colors.primaryNavy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sự kiện đặc biệt</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <Text style={styles.sectionSubtitle}>
          Khai báo sự kiện giúp HAMI dự báo chính xác dòng tiền và gợi ý phân bổ chi tiêu hợp lý.
        </Text>

        {/* Form Container */}
        <View style={styles.formCard}>
          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tên sự kiện *</Text>
            <View style={styles.inputWrap}>
              <Sparkles size={18} color={colors.primaryOrange} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={title}
                onChangeText={setTitle}
                placeholder="Ví dụ: Sinh nhật bé, Khai trường..."
                placeholderTextColor={colors.neutralGray}
              />
            </View>
          </View>

          {/* Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Ngày diễn ra</Text>
            <View style={styles.inputWrap}>
              <Calendar size={18} color={colors.primaryNavy} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={date}
                onChangeText={setDate}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.neutralGray}
              />
            </View>
          </View>

          {/* Budget */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Ngân sách dự kiến (VNĐ) *</Text>
            <View style={styles.inputWrap}>
              <DollarSign size={18} color={colors.primaryOrange} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={budget}
                onChangeText={setBudget}
                keyboardType="numeric"
                placeholder="2.000.000"
                placeholderTextColor={colors.neutralGray}
              />
              <Text style={styles.currencyBadge}>đ</Text>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Các hạng mục chi tiêu</Text>
            <View style={styles.tagsContainer}>
              {tags.map((tag, idx) => (
                <View key={idx} style={styles.tagItem}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <TouchableOpacity onPress={() => handleRemoveTag(idx)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <X size={14} color={colors.neutralGray} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <View style={styles.addTagRow}>
              <TextInput
                style={styles.addTagInput}
                value={newTagInput}
                onChangeText={setNewTagInput}
                placeholder="Thêm hạng mục..."
                placeholderTextColor={colors.neutralGray}
                onSubmitEditing={handleAddTag}
              />
              <TouchableOpacity style={styles.addTagBtn} onPress={handleAddTag}>
                <Plus size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* AI Impact Forecast Card */}
        <View style={styles.impactCard}>
          <View style={styles.impactTopRow}>
            <Mascot name="working" size={48} />
            <View style={styles.impactTitleWrap}>
              <Text style={styles.impactHeading}>Dự báo tác động tài chính</Text>
              <Text style={styles.impactSub}>Dựa trên số dư dự tính tháng 12</Text>
            </View>
          </View>

          <View style={styles.impactDivider} />

          <View style={styles.impactMetrics}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Chi tháng tới tăng</Text>
              <Text style={styles.metricExpense}>+1,8 triệu</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Dự kiến còn lại</Text>
              <Text style={styles.metricRemaining}>5,7 triệu</Text>
            </View>
          </View>
        </View>

        {/* Yearly Toggle */}
        <View style={styles.toggleCard}>
          <View style={styles.toggleTextWrap}>
            <Text style={styles.toggleTitle}>Ghi nhớ sự kiện hằng năm</Text>
            <Text style={styles.toggleSub}>
              HAMI sẽ nhắc nhở và lên phương án ngân sách trước 1 tháng vào các năm tiếp theo.
            </Text>
          </View>
          <Switch
            value={isYearly}
            onValueChange={setIsYearly}
            trackColor={{ false: '#E2E8F0', true: colors.primaryOrange }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Buttons */}
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Hủy</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Text style={styles.saveBtnText}>Cập nhật dự báo</Text>
          </TouchableOpacity>
        </View>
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
  backButton: {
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
  sectionSubtitle: {
    ...typography.body,
    fontSize: 13,
    color: colors.neutralGray,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    height: 48,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: colors.primaryNavy,
    fontWeight: '600',
  },
  currencyBadge: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.neutralGray,
    marginLeft: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryOrange,
  },
  addTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  addTagInput: {
    flex: 1,
    height: 38,
    backgroundColor: colors.backgroundLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    fontSize: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  addTagBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.primaryOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  impactCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    ...shadows.card,
  },
  impactTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  impactTitleWrap: {
    flex: 1,
  },
  impactHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#166534',
  },
  impactSub: {
    fontSize: 12,
    color: '#15803D',
  },
  impactDivider: {
    height: 1,
    backgroundColor: '#BBF7D0',
    marginVertical: spacing.sm,
  },
  impactMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  metricBox: {
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#BBF7D0',
  },
  metricLabel: {
    fontSize: 12,
    color: '#166534',
    marginBottom: 2,
  },
  metricExpense: {
    fontSize: 16,
    fontWeight: '800',
    color: '#DC2626',
  },
  metricRemaining: {
    fontSize: 16,
    fontWeight: '800',
    color: '#16A34A',
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  toggleTextWrap: {
    flex: 1,
    paddingRight: spacing.md,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryNavy,
    marginBottom: 4,
  },
  toggleSub: {
    fontSize: 12,
    color: colors.neutralGray,
    lineHeight: 16,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.neutralGray,
  },
  saveBtn: {
    flex: 2,
    backgroundColor: colors.primaryOrange,
    paddingVertical: 16,
    borderRadius: radius.xl,
    alignItems: 'center',
    ...shadows.primaryGlow,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
