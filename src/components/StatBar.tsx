import { motion } from 'motion/react';

interface StatBarProps {
  label: string;
  value: number; // 0 - 100
  emoji: string;
  colorClass: string; // Tailwind class like bg-orange-500
  bgClass: string;    // Tailwind class like bg-orange-100
  textColorClass: string; // Tailwind class like text-orange-600
}

export function StatBar({
  label,
  value,
  emoji,
  colorClass,
  bgClass,
  textColorClass,
}: StatBarProps) {
  // Determine text hint based on state values
  let hint = '元气满满';
  if (label === '心情') {
    if (value > 80) hint = '超级开心 😆';
    else if (value > 50) hint = '快乐 😊';
    else if (value > 30) hint = '一般般 😐';
    else hint = '沮丧 😢';
  } else if (label === '饥饿') {
    if (value > 80) hint = '饱饱的 🍖';
    else if (value > 50) hint = '有一点饿 🍎';
    else if (value > 30) hint = '好饿呀 🌾';
    else hint = '极度饥饿 😭';
  } else if (label === '体力') {
    if (value > 80) hint = '元气满满 ⚡';
    else if (value > 50) hint = '轻微疲劳 💤';
    else if (value > 30) hint = '好累呀 😴';
    else hint = '快睡着了 😫';
  }

  return (
    <div className="flex flex-col gap-1.5 w-full bg-white/3 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-lg">
      <div className="flex items-center justify-between text-xs font-semibold">
        <div className="flex items-center gap-1.5 text-slate-200">
          <span className="text-sm">{emoji}</span>
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-white/5 border border-white/10 text-slate-300">
            {hint}
          </span>
          <span className="text-slate-400 font-mono">{value}/100</span>
        </div>
      </div>
      
      {/* Progress Track */}
      <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
        <motion.div
          className={`h-full rounded-full ${colorClass}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 15 }}
        />
      </div>
    </div>
  );
}
