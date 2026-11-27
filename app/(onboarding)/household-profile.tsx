import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Users,
  Home,
  Layers,
  MapPin,
  LayoutGrid,
  Building,
  Building2,
  ChevronDown,
  Minus,
  Plus,
  X,
  Check,
  Search,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, typography, spacing, radius } from '../../src/theme/tokens';
import { HamiButton } from '../../src/components/common/HamiButton';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { useHousehold, HouseType } from '../../src/context/HouseholdContext';

const VIETNAM_CITIES = [
  'Đà Nẵng',
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Hải Phòng',
  'Cần Thơ',
  'Bình Dương',
  'Đồng Nai',
  'Quảng Nam',
  'Thừa Thiên Huế',
  'Khánh Hòa (Nha Trang)',
  'Bà Rịa - Vũng Tàu',
  'Lâm Đồng (Đà Lạt)',
  'Bắc Ninh',
  'Quảng Ninh',
  'Nghệ An',
  'Thanh Hóa',
  'Kiên Giang (Phú Quốc)',
  'Bình Định (Quy Nhơn)',
];

const COMMON_AREA_SUGGESTIONS = [
  'Ban công',
  'Sân thượng',
  'Kho đồ',
  'Phòng thờ',
  'Gara xe',
  'Sân vườn',
  'Phòng làm việc',
  'Phòng em bé',
  'Phòng giặt phơi',
];

export default function HouseholdProfileScreen() {
  const router = useRouter();
  const {
    familyName,
    setFamilyName,
    houseType,
    setHouseType,
    floors,
    setFloors,
    location,
    setLocation,
    areas,
    addArea,
    removeArea,
  } = useHousehold();

  // Modals state
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [searchCityQuery, setSearchCityQuery] = useState('');

  const [showAreaModal, setShowAreaModal] = useState(false);
  const [customAreaInput, setCustomAreaInput] = useState('');

  const filteredCities = VIETNAM_CITIES.filter((city) =>
    city.toLowerCase().includes(searchCityQuery.toLowerCase())
  );

  const handleSelectCity = (city: string) => {
    setLocation(city);
    setShowLocationModal(false);
    setSearchCityQuery('');
  };

  const handleAddCustomArea = () => {
    if (customAreaInput.trim()) {
      addArea(customAreaInput.trim());
      setCustomAreaInput('');
      setShowAreaModal(false);
    }
  };

  const handleAddSuggestedArea = (area: string) => {
    addArea(area);
    setShowAreaModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color={colors.navy[900]} strokeWidth={2.5} />
        </TouchableOpacity>

        <View style={styles.stepIndicatorContainer}>
          <Text style={styles.stepText}>Bước 2/4</Text>
          <View style={styles.progressBarRow}>
            <View style={[styles.progressSegment, styles.progressActive]} />
            <View style={[styles.progressSegment, styles.progressActive]} />
            <View style={styles.progressSegment} />
            <View style={styles.progressSegment} />
          </View>
        </View>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Hồ sơ ngôi nhà</Text>
          <View style={styles.orangeUnderline}>
            <Svg width={90} height={8} viewBox="0 0 90 8">
              <Path
                d="M 4 4 Q 45 8 86 4"
                stroke={colors.primary.DEFAULT}
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
        </View>

        {/* Mascot + Speech Bubble */}
        <View style={styles.mascotBubbleRow}>
          <Mascot name="happy" size={90} />
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>
              Thông tin này giúp mình nhắc việc chính xác hơn.
            </Text>
          </View>
        </View>

        {/* Form Container Card */}
        <View style={styles.formContainer}>
          {/* Field 1: Tên gia đình */}
          <View style={styles.formItem}>
            <View style={styles.fieldHeader}>
              <View style={styles.fieldIconBox}>
                <Users size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
              <Text style={styles.fieldLabel}>Tên gia đình</Text>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                value={familyName}
                onChangeText={setFamilyName}
                style={styles.textInput}
                placeholder="Ví dụ: Nhà Tuấn, Nhà Minh..."
                placeholderTextColor={colors.text.muted}
              />
            </View>
          </View>

          {/* Field 2: Loại nhà */}
          <View style={styles.formItem}>
            <View style={styles.fieldHeader}>
              <View style={styles.fieldIconBox}>
                <Home size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
              <Text style={styles.fieldLabel}>Loại nhà</Text>
            </View>
            <View style={styles.pillRow}>
              {(['apartment', 'townhouse', 'villa'] as HouseType[]).map((type) => {
                const isActive = houseType === type;
                const label =
                  type === 'apartment'
                    ? 'Căn hộ'
                    : type === 'townhouse'
                    ? 'Nhà phố'
                    : 'Nhà riêng';
                const IconComp =
                  type === 'apartment' ? Building : type === 'townhouse' ? Building2 : Home;

                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setHouseType(type)}
                    activeOpacity={0.8}
                    style={[styles.typePill, isActive && styles.typePillActive]}
                  >
                    <IconComp
                      size={16}
                      color={isActive ? '#FFFFFF' : colors.navy[900]}
                    />
                    <Text
                      style={[
                        styles.typePillText,
                        isActive && styles.typePillTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Field 3: Số tầng */}
          <View style={styles.formItem}>
            <View style={styles.counterRow}>
              <View style={styles.fieldHeader}>
                <View style={styles.fieldIconBox}>
                  <Layers size={20} color={colors.navy[900]} strokeWidth={2} />
                </View>
                <Text style={styles.fieldLabel}>Số tầng</Text>
              </View>

              <View style={styles.counterBox}>
                <TouchableOpacity
                  onPress={() => setFloors(Math.max(1, floors - 1))}
                  style={styles.counterButton}
                >
                  <Minus size={18} color={colors.navy[900]} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{floors}</Text>
                <TouchableOpacity
                  onPress={() => setFloors(floors + 1)}
                  style={styles.counterButton}
                >
                  <Plus size={18} color={colors.navy[900]} strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Field 4: Địa điểm (Interactive Modal Picker) */}
          <View style={styles.formItem}>
            <View style={styles.fieldHeader}>
              <View style={styles.fieldIconBox}>
                <MapPin size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
              <Text style={styles.fieldLabel}>Địa điểm</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowLocationModal(true)}
              style={styles.selectBox}
            >
              <Text style={styles.selectText}>{location}</Text>
              <ChevronDown size={20} color={colors.navy[900]} />
            </TouchableOpacity>
          </View>

          {/* Field 5: Các khu vực (Interactive Custom Add & Remove) */}
          <View style={styles.formItem}>
            <View style={styles.fieldHeader}>
              <View style={styles.fieldIconBox}>
                <LayoutGrid size={20} color={colors.navy[900]} strokeWidth={2} />
              </View>
              <Text style={styles.fieldLabel}>
                Các khu vực <Text style={styles.optionalText}>(Tùy chọn)</Text>
              </Text>
            </View>
            <View style={styles.tagsContainer}>
              {areas.map((area) => (
                <View key={area} style={styles.areaTag}>
                  <Text style={styles.areaTagText}>{area}</Text>
                  <TouchableOpacity
                    onPress={() => removeArea(area)}
                    style={styles.tagCloseBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <X size={14} color={colors.navy[900]} strokeWidth={2.5} />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                onPress={() => setShowAreaModal(true)}
                style={styles.addAreaBtn}
                activeOpacity={0.8}
              >
                <Plus size={16} color={colors.primary.DEFAULT} strokeWidth={2.5} />
                <Text style={styles.addAreaText}>Thêm khu vực</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer button */}
        <View style={styles.footerSection}>
          <HamiButton
            title="Lưu và tiếp tục"
            size="lg"
            variant="primary"
            onPress={() => router.push('/(onboarding)/invite-roles')}
          />
        </View>
      </ScrollView>

      {/* --- MODAL 1: CHỌN ĐỊA ĐIỂM (TỈNH/THÀNH PHỐ) --- */}
      <Modal
        visible={showLocationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn tỉnh / thành phố</Text>
              <TouchableOpacity
                onPress={() => setShowLocationModal(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={colors.navy[900]} />
              </TouchableOpacity>
            </View>

            {/* Search City Input */}
            <View style={styles.searchBox}>
              <Search size={18} color={colors.text.secondary} />
              <TextInput
                value={searchCityQuery}
                onChangeText={setSearchCityQuery}
                placeholder="Tìm tỉnh, thành phố..."
                placeholderTextColor={colors.text.muted}
                style={styles.searchInput}
              />
              {Boolean(searchCityQuery) && (
                <TouchableOpacity onPress={() => setSearchCityQuery('')}>
                  <X size={16} color={colors.text.secondary} />
                </TouchableOpacity>
              )}
            </View>

            {/* List Cities */}
            <FlatList
              data={filteredCities}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const isSelected = item === location;
                return (
                  <TouchableOpacity
                    style={[styles.cityRow, isSelected && styles.cityRowSelected]}
                    onPress={() => handleSelectCity(item)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.cityText,
                        isSelected && styles.cityTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Check size={18} color={colors.primary.DEFAULT} strokeWidth={3} />
                    )}
                  </TouchableOpacity>
                );
              }}
              style={styles.cityList}
            />
          </View>
        </View>
      </Modal>

      {/* --- MODAL 2: THÊM KHU VỰC TÙY Ý --- */}
      <Modal
        visible={showAreaModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAreaModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thêm khu vực trong nhà</Text>
              <TouchableOpacity
                onPress={() => setShowAreaModal(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={colors.navy[900]} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputModalSubtitle}>
              Tự nhập tên khu vực hoặc chọn nhanh từ danh sách gợi ý:
            </Text>

            {/* Custom Input */}
            <View style={styles.customAreaRow}>
              <TextInput
                value={customAreaInput}
                onChangeText={setCustomAreaInput}
                placeholder="Ví dụ: Sân thượng, Ban công..."
                placeholderTextColor={colors.text.muted}
                style={styles.customAreaInput}
                autoFocus
              />
              <TouchableOpacity
                onPress={handleAddCustomArea}
                style={[
                  styles.addCustomBtn,
                  !customAreaInput.trim() && styles.btnDisabled,
                ]}
                disabled={!customAreaInput.trim()}
              >
                <Text style={styles.addCustomBtnText}>Thêm</Text>
              </TouchableOpacity>
            </View>

            {/* Quick Suggestions */}
            <Text style={styles.suggestionTitle}>Gợi ý phổ biến:</Text>
            <View style={styles.suggestionChips}>
              {COMMON_AREA_SUGGESTIONS.filter((s) => !areas.includes(s)).map(
                (suggestion) => (
                  <TouchableOpacity
                    key={suggestion}
                    onPress={() => handleAddSuggestedArea(suggestion)}
                    style={styles.suggestionChip}
                    activeOpacity={0.8}
                  >
                    <Plus size={14} color={colors.primary.DEFAULT} strokeWidth={2.5} />
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIndicatorContainer: {
    alignItems: 'center',
  },
  stepText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    marginBottom: 6,
  },
  progressBarRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressSegment: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DCEBFA',
  },
  progressActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  headerPlaceholder: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 32,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 4,
  },
  title: {
    fontSize: 27,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  orangeUnderline: {
    marginTop: -4,
    marginBottom: 10,
  },
  mascotBubbleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    gap: 12,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: '#EBF4FD',
    borderRadius: 18,
    borderTopLeftRadius: 4,
    padding: 14,
  },
  speechText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
    lineHeight: 20,
  },
  formContainer: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.card,
    padding: 16,
    gap: 16,
    marginVertical: 12,
  },
  formItem: {
    gap: 8,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fieldIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F3F8FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fieldLabel: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  optionalText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.regular,
    color: colors.text.secondary,
  },
  inputBox: {
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 48,
    justifyContent: 'center',
  },
  textInput: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 16,
  },
  typePillActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  typePillText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  typePillTextActive: {
    color: '#FFFFFF',
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 16,
    paddingHorizontal: 8,
    height: 44,
    gap: 16,
  },
  counterButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    minWidth: 20,
    textAlign: 'center',
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 48,
  },
  selectText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  areaTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EBF4FD',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  areaTagText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
  tagCloseBtn: {
    padding: 2,
  },
  addAreaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
    borderRadius: 14,
    borderStyle: 'dashed',
  },
  addAreaText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary.DEFAULT,
  },
  footerSection: {
    width: '100%',
    marginTop: 8,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.bg.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.heavy,
    color: colors.navy[900],
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F5F9FD',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2EDF7',
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.navy[900],
  },
  cityList: {
    maxHeight: 320,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5FA',
  },
  cityRowSelected: {
    backgroundColor: '#FFF7EE',
    borderRadius: 12,
  },
  cityText: {
    fontSize: typography.sizes.base,
    color: colors.navy[900],
    fontWeight: typography.weights.medium,
  },
  cityTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.weights.bold,
  },
  inputModalSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: 14,
  },
  customAreaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  customAreaInput: {
    flex: 1,
    backgroundColor: '#F5F9FD',
    borderWidth: 1,
    borderColor: '#DCEBF8',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
  addCustomBtn: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCustomBtnText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  suggestionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.navy[900],
    marginBottom: 10,
  },
  suggestionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF5EA',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  suggestionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.navy[900],
  },
});
