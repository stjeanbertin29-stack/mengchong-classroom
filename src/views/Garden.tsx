import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Pet, GardenPet, WeatherType, PAVILIONS, Pavilion, PET_CONFIGS } from '../types';
import PetSprite from '../components/PetSprite';

interface GardenProps {
  pets: Pet[];
}

export default function Garden({ pets }: GardenProps) {
  const navigate = useNavigate();
  const [weather, setWeather] = useState<WeatherType>('sunny');
  const [gardenPets, setGardenPets] = useState<GardenPet[]>([]);
  
  // Dimensions of virtual playground
  const gardenWidth = 1050;
  const gardenHeight = 420;

  // Track state ref to avoid closure staleness in intervals
  const petsRef = useRef<Pet[]>(pets);
  const gardenPetsRef = useRef<GardenPet[]>(gardenPets);

  useEffect(() => {
    petsRef.current = pets;
  }, [pets]);

  useEffect(() => {
    gardenPetsRef.current = gardenPets;
  }, [gardenPets]);

  // Initializing garden pets position & paths from actual pets array
  useEffect(() => {
    const activePets = petsRef.current;
    
    // Merge or recreate positions
    const initialized: GardenPet[] = activePets.map((p) => {
      const existing = gardenPetsRef.current.find((gp) => gp.id === p.id);
      if (existing) {
        return { ...existing, pet: p };
      }
      
      // Spawn randomly in the grass meadow
      const spawnX = Math.round(100 + Math.random() * (gardenWidth - 250));
      const spawnY = Math.round(180 + Math.random() * (gardenHeight - 240));

      return {
        id: p.id,
        pet: p,
        x: spawnX,
        y: spawnY,
        targetX: spawnX,
        targetY: spawnY,
        status: 'idle',
      };
    });

    setGardenPets(initialized);
  }, [pets]);

  // Automatic weather rotation (Sunny ☀️ -> Cloudy ☁️ -> Rainy 🌧️ -> Snowy ❄️) every 30s
  useEffect(() => {
    const weatherCycle: WeatherType[] = ['sunny', 'cloudy', 'rainy', 'snowy'];
    const timer = setInterval(() => {
      setWeather((current) => {
        const idx = weatherCycle.indexOf(current);
        const nextIdx = (idx + 1) % weatherCycle.length;
        return weatherCycle[nextIdx];
      });
    }, 25000);

    return () => clearInterval(timer);
  }, []);

  // Main high-frequency timer tick. Drives coordinates interpolation and smart AI logic
  useEffect(() => {
    const speed = 4.5; // Walking rate pixels per frame

    const tickTimer = setInterval(() => {
      const isWet = weather === 'rainy' || weather === 'snowy';

      setGardenPets((currentList) => {
        return currentList.map((gp) => {
          let { x, y, targetX, targetY, status, pBubbleText, pBubbleTimeout, emojiIndicator, emojiTimeout } = gp;

          // Deduct floating timeouts
          if (pBubbleTimeout && pBubbleTimeout > 0) {
            pBubbleTimeout -= 1;
            if (pBubbleTimeout <= 0) pBubbleText = undefined;
          }
          if (emojiTimeout && emojiTimeout > 0) {
            emojiTimeout -= 1;
            if (emojiTimeout <= 0) emojiIndicator = undefined;
          }

          // 1. SHELTER AI LOGIC: If weather turns hazardous, override target to nearest pavilion
          if (isWet) {
            const nearestPavilion = findNearestPavilion(gp.x, gp.y);
            // Center of pavilion with slight offset variance so they don't overlay exactly
            const pavTargetX = Math.round(nearestPavilion.x + nearestPavilion.width / 2 + hashIdToOffset(gp.id, 40));
            const pavTargetY = Math.round(nearestPavilion.y + nearestPavilion.height / 2 + hashIdToOffset(gp.id + 'y', 20) + 15);

            // If not already inside or on its way
            const distToPav = getDistance(gp.x, gp.y, pavTargetX, pavTargetY);
            if (status !== 'heading_to_pavilion' && distToPav > 30) {
              status = 'heading_to_pavilion';
              gp.headingToPavilionId = nearestPavilion.id;
              targetX = pavTargetX;
              targetY = pavTargetY;

              // Raise a shelter warning comment
              if (!pBubbleText) {
                const rainDialogs = ['哇呀，落雨了，快跑向小亭子避避！🌧️', '好像下雪了耶，伞撑起来快去小亭子！❄️', '哎呦，雨滴砸到头了，快去躲雨！'];
                pBubbleText = rainDialogs[Math.floor(Math.random() * rainDialogs.length)];
                pBubbleTimeout = 120; // Stay for ~120 cycles
              }
            }
          } else {
            // When weather clears, release pavilion lock
            if (status === 'heading_to_pavilion') {
              status = 'idle';
              gp.headingToPavilionId = undefined;
              // Trigger happy sunny dialog
              const sunDialogs = ['哇！天晴啦，太阳晒在身上好暖和！☀️', '出来玩咯！空气好清新～🌻'];
              pBubbleText = sunDialogs[Math.floor(Math.random() * sunDialogs.length)];
              pBubbleTimeout = 100;
            }
          }

          // 2. COORDINATES STEPPING INTERPOLATION: Move towards (targetX, targetY)
          const distance = getDistance(x, y, targetX, targetY);
          if (distance > 5) {
            const dx = targetX - x;
            const dy = targetY - y;
            x += (dx / distance) * speed;
            y += (dy / distance) * speed;
            if (status !== 'heading_to_pavilion') {
              status = 'walk';
            }
          } else {
            // Arrived at target!
            if (status === 'heading_to_pavilion') {
              // Sheltered state
              status = 'idle';
              if (Math.random() < 0.015 && !pBubbleText) {
                pBubbleText = '小亭子里真暖和安全 🏡';
                pBubbleTimeout = 90;
              }
            } else if (status === 'walk') {
              // Idle/Sniff/Jump state trigger on arrival
              const roll = Math.random();
              if (roll < 0.25) {
                status = 'sniff';
                emojiIndicator = '🌸';
                emojiTimeout = 90;
                if (!pBubbleText) {
                  pBubbleText = '花朵闻起来甜丝丝的，真香！🌸';
                  pBubbleTimeout = 90;
                }
              } else if (roll < 0.45) {
                status = 'play';
                emojiIndicator = '⭐';
                emojiTimeout = 90;
                if (!pBubbleText) {
                  pBubbleText = '蹦一蹦，跳一跳，身体最健康！🤸';
                  pBubbleTimeout = 90;
                }
              } else if (roll < 0.65) {
                status = 'jump';
                emojiIndicator = '✨';
                emojiTimeout = 70;
              } else {
                status = 'idle';
              }
            }

            // 3. WANDER PATH GENERATION: Generate new wander targets if idle and weather is sunny/cloudy
            if (!isWet && status !== 'walk' && Math.random() < 0.02) {
              targetX = Math.round(120 + Math.random() * (gardenWidth - 240));
              targetY = Math.round(190 + Math.random() * (gardenHeight - 210));
              status = 'walk';
            }
          }

          return {
            ...gp,
            x: Math.round(x),
            y: Math.round(y),
            targetX,
            targetY,
            status,
            pBubbleText,
            pBubbleTimeout,
            emojiIndicator,
            emojiTimeout,
          };
        });
      });
    }, 45); // ~22fps smooth ticking

    return () => clearInterval(tickTimer);
  }, [weather]);

  // Visual rain drops generator count
  const rainDrops = useMemo(() => Array.from({ length: 24 }), []);
  const snowFlakes = useMemo(() => Array.from({ length: 20 }), []);

  // Utility to locate closest shelter pavilion coordinates
  const findNearestPavilion = (x: number, y: number): Pavilion => {
    let bestPav = PAVILIONS[0];
    let minDist = 999999;
    PAVILIONS.forEach((p) => {
      const dx = (p.x + p.width/2) - x;
      const dy = (p.y + p.height/2) - y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < minDist) {
        minDist = dist;
        bestPav = p;
      }
    });
    return bestPav;
  };

  const getDistance = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Convert string hash identifier to unique positional offset variance
  const hashIdToOffset = (id: string, max: number): number => {
    let sum = 0;
    for (let i = 0; i < id.length; i++) {
        sum += id.charCodeAt(i);
    }
    return (sum % max) - max / 2;
  };

  // Check if a coordinates is currently sheltered by any pavilion structure bounds
  const checkIsSheltered = (x: number, y: number): boolean => {
    return PAVILIONS.some((p) => {
      // Check boundaries with simple pad
      return (
        x >= p.x - 15 &&
        x <= p.x + p.width + 15 &&
        y >= p.y - 10 &&
        y <= p.y + p.height + 40
      );
    });
  };

  // Emotion tag styling based on pet mood
  const getMoodTagStyle = (mood: number) => {
    if (mood > 80) return { border: 'border-emerald-500/20 text-emerald-300 bg-emerald-500/10', emoji: '😆' };
    if (mood > 50) return { border: 'border-indigo-500/20 text-indigo-300 bg-indigo-500/10', emoji: '😊' };
    if (mood > 30) return { border: 'border-amber-500/20 text-amber-300 bg-amber-500/10', emoji: '😐' };
    return { border: 'border-rose-500/20 text-rose-300 bg-rose-500/10 animate-bounce', emoji: '😢' };
  };

  return (
    <div className="flex flex-col gap-5 max-w-7xl mx-auto w-full px-4 py-2 select-none">
      {/* Garden Top Toolbar Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl shadow-2xl gap-3">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🌿</span>
          <div>
            <h2 className="text-base font-black text-white">班级萌宠花草园</h2>
            <p className="text-[10px] sm:text-xs text-slate-350 font-semibold leading-none mt-0.5">
              班级所有宠物自由生活嬉戏的共享互动空间。天气自动更迭哦！
            </p>
          </div>
        </div>

        {/* Manual Weather Controls */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
          <span className="text-[10px] text-slate-400 font-extrabold pr-1">🌤️ 天气调控:</span>
          <div className="bg-white/5 p-1 rounded-2xl flex gap-1 border border-white/10">
            {(['sunny', 'cloudy', 'rainy', 'snowy'] as WeatherType[]).map((w) => {
              const labelMap: Record<WeatherType, { e: string; n: string }> = {
                sunny: { e: '☀️', n: '晴天' },
                cloudy: { e: '☁️', n: '阴天' },
                rainy: { e: '🌧️', n: '小雨' },
                snowy: { e: '❄️', n: '飘雪' },
              };
              const isSelected = weather === w;
              return (
                <button
                  key={w}
                  onClick={() => setWeather(w)}
                  className={`
                    py-1.5 px-3 rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer transition-all outline-none
                    ${
                      isSelected
                        ? 'bg-indigo-500/20 shadow-lg text-white scale-105 border border-indigo-500/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }
                  `}
                  title={labelMap[w].n}
                >
                  <span>{labelMap[w].e}</span>
                  <span className="hidden md:inline">{labelMap[w].n}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Interactive Meadow Sandbox container */}
      <div className="relative w-full overflow-x-auto rounded-3xl border border-white/10 shadow-[0_0_30px_rgba(99,102,241,0.15)] bg-gradient-to-b from-slate-900 via-indigo-950/80 to-slate-900">
        
        {/* Horizontal scroll container constraints */}
        <div 
          className="relative min-w-[1050px] overflow-hidden"
          style={{ width: `${gardenWidth}px`, height: `${gardenHeight}px` }}
        >
          {/**************** BACKGROUND ENVIRONMENT SCENERY ****************/}
          {/* Floating fluff clouds */}
          <div className="absolute top-6 left-12 opacity-75 animate-[pulse_6s_infinite_alternate] pointer-events-none text-4xl">☁️</div>
          <div className="absolute top-12 right-28 opacity-65 animate-[pulse_8s_infinite_alternate] pointer-events-none text-5xl">☁️</div>
          <div className="absolute top-4 left-1/2 opacity-55 animate-[pulse_10s_infinite_alternate] pointer-events-none text-3xl">☁️</div>

          {/* Mountains in background */}
          <div className="absolute bottom-28 left-0 right-0 h-20 bg-emerald-300/40 rounded-t-[100%] blur-[2px] pointer-events-none" />

          {/* Butterflies/Flowers scattering */}
          <span className="absolute bottom-16 left-28 text-sm opacity-60">🌸</span>
          <span className="absolute bottom-24 left-[35%] text-xs opacity-50">🌼</span>
          <span className="absolute bottom-12 left-1/2 text-sm opacity-60">🌻</span>
          <span className="absolute bottom-20 right-36 text-xs opacity-50">🌷</span>
          <span className="absolute bottom-14 right-1/2 text-sm opacity-60">🌺</span>

          {/* Fluttering butterflies */}
          <motion.span
            animate={{ x: [0, 40, -10, 0], y: [0, -30, 10, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            className="absolute bottom-32 left-48 text-lg"
          >
            🦋
          </motion.span>
          <motion.span
            animate={{ x: [0, -60, 20, 0], y: [0, -40, 20, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear', delay: 2 }}
            className="absolute bottom-24 right-64 text-base"
          >
            🦋
          </motion.span>

          {/**************** WEATHER LAYERS (Rain, Snow) ****************/ }
          {/* 1. Rainy Drops */}
          {weather === 'rainy' && (
            <div className="absolute inset-0 bg-sky-950/20 pointer-events-none">
              {rainDrops.map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: -20, x: Math.random() * gardenWidth }}
                  animate={{ y: gardenHeight + 20, x: `calc(${Math.random() * gardenWidth}px + 40px)` }}
                  transition={{
                    duration: 1.5 + Math.random() * 0.8,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: Math.random() * 2,
                  }}
                  className="absolute w-[2px] h-4 bg-sky-400 opacity-60 rounded-full"
                />
              ))}
            </div>
          )}

          {/* 2. Snowy Flakes */}
          {weather === 'snowy' && (
            <div className="absolute inset-0 bg-slate-900/10 pointer-events-none">
              {snowFlakes.map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: -10, x: Math.random() * gardenWidth, rotate: 0 }}
                  animate={{
                    y: gardenHeight + 10,
                    x: `calc(${Math.random() * gardenWidth}px + ${Math.sin(i) * 50}px)`,
                    rotate: 360,
                  }}
                  transition={{
                    duration: 4 + Math.random() * 3,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: Math.random() * 3,
                  }}
                  className="absolute text-white font-serif pointer-events-none text-xs"
                >
                  ❄️
                </motion.div>
              ))}
            </div>
          )}

          {/**************** PAVILION SHEDS SHELTERS ****************/ }
          {PAVILIONS.map((pav) => (
            <div
              key={pav.id}
              className="absolute z-10 flex flex-col items-center select-none"
              style={{ left: `${pav.x}px`, top: `${pav.y}px`, width: `${pav.width}px` }}
            >
              {/* Thatched/Wood Chinese traditional Gazebo drawings */}
              {/* Roof */}
              <div className="w-[110%] h-8 bg-amber-800 rounded-b-xl border-x-8 border-t-8 border-amber-900 shadow-md relative">
                <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 text-base text-amber-500">{pav.emoji}</div>
              </div>
              {/* Columns */}
              <div className="w-[90%] flex justify-between h-20 bg-transparent relative border-x-4 border-amber-800 px-1">
                {/* Name sign hanger board in pavilion center */}
                <span className="absolute top-1 left-1/2 -translate-x-1/2 bg-amber-900/90 text-white font-bold text-[9px] px-2 py-0.5 rounded border border-amber-700/80 shadow-sm leading-none flex items-center justify-center whitespace-nowrap">
                  {pav.name}
                </span>
                
                {/* Ground border shadow floor */}
                <div className="absolute bottom-0 left-[-15px] right-[-15px] h-3 bg-amber-900/15 rounded-full blur-[1px]" />
              </div>
            </div>
          ))}

          {/**************** ACTIVE PET REPRESENTATIONS ****************/ }
          {gardenPets.map((gp) => {
            const isSheltered = checkIsSheltered(gp.x, gp.y);
            // If rainy/snowy and outside a pavilion shelter, show umbrella indicator over their heads
            const showUmbrella = (weather === 'rainy' || weather === 'snowy') && !isSheltered;
            const moodStyle = getMoodTagStyle(gp.pet.mood);

            return (
              <div
                key={gp.id}
                onClick={() => navigate(`/pet/${gp.id}`)}
                className="absolute z-20 flex flex-col items-center cursor-pointer group"
                style={{
                  left: `${gp.x}px`,
                  top: `${gp.y}px`,
                  transform: 'translate(-50%, -85%)', // Centered relative to bottom feet
                  transition: 'left 45ms linear, top 45ms linear',
                }}
              >
                {/* 1. Floating Speech Bubble (Above the pet) */}
                <AnimatePresence>
                  {gp.pBubbleText && (
                    <div className="absolute top-[-60px] whitespace-normal w-40 z-30 pointer-events-none">
                      <div className="relative bg-slate-950/90 text-white text-[10px] py-1.5 px-2.5 rounded-xl shadow-lg border border-indigo-500/30 text-center font-bold font-sans backdrop-blur-sm">
                        {gp.pBubbleText}
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-950 border-r border-b border-indigo-500/30 rotate-45" />
                      </div>
                    </div>
                  )}
                </AnimatePresence>

                {/* 2. Micro overlays: Active status emoji (Sniffing 🌸, jumping ⭐) or Umbrella `☂️` */}
                <div className="absolute top-[-30px] flex items-center justify-center gap-1">
                  {gp.emojiIndicator && (
                    <motion.span
                      animate={{ scale: [1, 1.4, 0.9], y: [-5, -18, -5], opacity: [0.9, 0.4, 0.9] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-base"
                    >
                      {gp.emojiIndicator}
                    </motion.span>
                  )}
                  {showUmbrella && (
                    <motion.span
                      animate={{ y: [-1, 1, -1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-base drop-shadow-sm"
                    >
                      ☂️
                    </motion.span>
                  )}
                </div>

                {/* 3. Core Animating Sprite Body */}
                <div className="transition-all hover:scale-110 duration-200 active:scale-95">
                  <PetSprite
                    petType={gp.pet.petType}
                    level={gp.pet.level}
                    mood={gp.pet.mood}
                    energy={gp.pet.energy}
                    hunger={gp.pet.hunger}
                    costume={gp.pet.activeCostume}
                    size="md"
                    // Standard wiggle animations inside garden representation
                    isAnimated={gp.status !== 'idle'}
                  />
                </div>

                {/* 4. Cute Interactive Name Tag under their feet */}
                <div
                  className={`
                    mt-1 py-0.5 px-2 rounded-full border shadow-md text-[9px] font-bold text-center flex items-center gap-1 select-none backdrop-blur-md group-hover:scale-105 transition-transform
                    ${moodStyle.border}
                  `}
                >
                  <span className="text-[10px] leading-none shrink-0">{moodStyle.emoji}</span>
                  <span className="text-white truncate max-w-[50px]">{gp.pet.petName}</span>
                  <span className="text-[8px] opacity-70 scale-90">L.{gp.pet.level}</span>
                </div>
                
                {/* Little auxiliary student indicator tag */}
                <span className="text-[7px] text-slate-300 bg-slate-950/65 border border-white/5 px-1 py-0.2 rounded mt-0.5 pointer-events-none truncate max-w-[65px] font-bold">
                  🎓 {gp.pet.studentName}
                </span>
              </div>
            );
          })}

          {/* Classroom Empty instruction warning inside garden */}
          {pets.length === 0 && (
            <div className="absolute inset-x-0 bottom-16 flex flex-col items-center justify-center pointer-events-none mt-10">
              <span className="text-4xl animate-bounce mb-2">🎈</span>
              <p className="bg-slate-900/95 border-2 border-dashed border-indigo-500/30 rounded-2xl py-3 px-6 text-indigo-300 text-xs font-black shadow-lg text-center backdrop-blur-md">
                花草园空荡荡的，先返回首页领养一只可爱的小萌宠吧！🎉
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Scroll Tip panel */}
      <div className="text-center text-[10px] text-slate-450 font-bold mb-2">
        💡 提示：如果萌宠走出了视野，可横向滑动上方花草园沙盒进行寻找哦！点击萌宠可以进入详细面板喂食或奖励！
      </div>
    </div>
  );
}
