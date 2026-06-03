import React from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { motion } from 'motion/react';

interface NavLinkProps {
  to: string;
  children: React.ReactNode;
}

export default function NavLink({ to, children }: NavLinkProps) {
  return (
    <RouterNavLink
      to={to}
      className={({ isActive }) => `
        relative px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-1.5
        ${
          isActive
            ? 'text-white bg-white/10 border border-white/20 shadow-xl'
            : 'text-slate-450 hover:text-white hover:bg-white/5 border border-transparent'
        }
      `}
    >
      {({ isActive }) => (
        <>
          {children}
          {isActive && (
            <motion.div
              layoutId="nav-pill-active"
              className="absolute -bottom-1 left-3 right-3 h-[2px] bg-indigo-400 rounded-full"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
        </>
      )}
    </RouterNavLink>
  );
}
