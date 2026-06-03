import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { XP_REWARD_ACTIONS, XpRewardAction } from '../types';

interface XpActionsProps {
  onReward: (action: XpRewardAction, event: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}

interface FloatIcon {
  id: number;
  x: number;
  y: number;
  text: string;
}

export default function XpActions({ onReward, disabled = false }: XpActionsProps) {
  const [floaters, setFloaters] = useState<FloatIcon[]>([]);

  const handleActionClick = (action: XpRewardAction, e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;

    // Spawn floating "+XP" tag around the button coordinates
    const rect = e.currentTarget.getBoundingClientRect();
    const newFloater: FloatIcon = {
      id: Date.now() + Math.random(),
      x: e.clientX - rect.left + (Math.random() * 40 - 20) - 20,
      y: e.clientY - rect.top,
      text: `+${action.xpValue} XP ✨`,
    };

    setFloaters((prev) => [...prev, newFloater]);
    onReward(action, e);

    // Filter out old floaters
    setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== newFloater.id));
    }, 1200);
  };

  return (
    <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 shadow-2xl">
      <h3 className="font-bold text-white text-base mb-4 flex items-center gap-1.5">
        <span>🏆</span> 课堂表现激励奖励
      </h3>
      
      <div className="flex flex-col gap-3">
        {XP_REWARD_ACTIONS.map((action) => (
          <motion.button
            key={action.id}
            onClick={(e) => handleActionClick(action, e)}
            disabled={disabled}
            whileHover={{ scale: disabled ? 1 : 1.015 }}
            whileTap={{ scale: disabled ? 1 : 0.98, y: disabled ? 0 : 2 }}
            className={`
              relative overflow-hidden w-full p-3.5 rounded-xl border text-left flex items-center justify-between transition-all outline-none group
              ${
                disabled
                  ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed opacity-40'
                  : 'bg-white/5 border-white/10 hover:border-indigo-500/40 hover:bg-white/10 text-white shadow-xl cursor-pointer'
              }
            `}
            id={`action-reward-${action.id}`}
          >
            {/* Sparkle background element on hover */}
            {!disabled && (
              <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            )}

            <div className="flex items-center gap-3.5 z-10 font-sans">
              <span className="text-2xl">{action.emoji}</span>
              <div>
                <h4 className="font-bold text-white text-sm">{action.name}</h4>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">{action.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 z-10">
              <span className="bg-indigo-500/10 text-indigo-300 font-bold font-mono text-xs px-2.5 py-1 rounded-full border border-indigo-500/20">
                +{action.xpValue} XP
              </span>
            </div>

            {/* Local Float XP Tags */}
            <AnimatePresence>
              {floaters.map((floater) => (
                <motion.span
                  key={floater.id}
                  initial={{ opacity: 1, scale: 0.8, y: floater.y }}
                  animate={{ opacity: 0, scale: 1.2, y: floater.y - 70, x: floater.x + (Math.random() * 20 - 10) }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="absolute pointer-events-none font-bold text-indigo-300 text-sm z-20 bg-slate-900/90 border border-indigo-500/30 px-1.5 py-0.5 rounded-md shadow-lg"
                  style={{ left: '50%' }}
                >
                  {floater.text}
                </motion.span>
              ))}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
