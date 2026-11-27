import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Keyboard, Volume2 } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, radius, shadows } from '../../src/theme/tokens';
import { HamiAiOrb } from '../../src/components/ai/HamiAiOrb';
import { useAskHami } from '../../src/context/AskHamiContext';

export default function VoiceListeningScreen() {
  const router = useRouter();
  const { sendMessage } = useAskHami();

  const [seconds, setSeconds] = useState(8);
  const [transcript, setTranscript] = useState(
    'Tháng này gia đình có thể mua TV 15 triệu không?'
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleStopAndAnalyze = () => {
    sendMessage(transcript);
    router.push('/ask-hami/ai-analyzing');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.cancelText}>Hủy</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Hỏi HAMI</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Center AI Orb with Radiating Waves */}
      <View style={styles.centerContainer}>
        <View style={styles.orbWithRays}>
          {/* Left sonic wave */}
          <Svg width={40} height={120} viewBox="0 0 40 120" style={styles.waveLeft}>
            <Path
              d="M 35 25 C 15 45, 15 75, 35 95"
              stroke="#FDBA74"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M 22 35 C 8 50, 8 70, 22 85"
              stroke="#FFEDD5"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>

          {/* Hologram Orb */}
          <HamiAiOrb size={170} state="listening" showFace={true} />

          {/* Right sonic wave */}
          <Svg width={40} height={120} viewBox="0 0 40 120" style={styles.waveRight}>
            <Path
              d="M 5 25 C 25 45, 25 75, 5 95"
              stroke="#FDBA74"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M 18 35 C 32 50, 32 70, 18 85"
              stroke="#FFEDD5"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </View>

        {/* Status text */}
        <Text style={styles.listeningStatus}>Mình đang nghe đây</Text>

        {/* Live speech transcript card */}
        <View style={styles.transcriptCard}>
          <View style={styles.transcriptIconBox}>
            <Volume2 size={20} color="#0284C7" />
          </View>
          <Text style={styles.transcriptText}>{transcript}</Text>
        </View>

        {/* Timer pill */}
        <View style={styles.timerPill}>
          <Clock size={16} color={colors.primary.DEFAULT} />
          <Text style={styles.timerText}>{formatTimer(seconds)}</Text>
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomSection}>
        <View style={styles.controlsRow}>
          {/* Big Orange Stop Button */}
          <TouchableOpacity
            style={styles.stopBtn}
            onPress={handleStopAndAnalyze}
            activeOpacity={0.85}
          >
            <View style={styles.stopSquare} />
          </TouchableOpacity>

          {/* Switch to keyboard text chat */}
          <TouchableOpacity
            style={styles.keyboardBtn}
            onPress={() => router.push('/ask-hami/text-chat')}
            activeOpacity={0.8}
          >
            <Keyboard size={24} color={colors.navy[900]} />
          </TouchableOpacity>
        </View>

        <Text style={styles.stopCaption}>Nhấn để kết thúc</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  cancelText: {
    fontSize: 16,
    color: colors.navy[900],
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.navy[900],
  },
  centerContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  orbWithRays: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    position: 'relative',
  },
  waveLeft: {
    marginRight: 10,
  },
  waveRight: {
    marginLeft: 10,
  },
  listeningStatus: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.navy[900],
    marginBottom: spacing.lg,
  },
  transcriptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF5FB',
    borderRadius: 20,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#D4E8F8',
    width: '100%',
    marginBottom: spacing.md,
    gap: 12,
  },
  transcriptIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0F0FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  transcriptText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy[900],
    lineHeight: 22,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0E5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  timerText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy[900],
  },
  bottomSection: {
    alignItems: 'center',
    paddingBottom: spacing['2xl'],
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
    marginBottom: spacing.sm,
  },
  stopBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primaryGlow,
  },
  stopSquare: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },
  keyboardBtn: {
    position: 'absolute',
    right: 48,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2EDF7',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  stopCaption: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '600',
  },
});
