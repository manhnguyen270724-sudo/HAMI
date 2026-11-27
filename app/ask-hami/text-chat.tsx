import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  History,
  Mic,
  Send,
  User,
  Package,
  Calendar,
  ChevronRight,
} from 'lucide-react-native';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { Mascot } from '../../src/components/mascot/MascotRegistry';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function TextChatScreen() {
  const router = useRouter();
  const { messages, sendMessage } = useAskHami();

  const [inputVal, setInputVal] = useState('');
  const scrollRef = useRef<any>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSend = () => {
    if (!inputVal.trim()) return;
    sendMessage(inputVal);
    setInputVal('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={colors.navy[900]} />
        </TouchableOpacity>

        <View style={styles.headerTitleRow}>
          <Mascot name="happy" size={38} />
          <Text style={styles.headerTitle}>Hỏi HAMI</Text>
        </View>

        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => {}}
          activeOpacity={0.7}
        >
          <History size={20} color={colors.navy[900]} />
        </TouchableOpacity>
      </View>

      {/* Messages Scroll Area */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <View key={msg.id} style={styles.userMsgWrapper}>
                <View style={styles.userBubble}>
                  <Text style={styles.userMsgText}>{msg.text}</Text>
                </View>
                <View style={styles.userAvatarBox}>
                  <User size={18} color={colors.navy[900]} />
                </View>
              </View>
            );
          }

          return (
            <View key={msg.id} style={styles.hamiMsgCard}>
              <View style={styles.hamiCardTop}>
                <HamiAiOrb size={44} state="speaking" showFace={true} />
                <View style={styles.hamiTextCol}>
                  <Text style={styles.hamiMsgText}>{msg.text}</Text>
                </View>
              </View>

              {/* Tags row */}
              {msg.tags && msg.tags.length > 0 && (
                <View style={styles.tagsRow}>
                  {msg.tags.map((tag, idx) => (
                    <View key={idx} style={styles.tagPill}>
                      {tag.includes('Kho') ? (
                        <Package size={13} color="#0284C7" />
                      ) : (
                        <Calendar size={13} color={colors.primary.DEFAULT} />
                      )}
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Link action */}
              {msg.link && (
                <TouchableOpacity
                  style={styles.linkRow}
                  onPress={() => router.push(msg.link!.route as any)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.linkText}>{msg.link.text}</Text>
                  <ChevronRight size={16} color="#0284C7" />
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Bottom Input Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.bottomBar}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={inputVal}
              onChangeText={setInputVal}
              placeholder="Hỏi thêm..."
              placeholderTextColor="#94A3B8"
              onSubmitEditing={handleSend}
            />

            <TouchableOpacity
              style={styles.inlineMicBtn}
              onPress={() => router.push('/ask-hami/voice-listening')}
            >
              <Mic size={22} color={colors.primary.DEFAULT} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sendBtn}
              onPress={handleSend}
              activeOpacity={0.85}
            >
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E8F2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.navy[900],
  },
  historyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  userMsgWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginVertical: 4,
  },
  userBubble: {
    backgroundColor: '#EDF5FB',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: '80%',
    borderWidth: 1,
    borderColor: '#D4E8F8',
  },
  userMsgText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
  },
  userAvatarBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2EDF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hamiMsgCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    padding: spacing.md,
    ...shadows.sm,
  },
  hamiCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  hamiTextCol: {
    flex: 1,
    borderLeftWidth: 2,
    borderLeftColor: '#E2EDF7',
    paddingLeft: 10,
    marginTop: 2,
  },
  hamiMsgText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy[900],
    lineHeight: 22,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.md,
    paddingLeft: 4,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2EDF7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy[900],
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
    paddingLeft: 4,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
  },
  bottomBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: '#FAF9F6',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    ...shadows.card,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy[900],
    paddingVertical: 6,
  },
  inlineMicBtn: {
    padding: 6,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
});
