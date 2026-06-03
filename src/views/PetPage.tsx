import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pet,
  PET_CONFIGS,
  XP_PER_LEVEL,
  COSTUMES,
  XpRewardAction,
} from '../types';
import {
  addXpToPet,
  feedPetAction,
  playWithPetAction,
  restPetAction,
  changeCostumeAction,
} from '../lib/petStore';
import PetSprite from '../components/PetSprite';
import SpeechBubble from '../components/SpeechBubble';
import { StatBar } from '../components/StatBar';
import XpActions from '../components/XpActions';

interface PetPageProps {
  pets: Pet[];
  onUpdatePet: (updatedPet: Pet) => void;
  onReleasePet?: (id: string) => void;
}

export default function PetPage({ pets, onUpdatePet, onReleasePet }: PetPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pet = pets.find((p) => p.id === id);

  const [activeBubble, setActiveBubble] = useState('');
  const [celebrationStage, setCelebrationStage] = useState<'none' | 'evo1' | 'evo2'>('none');
  const [levelUpAlert, setLevelUpAlert] = useState(false);

  // Auto-redirect if pet does not exist
  useEffect(() => {
    if (!pet && pets.length > 0) {
      navigate('/', { replace: true });
    }
  }, [pet, pets, navigate]);

  if (!pet) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-500 font-bold">
        ⏳ 正在加载宠物档案...
      </div>
    );
  }

  const config = PET_CONFIGS[pet.petType];

  // Random speech comments based on pet's active state
  useEffect(() => {
    const speakRandomly = () => {
      const positiveTexts = [
        `嗨！我是小朋友 ${pet.studentName} 的好朋友！`,
        `今天也要快快乐乐学习哦！📖`,
        `我正在心里给你加油鼓劲呢！💖`,
        `完成好作业，我也可以加经验升级成长咧！🌱`,
        `哇哦，多亏了有你的守护，我感觉棒极了！`,
      ];
      const hungryTexts = [
        `咕噜噜... 肚子开始叫了，想尝尝香香的美味 🍎`,
        `小主人，我有点饿了，可以给我投喂一些吃的吗？`,
      ];
      const lowEnergyTexts = [
        `呼啊... 好困呀，我们能去休息一会补充点体力吗？💤`,
        `有点累倒了，躺着休息真是最惬意的事。`,
      ];
      const lowMoodTexts = [
        `哎呀，有点寂寞，我们一起来做个开心的小游戏好不好？🐶`,
        `摸一摸，抱一抱，我就能马上振作起来！`,
      ];

      let pool = positiveTexts;
      if (pet.hunger <= 40) pool = hungryTexts;
      else if (pet.energy <= 40) pool = lowEnergyTexts;
      else if (pet.mood <= 40) pool = lowMoodTexts;

      const randomText = pool[Math.floor(Math.random() * pool.length)];
      setActiveBubble(randomText);
    };

    speakRandomly(); // Speak initially
    const interval = setInterval(speakRandomly, 10000); // Speak every 10s
    return () => clearInterval(interval);
  }, [pet.id, pet.studentName, pet.hunger, pet.energy, pet.mood]);

  // Compute evolution info
  let stageName = '初始萌娃体';
  let nextStageCost = '';
  let evoProgressText = '';
  const currentLevel = pet.level;

  if (currentLevel >= 15) {
    stageName = `🏆 ${config.stages.evo2}`;
    evoProgressText = '恭喜！已达成全终极传说神话形态！🌟';
  } else if (currentLevel >= 8) {
    stageName = `⚡ ${config.stages.evo1}`;
    const left = 15 - currentLevel;
    evoProgressText = `距离进化成“${config.stages.evo2}”还差 ${left} 级 🌟`;
    nextStageCost = 'Lv.15 进化';
  } else {
    stageName = `🌱 ${config.stages.base}`;
    const left = 8 - currentLevel;
    evoProgressText = `距离觉醒成“${config.stages.evo1}”还差 ${left} 级 ⚡`;
    nextStageCost = 'Lv.8 觉醒';
  }

  // Handle XP rewards
  const handleRewardXp = (action: XpRewardAction) => {
    const { updatedPet, leveledUp } = addXpToPet(pet, action.xpValue);
    onUpdatePet(updatedPet);

    // Dynamic encouraging dialog when rewarded
    const encouragePhrases = [
      `哇！你解锁了“${action.name}”！表现真出色，我的经验值暴涨！✨`,
      `太棒了！听到你“${action.name}”的消息，我开心地翻了个跟头！😆`,
      `你真是一个积极向上的超级榜样！我的经验直接加了 ${action.xpValue} 点！🎉`,
    ];
    setActiveBubble(encouragePhrases[Math.floor(Math.random() * encouragePhrases.length)]);

    // Check Evolution milestone boundaries
    if (leveledUp) {
      if (updatedPet.level === 8) {
        setCelebrationStage('evo1');
      } else if (updatedPet.level === 15) {
        setCelebrationStage('evo2');
      } else {
        setLevelUpAlert(true);
        setTimeout(() => setLevelUpAlert(false), 3000);
      }
    }
  };

  // Care actions triggers
  const handleFeed = () => {
    onUpdatePet(feedPetAction(pet));
    setActiveBubble('好吃好吃！腮帮子鼓起来了！大嚼特嚼！🍖😋');
  };

  const handlePlay = () => {
    if (pet.energy < 15) {
      setActiveBubble('太累了，我已经动不起来啦，去让我睡一觉吧 💤');
      return;
    }
    onUpdatePet(playWithPetAction(pet));
    setActiveBubble('太好玩了！我们在花草园里一蹦三尺高！⭐🤸');
  };

  const handleRest = () => {
    onUpdatePet(restPetAction(pet));
    setActiveBubble('呼啊... 盖上蓬松的小毯子，正在香甜睡梦中... 💤');
  };

  const handleCostumeSelect = (costumeId: 'none' | 'costume1' | 'costume2') => {
    onUpdatePet(changeCostumeAction(pet, costumeId));
    const costumeLabel = COSTUMES.find((c) => c.id === costumeId)?.label;
    setActiveBubble(`换上靓丽的外衣“${costumeLabel}”，我是这条街上最靓的崽！🕶️👕`);
  };

  // Release pet handler
  const handleRelease = () => {
    if (window.confirm(`确定要送它去大自然森林，完成这次认养结对吗？（数据将被清除）`)) {
      if (onReleasePet) {
        onReleasePet(pet.id);
        navigate('/');
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full px-4 py-4 relative">
      {/* Level alert banner */}
      <AnimatePresence>
        {levelUpAlert && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-40 bg-gradient-to-r from-amber-400 to-orange-400 text-white py-2.5 px-6 rounded-full font-bold shadow-md border-2 border-white flex items-center gap-2 text-sm"
          >
            <span>✨</span> 恭喜！宠物等级提升了！当前变为 Lv.{pet.level}！ <span>✨</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top action header: back control */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 py-2 px-4 rounded-xl border border-white/10 bg-white/10 hover:bg-white/15 text-white transition-all text-xs font-bold active:translate-y-0.5"
        >
          <span>⬅</span> 返回班级列表
        </button>

        <span className="text-xs font-bold text-slate-350 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
          📅 认养日期: {new Date(pet.createdAt).toLocaleDateString('zh-CN')}
        </span>
      </div>

      {/* Split layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left column: Render Area + Care Tools (width: 5 cols) */}
        <div className="md:col-span-5 flex flex-col gap-6">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-2xl text-center flex flex-col items-center relative overflow-hidden">
            {/* Visual background rings */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.02] to-transparent pointer-events-none" />

            {/* Little decorative top name tag */}
            <div className="z-10 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1 rounded-full text-xs font-bold text-slate-300 mb-2">
              学生 🧸 <span className="text-white underline decoration-indigo-300 font-extrabold">{pet.studentName}</span> 的专属伙伴
            </div>

            {/* Active Speech bubble */}
            <div className="h-20 flex items-end justify-center z-10 w-full px-2 mb-2">
              <AnimatePresence mode="wait">
                {activeBubble && <SpeechBubble key={activeBubble} text={activeBubble} />}
              </AnimatePresence>
            </div>

            {/* Main Interactive Sprite renderer wrapper */}
            <div className="h-56 flex items-center justify-center relative mt-2 z-10">
              <div className="absolute inset-0 flex items-center justify-center opacity-10">
                <div className="w-48 h-48 rounded-full border-4 border-dashed border-slate-400 animate-[spin_40s_linear_infinite]" />
              </div>
              <PetSprite
                petType={pet.petType}
                level={pet.level}
                mood={pet.mood}
                energy={pet.energy}
                hunger={pet.hunger}
                costume={pet.activeCostume}
                size="xl"
              />
            </div>

            {/* Core titles info underneath */}
            <div className="mt-4 z-10">
              <h2 className="text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <span>{config.emoji}</span>
                <span>{pet.petName}</span>
                <span className="text-xs bg-indigo-500/10 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/20 self-center font-mono">
                  LV.{pet.level}
                </span>
              </h2>
              <div className="text-xs text-indigo-400 font-bold mt-1.5 flex items-center justify-center gap-1">
                <span>{stageName}</span>
              </div>
            </div>

            {/* Evolution Road progression tracer */}
            <div className="w-full mt-5 pt-3.5 border-t border-slate-100 z-10 text-center">
              <div className="text-xs font-bold text-slate-350 flex items-center justify-center gap-1">
                <span>🧬 进化之路:</span>
                <span className="text-indigo-200">{evoProgressText}</span>
              </div>
              {pet.level < 15 && (
                <div className="mt-2 h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)] transition-all duration-500"
                    style={{
                      width: `${
                        pet.level >= 8
                          ? ((pet.level - 8) / (15 - 8)) * 100
                          : (pet.level / 8) * 100
                      }%`,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Basic care actions buttons (喂食, 玩耍, 休息) */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5 shadow-2xl flex flex-col gap-3">
            <h3 className="font-bold text-white text-sm flex items-center gap-1.5 border-b border-white/10 pb-2 mb-1">
              <span>🍏</span> 日常照料活动
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={handleFeed}
                className="py-3 px-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 hover:border-emerald-450 shadow-[0_0_15px_rgba(16,185,129,0.1)] active:translate-y-0.5 font-bold text-xs flex flex-col items-center gap-1 transition-all outline-none cursor-pointer"
                id="btn-care-feed"
              >
                <span className="text-2xl">🍖</span>
                <span>喂食小零食</span>
                <span className="text-[9px] text-emerald-400 font-medium font-semibold">饥饿度+25</span>
              </button>
              <button
                onClick={handlePlay}
                className="py-3 px-2 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-300 hover:border-orange-450 shadow-[0_0_15px_rgba(249,115,22,0.1)] active:translate-y-0.5 font-bold text-xs flex flex-col items-center gap-1 transition-all outline-none cursor-pointer"
                id="btn-care-play"
              >
                <span className="text-2xl">🥎</span>
                <span>开心做游戏</span>
                <span className="text-[9px] text-orange-400 font-semibold">心情度+20</span>
              </button>
              <button
                onClick={handleRest}
                className="py-3 px-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:border-indigo-450 shadow-[0_0_15px_rgba(99,102,241,0.1)] active:translate-y-0.5 font-bold text-xs flex flex-col items-center gap-1 transition-all outline-none cursor-pointer"
                id="btn-care-rest"
              >
                <span className="text-2xl">💤</span>
                <span>哄宠物睡觉</span>
                <span className="text-[9px] text-indigo-400 font-semibold">体力值+30</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Vitality, Reward triggers & Dress toggles (width: 7 cols) */}
        <div className="md:col-span-7 flex flex-col gap-6">
          {/* Status Levels Box (XP Progress + 3 StatBars) */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
            <h3 className="font-bold text-white text-sm flex items-center gap-1.5 border-b border-white/10 pb-2">
              <span>🧬</span> 宠物核心属性与经验 (XP)
            </h3>

            {/* Big study level XP progressive timeline */}
            <div className="bg-white/5 p-4 border border-white/5 rounded-2xl">
              <div className="flex justify-between items-center text-xs font-bold text-slate-200 mb-1.5">
                <span className="flex items-center gap-1 text-indigo-400">
                  <span>✨</span> 学习经验累积值 (XP)
                </span>
                <span className="font-mono text-slate-400">
                  {pet.xp} / {XP_PER_LEVEL} ({Math.round((pet.xp / XP_PER_LEVEL) * 100)}%)
                </span>
              </div>
              <div className="h-3.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-505 to-fuchsia-1000 shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all duration-500"
                  style={{ width: `${(pet.xp / XP_PER_LEVEL) * 100}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-medium">
                <span>LV.{pet.level} {config.label}</span>
                <span>已累计获得 {pet.totalXpEarned} XP 🏆</span>
                <span>LV.{pet.level + 1}</span>
              </div>
            </div>

            {/* The 3 key vitality meters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatBar
                label="心情"
                value={pet.mood}
                emoji="😊"
                colorClass="bg-gradient-to-r from-orange-400 to-amber-400"
                bgClass="bg-orange-50"
                textColorClass="text-orange-600"
              />
              <StatBar
                label="饥饿"
                value={pet.hunger}
                emoji="🍖"
                colorClass="bg-gradient-to-r from-emerald-400 to-green-500"
                bgClass="bg-emerald-50"
                textColorClass="text-emerald-600"
              />
              <StatBar
                label="体力"
                value={pet.energy}
                emoji="⚡"
                colorClass="bg-gradient-to-r from-purple-400 to-indigo-500"
                bgClass="bg-purple-50"
                textColorClass="text-purple-600"
              />
            </div>
          </div>

          {/* Reward Actions Panel */}
          <XpActions onReward={handleRewardXp} />

          {/* Costumes Closet Wardrobe Toggle (Only for levels requirement unlocked) */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                <span>🧢</span> 萌宠更衣室 & 换装
              </h3>
              {pet.level >= 8 && (
                <span className="text-[10px] text-rose-300 font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full animate-pulse">
                  ⚠️ 进化形态已覆盖装扮
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {COSTUMES.map((cos) => {
                const isUnlocked = pet.level >= cos.minLevel;
                const isSelected = pet.activeCostume === cos.id;
                const canUse = isUnlocked && pet.level < 8; // Clothing disabled in higher evos

                return (
                  <button
                    key={cos.id}
                    onClick={() => canUse && handleCostumeSelect(cos.id as any)}
                    disabled={!isUnlocked || pet.level >= 8}
                    className={`
                      p-3 rounded-2xl border flex flex-col items-center justify-center outline-none transition-all relative
                      ${
                        !isUnlocked
                          ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed opacity-40'
                          : isSelected && pet.level < 8
                          ? 'border-indigo-400 bg-indigo-500/15 text-indigo-200 shadow-xl'
                          : 'border-white/10 hover:border-white/20 bg-white/5 text-slate-300 cursor-pointer'
                      }
                    `}
                  >
                    <span className="text-3xl">{cos.emoji}</span>
                    <span className="text-xs font-bold mt-1.5">{cos.label}</span>
                    
                    {/* Level restriction footnote */}
                    {!isUnlocked ? (
                      <span className="text-[9px] text-slate-450 font-bold mt-1 max-w-[80%] text-center">
                        🔒 Lv.{cos.minLevel} 解锁
                      </span>
                    ) : (
                      <span className="text-[9px] text-indigo-400 font-bold mt-1">
                        {isSelected ? '🏷️ 已穿搭' : '✨ 可更换'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Release / Adopt Complete Section */}
          <div className="border-t border-white/10 pt-4 flex justify-between items-center">
            <span className="text-slate-400 text-[10px] sm:text-xs">
              若同学转班，点击右侧可解除结对，萌宠将回到大自然森林。
            </span>
            <button
              onClick={handleRelease}
              className="py-1.5 px-3 rounded-lg border border-red-500/30 hover:border-red-500 text-red-400 hover:bg-red-500/10 transition-all font-bold text-xs cursor-pointer outline-none"
            >
              🍃 送回森林
            </button>
          </div>
        </div>
      </div>

      {/* Massive immersive Evolution Celebration Overlay */}
      <AnimatePresence>
        {celebrationStage !== 'none' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark background aura */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
            />

            {/* Radiant Spark / Burst visual background */}
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
              <motion.div
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: [1, 2.5, 3], rotate: [0, 90, 180] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="w-96 h-96 border-[40px] border-double border-amber-400/10 rounded-full"
              />
              <motion.div
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: [1, 2, 2.5], rotate: [0, -60, -120] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear', delay: 0.5 }}
                className="w-72 h-72 border-[15px] border-dashed border-sky-400/10 rounded-full"
              />
            </div>

            {/* Main Interactive Congratulations content card */}
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 15 }}
              className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border-4 border-amber-400 rounded-3xl p-8 text-center text-white shadow-[0_0_50px_rgba(241,196,15,0.4)] flex flex-col items-center gap-4 z-10"
            >
              {/* Star sparkles */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                className="text-5xl leading-none"
              >
                🪐
              </motion.div>

              <div className="space-y-1">
                <motion.h4
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-amber-400 text-xs tracking-widest uppercase font-black"
                >
                  ✨ COMPLETED EVOLUTION ✨
                </motion.h4>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  恭喜达成终极净化进化！
                </h2>
              </div>

              {/* Huge Sprite View of newly evolved companion */}
              <div className="h-44 w-44 flex items-center justify-center bg-white/5 rounded-full backdrop-blur border border-white/10 relative my-2">
                <div className="absolute inset-0 bg-gradient-to-t from-amber-400/20 to-transparent rounded-full animate-pulse" />
                <PetSprite
                  petType={pet.petType}
                  level={celebrationStage === 'evo1' ? 8 : 15}
                  mood={100}
                  energy={100}
                  hunger={100}
                  size="lg"
                />
              </div>

              <div className="space-y-2 mt-1">
                <p className="text-slate-200 text-sm font-semibold">
                  小朋友 <span className="text-amber-300 underline font-bold">{pet.studentName}</span> 的宠物伙伴 <span className="text-amber-300 font-bold">【{pet.petName}】</span>
                </p>
                <p className="text-slate-300 text-xs leading-relaxed max-w-xs font-semibold">
                  完成了令人惊叹的自我超越，成功进化为：
                  <span className="block text-base font-extrabold text-amber-300 mt-1">
                    {celebrationStage === 'evo1'
                      ? `⚡ 觉醒形态: 【${config.stages.evo1}】`
                      : `🌟 传说神话形态: 【${config.stages.evo2}】`}
                  </span>
                </p>
              </div>

              {/* Exit/Congratulations closure button */}
              <button
                type="button"
                onClick={() => setCelebrationStage('none')}
                className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-900 font-black text-xs inline-flex items-center justify-center gap-1.5 shadow-[0_4px_0_hsl(35,80%,15%)] active:translate-y-0.5 active:shadow-none transition-all outline-none border border-amber-300"
              >
                👑 见证伟大成长！
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
