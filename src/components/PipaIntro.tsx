import { useState, useRef, useEffect, TouchEvent, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playPipaString } from '../utils/audio';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface PipaIntroProps {
  onEnterApp: () => void;
}

const PENTATONIC_FREQS = [196.00, 220.00, 261.63, 293.66]; // G3, A3, C4, D4 (宫 商 角 徵)
const STRING_NAMES = ['缠弦 (G)', '老弦 (A)', '中弦 (C)', '子弦 (D)'];

export default function PipaIntro({ onEnterApp }: PipaIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visitedStrings, setVisitedStrings] = useState<Set<number>>(new Set());
  const [activated, setActivated] = useState(false); // Whether "循声入画" button is revealed
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [transitioning, setTransitioning] = useState(false);
  
  // Parallax positions: subtle normalized coordinates (-0.5 to 0.5)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // String interactive state tracking
  // We model 4 strings running from bottom-left to top-right
  const [stringsState, setStringsState] = useState([
    { id: 0, bentX: 0, bentY: 0, isDragging: false, vibration: 0 },
    { id: 1, bentX: 0, bentY: 0, isDragging: false, vibration: 0 },
    { id: 2, bentX: 0, bentY: 0, isDragging: false, vibration: 0 },
    { id: 3, bentX: 0, bentY: 0, isDragging: false, vibration: 0 }
  ]);

  const activeDragIndex = useRef<number | null>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const rippleIdCounter = useRef(0);

  // Vibration decay loop
  useEffect(() => {
    let animationId: number;
    const updateVibration = () => {
      setStringsState(prev => 
        prev.map(str => {
          if (str.isDragging) return str;
          if (str.vibration > 0.05) {
            // Decay vibration amplitude over time and oscillate
            const newVib = str.vibration * 0.88;
            // Generate a fast back-and-forth oscillation displacement
            const phase = Date.now() * 0.06; 
            const displacementX = Math.sin(phase) * newVib * 15;
            const displacementY = Math.cos(phase) * newVib * 5;
            return {
              ...str,
              vibration: newVib,
              bentX: displacementX,
              bentY: displacementY
            };
          } else {
            return { ...str, vibration: 0, bentX: 0, bentY: 0 };
          }
        })
      );
      animationId = requestAnimationFrame(updateVibration);
    };

    updateVibration();
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Background cover image
  const bgImg = 'https://raw.githubusercontent.com/shuanan07/pipa/main/style.png'; 

  // Add a ripple at client coordinates, converting to internal percentages
  const triggerRipple = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    const newId = rippleIdCounter.current++;
    setRipples(prev => [...prev, { id: newId, x, y, size: 0 }]);

    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newId));
    }, 2800);
  };

  // String interaction handlers
  const handleStringPress = (index: number, clientX: number, clientY: number) => {
    activeDragIndex.current = index;
    dragStartPos.current = { x: clientX, y: clientY };
    setStringsState(prev => 
      prev.map((str, idx) => idx === index ? { ...str, isDragging: true, vibration: 0 } : str)
    );
  };

  const handleGlobalMove = (clientX: number, clientY: number) => {
    // 1. Calculate Parallax movement
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = (clientX - rect.left) / rect.width - 0.5; // range: -0.5 to 0.5
      const relativeY = (clientY - rect.top) / rect.height - 0.5; // range: -0.5 to 0.5
      setMousePos({ x: relativeX, y: relativeY });
    }

    // 2. Calculate String dragging pull
    if (activeDragIndex.current === null) return;
    const idx = activeDragIndex.current;
    
    const dx = clientX - dragStartPos.current.x;
    const dy = clientY - dragStartPos.current.y;
    
    const distanceLimit = 55; // Max pull width in pixels
    const cappedDeltaX = Math.max(-distanceLimit, Math.min(distanceLimit, dx));
    const cappedDeltaY = Math.max(-distanceLimit, Math.min(distanceLimit, dy));

    setStringsState(prev => 
      prev.map((str, i) => i === idx ? { ...str, bentX: cappedDeltaX, bentY: cappedDeltaY } : str)
    );
  };

  const handleGlobalRelease = (clientX: number, clientY: number) => {
    if (activeDragIndex.current === null) return;
    const idx = activeDragIndex.current;
    
    // Calculate exact stroke intensity (how far string was pulled)
    const currentBend = stringsState[idx];
    const pullMagnitude = Math.sqrt(currentBend.bentX * currentBend.bentX + currentBend.bentY * currentBend.bentY);
    const normalizedIntensity = Math.min(1.5, pullMagnitude / 15);

    activeDragIndex.current = null;

    // Pluck physics snap and play synthesized sound!
    playPipaString(PENTATONIC_FREQS[idx], normalizedIntensity);
    triggerRipple(clientX, clientY);

    // Record visit to unlock the app (needs 3 distinct strings plucked)
    setVisitedStrings(prev => {
      const next = new Set(prev);
      next.add(idx);
      if (next.size >= 3 && !activated) {
        setActivated(true);
      }
      return next;
    });

    // Reset dragging to start rapid decay vibration
    setStringsState(prev => 
      prev.map((str, i) => i === idx ? { 
        ...str, 
        isDragging: false, 
        vibration: Math.max(0.5, normalizedIntensity) 
      } : str)
    );
  };

  // Click handler to enter app when calligraphy button is active
  const handleProceed = () => {
    setTransitioning(true);
    // Vibrate all strings wildly on transition!
    setStringsState(prev => prev.map(str => ({ ...str, vibration: 1.5 })));
    // Play full pentatonic chords in rolling harmony!
    PENTATONIC_FREQS.forEach((freq, i) => {
      setTimeout(() => {
        playPipaString(freq, 1.2);
      }, i * 140);
    });

    setTimeout(() => {
      onEnterApp();
    }, 1500); // Wait for transition fade
  };

  // Exact coordinates matching the diagonal alignment of Pipa (bridge to pegbox)
  // Inside the 1000x1000 viewport matching standard aspect ratio 1.4145 (3508 x 2480)
  const stringCoords = [
    { sX: 18, sY: 78, eX: 74, eY: 18 },  // String 1 (Thickest) - Leftmost
    { sX: 20, sY: 80, eX: 75, eY: 20 },  // String 2
    { sX: 22, sY: 82, eX: 76, eY: 22 },  // String 3
    { sX: 24, sY: 84, eX: 77, eY: 24 }   // String 4 (Thinnest) - Rightmost
  ];

  return (
    <div 
      ref={containerRef}
      id="pipa-intro-container"
      className="relative w-full h-screen overflow-hidden bg-[#0d1620] flex items-center justify-center select-none"
      onMouseMove={(e) => handleGlobalMove(e.clientX, e.clientY)}
      onMouseUp={(e) => handleGlobalRelease(e.clientX, e.clientY)}
      onMouseLeave={(e) => activeDragIndex.current !== null && handleGlobalRelease(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches.length > 0) {
          handleGlobalMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={(e) => {
        if (e.changedTouches.length > 0) {
          handleGlobalRelease(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
      }}
    >
      {/* Dynamic Keyframes injected locally */}
      <style>{`
        @keyframes custom-fog-slow-left {
          0% { transform: translate(-10%, -5%) scale(1.0); }
          50% { transform: translate(15%, 5%) scale(1.08); }
          100% { transform: translate(-10%, -5%) scale(1.0); }
        }
        @keyframes custom-fog-slow-right {
          0% { transform: translate(15%, 5%) scale(1.08); }
          50% { transform: translate(-10%, -5%) scale(1.0); }
          100% { transform: translate(15%, 5%) scale(1.08); }
        }
        @keyframes wave-periodic {
          0% { transform: translateX(0) scaleY(1.0); }
          50% { transform: translateX(-35px) scaleY(1.1); }
          100% { transform: translateX(0) scaleY(1.0); }
        }
      `}</style>

      {/* ==================== 1. 最底层：水彩月夜江景 (Bottom Layer) ==================== */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ 
          backgroundImage: `url(${bgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transform: `scale(1.04) translate(${mousePos.x * -7}px, ${mousePos.y * -5}px)`,
          filter: transitioning ? 'brightness(1.2) contrast(0.95) blur(6px)' : 'brightness(0.55) contrast(1.02)',
          transition: transitioning ? 'all 1.5s ease-in-out' : 'transform 0.15s ease-out'
        }}
      />

      {/* Classic Chinese Shanshui Watercolor Mountains front, middle & back */}
      <div className="absolute inset-x-0 bottom-[10%] h-[50vh] pointer-events-none z-[12] opacity-[0.25] select-none">
        <svg className="w-full h-full" viewBox="0 0 1440 400" preserveAspectRatio="none">
          {/* Back distant peak in light blue-gray */}
          <path d="M 0 350 Q 150 160 320 230 T 640 180 T 960 260 T 1440 240 L 1440 400 L 0 400 Z" fill="#3a4855" />
          {/* Middle layer peak in ink wash color */}
          <path d="M 0 370 Q 240 220 480 290 T 960 210 T 1440 310 L 1440 400 L 0 400 Z" fill="#293440" />
          {/* Foreground near-mountain in deep blue-black slate */}
          <path d="M -50 390 Q 300 270 600 320 T 1200 300 T 1500 390 L 1500 400 L -50 400 Z" fill="#1b242d" />
        </svg>
      </div>

      {/* Floating glowing moon in the sky */}
      <div className="absolute top-[10%] right-[12%] md:right-[20%] w-36 h-36 md:w-48 md:h-48 rounded-full bg-[#E6DDC8]/12 blur-[1.5px] shadow-[0_0_60px_rgba(230,221,200,0.15)] border border-[#E6DDC8]/5 z-[11] pointer-events-none select-none flex items-center justify-center">
        {/* Soft landscape reflection on the moon face */}
        <div className="w-[85%] h-[85%] rounded-full bg-gradient-to-tr from-[#1b242d]/25 to-transparent mix-blend-multiply opacity-50" />
      </div>

      {/* Silk parchment grain backing */}
      <div className="absolute inset-0 bg-paper-grain opacity-10 pointer-events-none z-10 mix-blend-overlay" />
      
      {/* Matte Midnight Ink/Blue glaze shading */}
      <div className="absolute inset-0 bg-[#0d1620]/35 pointer-events-none z-10 mix-blend-multiply" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d1620] via-transparent to-[#050b11]/50 pointer-events-none z-10" />

      {/* ==================== 2. 中远层：缓慢横向移动的薄雾 (Middle-Far Layer) ==================== */}
      <div 
        className="absolute inset-0 pointer-events-none z-10 opacity-[0.28] select-none mix-blend-color-dodge transition-transform duration-200 ease-out"
        style={{
          transform: `translate(${mousePos.x * 12}px, ${mousePos.y * 6}px)`
        }}
      >
        {/* Repeating slow horizontal mist flows */}
        <div 
          className="absolute top-[22%] w-[160%] h-[32%] bg-radial-mist"
          style={{ 
            left: '-30%',
            animation: 'custom-fog-slow-left 18s ease-in-out infinite'
          }} 
        />
        <div 
          className="absolute bottom-[28%] w-[160%] h-[32%] bg-radial-mist"
          style={{ 
            right: '-30%',
            animation: 'custom-fog-slow-right 22s ease-in-out infinite'
          }} 
        />
      </div>

      {/* ==================== 3. 中近层：江面微弱月光反射和缓慢水波 (Middle-Near Layer) ==================== */}
      <div 
        className="absolute bottom-0 left-0 w-full h-[38vh] pointer-events-none z-20 select-none opacity-25 mix-blend-screen transition-transform duration-200 ease-out"
        style={{
          transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -8}px)`
        }}
      >
        {/* Soft shimmery water waves drawn in traditional Gongbi watercolor stroke curves */}
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="w-full h-full fill-none stroke-[#C8AA73]/50 stroke-[0.8] overflow-visible">
          <g style={{ animation: 'wave-periodic 14s ease-in-out infinite' }}>
            <path d="M -100 100 Q 150 75 400 100 T 900 100 T 1400 100" />
            <path d="M -100 135 Q 200 115 500 135 T 1000 135 T 1500 135" opacity="0.6" />
          </g>
          <g style={{ animation: 'wave-periodic 19s ease-in-out infinite', animationDelay: '-4s' }}>
            <path d="M -50 115 Q 180 90 450 115 T 950 115 T 1450 115" stroke="#E6DDC8" opacity="0.4" />
            <path d="M -50 155 Q 240 130 550 155 T 1050 155 T 1550 155" opacity="0.5" />
          </g>
        </svg>
      </div>

      {/* ==================== SVG Water-ink Expanding Ripples (Reactive) ==================== */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-25">
        <defs>
          <radialGradient id="inkRippleGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7A4038" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#232D39" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#232D39" stopOpacity="0" />
          </radialGradient>
          
          <filter id="inkGradBleed" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="35" xChannelSelector="R" yChannelSelector="G" result="displace" />
            <feGaussianBlur in="displace" stdDeviation="4" />
          </filter>

          <filter id="rippleWavyLine" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="22" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <AnimatePresence>
          {ripples.map(rip => (
            <g key={rip.id} style={{ mixBlendMode: 'multiply' }}>
              {/* Watercolor Ink Bleed Oval Spot */}
              <motion.circle
                cx={`${rip.x}%`}
                cy={`${rip.y}%`}
                initial={{ r: 0, opacity: 0.65 }}
                animate={{ r: 240, opacity: 0 }}
                transition={{ duration: 3.5, ease: 'easeOut' }}
                fill="url(#inkRippleGrad)"
                filter="url(#inkGradBleed)"
              />

              {/* Layer 1: Fine Ochre Water-line (赭石线摹) */}
              <motion.circle
                cx={`${rip.x}%`}
                cy={`${rip.y}%`}
                initial={{ r: 0, opacity: 0.65 }}
                animate={{ r: 140, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.6, ease: 'easeOut' }}
                stroke="#C8AA73"
                strokeWidth="1.2"
                fill="none"
                filter="url(#rippleWavyLine)"
              />

              {/* Layer 2: Delicate Cinnabar Water-line (朱砂重澜) */}
              <motion.circle
                cx={`${rip.x}%`}
                cy={`${rip.y}%`}
                initial={{ r: 0, opacity: 0.55 }}
                animate={{ r: 200, opacity: 0 }}
                transition={{ duration: 3.2, ease: 'easeOut', delay: 0.12 }}
                stroke="#7A4038"
                strokeWidth="0.8"
                fill="none"
                filter="url(#rippleWavyLine)"
              />
            </g>
          ))}
        </AnimatePresence>
      </svg>

      {/* ==================== 4. 前景层：完整琴身与交互琴弦 (Foreground) - Centered Absolute Visual Focus ==================== */}
      <div 
        className="absolute left-1/2 top-1/2 w-[45vw] md:w-[48vw] max-w-[540px] pointer-events-none z-30 flex items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: `translate(calc(-50% + ${mousePos.x * 16}px), calc(-50% + ${mousePos.y * 8}px))`
        }}
      >
        {/* Matching exact native image aspect ratio to avoid any geometric shifting or drift */}
        <div className="relative w-full aspect-[3508/2480] pointer-events-none">
          
          {/* Complete Authentic watercolor Pipa Illustration with soft moonlight shadow halo edges */}
          <img 
            src="https://raw.githubusercontent.com/shuanan07/pipa/main/pipa.png" 
            alt="工笔国韵琵琶" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain select-none pointer-events-none filter brightness-[1.03] contrast-[1.01] drop-shadow-[0_20px_50px_rgba(200,170,115,0.18)]"
            style={{
              maskImage: 'radial-gradient(circle, black 85%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(circle, black 85%, transparent 100%)'
            }}
          />
          
          {/* Integrated Interactive Strings overlay */}
          <svg 
            viewBox="0 0 1000 1000" 
            className="absolute inset-0 w-full h-full overflow-visible pointer-events-auto z-40"
          >
            <defs>
              <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feColorMatrix type="matrix" values="
                  0 0 0 0 0.78
                  0 0 0 0 0.66
                  0 0 0 0 0.45
                  0 0 0 0.8 0
                " />
                <feMerge>
                  <feMergeNode />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Pipa Bridge visual anchor node */}
            <path 
              d="M 160 810 L 250 720 L 265 735 L 175 825 Z" 
              fill="rgba(122, 64, 56, 0.22)" 
              stroke="rgba(200, 170, 115, 0.4)" 
              strokeWidth="1.5"
            />

            {/* Dynamic string interactive loops */}
            {stringCoords.map((coord, idx) => {
              const state = stringsState[idx];
              
              // Map coords directly inside SVG
              const startX = coord.sX * 10;
              const startY = coord.sY * 10;
              const endX = coord.eX * 10;
              const endY = coord.eY * 10;

              // Pull point bending calculation
              const midX = (startX + endX) / 2 + state.bentX;
              const midY = (startY + endY) / 2 + state.bentY;

              const stringColor = idx === 0 ? '#C8AA73' : idx === 3 ? '#E6DDC8' : 'rgba(230,221,200,0.85)';
              const stringWidth = 4.2 - idx * 0.8; // thicker to thinner

              return (
                <g key={state.id} className="cursor-pointer group">
                  {/* Broad hitbox to provide generous comfortable plucking area */}
                  <path
                    d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                    stroke="transparent"
                    strokeWidth="38"
                    fill="none"
                    className="cursor-pointer"
                    onMouseDown={(e) => handleStringPress(idx, e.clientX, e.clientY)}
                    onTouchStart={(e) => {
                      if (e.touches.length > 0) {
                        handleStringPress(idx, e.touches[0].clientX, e.touches[0].clientY);
                      }
                    }}
                  />

                  {/* Shimmering visible silk string */}
                  <path
                    d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                    stroke={stringColor}
                    strokeWidth={stringWidth}
                    fill="none"
                    filter="url(#goldGlow)"
                    className="transition-all duration-75 pointer-events-none"
                    opacity={state.isDragging ? 1.0 : 0.72}
                  />

                  {/* Interactive tracking point */}
                  {state.isDragging && (
                    <circle
                      cx={midX}
                      cy={midY}
                      r="4.5"
                      fill="#E6DDC8"
                      className="animate-ping pointer-events-none"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* ==================== 5. 顶栏：幽雅国风指南说明 (Left-top Guides) ==================== */}
      <div className="absolute top-12 left-10 text-left pointer-events-none select-none z-30">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4 }}
        >
          <h1 className="text-xl md:text-2xl font-serif text-[#C8AA73] tracking-[0.4em] font-light shadow-text-gold">余音千载</h1>
          <div className="h-[1px] w-24 bg-[#C8AA73]/30 my-2" />
          <p className="text-[10px] md:text-xs font-sans text-[#E6DDC8]/60 tracking-[0.2em] font-light max-w-[280px] sm:max-w-xs leading-relaxed">
            浔阳江畔，秋月悬空。<br />
            划拨朱丝，聆听大唐琵琶古意。
          </p>
        </motion.div>
      </div>

      {/* Leftbottom pentatonic strings status tracker */}
      <div className="absolute bottom-12 left-10 text-left z-35 pointer-events-none flex flex-col space-y-1">
        {STRING_NAMES.map((name, i) => {
          const played = visitedStrings.has(i);
          return (
            <div key={i} className="flex items-center space-x-2 text-[10px] font-sans tracking-widest">
              <span className={`w-1 h-1 rounded-full ${played ? 'bg-[#C8AA73]' : 'bg-[#586067]'}`} />
              <span className={played ? 'text-[#E6DDC8]/90 font-medium' : 'text-[#454E57]'}>{name}</span>
            </div>
          );
        })}
      </div>

      {/* ==================== 6. 入口文字“循声入画” (Right side Empty Area) ==================== */}
      <div 
        className="absolute right-[6%] sm:right-[10%] md:right-[13%] top-[45%] -translate-y-1/2 z-45 flex flex-col items-center"
      >
        <AnimatePresence>
          {activated && !transitioning && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -15 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="flex flex-col items-center select-none animate-bounce"
              style={{ animationDuration: '4s' }}
            >
              {/* Dynamic leading gold line */}
              <div className="w-[1px] h-14 bg-gradient-to-b from-transparent via-[#C8AA73]/40 to-[#C8AA73]/85 animate-pulse mb-4" />
              
              {/* Elegant Calligraphy entrance button */}
              <button
                onClick={handleProceed}
                id="btn-calligraphy-enter"
                className="group relative cursor-pointer flex flex-col items-center py-6 px-5 transition-all duration-500 rounded-sm"
                style={{ backgroundColor: 'transparent' }}
              >
                {/* Soft ink watercolor wash stain halo backdrop */}
                <div className="absolute inset-0 bg-[#0d1620]/80 rounded-full blur-xl group-hover:bg-[#7A4038]/12 transition-all duration-700 opacity-0 group-hover:opacity-100 pointer-events-none scale-125" />
                
                {/* Micro cinnabar outline red seal on the right side */}
                <div className="absolute top-1/2 left-[125%] -translate-y-1/2 flex flex-col items-center border border-[#7A4038]/50 bg-[#7A4038]/15 text-[#7A4038] py-2.5 px-1.5 text-[9px] font-serif tracking-[0.25em] rounded-[1px] opacity-75 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none leading-none select-none">
                  <span>元和初岁</span>
                  <span className="w-1 h-1 bg-[#7A4038] rounded-full mt-1.5" />
                </div>

                {/* Vertical Gold calligraphy text */}
                <span className="writing-vertical font-serif text-2xl md:text-3.5xl text-[#C8AA73] group-hover:text-[#E6DDC8] tracking-[0.45em] transition-all duration-500 pl-1 font-light text-center shadow-text-gold">
                  循声入画
                </span>

                {/* Underline bracket design */}
                <div className="w-6 h-[1.2px] bg-[#C8AA73]/80 group-hover:w-14 transition-all duration-500 mt-4" />

                {/* Subtitle auxiliary small english */}
                <div className="text-[9px] font-sans tracking-[0.25em] text-[#E6DDC8]/35 mt-1.5 uppercase select-none">
                  Enter Story
                </div>
              </button>

              <p className="text-[10px] font-serif text-[#E6DDC8]/40 tracking-widest mt-4">
                纸原展卷，点墨成画
              </p>
            </motion.div>
          )}

          {!activated && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              className="text-[11px] font-serif text-[#E6DDC8]/60 tracking-[0.25em] text-center max-w-[200px] leading-relaxed select-none border-t border-[#C8AA73]/15 pt-4 absolute right-0 left-[-40px] bottom-0"
            >
              拨动三根以上的琴弦<br />开启卷首画卷
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Screen blur animation on full entry transit */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[#0d1620] z-50 pointer-events-none flex flex-col items-center justify-center text-center"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.2, 0.8, 1] }}
              className="text-2xl font-serif text-[#C8AA73] tracking-[0.6em] pl-[0.6em] shadow-text-gold"
            >
              一曲琵琶越千年，知音共此情。
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
