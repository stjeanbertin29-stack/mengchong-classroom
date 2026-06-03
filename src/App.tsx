import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { loadPets, savePets } from './lib/petStore';
import { Pet } from './types';
import Index from './views/Index';
import PetPage from './views/PetPage';
import Garden from './views/Garden';
import NavLink from './components/NavLink';

export default function App() {
  const [pets, setPets] = useState<Pet[]>(() => loadPets());

  // Handle adopting a new classmate pet
  const handleAddPet = (newPet: Pet) => {
    const updated = [newPet, ...pets];
    setPets(updated);
    savePets(updated);
  };

  // Handle updates to stats/level/costume of a pet
  const handleUpdatePet = (updatedPet: Pet) => {
    const updated = pets.map((p) => (p.id === updatedPet.id ? updatedPet : p));
    setPets(updated);
    savePets(updated);
  };

  // Handle releasing a pet back to nature
  const handleReleasePet = (id: string) => {
    const updated = pets.filter((p) => p.id !== id);
    setPets(updated);
    savePets(updated);
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-fuchsia-600/15 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-cyan-500/15 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Rounded sticky top header */}
        <header className="sticky top-0 z-30 w-full bg-slate-900/40 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-lg leading-none">🐾</span>
              </div>
              <div>
                <span className="font-extrabold text-base text-white tracking-tight block">
                  萌宠教室
                </span>
                <span className="text-[9px] text-indigo-300 font-bold block leading-none mt-0.5 uppercase tracking-wider">
                  Classroom Pets Motivation
                </span>
              </div>
            </div>

            {/* Navigation links */}
            <nav className="flex items-center gap-1 z-10">
              <NavLink to="/">
                <span>🏫</span> <span className="hidden sm:inline">班级首页</span>
              </NavLink>
              <NavLink to="/garden">
                <span>🌿</span> <span className="hidden sm:inline">花草乐园</span>
              </NavLink>
            </nav>
          </div>
        </header>

        {/* Main interactive screen workspace container */}
        <main className="flex-1 w-full max-w-7xl mx-auto py-5 relative flex flex-col z-10">
          <Routes>
            <Route path="/" element={<Index pets={pets} onAddPet={handleAddPet} />} />
            <Route
              path="/pet/:id"
              element={
                <PetPage
                  pets={pets}
                  onUpdatePet={handleUpdatePet}
                  onReleasePet={handleReleasePet}
                />
              }
            />
            <Route path="/garden" element={<Garden pets={pets} />} />
            {/* Catch-all redirected back to classroom grid index */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Mini styled neat footer */}
        <footer className="w-full text-center py-6 border-t border-white/5 text-[10px] sm:text-xs text-slate-400 font-semibold bg-slate-950/60 backdrop-blur-md z-10">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-1.5">
            <p>🐾 萌宠教室 © {new Date().getFullYear()} - 快乐成长，伴随成长进化之旅 ✨</p>
            <p className="text-indigo-400/80">守护和培育每一位小朋友的好奇心和专注力</p>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}
