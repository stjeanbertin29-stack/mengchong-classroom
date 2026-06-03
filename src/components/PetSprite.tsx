import { motion } from 'motion/react';
import { PetType, CostumeId, EvolutionStage } from '../types';

interface PetSpriteProps {
  petType: PetType;
  level: number;
  mood: number;
  energy: number;
  hunger: number;
  costume?: CostumeId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isAnimated?: boolean;
}

export default function PetSprite({
  petType,
  level,
  mood,
  energy,
  hunger,
  costume = 'none',
  size = 'md',
  isAnimated = true,
}: PetSpriteProps) {
  // Determine standard evolution stage based on level
  let stage: EvolutionStage = 'base';
  if (level >= 15) {
    stage = 'evo2';
  } else if (level >= 8) {
    stage = 'evo1';
  }

  // Costumes are inactive in evolved states as requested: "进化后服装失效 (evo1 / evo2 形态的图片优先级高于服装)"
  const activeCostume = stage === 'base' ? costume : 'none';

  // Determine size classes
  const sizeMap = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-40 h-40',
    xl: 'w-56 h-56',
  };

  // Base colors for each pet type (H, S, L format or hex)
  let fillColor = '#FFB84C'; // default orange
  let shadowColor = '#E69E30';
  let spotColor = '#FFF';

  switch (petType) {
    case 'cat':
      fillColor = '#FFB067'; // Soft cream orange
      shadowColor = '#E08E45';
      spotColor = '#FFE8D6';
      break;
    case 'dog':
      fillColor = '#DCA052'; // Golden brown
      shadowColor = '#B87F36';
      spotColor = '#FDF5E6';
      break;
    case 'rabbit':
      fillColor = '#FFC0CB'; // Pinkish peach
      shadowColor = '#E996A5';
      spotColor = '#FFF0F5';
      break;
    case 'hamster':
      fillColor = '#EAA87A'; // Warm beige orange
      shadowColor = '#C18155';
      spotColor = '#FCF4EC';
      break;
    case 'bird':
      fillColor = '#4CC9F0'; // Fluffy cyan blue
      shadowColor = '#3A86C8';
      spotColor = '#FFD166'; // yellow belly
      break;
    case 'turtle':
      fillColor = '#70B774'; // Soft emerald jade green
      shadowColor = '#4B884E';
      spotColor = '#9EE09E';
      break;
  }

  // Adapt fill colors slightly based on evolution for a more radiant magical glow
  if (stage === 'evo1') {
    // Evolved form 1 gets majestic silver/violet tint highlight
    if (petType === 'bird') {
      fillColor = '#FF5C8A'; // Flame Bird!
      shadowColor = '#D0345B';
    } else if (petType === 'turtle') {
      fillColor = '#31917A'; // Dragon emerald green
      shadowColor = '#1B6151';
    } else {
      fillColor = adjustLightness(fillColor, 5); // Glow up
    }
  } else if (stage === 'evo2') {
    // Evolved form 2 gets shining legendary gold sheen and high contrast highlights
    fillColor = '#FFD700'; // Pure Golden!
    shadowColor = '#D4AF37';
    spotColor = '#FFFDD0';
  }

  // Mood variables
  const isHappy = mood > 75 && energy > 40;
  const isSad = mood <= 35 || hunger <= 30;
  const isTired = energy <= 30;

  // Render SVG facial features
  const renderFace = () => {
    // Eyes: custom shapes for moods
    let leftEye = <circle cx="36" cy="46" r="4.5" fill="#2C3E50" />;
    let rightEye = <circle cx="64" cy="46" r="4.5" fill="#2C3E50" />;
    let eyebrows = null;
    let mouth = <path d="M 46 56 Q 50 61 54 56" stroke="#2C3E50" strokeWidth="2.5" strokeLinecap="round" fill="none" />;
    let cheekBlush = (
      <>
        <circle cx="28" cy="52" r="5" fill="#FF8E9E" opacity="0.45" />
        <circle cx="72" cy="52" r="5" fill="#FF8E9E" opacity="0.45" />
      </>
    );

    if (isHappy) {
      // Archer eye shape '^ ^'
      leftEye = (
        <path
          d="M 32 48 Q 36 42 40 48"
          stroke="#2C3E50"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
      );
      rightEye = (
        <path
          d="M 60 48 Q 64 42 68 48"
          stroke="#2C3E50"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
      );
      mouth = (
        <path
          d="M 44 54 Q 50 63 56 54"
          stroke="#2C3E50"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="#E74C3C"
        />
      );
      cheekBlush = (
        <>
          <circle cx="26" cy="54" r="7" fill="#FF5E7E" opacity="0.6" />
          <circle cx="74" cy="54" r="7" fill="#FF5E7E" opacity="0.6" />
          {/* Sparkles of happiness */}
          <motion.path
            d="M 18 36 L 22 40 M 22 36 L 18 40"
            stroke="#FFD700"
            strokeWidth="1.5"
            strokeLinecap="round"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.path
            d="M 78 36 L 82 40 M 82 36 L 78 40"
            stroke="#FFD700"
            strokeWidth="1.5"
            strokeLinecap="round"
            animate={{ scale: [1.2, 1, 1.2], rotate: [90, 0, 90] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          />
        </>
      );
    } else if (isSad) {
      // Tears / Sad curves
      leftEye = (
        <>
          <path
            d="M 32 46 Q 36 50 40 46"
            stroke="#2C3E50"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Crying tear */}
          <motion.ellipse
            cx="32"
            cy="55"
            rx="2"
            ry="4.5"
            fill="#3498DB"
            animate={{ y: [0, 4, 0], opacity: [0.9, 0.4, 0.9] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        </>
      );
      rightEye = (
        <path
          d="M 60 46 Q 64 50 68 46"
          stroke="#2C3E50"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      );
      eyebrows = (
        <>
          <path d="M 31 39 L 39 42" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
          <path d="M 69 39 L 61 42" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
        </>
      );
      mouth = <path d="M 45 59 Q 50 54 55 59" stroke="#2C3E50" strokeWidth="2.5" strokeLinecap="round" fill="none" />;
      cheekBlush = null;
    } else if (isTired) {
      // Horizontal dizzy arches or asleep eyes
      leftEye = <line x1="32" y1="46" x2="40" y2="46" stroke="#2C3E50" strokeWidth="3" strokeLinecap="round" />;
      rightEye = <line x1="60" y1="46" x2="68" y2="46" stroke="#2C3E50" strokeWidth="3" strokeLinecap="round" />;
      eyebrows = (
        <>
          <path d="M 31 41 L 39 41" stroke="#2C3E50" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 69 41 L 61 41" stroke="#2C3E50" strokeWidth="1.5" strokeLinecap="round" />
        </>
      );
      mouth = <circle cx="50" cy="57" r="3" fill="#2C3E50" />;
      cheekBlush = (
        <>
          {/* Sweet sleepy blue blush / tiredness shadow */}
          <ellipse cx="28" cy="51" rx="4" ry="2" fill="#3498DB" opacity="0.30" />
          <ellipse cx="72" cy="51" rx="4" ry="2" fill="#3498DB" opacity="0.30" />
          {/* Floating Zzz */}
          <motion.text
            x="76"
            y="26"
            fontSize="10"
            fontWeight="bold"
            fill="#9B59B6"
            animate={{ y: [-2, -12, -2], opacity: [0, 1, 0], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            Zzz
          </motion.text>
        </>
      );
    }

    return (
      <g id="face-group">
        {eyebrows}
        {leftEye}
        {rightEye}
        {mouth}
        {cheekBlush}
      </g>
    );
  };

  // Render specific pet elements
  const renderPetBody = () => {
    switch (petType) {
      case 'cat':
        return (
          <g id="cat-body">
            {/* Ears */}
            <path d="M 18 35 L 8 10 L 35 24 Z" fill={fillColor} />
            <path d="M 21 32 L 13 14 L 32 23 Z" fill="#FFA3B1" /> {/* Inner ear left */}
            <path d="M 82 35 L 92 10 L 65 24 Z" fill={fillColor} />
            <path d="M 79 32 L 87 14 L 68 23 Z" fill="#FFA3B1" /> {/* Inner ear right */}
            {/* Whiskers */}
            <line x1="18" y1="52" x2="6" y2="50" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
            <line x1="18" y1="56" x2="4" y2="56" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
            <line x1="18" y1="60" x2="8" y2="62" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
            
            <line x1="82" y1="52" x2="94" y2="50" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
            <line x1="82" y1="56" x2="96" y2="56" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
            <line x1="82" y1="60" x2="92" y2="62" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
            
            {/* Main Head and Body */}
            <circle cx="50" cy="50" r="34" fill={fillColor} stroke={shadowColor} strokeWidth="1" />
            
            {/* Spots on forehead */}
            <path d="M 45 16 Q 50 25 55 16 Z" fill={spotColor} opacity="0.7" />
            <path d="M 37 18 Q 41 26 45 20 Z" fill={spotColor} opacity="0.7" />
            <path d="M 55 20 Q 59 26 63 18 Z" fill={spotColor} opacity="0.7" />

            {/* Nose */}
            <polygon points="47,49 53,49 50,53" fill="#E74C3C" />
            {/* Cute cat chest fur */}
            <path d="M 34 76 Q 50 88 66 76" stroke={spotColor} strokeWidth="6" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'dog':
        return (
          <g id="dog-body">
            {/* Floppy ears */}
            <path d="M 12 35 C 4 35, 2 65, 14 70 C 22 72, 24 50, 20 35 Z" fill={shadowColor} />
            <path d="M 88 35 C 96 35, 98 65, 86 70 C 78 72, 76 50, 80 35 Z" fill={shadowColor} />
            
            {/* Main Head / Body */}
            <circle cx="50" cy="50" r="33" fill={fillColor} />
            
            {/* Distinctive dog eye spot */}
            <ellipse cx="32" cy="46" rx="10" ry="12" fill={spotColor} opacity="0.4" />
            
            {/* Snout */}
            <ellipse cx="50" cy="58" rx="13" ry="9" fill="#FFF" stroke={shadowColor} strokeWidth="1" />
            <ellipse cx="50" cy="54" rx="6" ry="4.5" fill="#2C3E50" />
            
            {/* Sweet wagging tongue for happy dogs */}
            {isHappy && (
              <motion.path
                d="M 47 62 C 47 72, 53 72, 53 62 Z"
                fill="#FF6B6B"
                animate={{ scaleY: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </g>
        );

      case 'rabbit':
        return (
          <g id="rabbit-body">
            {/* Tall floppy bunny ears */}
            <g id="bunny-ears">
              {/* Left ear */}
              <path d="M 24 25 C 14 2, 28 -4, 34 22 Z" fill={fillColor} />
              <path d="M 26 22 C 19 6, 28 4, 31 20 Z" fill="#FFA3B1" />
              {/* Right ear */}
              <path d="M 76 25 C 86 2, 72 -4, 66 22 Z" fill={fillColor} />
              <path d="M 74 22 C 81 6, 72 4, 69 20 Z" fill="#FFA3B1" />
            </g>

            {/* Main Body */}
            <circle cx="50" cy="52" r="32" fill={fillColor} />
            {/* Puffy fluffy bunny cheeks */}
            <circle cx="34" cy="60" r="8" fill={spotColor} opacity="0.6" />
            <circle cx="66" cy="60" r="8" fill={spotColor} opacity="0.6" />
            {/* Cute pink triangular nose */}
            <polygon points="48,53 52,53 50,56" fill="#FFA3B1" />
            
            {/* Two buckteeth */}
            {isHappy && (
              <rect x="47" y="58" width="6" height="4" fill="#FFF" rx="1" stroke="#2C3E50" strokeWidth="1" />
            )}
          </g>
        );

      case 'hamster':
        return (
          <g id="hamster-body">
            {/* Small rounded hamster ears */}
            <circle cx="22" cy="24" r="9" fill={shadowColor} />
            <circle cx="22" cy="24" r="5" fill="#FFA3B1" />
            <circle cx="78" cy="24" r="9" fill={shadowColor} />
            <circle cx="78" cy="24" r="5" fill="#FFA3B1" />
            
            {/* Chubby round body */}
            <ellipse cx="50" cy="52" rx="34" ry="32" fill={fillColor} />
            {/* Large belly spot */}
            <ellipse cx="50" cy="62" rx="22" ry="18" fill={spotColor} />
            
            {/* Tiny pink nose */}
            <circle cx="50" cy="52" r="2.5" fill="#FF8E9E" />
            {/* Tiny cute hamster hands */}
            <circle cx="28" cy="68" r="4" fill={shadowColor} />
            <circle cx="72" cy="68" r="4" fill={shadowColor} />
          </g>
        );

      case 'bird':
        return (
          <g id="bird-body">
            {/* Feather head crest */}
            <path d="M 45 18 C 45 5, 55 5, 50 18 Z" fill={shadowColor} />
            <path d="M 38 21 C 38 10, 44 10, 42 20 Z" fill={shadowColor} />
            
            {/* Main Rounded Body */}
            <circle cx="50" cy="50" r="32" fill={fillColor} />
            {/* belly spot */}
            <circle cx="50" cy="58" r="22" fill={spotColor} />

            {/* Cute wings */}
            <motion.path
              d="M 18 50 C 4 50, 10 34, 18 42 Z"
              fill={shadowColor}
              animate={isAnimated ? { rotate: [-5, 15, -5] } : {}}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M 82 50 C 96 50, 90 34, 82 42 Z"
              fill={shadowColor}
              style={{ transformOrigin: '82px 42px' }}
              animate={isAnimated ? { rotate: [5, -15, 5] } : {}}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            
            {/* Giant adorable triangle beak */}
            <polygon points="44,50 56,50 50,60" fill="#FF9F43" />
          </g>
        );

      case 'turtle':
        return (
          <g id="turtle-body">
            {/* Shell lines/Heptagons in background */}
            <g id="turtle-shadow-shell">
              {/* Back Shell border */}
              <circle cx="50" cy="54" r="35" fill={shadowColor} />
              {/* Inside shell hexagons */}
              <circle cx="50" cy="54" r="31" fill="#4B884E" />
              <polygon points="50,27 65,33 65,51 50,60 35,51 35,33" fill="#60AC64" stroke="#4B884E" strokeWidth="1.5" />
              <line x1="50" y1="27" x2="50" y2="23" stroke="#4B884E" strokeWidth="2.5" />
              <line x1="65" y1="33" x2="72" y2="28" stroke="#4B884E" strokeWidth="2.5" />
              <line x1="65" y1="51" x2="73" y2="56" stroke="#4B884E" strokeWidth="2.5" />
              <line x1="35" y1="33" x2="28" y2="28" stroke="#4B884E" strokeWidth="2.5" />
              <line x1="35" y1="51" x2="27" y2="56" stroke="#4B884E" strokeWidth="2.5" />
            </g>

            {/* Rounded soft head overlay */}
            <ellipse cx="50" cy="46" rx="26" ry="22" fill={fillColor} />
            {/* Little pink blush */}
            <circle cx="34" cy="48" r="4" fill="#FF5E7E" opacity="0.4" />
            <circle cx="66" cy="48" r="4" fill="#FF5E7E" opacity="0.4" />
          </g>
        );
    }
  };

  // Render costume accessory layers
  const renderCostume = () => {
    if (activeCostume === 'none') return null;

    if (activeCostume === 'costume1') {
      // 潮流装 (Trendy): Cool neon-blue sunglasses & sporty backwards red/blue cap
      return (
        <g id="trendy-costume">
          {/* Backwards Cap */}
          <path d="M 23 30 C 23 12, 77 12, 77 30 Z" fill="#E74C3C" />
          <path d="M 72 26 L 93 25 L 94 30 L 75 31 Z" fill="#3498DB" /> {/* Cap visor sticking out */}
          <circle cx="50" cy="12" r="3" fill="#F1C40F" /> {/* Little cap button */}
          
          {/* Cool dark sunglasses */}
          <g id="sunglasses">
            {/* Left lens */}
            <rect x="24" y="40" width="22" height="13" rx="4" fill="#2C3E50" stroke="#FFF" strokeWidth="1.5" />
            <line x1="28" y1="43" x2="35" y2="43" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
            {/* Right lens */}
            <rect x="54" y="40" width="22" height="13" rx="4" fill="#2C3E50" stroke="#FFF" strokeWidth="1.5" />
            <line x1="58" y1="43" x2="65" y2="43" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
            {/* Bridge */}
            <rect x="44" y="44" width="12" height="4" fill="#2C3E50" />
          </g>
        </g>
      );
    }

    if (activeCostume === 'costume2') {
      // 皇家装 (Royal): Golden gem-studded crown & red velvet cape
      return (
        <g id="royal-costume">
          {/* Red royal collar cape at bottom */}
          <path d="M 22 72 Q 50 86 78 72 Q 82 82 72 84 Q 50 89 28 84 Q 18 82 22 72" fill="#C0392B" />
          {/* Golden buckle */}
          <circle cx="50" cy="80" r="5" fill="#F1C40F" stroke="#F39C12" strokeWidth="1.5" />
          <circle cx="50" cy="80" r="2.5" fill="#E74C3C" />

          {/* Golden crown */}
          <g id="golden-crown" style={{ transform: 'translate(0, -6px)' }}>
            <polygon points="26,30 32,12 42,24 50,6 58,24 68,12 74,30" fill="#F1C40F" stroke="#D4AF37" strokeWidth="1.5" />
            <rect x="25" y="27" width="50" height="4" rx="1" fill="#F39C12" />
            {/* Crown gems */}
            <circle cx="32" cy="12" r="1.5" fill="#E74C3C" />
            <circle cx="50" cy="6" r="1.5" fill="#9B59B6" />
            <circle cx="68" cy="12" r="1.5" fill="#3498DB" />
            <circle cx="50" cy="22" r="2" fill="#E74C3C" />
          </g>
        </g>
      );
    }

    return null;
  };

  // Render evolution additions
  const renderEvolutionEffects = () => {
    if (stage === 'base') return null;

    if (stage === 'evo1') {
      // Evolved stage 1 (⚡ Awakened): Floating halo + Angel wings flapping
      return (
        <g id="evo1-effects">
          {/* Angel Wings behind */}
          <g id="angel-wings">
            {/* Left wing */}
            <motion.path
              d="M 12 55 C -18 45, -15 15, 10 32"
              fill="#FFF"
              stroke="#E0F7FA"
              strokeWidth="2"
              style={{ transformOrigin: '20px 48px' }}
              animate={isAnimated ? { rotate: [-10, 15, -10], scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Right wing */}
            <motion.path
              d="M 88 55 C 118 45, 115 15, 90 32"
              fill="#FFF"
              stroke="#E0F7FA"
              strokeWidth="2"
              style={{ transformOrigin: '80px 48px' }}
              animate={isAnimated ? { rotate: [10, -15, 10], scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.1 }}
            />
          </g>

          {/* Golden floating halo above head */}
          <motion.ellipse
            cx="50"
            cy="11"
            rx="20"
            ry="4.5"
            fill="none"
            stroke="#FFF9C4"
            strokeWidth="3.5"
            opacity="0.8"
            animate={isAnimated ? { y: [0, -3, 0], scaleX: [1, 1.08, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Outer glowing border for halo */}
          <motion.ellipse
            cx="50"
            cy="11"
            rx="22"
            ry="5.5"
            fill="none"
            stroke="#FFEB3B"
            strokeWidth="1.5"
            opacity="0.5"
            animate={isAnimated ? { y: [0, -3, 0], scaleX: [1, 1.08, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );
    }

    if (stage === 'evo2') {
      // Evolved stage 2 (🌟 Legendary Mythic): Glowing solar ring / aura + giant glowing golden fiery wings + crown
      return (
        <g id="evo2-effects">
          {/* Back Solar Starburst Circle */}
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="#FFD700"
            strokeWidth="2.5"
            strokeDasharray="4,4"
            opacity="0.75"
            animate={isAnimated ? { rotate: [0, 360] } : {}}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          />
          <motion.circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="#FF4500"
            strokeWidth="1"
            opacity="0.4"
            animate={isAnimated ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 3, repeat: Infinity }}
          />

          {/* Majestic Fiery Wings */}
          <g id="fiery-wings">
            {/* Left Phoenix Wing */}
            <motion.path
              d="M 12 55 Q -25 35, -28 6 Q -12 18, 5 35 Q -10 38, -12 55"
              fill="#FFD700"
              stroke="#FF4500"
              strokeWidth="1.5"
              style={{ transformOrigin: '15px 48px' }}
              animate={isAnimated ? { rotate: [-15, 10, -15], scaleY: [1, 1.08, 1] } : {}}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Right Phoenix Wing */}
            <motion.path
              d="M 88 55 Q 125 35, 128 6 Q 112 18, 95 35 Q 110 38, 112 55"
              fill="#FFD700"
              stroke="#FF4500"
              strokeWidth="1.5"
              style={{ transformOrigin: '85px 48px' }}
              animate={isAnimated ? { rotate: [15, -10, 15], scaleY: [1, 1.08, 1] } : {}}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
            />
          </g>

          {/* Pulse Star Halo above head */}
          <g style={{ transform: 'translate(0, -6px)' }}>
            <motion.ellipse
              cx="50"
              cy="10"
              rx="24"
              ry="5.5"
              fill="none"
              stroke="#FFFDD0"
              strokeWidth="4"
              animate={isAnimated ? { y: [-1, -4, -1] } : {}}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Mini star points */}
            <motion.polygon
              points="50,1 52,5 56,5 53,8 54,12 50,10 46,12 47,8 44,5 48,5"
              fill="#FFD700"
              stroke="#FF4500"
              strokeWidth="0.5"
              animate={isAnimated ? { rotate: [0, 360], scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 4, repeat: Infinity }}
              style={{ transformOrigin: '50px 6px' }}
            />
          </g>
        </g>
      );
    }

    return null;
  };

  return (
    <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
      {/* Sprite Shadow */}
      <div className="absolute bottom-[2%] w-[80%] h-[12%] bg-black/8 rounded-full blur-[3px]" />

      {/* Main Animated Sprite Container */}
      <motion.div
        className="w-full h-full flex items-center justify-center"
        animate={
          isAnimated
            ? {
                y: [0, -5, 0],
                rotate: isHappy ? [-1, 1, -1] : isTired ? [-0.5, 0.5, -0.5] : 0,
              }
            : {}
        }
        transition={{
          y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Evolved effects in background (e.g. wings) */}
          {renderEvolutionEffects()}

          {/* Underlay costume attachments if needed */}
          {/* Standard Pet Body & Facial Outline */}
          {renderPetBody()}

          {/* Face elements: Eyes, Cheeks, Mouth, Blush */}
          {renderFace()}

          {/* Costume Overlay: Hat, crown, cape, sunglasses */}
          {renderCostume()}
        </svg>
      </motion.div>
    </div>
  );
}

// Simple color helper
function adjustLightness(hex: string, percent: number): string {
  // Simple hex brightness adjustment for dynamic golden color or glow
  let num = parseInt(hex.replace('#', ''), 16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) + amt,
    G = ((num >> 8) & 0x00ff) + amt,
    B = (num & 0x0000ff) + amt;
  return (
    '#' +
    (
      0x1000000 +
      (R < 255 ? (R < 0 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 0 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 0 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  );
}
