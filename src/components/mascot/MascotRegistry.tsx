import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

export const mascotImages = {
  'achievement-unlocked': require('../../../assets/mascot/mascot-achievement-unlocked.png'),
  'big-win': require('../../../assets/mascot/mascot-big-win.png'),
  'budget': require('../../../assets/mascot/mascot-budget.png'),
  'building-habit': require('../../../assets/mascot/mascot-building-habit.png'),
  'buy-later': require('../../../assets/mascot/mascot-buy-later.png'),
  'calendar': require('../../../assets/mascot/mascot-calendar.png'),
  'celebrating': require('../../../assets/mascot/mascot-celebrating.png'),
  'check-budget': require('../../../assets/mascot/mascot-check-budget.png'),
  'checklist': require('../../../assets/mascot/mascot-checklist.png'),
  'coin': require('../../../assets/mascot/mascot-coin.png'),
  'confident': require('../../../assets/mascot/mascot-confident.png'),
  'confused': require('../../../assets/mascot/mascot-confused.png'),
  'crying': require('../../../assets/mascot/mascot-crying.png'),
  'curious': require('../../../assets/mascot/mascot-curious.png'),
  'dont-buy': require('../../../assets/mascot/mascot-dont-buy.png'),
  'dream-achieved': require('../../../assets/mascot/mascot-dream-achieved.png'),
  'embarrassed': require('../../../assets/mascot/mascot-embarrassed.png'),
  'encouraging': require('../../../assets/mascot/mascot-encouraging.png'),
  'excited': require('../../../assets/mascot/mascot-excited.png'),
  'expense': require('../../../assets/mascot/mascot-expense.png'),
  'family-dinner': require('../../../assets/mascot/mascot-family-dinner.png'),
  'family-goal': require('../../../assets/mascot/mascot-family-goal.png'),
  'family-happy': require('../../../assets/mascot/mascot-family-happy.png'),
  'family-love': require('../../../assets/mascot/mascot-family-love.png'),
  'family-support': require('../../../assets/mascot/mascot-family-support.png'),
  'family-together': require('../../../assets/mascot/mascot-family-together.png'),
  'family-weekend': require('../../../assets/mascot/mascot-family-weekend.png'),
  'financial-check': require('../../../assets/mascot/mascot-financial-check.png'),
  'financial-freedom': require('../../../assets/mascot/mascot-financial-freedom.png'),
  'financial-relief': require('../../../assets/mascot/mascot-financial-relief.png'),
  'financial-stress': require('../../../assets/mascot/mascot-financial-stress.png'),
  'first-saving': require('../../../assets/mascot/mascot-first-saving.png'),
  'freedom': require('../../../assets/mascot/mascot-freedom.png'),
  'future-ready': require('../../../assets/mascot/mascot-future-ready.png'),
  'future': require('../../../assets/mascot/mascot-future.png'),
  'goal-completed': require('../../../assets/mascot/mascot-goal-completed.png'),
  'goal': require('../../../assets/mascot/mascot-goal.png'),
  'good-deal': require('../../../assets/mascot/mascot-good-deal.png'),
  'great-job': require('../../../assets/mascot/mascot-great-job.png'),
  'growing': require('../../../assets/mascot/mascot-growing.png'),
  'happy': require('../../../assets/mascot/mascot-happy.png'),
  'income': require('../../../assets/mascot/mascot-income.png'),
  'keep-going': require('../../../assets/mascot/mascot-keep-going.png'),
  'laughing': require('../../../assets/mascot/mascot-laughing.png'),
  'level-up': require('../../../assets/mascot/mascot-level-up.png'),
  'love': require('../../../assets/mascot/mascot-love.png'),
  'milestone': require('../../../assets/mascot/mascot-milestone.png'),
  'money-growing': require('../../../assets/mascot/mascot-money-growing.png'),
  'money': require('../../../assets/mascot/mascot-money.png'),
  'need-vs-want': require('../../../assets/mascot/mascot-need-vs-want.png'),
  'on-track': require('../../../assets/mascot/mascot-on-track.png'),
  'one-step-more': require('../../../assets/mascot/mascot-one-step-more.png'),
  'peace-of-mind': require('../../../assets/mascot/mascot-peace-of-mind.png'),
  'perfect': require('../../../assets/mascot/mascot-perfect.png'),
  'planning': require('../../../assets/mascot/mascot-planning.png'),
  'progress': require('../../../assets/mascot/mascot-progress.png'),
  'proud': require('../../../assets/mascot/mascot-proud.png'),
  'reaching-goal': require('../../../assets/mascot/mascot-reaching-goal.png'),
  'roadmap': require('../../../assets/mascot/mascot-roadmap.png'),
  'sad': require('../../../assets/mascot/mascot-sad.png'),
  'saving': require('../../../assets/mascot/mascot-saving.png'),
  'shopping': require('../../../assets/mascot/mascot-shopping.png'),
  'sleepy': require('../../../assets/mascot/mascot-sleepy.png'),
  'smart-buy': require('../../../assets/mascot/mascot-smart-buy.png'),
  'smart-spending': require('../../../assets/mascot/mascot-smart-spending.png'),
  'start': require('../../../assets/mascot/mascot-start.png'),
  'streak': require('../../../assets/mascot/mascot-streak.png'),
  'surprised': require('../../../assets/mascot/mascot-surprised.png'),
  'think-before-buying': require('../../../assets/mascot/mascot-think-before-buying.png'),
  'thinking': require('../../../assets/mascot/mascot-thinking.png'),
  'too-expensive': require('../../../assets/mascot/mascot-too-expensive.png'),
  'very-happy': require('../../../assets/mascot/mascot-very-happy.png'),
  'wallet': require('../../../assets/mascot/mascot-wallet.png'),
  'want-to-buy': require('../../../assets/mascot/mascot-want-to-buy.png'),
  'worried': require('../../../assets/mascot/mascot-worried.png'),
  // Aliases
  'cheering': require('../../../assets/mascot/mascot-celebrating.png'),
  'working': require('../../../assets/mascot/mascot-planning.png'),
} as const;

export type MascotName = keyof typeof mascotImages;

export interface MascotProps {
  name?: MascotName;
  size?: number;
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
}

export const Mascot: React.FC<MascotProps> = ({
  name = 'happy',
  size,
  width,
  height,
  style,
}) => {
  const source = mascotImages[name] || mascotImages['happy'];
  const resolvedWidth = width ?? size ?? 90;
  const resolvedHeight = height ?? size ?? 90;

  return (
    <Image
      source={source}
      style={[{ width: resolvedWidth, height: resolvedHeight }, style]}
      resizeMode="contain"
    />
  );
};

export default Mascot;
