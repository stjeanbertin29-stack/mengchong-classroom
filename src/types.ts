export type PetType = 'cat' | 'dog' | 'rabbit' | 'hamster' | 'bird' | 'turtle';
export type CostumeId = 'none' | 'costume1' | 'costume2';
export type EvolutionStage = 'base' | 'evo1' | 'evo2';

export interface Pet {
  id: string;
  studentName: string;   // 同学姓名
  petName: string;       // 宠物昵称
  petType: PetType;
  level: number;
  xp: number;
  xpToNext: number;
  mood: number;          // 心情 0-100
  hunger: number;        // 饥饿 0-100（100 = 饱）
  energy: number;        // 体力 0-100
  activeCostume?: CostumeId;
  totalXpEarned: number; // 累计获得经验
  createdAt: string;     // 创建时间
}

export const XP_PER_LEVEL = 100;

export interface PetInfo {
  type: PetType;
  label: string;
  emoji: string;
  baseColor: string;     // 基础颜色 HSL
  secondaryColor: string;// 次要辅助色
  stages: {
    base: string;
    evo1: string;
    evo2: string;
  };
}

export const PET_CONFIGS: Record<PetType, PetInfo> = {
  cat: {
    type: 'cat',
    label: '小猫咪',
    emoji: '🐱',
    baseColor: '25 85% 65%', // 奶油橙
    secondaryColor: '25 80% 50%',
    stages: {
      base: '小猫咪',
      evo1: '天使猫 ⚡',
      evo2: '仙灵猫 🌟',
    },
  },
  dog: {
    type: 'dog',
    label: '小狗狗',
    emoji: '🐶',
    baseColor: '35 60% 55%', // 嘟嘟金黄
    secondaryColor: '35 70% 40%',
    stages: {
      base: '小狗狗',
      evo1: '超能犬 ⚡',
      evo2: '黄金战犬 🌟',
    },
  },
  rabbit: {
    type: 'rabbit',
    label: '小兔兔',
    emoji: '🐰',
    baseColor: '340 70% 85%', // 蜜桃粉
    secondaryColor: '340 60% 70%',
    stages: {
      base: '小兔兔',
      evo1: '魔法兔 ⚡',
      evo2: '月光守护兔 🌟',
    },
  },
  hamster: {
    type: 'hamster',
    label: '小仓鼠',
    emoji: '🐹',
    baseColor: '30 45% 75%', // 绒毛灰黄
    secondaryColor: '30 40% 55%',
    stages: {
      base: '小仓鼠',
      evo1: '探险鼠 ⚡',
      evo2: '太空仓鼠 🌟',
    },
  },
  bird: {
    type: 'bird',
    label: '小鸟儿',
    emoji: '🐦',
    baseColor: '190 90% 65%', // 天空蓝
    secondaryColor: '190 80% 45%',
    stages: {
      base: '小鸟儿',
      evo1: '火焰鸟 ⚡',
      evo2: '雷霆神鸟 🌟',
    },
  },
  turtle: {
    type: 'turtle',
    label: '小乌龟',
    emoji: '🐢',
    baseColor: '120 40% 55%', // 翡翠绿
    secondaryColor: '120 50% 35%',
    stages: {
      base: '小乌龟',
      evo1: '龙翼龟 ⚡',
      evo2: '黄金龙龟 🌟',
    },
  },
};

export const COSTUMES = [
  { id: 'none', label: '无装扮', minLevel: 1, emoji: '👕' },
  { id: 'costume1', label: '潮流装', minLevel: 5, emoji: '🕶️' },
  { id: 'costume2', label: '皇家装', minLevel: 10, emoji: '👑' },
] as const;

export interface GardenPet {
  id: string;
  pet: Pet;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  status: 'walk' | 'idle' | 'sniff' | 'jump' | 'play' | 'heading_to_pavilion';
  pBubbleText?: string;
  pBubbleTimeout?: number;
  emojiIndicator?: string;
  emojiTimeout?: number;
  walkTimer?: number;
  headingToPavilionId?: string; // 正在前往的亭子
}

export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'snowy';

export interface Pavilion {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  emoji: string;
}

export const PAVILIONS: Pavilion[] = [
  { id: 'spring_wind', name: '春风亭 🎋', x: 200, y: 150, width: 140, height: 110, emoji: '🎋' },
  { id: 'hear_rain', name: '听雨亭 🌧️', x: 600, y: 120, width: 160, height: 110, emoji: '🌧️' },
  { id: 'admire_flower', name: '赏花亭 🌸', x: 950, y: 160, width: 140, height: 110, emoji: '🌸' },
];

export interface XpRewardAction {
  id: string;
  name: string;
  xpValue: number;
  emoji: string;
  description: string;
}

export const XP_REWARD_ACTIONS: XpRewardAction[] = [
  { id: 'homework', name: '完成作业', xpValue: 20, emoji: '📝', description: '作业书写工整，按时提交' },
  { id: 'performance', name: '课堂表现', xpValue: 15, emoji: '🙋', description: '积极举手发言，遵守纪律' },
  { id: 'attendance', name: '打卡签到', xpValue: 10, emoji: '⏰', description: '按时到校，精神饱满' },
  { id: 'helping', name: '帮助同学', xpValue: 15, emoji: '🤝', description: '互帮互助，团结友爱' },
  { id: 'progress', name: '考试进步', xpValue: 30, emoji: '📈', description: '自我超越，取得优异成绩' },
];
