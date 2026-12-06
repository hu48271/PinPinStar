import { BadgeConfig, GradeNumber, UserProgress } from '../types';
import { getLevelsByIsland } from './curriculum';
import { VOCAB_ENTRIES_BY_GRADE } from './vocab';

export const BADGES: BadgeConfig[] = [
  {
    id: 'first-step',
    title: '启蒙小新星',
    description: '完成任意第 1 个关卡',
    emoji: '🌟',
    color: '#FACC15',
  },
  {
    id: 'keyboard-explorer',
    title: '键盘小探险家',
    description: '通关第一岛全部 4 个关卡',
    emoji: '🏝️',
    color: '#38BDF8',
  },
  {
    id: 'initials-master',
    title: '声母小将',
    description: '通关第二岛全部 6 个声母关卡',
    emoji: '🎡',
    color: '#4ADE80',
  },
  {
    id: 'finals-master',
    title: '韵母花仙子',
    description: '通关第三岛全部 4 个韵母关卡',
    emoji: '🌷',
    color: '#FB923C',
  },
  {
    id: 'words-champion',
    title: '拼读大冠军',
    description: '通关第四岛全部汉字与词语关卡',
    emoji: '🚀',
    color: '#C084FC',
  },
  {
    id: 'perfect-star',
    title: '百发百中',
    description: '以 100% 准确率拿到一次满星',
    emoji: '🎯',
    color: '#F472B6',
  },
  {
    id: 'tone-genius',
    title: '声调小天才',
    description: '在「声调挑战模式」下完成一次闯关',
    emoji: '🎵',
    color: '#818CF8',
  },
  {
    id: 'diligent-bee',
    title: '勤学小蜜蜂',
    description: '累计拼对 50 道练习题',
    emoji: '🐝',
    color: '#F59E0B',
  },
  {
    id: 'endless-runner',
    title: '无尽小旋风',
    description: '在无尽模式单局拼对 10 个词语',
    emoji: '🌪️',
    color: '#0EA5E9',
  },
  {
    id: 'vocab-100',
    title: '百词小达人',
    description: '独立掌握 100 个小学应学词语',
    emoji: '📖',
    color: '#10B981',
  },
  {
    id: 'grade-master',
    title: '年级词霸',
    description: '完整掌握任意一个年级的全部词语',
    emoji: '🎓',
    color: '#8B5CF6',
  },
];

export function evaluateUnlockedBadges(progress: UserProgress): string[] {
  const unlocked = new Set(progress.unlockedBadges);
  const completedIds = new Set(Object.keys(progress.completedLevels));

  if (completedIds.size >= 1) {
    unlocked.add('first-step');
  }

  const checkIsland = (islandId: 'keyboard' | 'initials' | 'finals' | 'words') => {
    const islandLevels = getLevelsByIsland(islandId);
    return islandLevels.length > 0 && islandLevels.every((l) => completedIds.has(l.id));
  };

  if (checkIsland('keyboard')) unlocked.add('keyboard-explorer');
  if (checkIsland('initials')) unlocked.add('initials-master');
  if (checkIsland('finals')) unlocked.add('finals-master');
  if (checkIsland('words')) unlocked.add('words-champion');

  if (Object.values(progress.completedLevels).some((r) => r.bestAccuracy === 100)) {
    unlocked.add('perfect-star');
  }

  if (progress.totalToneModeCompletions >= 1) {
    unlocked.add('tone-genius');
  }

  if (progress.totalCorrectItems >= 50) {
    unlocked.add('diligent-bee');
  }

  if (progress.bestEndlessScore >= 10) {
    unlocked.add('endless-runner');
  }

  const masteredCount = Object.values(progress.wordMastery).filter((r) => r.mastered).length;
  if (masteredCount >= 100) {
    unlocked.add('vocab-100');
  }

  const allGrades: GradeNumber[] = [1, 2, 3, 4, 5, 6];
  const anyGradeMastered = allGrades.some((g) => {
    const entries = VOCAB_ENTRIES_BY_GRADE[g];
    return entries.length > 0 && entries.every((e) => progress.wordMastery[e.id]?.mastered);
  });
  if (anyGradeMastered) {
    unlocked.add('grade-master');
  }

  return Array.from(unlocked);
}
