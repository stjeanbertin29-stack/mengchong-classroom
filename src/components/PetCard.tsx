import React from 'react';
import { motion } from 'motion/react';
import { NavLink } from 'react-router-dom';
import { Pet, PET_CONFIGS, XP_PER_LEVEL } from '../types';
import PetSprite from './PetSprite';

interface PetCardProps {
  pet: Pet;
  index: number;
}

const PetCard: React.FC<PetCardProps> = ({ pet, index }) => {
  const config = PET_CONFIGS[pet.petType];
  const progressPercent = Math.min(100, Math.max(0, (pet.xp / XP_PER_LEVEL) * 100));

  // Determine stage info
  let stageLabel = '初始形态';
  let stageBadgeColor = 'bg-white/5 text-slate-300 border-white/10';
  let isEvo1 = pet.level >= 8 && pet.level < 15;
  let isEvo2 = pet.level >= 15;

  if (isEvo2) {
    stageLabel = '👑 传说形态';
    stageBadgeColor = 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20 font-bold animate-pulse';
  } else if (isEvo1) {
    stageLabel = '⚡ 觉醒形态';
    stageBadgeColor = 'bg-sky-500/10 text-sky-300 border-sky-500/20 font-bold';
  }

  // Costumes logic
  let costumeBadge = null;
  if (!isEvo1 && !isEvo2 && pet.activeCostume && pet.activeCostume !== 'none') {
    costumeBadge = (
      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
        👗 已穿搭
      </span>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 120,
        damping: 14,
        delay: index * 0.06,
      }}
      whileHover={{
        y: -6,
        scale: 1.02,
        transition: { type: 'spring', stiffness: 300, damping: 15 },
      }}
      className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.4)] hover:border-indigo-500/40 transition-all duration-300"
      id={`pet-card-${pet.id}`}
    >
      {/* Background soft color splash based on pet type */}
      <div 
        className="absolute top-0 left-0 w-full h-1 group-hover:h-2 transition-all duration-300"
        style={{ backgroundColor: `hsl(${config.baseColor})` }}
      />

      <div className="flex flex-col gap-3">
        {/* Top bar: Name/Student info */}
        <div className="flex justify-between items-start pt-1">
          <div>
            <h3 className="font-bold text-white text-lg flex items-center gap-1">
              <span>{config.emoji}</span>
              <span>{pet.petName}</span>
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              🎓 守护学生: <span className="text-slate-200 font-semibold">{pet.studentName}</span>
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-1">
            <span className="text-base font-bold font-mono text-indigo-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg">
              Lv.{pet.level}
            </span>
          </div>
        </div>

        {/* Pet Sprite Center Area */}
        <div className="h-28 flex items-center justify-center py-2 bg-white/5 rounded-xl border border-white/5 relative">
          <PetSprite
            petType={pet.petType}
            level={pet.level}
            mood={pet.mood}
            energy={pet.energy}
            hunger={pet.hunger}
            costume={pet.activeCostume}
            size="md"
          />
          
          {/* Subtle status indicator overlay */}
          <div className="absolute bottom-2 left-2 flex gap-1">
            {pet.mood <= 30 && <span className="text-xs" title="不开心">😢</span>}
            {pet.hunger <= 30 && <span className="text-xs" title="肚子饿">🍖</span>}
            {pet.energy <= 30 && <span className="text-xs" title="没体力">💤</span>}
          </div>
        </div>

        {/* Evolution & Dress Badges */}
        <div className="flex flex-wrap gap-1.5 items-center justify-between">
          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${stageBadgeColor}`}>
            {stageLabel}
          </span>
          {costumeBadge}
        </div>

        {/* Progress Bar (XP to level up) */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] font-semibold text-slate-400">
            <span>✨ 学习经验 (XP)</span>
            <span>{pet.xp} / {XP_PER_LEVEL}</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 shadow-[0_0_8px_rgba(99,102,241,0.5)] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Tiny Summary Grid */}
        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-white/5 text-[10px] text-center font-medium">
          <div className="bg-orange-500/10 p-1 rounded-md text-orange-400">
            <div>😊 心情</div>
            <div className="font-bold text-slate-200">{pet.mood}%</div>
          </div>
          <div className="bg-emerald-500/10 p-1 rounded-md text-emerald-400">
            <div>🍖 饥饿</div>
            <div className="font-bold text-slate-200">{pet.hunger}%</div>
          </div>
          <div className="bg-indigo-500/10 p-1 rounded-md text-indigo-400">
            <div>⚡ 体力</div>
            <div className="font-bold text-slate-200">{pet.energy}%</div>
          </div>
        </div>
      </div>

      {/* Button link */}
      <div className="mt-4 pt-1">
        <NavLink
          to={`/pet/${pet.id}`}
          className="block w-full text-center py-2 px-3 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 active:translate-y-0.5 transition-all outline-none border border-white/10"
        >
          🔍 探望小伙伴
        </NavLink>
      </div>
    </motion.div>
  );
};

export default PetCard;
