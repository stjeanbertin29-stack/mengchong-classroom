import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PetType, PET_CONFIGS } from '../types';
import PetSprite from './PetSprite';

interface AddPetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdopt: (studentName: string, petName: string, petType: PetType) => void;
}

export default function AddPetDialog({ isOpen, onClose, onAdopt }: AddPetDialogProps) {
  const [studentName, setStudentName] = useState('');
  const [petName, setPetName] = useState('');
  const [selectedType, setSelectedType] = useState<PetType>('cat');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setErrorMsg('请输入学生姓名哦！');
      return;
    }
    if (!petName.trim()) {
      setErrorMsg('请给宠物起个可爱的名字吧！');
      return;
    }
    setErrorMsg('');
    onAdopt(studentName.trim(), petName.trim(), selectedType);
    
    // Reset form states
    setStudentName('');
    setPetName('');
    setSelectedType('cat');
    onClose();
  };

  const typesList = Object.values(PET_CONFIGS);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="relative bg-slate-900/95 text-white w-full max-w-lg rounded-3xl p-6 border border-white/15 shadow-[0_0_50px_rgba(99,102,241,0.25)] flex flex-col z-10"
          >
            {/* Header */}
            <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-1.5">
                <span>🐣</span> 认养班级新宠伴
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-white/5 border border-transparent hover:border-white/10 text-slate-400 hover:text-white transition-all font-bold flex items-center justify-center text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mb-4 p-2.5 bg-red-500/10 border border-red-500/20 text-red-350 rounded-xl text-xs font-bold text-center animate-pulse">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-white">
              {/* Names Input */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300">🎓 学生姓名</label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="如: 张小明"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="px-3.5 py-2 text-sm border border-white/10 rounded-xl focus:border-indigo-400 focus:bg-white/5 outline-none transition-all font-medium bg-white/5 text-white placeholder-slate-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300">🐾 宠物昵称</label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="如: 团团 / 糯米"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    className="px-3.5 py-2 text-sm border border-white/10 rounded-xl focus:border-indigo-400 focus:bg-white/5 outline-none transition-all font-medium bg-white/5 text-white placeholder-slate-500"
                  />
                </div>
              </div>

              {/* Grid 6 Pet Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>🧸 选择宠物种类</span>
                  <span className="text-[10px] text-indigo-400">选择不同的小伙伴开启旅途</span>
                </label>
                
                <div className="grid grid-cols-3 gap-3">
                  {typesList.map((typeInfo) => {
                    const isSelected = selectedType === typeInfo.type;
                    return (
                      <button
                        key={typeInfo.type}
                        type="button"
                        onClick={() => setSelectedType(typeInfo.type)}
                        className={`
                          p-2.5 flex flex-col items-center justify-center rounded-2xl border transition-all outline-none relative group cursor-pointer
                          ${
                            isSelected
                              ? 'border-indigo-400 bg-indigo-500/20 text-white shadow-xl'
                              : 'border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-slate-200'
                          }
                        `}
                      >
                        <div className="w-12 h-12 flex items-center justify-center overflow-hidden">
                          {/* Sprite preview inside button, keeps static if not selected to avoid CPU load */}
                          <PetSprite
                            petType={typeInfo.type}
                            level={1}
                            mood={90}
                            energy={95}
                            hunger={100}
                            size="sm"
                            isAnimated={isSelected}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 mt-1">
                          {typeInfo.label}
                        </span>
                        
                        {/* Selected overlay pill */}
                        {isSelected && (
                          <span className="absolute -top-1.5 -right-1.5 bg-indigo-500 text-white rounded-full p-0.5 text-[8px] font-bold">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Pet Stage Preview Banner */}
              <div className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                <div className="text-2xl font-bold bg-slate-950 w-10 h-10 flex items-center justify-center rounded-xl border border-white/10">
                  {PET_CONFIGS[selectedType].emoji}
                </div>
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-slate-200">宠物成长进化线：</h4>
                  <p className="text-[10px] text-slate-350 mt-0.5 leading-relaxed font-semibold">
                    🌱 初始型: {PET_CONFIGS[selectedType].stages.base} <span className="text-slate-600">|</span> 
                    ⚡ 觉醒型(Lv.8): {PET_CONFIGS[selectedType].stages.evo1} <span className="text-slate-600">|</span> 
                    🌟 传说型(Lv.15): {PET_CONFIGS[selectedType].stages.evo2}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl border border-white/10 text-xs font-bold text-slate-300 hover:bg-white/5 hover:text-white transition-all outline-none cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-600 text-white font-bold text-xs shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:brightness-110 active:translate-y-0.5 transition-all outline-none cursor-pointer"
                >
                  🎉 完成领养，抱回家！
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
