import React from 'react';
import { motion } from 'motion/react';

interface SpeechBubbleProps {
  text: string;
  className?: string;
}

const SpeechBubble: React.FC<SpeechBubbleProps> = ({ text, className = '' }) => {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0, y: 15 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0, opacity: 0, y: 10 }}
      transition={{ type: 'spring', stiffness: 350, damping: 20 }}
      className={`relative bg-amber-50 text-slate-800 text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-[0_5px_0_hsl(35,80%,85%)] border-2 border-amber-200 font-medium max-w-[200px] text-center ${className}`}
    >
      {text}
      {/* Speech tail */}
      <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-amber-50 border-r-2 border-b-2 border-amber-200 rotate-45 rounded-br" />
    </motion.div>
  );
};

export default SpeechBubble;
