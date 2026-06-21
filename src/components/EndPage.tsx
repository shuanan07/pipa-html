import { motion } from 'motion/react';
import { RefreshCw, Heart, Music } from 'lucide-react';

interface EndPageProps {
  onRestart: () => void;
  onGoToTreehole: () => void;
}

export default function EndPage({ onRestart, onGoToTreehole }: EndPageProps) {
  return (
    <div 
      className="relative w-full h-screen bg-[#232D39] flex flex-col justify-center items-center text-center overflow-hidden px-6 text-[#E6DDC8] select-none"
      id="end-section"
    >
      {/* Background Ink Landscape with User's Cover image (with boat drifting out) */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-color-dodge filter brightness-[0.4]"
        style={{ backgroundImage: `url('/input_file_1.png')` }}
      />

      {/* Dark vignette gradient overlay */}
      <div className="absolute inset-0 bg-radial-vignette opacity-80 pointer-events-none" />

      {/* Center Prose Content */}
      <div className="relative z-10 max-w-xl flex flex-col items-center space-y-8">
        
        {/* Floating small calligraphic watermark behind text */}
        <div className="absolute w-44 h-44 rounded-full bg-[#7A4038]/5 blur-[20px] pointer-events-none -z-10" />

        {/* Traditional Chinese Seal icon outline */}
        <motion.div
          initial={{ rotate: -15, scale: 0.8, opacity: 0 }}
          whileInView={{ rotate: 0, scale: 1, opacity: 0.65 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, type: 'spring' }}
          className="w-11 h-11 border border-[#C8AA73]/50 rounded-[4px] relative flex items-center justify-center p-1"
        >
          <span className="text-[11px] font-serif tracking-widest text-[#C8AA73] font-bold leading-tight pl-0.5 whitespace-pre">
            终曲
          </span>
          {/* Subtle gold accent dots */}
          <span className="absolute top-0 right-0 w-1 h-1 bg-[#C8AA73]/70 rounded-full" />
          <span className="absolute bottom-0 left-0 w-1 h-1 bg-[#C8AA73]/70 rounded-full" />
        </motion.div>

        {/* Main callibrated calligraphy lines */}
        <div className="space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="text-xl sm:text-2xl md:text-3.5xl font-serif text-[#C8AA73] tracking-[0.5em] font-light leading-relaxed pl-[0.5em]"
          >
            一曲琵琶越千年
          </motion.h1>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: 'easeOut', delay: 0.5 }}
            className="text-xl sm:text-2xl md:text-3.5xl font-serif text-[#E6DDC8] tracking-[0.5em] font-light leading-relaxed pl-[0.5em]"
          >
            知音共此情 
          </motion.h1>
        </div>

        {/* Horizontal decorative wave divider */}
        <motion.div 
          initial={{ width: 0 }}
          whileInView={{ width: 140 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, delay: 0.8 }}
          className="h-[1.5px] bg-gradient-to-r from-transparent via-[#C8AA73]/40 to-transparent"
        />

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.65 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 1.2 }}
          className="text-[11px] sm:text-xs font-sans text-[#E6DDC8] tracking-[0.25em] leading-relaxed max-w-sm pl-[0.25em] text-[#E6DDC8]/85 font-light"
        >
          江水悠悠，青衫尽湿。<br />
          弦歌终了，文心长在。<br />
          愿在喧嚣的市井红尘，听到此曲的你，永沐江心秋月。
        </motion.p>

        {/* Double Elegant Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 1.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full pt-4"
        >
          <button
            onClick={onRestart}
            id="btn-restart-pipa"
            className="w-48 py-3 bg-transparent hover:bg-[#C8AA73]/10 border border-[#C8AA73]/30 hover:border-[#C8AA73] text-[#C8AA73] hover:text-[#E6DDC8] rounded text-xs font-serif tracking-[0.3em] flex items-center justify-center space-x-2 pl-[0.3em] transition-all duration-300"
          >
            <RefreshCw size={12} className="mr-0.5" />
            <span>重新闻弦</span>
          </button>

          <button
            onClick={onGoToTreehole}
            id="btn-nav-treehole"
            className="w-48 py-3 bg-[#7A4038] hover:bg-[#66322b] border border-[#C8AA73]/15 rounded text-xs font-serif tracking-[0.3em] text-[#E6DDC8] flex items-center justify-center space-x-2 pl-[0.3em] transition-all duration-300 shadow-md"
          >
            <Heart size={12} className="fill-[#7A4038] mr-0.5" />
            <span>留下一声心语</span>
          </button>
        </motion.div>
      </div>

      {/* Page bottom layout annotation credit footnote with producer tag */}
      <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row justify-between items-center text-[10px] font-serif text-[#E6DDC8]/30 tracking-widest gap-2 sm:gap-0">
        <span className="sm:w-1/3 text-left">《余音千载》 互动绘馆</span>
        <span className="sm:w-1/3 text-center text-[#C8AA73]/80 font-medium">制作人：文雁云</span>
        <span className="sm:w-1/3 text-right">唐宪宗元和十年外 · 江西司马行笔</span>
      </div>
    </div>
  );
}
