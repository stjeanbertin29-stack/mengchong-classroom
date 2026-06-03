import { Pet, PetType, XP_PER_LEVEL } from '../types';

// 初始模拟数据，为老师提供开箱即用的良好体验
const INITIAL_PETS: Pet[] = [
  {
    id: 'pet-1',
    studentName: '张小明',
    petName: '团团',
    petType: 'dog',
    level: 3,
    xp: 45,
    xpToNext: XP_PER_LEVEL,
    mood: 85,
    hunger: 70,
    energy: 90,
    activeCostume: 'none',
    totalXpEarned: 245,
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'pet-2',
    studentName: '李小红',
    petName: '糯米',
    petType: 'cat',
    level: 8, // 刚好踏入觉醒形态 ⚡，方便展示
    xp: 20,
    xpToNext: XP_PER_LEVEL,
    mood: 95,
    hunger: 80,
    energy: 65,
    activeCostume: 'costume1',
    totalXpEarned: 720,
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'pet-3',
    studentName: '王小伟',
    petName: '疾风',
    petType: 'bird',
    level: 15, // 黄金神话形态 🌟
    xp: 0,
    xpToNext: XP_PER_LEVEL,
    mood: 75,
    hunger: 90,
    energy: 85,
    activeCostume: 'costume2',
    totalXpEarned: 1400,
    createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'pet-4',
    studentName: '赵学霸',
    petName: '玄武',
    petType: 'turtle',
    level: 4,
    xp: 80,
    xpToNext: XP_PER_LEVEL,
    mood: 60,
    hunger: 55,
    energy: 40,
    activeCostume: 'none',
    totalXpEarned: 380,
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'pet-5',
    studentName: '林可爱',
    petName: '泡泡',
    petType: 'rabbit',
    level: 6,
    xp: 10,
    xpToNext: XP_PER_LEVEL,
    mood: 80,
    hunger: 60,
    energy: 75,
    activeCostume: 'costume1',
    totalXpEarned: 510,
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
  },
];

const LOCAL_STORAGE_KEY = 'classroom-pets';

export const loadPets = (): Pet[] => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!data) {
      savePets(INITIAL_PETS);
      return INITIAL_PETS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('加载萌宠数据出错:', error);
    return INITIAL_PETS;
  }
};

export const savePets = (pets: Pet[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(pets));
  } catch (error) {
    console.error('保存萌宠数据出错:', error);
  }
};

export const createPet = (studentName: string, petName: string, petType: PetType): Pet => {
  return {
    id: `pet-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    studentName,
    petName,
    petType,
    level: 1,
    xp: 0,
    xpToNext: XP_PER_LEVEL,
    mood: 80,
    hunger: 100, // 初始喂饱
    energy: 100, // 初始元气满满
    activeCostume: 'none',
    totalXpEarned: 0,
    createdAt: new Date().toISOString(),
  };
};

export const addXpToPet = (pet: Pet, amount: number): { updatedPet: Pet; leveledUp: boolean } => {
  let { level, xp, mood, hunger, energy, totalXpEarned } = pet;
  let leveledUp = false;

  // 根据公式调整状态数值
  mood = Math.min(100, Math.max(0, mood + Math.round(amount / 2)));
  hunger = Math.min(100, Math.max(0, hunger - Math.round(amount / 4)));
  energy = Math.min(100, Math.max(0, energy - Math.round(amount / 5)));

  totalXpEarned += amount;
  xp += amount;

  while (xp >= XP_PER_LEVEL) {
    xp -= XP_PER_LEVEL;
    level += 1;
    leveledUp = true;
  }

  const updatedPet: Pet = {
    ...pet,
    level,
    xp,
    mood,
    hunger,
    energy,
    totalXpEarned,
  };

  return { updatedPet, leveledUp };
};

export const feedPetAction = (pet: Pet): Pet => {
  return {
    ...pet,
    hunger: Math.min(100, pet.hunger + 25),
    energy: Math.min(100, pet.energy + 10),
  };
};

export const playWithPetAction = (pet: Pet): Pet => {
  return {
    ...pet,
    mood: Math.min(100, pet.mood + 20),
    energy: Math.max(0, pet.energy - 15),
  };
};

export const restPetAction = (pet: Pet): Pet => {
  return {
    ...pet,
    energy: Math.min(100, pet.energy + 30),
    mood: Math.min(100, pet.mood + 5),
  };
};

export const changeCostumeAction = (pet: Pet, costumeId: 'none' | 'costume1' | 'costume2'): Pet => {
  return {
    ...pet,
    activeCostume: costumeId,
  };
};
