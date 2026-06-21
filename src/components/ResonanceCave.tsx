import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playPipaString } from '../utils/audio';
import { Heart, Send, AlertTriangle, X, ShieldAlert, Sparkles, Filter } from 'lucide-react';
import { LanternMessage } from '../types';

const EMOTIONS = ['漂泊', '失意', '思念', '告别', '被理解', '相逢', '孤独', '希望'] as const;

const INITIAL_MESSAGES: LanternMessage[] = [
  {
    id: 'msg-1',
    sender: '江畔夜客',
    content: '在大城市漂泊了整整四年，凌晨两点打车回家，耳机里突然随机播到一曲古琵琶。忽然想起高中背诵《琵琶行》的那个秋天，当年只觉得文字冗长，如今自己也成了江畔送客的过客。听到这首琴音的陌生人，祝你今夜好梦。',
    tags: ['漂泊', '孤独', '被理解'],
    likes: 42,
    createdAt: Date.now() - 3600000 * 8,
    x: 25,
    y: 32,
    scale: 1,
    opacity: 0.95
  },
  {
    id: 'msg-2',
    sender: '听雨吟',
    content: '辞职后背着琴来江南古镇客居。今日黄昏下起了秋雨，倚楼隔水听琴，真得是“大弦嘈嘈如急雨，小弦切切如私语”。那些在深夜里对自己前途命运的疑惑，大抵也只有在这连绵的水气与弦歌中，才能得到平复了。',
    tags: ['失意', '孤独', '希望'],
    likes: 28,
    createdAt: Date.now() - 3600000 * 4,
    x: 62,
    y: 22,
    scale: 0.95,
    opacity: 0.9
  },
  {
    id: 'msg-3',
    sender: '九江白司马',
    content: '在九江任职三年，每日除了案牍，便是面对荒凉山色。考公失败、亲友离散，真万般无奈。今夜醉酒江头，看那一轮下沉的孤月，感到两千年前白居易在青衫湿透时也是这般境况，登时释怀了。千载之下，文心伴我。',
    tags: ['失意', '告别', '被理解'],
    likes: 89,
    createdAt: Date.now() - 3600000 * 12,
    x: 48,
    y: 48,
    scale: 1.1,
    opacity: 1
  },
  {
    id: 'msg-4',
    sender: '浔阳一叶',
    content: '和最好的朋友在浔阳江边的枫林拍照告别，他今晚就要启程去南方了。主人下马客在船，举酒欲饮无管弦。酒虽然浊，情谊却满。祝兄弟前程似锦，莫愁前路，咱们来日在帝都重开宴席！',
    tags: ['告别', '相逢', '思念'],
    likes: 56,
    createdAt: Date.now() - 3600000 * 2,
    x: 78,
    y: 38,
    scale: 1.05,
    opacity: 0.92
  },
  {
    id: 'msg-5',
    sender: '弄弦客',
    content: '学了近二十年的琵琶，平日里总被说曲高和寡，难以融入大众。今日在此，听见那清澈的相、品敲击之声与指甲揉弦的微小沙响，心头猛震，这古老乐器并不曾走远。谢谢搭建这件艺术馆的老师，我听见了自己的魂灵。',
    tags: ['被理解', '希望', '相逢'],
    likes: 104,
    createdAt: Date.now() - 3600000 * 20,
    x: 18,
    y: 62,
    scale: 1.15,
    opacity: 1
  }
];

export default function ResonanceCave() {
  const [messages, setMessages] = useState<LanternMessage[]>(INITIAL_MESSAGES);
  const [selectedMessage, setSelectedMessage] = useState<LanternMessage | null>(null);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  
  // Tag filtering
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  // Form submitting state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [anonymousNickname, setAnonymousNickname] = useState('');
  const [contentBody, setContentBody] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  
  // Animation Falling Leaf trigger
  const [fallingLeafAnimation, setFallingLeafAnimation] = useState<{
    active: boolean;
    text: string;
    targetX: number;
    targetY: number;
  } | null>(null);

  const [ruleConfirmed, setRuleConfirmed] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Floating ambient water physics animation offsets
  const [waveOffset, setWaveOffset] = useState(0);

  useEffect(() => {
    let intervalId: number;
    let tick = 0;
    const animateWave = () => {
      // Much slower tick rate reduces frequency of swaying motion
      tick += 0.005;
      setWaveOffset(tick);
      
      // Gradually adjust coordinates of lanterns slightly to simulate natural slow flowing water drift
      setMessages(prev => prev.map(msg => {
        // Significantly reduced wave amplitude multipliers for gentler swaying feeling
        const dx = Math.sin(tick + parseFloat(msg.id.replace(/\D/g, '')) * 0.4) * 0.015;
        const dy = Math.cos(tick + parseFloat(msg.id.replace(/\D/g, '')) * 0.7) * 0.012;
        
        return {
          ...msg,
          x: Math.min(94, Math.max(6, msg.x + dx)),
          y: Math.min(85, Math.max(12, msg.y + dy)),
        };
      }));
      
      intervalId = requestAnimationFrame(animateWave);
    };

    animateWave();
    return () => cancelAnimationFrame(intervalId);
  }, []);

  const handleToggleLike = (id: string) => {
    // Play light tone
    playPipaString(523.25, 0.82); // high C note for echo feedback
    
    setMessages(prev => prev.map(msg => {
      if (msg.id === id) {
        return { ...msg, likes: msg.likes + 1, scale: msg.scale * 1.05 };
      }
      return msg;
    }));

    if (selectedMessage && selectedMessage.id === id) {
      setSelectedMessage(prev => prev ? { ...prev, likes: prev.likes + 1 } : null);
    }
  };

  const handleOpenForm = () => {
    setIsFormOpen(true);
    setAnonymousNickname('');
    setContentBody('');
    setSelectedTags([]);
    setFormError('');
    setRuleConfirmed(false);
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      }
      if (prev.length >= 3) {
        return prev; // constraint maximum 3 tags
      }
      return [...prev, tag];
    });
  };

  const handleSubmitHeart = (e: FormEvent) => {
    e.preventDefault();
    if (!anonymousNickname.trim() || anonymousNickname.length < 2) {
      setFormError('昵称长度需大于 2 个字符');
      return;
    }
    if (contentBody.trim().length < 20 || contentBody.trim().length > 300) {
      setFormError('心言字数需在 20 至 300 字以内');
      return;
    }
    if (selectedTags.length === 0) {
      setFormError('请至少选择一个情绪标签');
      return;
    }
    if (!ruleConfirmed) {
      setFormError('请同意社区善意交往共鸣守则');
      return;
    }

    // Set targeted random floating coordinate in our river landscape
    const targetX = 15 + Math.random() * 70; // 15% to 85% range
    const targetY = 20 + Math.random() * 60; // 20% to 80% range

    // Trigger gorgeous autumn Maple Leaf falling layout animation
    setFallingLeafAnimation({
      active: true,
      text: contentBody,
      targetX,
      targetY
    });

    setIsFormOpen(false);
    playPipaString(349.23, 1.0); // F note for launch breeze

    setTimeout(() => {
      // Create new message as the leaf touches down
      const newMsg: LanternMessage = {
        id: `msg-${Date.now()}`,
        sender: anonymousNickname.trim() || '不具名过客',
        content: contentBody.trim(),
        tags: selectedTags,
        likes: 1,
        createdAt: Date.now(),
        x: targetX,
        y: targetY,
        scale: 1.0,
        opacity: 1.0
      };

      setMessages(prev => [newMsg, ...prev]);
      setFallingLeafAnimation(null);
      playPipaString(440.00, 1.1); // A note on splash ripple
    }, 2800); // Animation duration
  };

  // Extract shared tags recommendations
  const getSimiliarRecommendations = (current: LanternMessage) => {
    return messages
      .filter(m => m.id !== current.id)
      .filter(m => m.tags.some(t => current.tags.includes(t)))
      .slice(0, 3);
  };

  // Find other coordinates with overlapping tags for laser filaments highlight
  const getConnections = () => {
    if (!hoveredMessageId && !selectedMessage) return [];
    
    // Determine source
    const activeMsg = messages.find(m => m.id === (hoveredMessageId || selectedMessage?.id));
    if (!activeMsg) return [];

    const connections: { id: string; fromX: number; fromY: number; toX: number; toY: number }[] = [];
    
    messages.forEach(m => {
      if (m.id === activeMsg.id) return;
      // If shares any tags, draw gold thread
      const sharedTags = m.tags.filter(t => activeMsg.tags.includes(t));
      if (sharedTags.length > 0) {
        connections.push({
          id: `${activeMsg.id}-${m.id}`,
          fromX: activeMsg.x,
          fromY: activeMsg.y,
          toX: m.x,
          toY: m.y
        });
      }
    });

    return connections;
  };

  const currentConnections = getConnections();

  // Filter messages
  const filteredMessages = tagFilter 
    ? messages.filter(m => m.tags.includes(tagFilter))
    : messages;

  return (
    <div 
      className="relative w-full min-h-[92vh] flex flex-col items-center justify-between py-12 px-4 bg-[#232D39] text-[#E6DDC8] overflow-hidden select-none"
      id="resonance-section"
    >
      {/* 2. BACKGROUND STARRY INK SKY AND FLOATING SHADOWS */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#232D39] via-[#303B46]/70 to-[#232D39] pointer-events-none" />
      
      {/* Moon glare on top-right */}
      <div className="absolute top-10 right-1/4 w-32 h-32 rounded-full bg-[#E6DDC8]/12 blur-[40px] pointer-events-none" />

      {/* 1. Header and Mood filter row */}
      <div className="w-full max-w-5xl z-10 text-center flex flex-col items-center">
        <div className="flex items-center space-x-2 text-[#C8AA73]">
          <Sparkles size={14} className="animate-spin" style={{ animationDuration: '8s' }} />
          <span className="text-[10px] md:text-xs font-serif tracking-[0.4em] uppercase">
            共鸣 · 江声秋月留词
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-serif text-[#E6DDC8] mt-2 tracking-widest">
          浔阳江畔 · 共鸣树洞
        </h2>
        <div className="h-[1px] w-24 bg-[#C8AA73]/30 my-2" />

        {/* Dynamic Filters tags strip */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 max-w-2xl px-2">
          <button
            onClick={() => setTagFilter(null)}
            className={`px-3 py-1 text-[11px] font-serif rounded-full border transition-all flex items-center space-x-1 ${
              tagFilter === null
                ? 'bg-[#C8AA73] text-[#232D39] border-[#C8AA73]'
                : 'border-[#586067]/40 hover:border-[#C8AA73]/50 text-[#E6DDC8]/70'
            }`}
          >
            <Filter size={10} />
            <span>全部共鸣 ({messages.length})</span>
          </button>

          {EMOTIONS.map(emotion => {
            const count = messages.filter(m => m.tags.includes(emotion)).length;
            const isSelected = tagFilter === emotion;
            return (
              <button
                key={emotion}
                onClick={() => setTagFilter(isSelected ? null : emotion)}
                className={`px-3 py-1 text-[10px] sm:text-[11px] font-serif rounded-full border transition-all ${
                  isSelected
                    ? 'bg-[#7A4038] text-[#E6DDC8] border-[#7A4038] shadow-[0_0_8px_rgba(122,64,56,0.5)]'
                    : 'border-[#586067]/30 hover:border-[#C8AA73]/40 text-[#E6DDC8]/60'
                }`}
              >
                #{emotion} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. THE GRAND INTERACTIVE RIVER VIEWPORT */}
      <div 
        id="river-cave-viewport font-serif"
        className="relative w-full max-w-5xl h-[340px] sm:h-[450px] md:h-[500px] border border-[#C8AA73]/15 rounded bg-radial-river aspect-[16/9] shadow-[inset_0_12px_45px_#232D39,0_10px_40px_rgba(0,0,0,0.6)] my-8 overflow-hidden cursor-crosshair"
      >
        {/* Soft water-paper grain pattern overlay on river */}
        <div className="absolute inset-0 bg-paper-grain opacity-5 pointer-events-none z-10" />

        {/* Slow waving water ripples on background canvas */}
        <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-[#232D39]/30 to-transparent z-[2]" />

        {/* SVG connection filaments */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          <AnimatePresence>
            {currentConnections.map(conn => (
              <motion.line
                key={conn.id}
                x1={`${conn.fromX}%`}
                y1={`${conn.fromY}%`}
                x2={`${conn.toX}%`}
                y2={`${conn.toY}%`}
                stroke="#C8AA73"
                strokeWidth="0.65"
                strokeDasharray="4 4"
                strokeOpacity="0.55"
                initial={{ strokeDashoffset: 100, opacity: 0 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
            ))}
          </AnimatePresence>
        </svg>

        {/* Floating Lantern Nodes */}
        {filteredMessages.map(msg => {
          const isHovered = hoveredMessageId === msg.id;
          const isSelected = selectedMessage?.id === msg.id;
          
          return (
            <div
              key={msg.id}
              className="absolute group"
              id={`lantern-${msg.id}`}
              style={{ 
                left: `${msg.x}%`, 
                top: `${msg.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isHovered || isSelected ? 30 : 10
              }}
            >
              {/* Hot trigger spot */}
              <div
                onMouseEnter={() => setHoveredMessageId(msg.id)}
                onMouseLeave={() => setHoveredMessageId(null)}
                onClick={() => setSelectedMessage(msg)}
                className="relative w-16 h-16 flex items-center justify-center cursor-help pb-2"
              >
                {/* 1. Breathing Golden Halo underlay (Enlarged) */}
                <span 
                  className="absolute w-12 h-12 rounded-full bg-[#C8AA73]/30 blur-[6.5px] group-hover:scale-135 transition-all duration-700 animate-ping"
                  style={{ animationDuration: '4.5s' }}
                />
                
                {/* 2. Visual Core Chinese Paper Lantern representation (Enlarged) */}
                <div 
                  className={`w-5.5 h-7 rounded-sm relative shadow-md transition-all duration-500 flex flex-col justify-between items-center py-1 border ${
                    isSelected 
                      ? 'bg-[#C8AA73] border-[#E6DDC8] scale-125 shadow-[0_0_12px_rgba(200,170,115,0.6)]' 
                      : 'bg-gradient-to-t from-[#7A4038]/90 to-[#C8AA73]/85 border-[#C8AA73]/50 hover:scale-115'
                  }`}
                >
                  {/* Subtle red silk tassel at the bottom */}
                  <span className="absolute -bottom-2 w-[2px] h-2.5 bg-[#7A4038] left-1/2 -translate-x-1/2" />
                  
                  {/* Small calligraphy mark */}
                  <span className={`text-[6.5px] font-serif leading-none select-none scale-90 ${
                    isSelected ? 'text-[#303B46] font-bold' : 'text-[#E6DDC8]/90'
                  }`}>
                    {msg.sender.substring(0, 1)}
                  </span>
                </div>
              </div>

              {/* Hover tiny excerpt tooltip */}
              <AnimatePresence>
                {isHovered && !isSelected && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.92 }}
                    animate={{ opacity: 1, y: -6, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 bg-[#303B46]/95 border border-[#C8AA73]/30 p-2.5 rounded shadow-lg backdrop-blur text-left w-48 sm:w-56 pointer-events-none"
                  >
                    <div className="flex items-center justify-between text-[10px] font-serif text-[#C8AA73] border-b border-[#C8AA73]/15 pb-1 mb-1.5">
                      <span>知音: {msg.sender}</span>
                      <span className="flex items-center"><Heart size={8} className="mr-0.5" />{msg.likes}</span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] font-sans text-[#E6DDC8]/80 leading-relaxed line-clamp-2">
                      “{msg.content}”
                    </p>
                    <div className="flex space-x-1 mt-1.5">
                      {msg.tags.slice(0, 2).map(t => (
                        <span key={t} className="text-[8px] font-serif text-[#C8AA73]/60">#{t}</span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* 3. MAPLE LEAF DROPPING ANIMATION OVERLAY */}
        <AnimatePresence>
          {fallingLeafAnimation && (
            <motion.div
              className="absolute left-1/2 z-45"
              style={{ originY: 0.5 }}
              initial={{ 
                top: '-5%', 
                x: '-50%',
                y: 0,
                rotate: 0, 
                opacity: 0, 
                scale: 1 
              }}
              animate={{ 
                top: `${fallingLeafAnimation.targetY}%`,
                left: `${fallingLeafAnimation.targetX}%`,
                rotate: [0, 10, -10, 15, -5, 10],
                opacity: [0, 1, 1, 0.95],
                scale: [1, 0.9, 0.85, 0.8]
              }}
              transition={{ 
                duration: 2.8, 
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            >
              {/* Beautiful Crimson Maple Leaf Outline Path vector */}
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 100 100" className="w-12 h-12 text-[#7A4038] fill-current drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                  {/* Real intricate vector silhouette for maple leaf */}
                  <path d="M50 15 C52 25, 45 32, 35 34 C42 38, 40 46, 28 42 C34 48, 30 55, 16 52 C25 58, 22 68, 38 64 C35 70, 42 75, 50 82 C58 75, 65 77, 62 64 C78 68, 75 58, 84 52 C70 55, 66 48, 72 42 C60 46, 58 38, 65 34 C55 32, 48 25, 50 15 Z" />
                  {/* Stem */}
                  <line x1="50" y1="80" x2="50" y2="92" stroke="#7A4038" strokeWidth="2.5" />
                </svg>
                {/* Micro calligraphy text fading around the leaf */}
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.8, 0] }}
                  transition={{ duration: 2.5 }}
                  className="text-[9px] font-serif text-[#C8AA73] bg-[#232D39]/80 px-1 rounded absolute top-12 whitespace-nowrap"
                >
                  融身余音...
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty status notice */}
        {filteredMessages.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[#E6DDC8]/30">
            <p className="text-sm font-serif tracking-widest">水月静寂，此类型心声暂未投江</p>
          </div>
        )}
      </div>

      {/* 3. LANTERN SUBMIT ACTION TRIGGER */}
      <div className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4 z-10 px-4">
        <p className="text-[11px] sm:text-xs font-sans text-[#E6DDC8]/60 tracking-wider text-left leading-relaxed max-w-md">
          每一声微光皆是一位不具名过客留在秋夕的泪痕。点击水中的点点灯火，聆听他们遥远的命运。
        </p>

        <button
          onClick={handleOpenForm}
          id="btn-trigger-post"
          className="px-8 py-3.5 bg-[#7A4038] text-[#E6DDC8] hover:bg-[#66322b] border border-[#C8AA73]/15 hover:border-[#C8AA73]/50 rounded font-serif text-sm tracking-[0.2em] shadow-[0_4px_16px_rgba(122,64,56,0.5)] hover:shadow-lg transition-all duration-300 flex items-center space-x-2 pl-[0.2em]"
        >
          <FeatherIcon className="w-4 h-4 animate-bounce" />
          <span>投下一声心语</span>
        </button>
      </div>

      {/* 4. MODAL: DETAILED FULL-SCREEN POPUP FOR A SINGLE MESSAGE */}
      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#232D39]/85 backdrop-blur-md">
            <motion.div
              layoutId={`modal-${selectedMessage.id}`}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative w-full max-w-2xl bg-[#303B46] border border-[#C8AA73]/30 p-6 sm:p-8 rounded-lg shadow-2xl flex flex-col md:flex-row gap-6 overflow-visible"
            >
              {/* Close Button top corner */}
              <button
                onClick={() => setSelectedMessage(null)}
                className="absolute top-4 right-4 p-1 text-[#E6DDC8]/65 hover:text-[#C8AA73] transition-colors"
                title="合折"
              >
                <X size={18} />
              </button>

              {/* Left Column: Post aesthetics */}
              <div className="md:w-1/3 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#C8AA73]/15 pb-4 md:pb-0 md:pr-4">
                <div>
                  <div className="flex items-center space-x-2 text-[#C8AA73]">
                    <span className="w-2 h-2 rounded-full bg-[#7A4038]" />
                    <span className="text-xs font-serif tracking-widest uppercase">
                      不具名过客
                    </span>
                  </div>
                  <h3 className="text-lg font-serif text-[#E6DDC8] mt-1 pr-3">
                    {selectedMessage.sender}
                  </h3>
                  <div className="text-[10px] font-mono text-[#E6DDC8]/40 mt-1">
                    秋夕寄语 · {new Date(selectedMessage.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Tags lists */}
                <div className="mt-4 flex flex-wrap gap-1">
                  {selectedMessage.tags.map(t => (
                    <span key={t} className="px-2 py-0.5 border border-[#C8AA73]/20 bg-[#C8AA73]/5 text-[#C8AA73] rounded-full text-[9px] font-serif">
                      #{t}
                    </span>
                  ))}
                </div>

                {/* Submitting Likes / Appreciation */}
                <div className="mt-6">
                  <button
                    onClick={() => handleToggleLike(selectedMessage.id)}
                    className="w-full py-2 bg-[#7A4038]/20 hover:bg-[#7A4038]/50 border border-[#7A4038]/40 hover:border-[#7A4038] text-[#E6DDC8] rounded flex items-center justify-center space-x-2 text-xs font-serif tracking-widest transition-all"
                  >
                    <Heart size={14} className="fill-[#7A4038] text-[#E6DDC8] animate-pulse" />
                    <span>我也听见了 ({selectedMessage.likes})</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Detailed body content / recommendation */}
              <div className="md:w-2/3 flex flex-col justify-between space-y-4">
                
                {/* Narrative content block */}
                <div>
                  <div className="text-[10px] font-serif text-[#C8AA73]/50 tracking-[0.2em] mb-1">
                    心 语 心 迹
                  </div>
                  <p className="text-sm font-serif text-[#E6DDC8] leading-relaxed tracking-widest text-[#E6DDC8]/90 pl-3 border-l-2 border-[#7A4038] select-text">
                    “{selectedMessage.content}”
                  </p>
                </div>

                {/* Related recommendation titled "与你同频的余音" */}
                <div>
                  <div className="text-[10.5px] font-serif text-[#C8AA73] tracking-[0.2em] mb-2 border-b border-[#C8AA73]/15 pb-1">
                    与你同频的余音
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    {getSimiliarRecommendations(selectedMessage).map(rec => (
                      <div 
                        key={rec.id}
                        onClick={() => setSelectedMessage(rec)}
                        className="p-2 rounded bg-[#232D39]/50 hover:bg-[#7A4038]/10 border border-transparent hover:border-[#C8AA73]/20 cursor-pointer transition-all flex justify-between items-center"
                      >
                        <span className="text-[11px] font-serif text-[#E6DDC8]/80 truncate max-w-[160px]">
                          “{rec.content}”
                        </span>
                        <div className="text-[9px] font-serif text-[#C8AA73] shrink-0">
                          #{rec.tags[0]} · {rec.sender}
                        </div>
                      </div>
                    ))}
                    {getSimiliarRecommendations(selectedMessage).length === 0 && (
                      <span className="text-[10px] font-serif text-white/30 italic">江水孤绝，暂无同类型弦歌</span>
                    )}
                  </div>
                </div>

                {/* Complaining whistleblower trigger */}
                <div className="flex justify-between items-center border-t border-[#586067]/20 pt-2.5">
                  <div className="text-[9px] font-sans text-white/20 flex items-center">
                    <ShieldAlert size={10} className="mr-1" />
                    <span>此馆受唐代司马善意监督，恪行雅言守则。</span>
                  </div>

                  {!reportSuccess ? (
                    <button
                      onClick={() => {
                        setReportSuccess(true);
                        setTimeout(() => setReportSuccess(false), 2000);
                      }}
                      className="text-[10px] font-serif text-[#7A4038] hover:text-[#C8AA73] flex items-center space-x-1"
                    >
                      <AlertTriangle size={10} />
                      <span>投诉此声</span>
                    </button>
                  ) : (
                    <span className="text-[10px] font-serif text-[#C8AA73]">司马已纳，审核中...</span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. MODAL: POST SCROLL WRITING FORM SHEETS */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#232D39]/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-[#303B46] border border-[#C8AA73]/30 p-6 sm:p-8 rounded-lg shadow-2xl flex flex-col text-left"
            >
              {/* Close Button right corner */}
              <button
                onClick={() => setIsFormOpen(false)}
                className="absolute top-4 right-4 p-1 text-[#E6DDC8]/65 hover:text-[#C8AA73] transition-colors"
              >
                <X size={18} />
              </button>

              <h3 className="text-lg font-serif text-[#C8AA73] tracking-widest pl-1 border-l-2 border-[#7A4038] mb-1">
                投下一声心语
              </h3>
              <p className="text-[10px] font-serif text-[#E6DDC8]/55 tracking-wider pl-4 mb-4">
                文辞成风，聚作秋枫落入浔阳，温热千古寒沙。
              </p>

              <form onSubmit={handleSubmitHeart} className="space-y-4">
                {/* 1. Nickname field */}
                <div>
                  <label className="block text-xs font-serif text-[#C8AA73] mb-1.5 tracking-wider">
                    客舟昵称
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={15}
                    placeholder="例如：黄沙过客、司马青衫..."
                    value={anonymousNickname}
                    onChange={(e) => setAnonymousNickname(e.target.value)}
                    className="w-full bg-[#232D39] border border-[#586067]/40 focus:border-[#C8AA73] px-3 py-2 rounded text-xs text-[#E6DDC8] outline-none font-serif transition-colors"
                  />
                </div>

                {/* 2. Text body field */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-serif text-[#C8AA73] tracking-wider">
                      心声字词 (20~300字)
                    </label>
                    <span className={`text-[10px] font-mono ${contentBody.length < 20 || contentBody.length > 300 ? 'text-[#7A4038]' : 'text-[#C8AA73]'}`}>
                      {contentBody.length} / 300 字
                    </span>
                  </div>
                  <textarea
                    required
                    minLength={20}
                    maxLength={300}
                    rows={4}
                    placeholder="同是天涯沦落人，在此诉说你在生活、理想或漂泊途中的感喟。让每一声脆弱，与千年前的琵琶行意境遥相应答..."
                    value={contentBody}
                    onChange={(e) => setContentBody(e.target.value)}
                    className="w-full bg-[#232D39] border border-[#586067]/40 focus:border-[#C8AA73] p-3 rounded text-xs text-[#E6DDC8] leading-relaxed outline-none font-serif resize-none transition-colors"
                  />
                </div>

                {/* 3. Emotion tags select fields */}
                <div>
                  <label className="block text-xs font-serif text-[#C8AA73] mb-1.5 tracking-wider">
                    情绪烙章 (最少 1 个，最多 3 个)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {EMOTIONS.map(emo => {
                      const isSelected = selectedTags.includes(emo);
                      return (
                        <button
                          key={emo}
                          type="button"
                          onClick={() => handleToggleTag(emo)}
                          className={`px-3 py-1 text-[11px] font-serif rounded-full border transition-all ${
                            isSelected
                              ? 'bg-[#7A4038] border-[#7A4038] text-white'
                              : 'border-[#586067]/40 hover:border-[#C8AA73]/50 text-[#E6DDC8]/60'
                          }`}
                        >
                          {emo}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Community warning rules checkbox pledge */}
                <div className="flex items-start space-x-2 bg-[#232D39]/60 p-3 rounded border border-[#C8AA73]/10">
                  <input
                    type="checkbox"
                    id="ruleCheck"
                    required
                    checked={ruleConfirmed}
                    onChange={() => setRuleConfirmed(!ruleConfirmed)}
                    className="mt-0.5 rounded cursor-pointer accent-[#7A4038]"
                  />
                  <label htmlFor="ruleCheck" className="text-[9.5px] cursor-pointer font-serif text-[#E6DDC8]/65 leading-relaxed tracking-wider select-none">
                    我确认言辞温雅，恪尊唐代司马馆规：谢绝任何欺辱、暴言、宣传或毫无共鸣素养的现代喧嚣言论。让寒江重归幽静。
                  </label>
                </div>

                {formError && (
                  <p className="text-xs font-serif text-[#7A4038] italic">
                    ⚠ {formError}
                  </p>
                )}

                {/* Button actions row */}
                <div className="flex justify-end gap-3 border-t border-[#586067]/20 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 border border-[#586067]/40 hover:border-[#C8AA73]/40 text-xs font-serif tracking-widest text-[#E6DDC8]/70 hover:text-[#E6DDC8] rounded transition-all"
                  >
                    取消
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#7A4038] text-[#E6DDC8] hover:bg-[#66322b] border border-[#C8AA73]/20 rounded text-xs font-serif tracking-widest flex items-center space-x-1 transition-all shadow-md"
                  >
                    <Send size={11} />
                    <span className="pl-1">投下一声心语</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Inline localized helpers
function FeatherIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </svg>
  );
}
