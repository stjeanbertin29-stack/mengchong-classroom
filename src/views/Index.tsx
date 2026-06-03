import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Pet, PetType, EvolutionStage, PET_CONFIGS } from '../types';
import PetCard from '../components/PetCard';
import AddPetDialog from '../components/AddPetDialog';
import { createPet, savePets } from '../lib/petStore';
import { NavLink } from 'react-router-dom';

interface IndexProps {
  pets: Pet[];
  onAddPet: (newPet: Pet) => void;
}

export default function Index({ pets, onAddPet }: IndexProps) {
  const [isAdoptOpen, setIsAdoptOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('all');
  const [selectedStage, setSelectedStage] = useState<string>('all');

  // Compute classroom stats
  const stats = useMemo(() => {
    const total = pets.length;
    const evo1 = pets.filter((p) => p.level >= 8 && p.level < 15).length;
    const evo2 = pets.filter((p) => p.level >= 15).length;
    const base = total - evo1 - evo2;
    return { total, base, evo1, evo2 };
  }, [pets]);

  // Filter and search logic
  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      // Search matches student of pet name
      const matchesSearch =
        pet.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pet.petName.toLowerCase().includes(searchQuery.toLowerCase());

      // Species match
      const matchesSpecies = selectedSpecies === 'all' || pet.petType === selectedSpecies;

      // Evolution stage match
      let stage: EvolutionStage = 'base';
      if (pet.level >= 15) stage = 'evo2';
      else if (pet.level >= 8) stage = 'evo1';

      const matchesStage = selectedStage === 'all' || stage === selectedStage;

      return matchesSearch && matchesSpecies && matchesStage;
    });
  }, [pets, searchQuery, selectedSpecies, selectedStage]);

  const handleAdoptPetSubmit = (studentName: string, petName: string, petType: PetType) => {
    const newPet = createPet(studentName, petName, petType);
    onAddPet(newPet);
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full px-4 py-3">
      {/* Banner/Header Block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-3xl text-white border border-white/10 shadow-[0_0_30px_rgba(99,102,241,0.15)] relative overflow-hidden">
        {/* Floating background blobs */}
        <div className="absolute top-[-50px] right-[-20px] w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-30px] left-[40%] w-40 h-40 bg-fuchsia-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col gap-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="text-3xl sm:text-4xl animate-bounce">🐾</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
              Classroom 萌宠教室
            </h1>
          </div>
          <p className="text-slate-300 text-sm font-medium max-w-xl leading-relaxed">
            属于班级的趣味正向表现激励园。在这里，每一次勤奋学习和互帮互助，都能让小朋友的宠物升级成长并获得精美奖励！
          </p>
        </div>

        <div className="flex flex-shrink-0 gap-3 z-10 w-full md:w-auto">
          <NavLink
            to="/garden"
            className="flex-1 md:flex-initial text-center py-3 px-5 sm:px-6 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-2xl font-bold text-sm shadow-[0_0_15px_rgba(255,255,255,0.05)] active:translate-y-0.5 transition-all outline-none"
          >
            🌿 萌宠花草园
          </NavLink>
          <button
            onClick={() => setIsAdoptOpen(true)}
            className="flex-1 md:flex-initial text-center py-3 px-5 sm:px-6 bg-gradient-to-r from-indigo-500 to-fuchsia-600 text-white rounded-2xl font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:brightness-110 active:translate-y-0.5 transition-all outline-none"
          >
            ➕ 认养宠物伙伴
          </button>
        </div>
      </div>

      {/* Classroom stats summary counter ribbons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 bg-indigo-500/10 rounded-xl text-indigo-400">🏫</span>
            <div>
              <p className="text-[10px] text-slate-400 font-bold">全班认养总数</p>
              <p className="text-xl font-bold text-white font-mono">{stats.total} 只</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 bg-emerald-500/10 rounded-xl text-emerald-400">🐥</span>
            <div>
              <p className="text-[10px] text-slate-400 font-bold">初始形态</p>
              <p className="text-xl font-bold text-white font-mono">{stats.base} 只</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 bg-sky-500/10 rounded-xl text-sky-400">⚡</span>
            <div>
              <p className="text-[10px] text-slate-400 font-bold">觉醒成长型</p>
              <p className="text-xl font-bold text-white font-mono">{stats.evo1} 只</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 bg-yellow-500/10 rounded-xl text-yellow-400">🌟</span>
            <div>
              <p className="text-[10px] text-slate-400 font-bold">传说终极形态</p>
              <p className="text-xl font-bold text-white font-mono">{stats.evo2} 只</p>
            </div>
          </div>
        </div>
      </div>

      {/* Control center panel (Search & Filtering) */}
      <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-xl flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-grow">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="搜索学生或宠物姓名..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:border-indigo-400 focus:bg-white/10 outline-none transition-all placeholder-slate-450 font-medium text-sm focus:shadow-[0_0_15px_rgba(99,102,241,0.15)]"
          />
        </div>

        {/* Species Filter */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-shrink-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-400 flex-shrink-0">🐶 种类:</span>
            <select
              value={selectedSpecies}
              onChange={(e) => setSelectedSpecies(e.target.value)}
              className="w-full sm:w-auto bg-slate-900 border border-white/10 py-1.5 px-3 rounded-xl font-medium text-xs text-slate-200 outline-none focus:border-indigo-400 cursor-pointer"
            >
              <option value="all">显示全部宠物</option>
              <option value="cat">猫咪 🐱</option>
              <option value="dog">狗狗 🐶</option>
              <option value="rabbit">兔子 🐰</option>
              <option value="hamster">仓鼠 🐹</option>
              <option value="bird">小鸟 🐦</option>
              <option value="turtle">乌龟 🐢</option>
            </select>
          </div>

          {/* Morph Evolution Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-400 flex-shrink-0">🧬 进化:</span>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full sm:w-auto bg-slate-900 border border-white/10 py-1.5 px-3 rounded-xl font-medium text-xs text-slate-200 outline-none focus:border-indigo-400 cursor-pointer"
            >
              <option value="all">展现阶段不限</option>
              <option value="base">🌱 初始基本体</option>
              <option value="evo1">⚡ 觉醒闪电体</option>
              <option value="evo2">🌟 终极传说体</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid displaying matching pets */}
      {filteredPets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-1">
          {filteredPets.map((pet, idx) => (
            <PetCard key={pet.id} pet={pet} index={idx} />
          ))}
        </div>
      ) : (
        /* Cute empty statement if no matches */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center p-12 bg-white/5 backdrop-blur-md rounded-3xl border border-dashed border-white/10 shadow-2xl mt-4 text-center max-w-md mx-auto"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="text-6xl mb-4"
          >
            🐣
          </motion.div>
          <h3 className="font-bold text-slate-200 text-lg">没有找到对应的宠物伙伴哦</h3>
          <p className="text-slate-400 text-xs mt-1.5 leading-relaxed font-semibold">
            {pets.length === 0
              ? '还没有小朋友认领过宠物呢，点击上面顶部的“认养宠物伙伴”按钮加入第一个小伙伴吧！'
              : '换个搜索词，或者重置过滤标签再试试看吧。'}
          </p>
          {pets.length === 0 && (
            <button
              onClick={() => setIsAdoptOpen(true)}
              className="mt-5 py-2.5 px-5 bg-gradient-to-r from-indigo-500 to-fuchsia-600 text-white rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(99,102,241,0.4)] active:translate-y-0.5 transition-all outline-none"
            >
              🎉 开始认养第一个宠物
            </button>
          )}
        </motion.div>
      )}

      {/* Adoption Modal */}
      <AddPetDialog
        isOpen={isAdoptOpen}
        onClose={() => setIsAdoptOpen(false)}
        onAdopt={handleAdoptPetSubmit}
      />
    </div>
  );
}
