import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Feather, FileText, Compass } from 'lucide-react';

export default function TextScroll() {
  const [activeTab, setActiveTab] = useState<'adaptation' | 'original'>('adaptation');

  return (
    <div 
      className="relative w-full min-h-screen bg-[#232D39]/40 text-[#E6DDC8] py-16 px-4 md:px-16 flex flex-col items-center select-none"
      id="textscroll-section"
    >
      {/* 1. Header Switch Tabs */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[#C8AA73]/25 pb-4 mb-16 z-20">
        <div className="text-left">
          <div className="flex items-center space-x-2 text-[#C8AA73]">
            <Compass size={14} />
            <span className="text-[10px] md:text-xs font-serif tracking-[0.45em]">
              读诗 · 墨色时间长河
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-serif mt-1 tracking-widest text-[#E6DDC8]/90">
            琵琶余韵千载 · 诗情画意古今互照
          </h2>
        </div>

        {/* Traditional slide control switch labels */}
        <div className="flex bg-[#303B46]/60 p-1 border border-[#C8AA73]/20 rounded-md">
          <button
            onClick={() => setActiveTab('adaptation')}
            className={`px-6 py-2 text-xs font-serif transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === 'adaptation'
                ? 'bg-[#C8AA73] text-[#232D39] shadow-md rounded-[4px]'
                : 'text-[#E6DDC8]/60 hover:text-[#E6DDC8]'
            }`}
            id="tab-adaptation-btn"
          >
            <Feather size={12} />
            <span>绘本故事 (《余音千载》)</span>
          </button>
          
          <button
            onClick={() => setActiveTab('original')}
            className={`px-6 py-2 text-xs font-serif transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === 'original'
                ? 'bg-[#C8AA73] text-[#232D39] shadow-md rounded-[4px]'
                : 'text-[#E6DDC8]/60 hover:text-[#E6DDC8]'
            }`}
            id="tab-original-btn"
          >
            <FileText size={12} />
            <span>《琵琶行》古意原文</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'adaptation' ? (
          /* ================================== TAB 1: UNIFIED PROSE NARRATIVE SCROLL ================================== */
          <motion.div 
            key="story-unified-prose-section"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl p-8 sm:p-12 md:p-16 rounded border border-[#C8AA73]/25 shadow-[0_25px_60px_rgba(0,0,0,0.65)] overflow-hidden text-center"
            style={{ background: 'linear-gradient(180deg, rgba(27, 36, 46, 0.95) 0%, rgba(21, 27, 34, 0.95) 100%)' }}
            id="timeline-view-wrapper"
          >
            {/* Corner Decorative Frames */}
            <span className="absolute top-6 left-6 w-3 h-3 border-t-2 border-l-2 border-[#C8AA73]/30" />
            <span className="absolute top-6 right-6 w-3 h-3 border-t-2 border-r-2 border-[#C8AA73]/30" />
            <span className="absolute bottom-6 left-6 w-3 h-3 border-b-2 border-l-2 border-[#C8AA73]/30" />
            <span className="absolute bottom-6 right-6 w-3 h-3 border-b-2 border-r-2 border-[#C8AA73]/30" />

            <div className="space-y-10">
              {/* Header Title for the story */}
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-serif text-[#C8AA73] tracking-[0.4em] mb-2 pl-[0.4em]">
                  《余音千载》
                </h1>
                <p className="text-xs font-serif text-[#E6DDC8]/45 tracking-[0.25em] pl-[0.25em]">
                  ——基于《琵琶行》的绘本故事
                </p>
              </div>

              <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#C8AA73]/30 to-transparent mx-auto" />

              {/* Seamless narrative scroll of the prose */}
              <div className="font-serif leading-[2.1] tracking-widest text-[#E6DDC8]/85 text-sm md:text-base text-justify space-y-8 select-text max-w-2xl mx-auto px-1">
                <p className="indent-[2em]">
                  浔阳江的秋夜，总比别处更早凉下来。
                </p>
                <p className="indent-[2em]">
                  暮色沉入水中时，白居易刚刚送别了远行的朋友。船桨拨开江面，泛起一圈又一圈细碎的波纹；岸边的枫叶被风吹落，轻轻贴着水漂去，像无人寄出的信。酒意已经散了，离别却仍停在胸口。他独自立在船头，望着天边一轮清月，忽然觉得天地之间，只剩下江水、秋风和自己。
                </p>
                <p className="indent-[2em]">
                  那时的他，已不是长安城中意气风发的白居易。被贬浔阳之后，朝堂的喧声远了，旧友的笑语远了，连少年时写下的理想，也仿佛被这条漫长的江水带向了看不见的地方。夜越深，船越静，他心里的寂寞便越清楚。
                </p>
                <p className="indent-[2em]">
                  就在这时，一缕琵琶声从江心飘来。
                </p>
                <p className="indent-[2em]">
                  最初，那声音很轻，像有人在月光里拨动一滴水。白居易以为是风声，侧耳再听，却见旋律忽然急转，银瓶乍破般清亮，铁骑奔突般激烈；转眼又低回婉转，似珠玉落入盘中，一颗一颗，敲在人的心上。江面本已沉寂，却被那曲声唤醒，月色也像随之颤动起来。
                </p>
                <p className="indent-[2em]">
                  白居易循声望去，只见不远处泊着一叶小舟。舟上灯火微弱，薄薄的纱帘被风掀起一角，帘后隐约坐着一位女子。她抱着琵琶，半遮着面，指尖在弦上起落，仿佛不是在弹奏一支曲子，而是在把一生慢慢说给江水听。
                </p>
                <p className="indent-[2em]">
                  白居易请她移船相近。女子起初沉默，只低头拢了拢衣袖，像是不愿惊动旧日尘埃。可当琵琶再次响起时，所有藏在沉默里的往事，还是一层层浮了上来。
                </p>
                <p className="indent-[2em]">
                  她曾是长安城里最耀眼的琵琶女。
                </p>
                <p className="indent-[2em]">
                  那时的长安，夜晚也明亮得像白昼。朱楼画阁间灯火相连，香车宝马从街头驶过，酒宴的笑声从帘幕里溢出来。年少的她坐在堂前，一曲未终，满座已屏息；一曲既罢，彩声如潮。五陵少年争相赠她金钗银钿，锦衣华服在灯下闪烁，人人都说她的琵琶能留住春天。
                </p>
                <p className="indent-[2em]">
                  她也曾以为，掌声会一直这样热烈下去，繁华会一直这样明亮下去。
                </p>
                <p className="indent-[2em]">
                  可是世间最留不住的，偏偏是最喧闹的繁华。
                </p>
                <p className="indent-[2em]">
                  岁月像一阵无声的风，吹散了宴席，吹远了旧客，也吹淡了镜中的容颜。曾经为她停步的人渐渐少了，门前的车马不再拥挤，楼阁里只剩烛火独自摇晃。她仍会弹琵琶，可那曲声再也唤不回当年的满堂喝彩。后来，她嫁给一个商人，随船往来江湖。商人重利，常年远行，她便在陌生的江岸与夜色里等待，等待一盏灯，等待一封信，等待一个不知何时归来的人。
                </p>
                <p className="indent-[2em]">
                  说到这里，琵琶女停住了。江风吹过，她怀中的琵琶轻轻一响，像一声没能说出口的叹息。
                </p>
                <p className="indent-[2em]">
                  白居易没有立刻答话。
                </p>
                <p className="indent-[2em]">
                  他望着眼前位女子，忽然觉得自己听见的并不只是她的身世。那曲中有长安的灯火，也有长安的远去；有盛时的掌声，也有无人知晓的清冷。那些起落沉浮，那些由热闹走向寂寞的路，竟与自己的命运如此相似。
                </p>
                <p className="indent-[2em]">
                  他也曾年轻得志。金榜题名时，他以为从此可以走近百姓的疾苦，走进天下的风雨；他愿写诗，也愿直言；愿以一支笔，为世间不平发声。可理想太亮，往往也最容易照见风波。一次次谏言之后，他终于被卷入朝堂的暗潮，被远远放逐到浔阳江畔。
                </p>
                <p className="indent-[2em]">
                  长安还在那里，灯火还在那里，只是他再也回不到当初。
                </p>
                <p className="indent-[2em]">
                  这一夜，江上有两个人：一个失去了众人的掌声，一个失去了施展抱负的舞台；一个把青春留在了旧时歌楼，一个把理想遗落在了遥远朝堂。他们此前素不相识，却在同一支琵琶曲里，听懂了彼此的孤独。
                </p>
                <p className="indent-[2em]">
                  白居易缓缓取出笔。船舱里的灯火很小，照见纸上一片空白。他低下头，让心中翻涌的江水落成墨痕。那些无法向人尽诉的失意，那些与琵琶女不期而遇的悲欢，在笔尖凝成一句话：
                </p>
                
                <p className="text-[#C8AA73] text-center text-lg md:text-xl font-medium tracking-[0.3em] font-serif py-3 pl-[0.3em] my-2 shadow-text-gold">
                  同是天涯沦落人，相逢何必曾相识。
                </p>

                <p className="indent-[2em]">
                  字迹落下的一瞬，夜色仿佛更深了，琵琶声却没有散去。它越过浔阳江的水，越过白居易的船，也越过他们短暂相逢的一夜，向更远的岁月流去。
                </p>
                <p className="indent-[2em]">
                  许多年后，宋代书院里，一个寒窗苦读的少年在灯下翻开诗卷。窗外竹影摇动，风声细细。他读到这一句时，笔尖停在纸上，忽然想起自己离家求学的漫长日子。没有人知道他多少次在夜深时想家，也没有人知道他多少次怀疑前路是否真的有光。可那一刻，他仿佛听见了江上的琵琶，知道千年前也有人懂得漂泊之苦。
                </p>
                <p className="indent-[2em]">
                  又过了许多年，明代边关的风沙里，一名将士临行前摸出随身的诗册。塞外月冷，马蹄声急，他读到这一句，便轻轻合上书页。故乡的炊烟、母亲的叮咛、未说出口的牵挂，都在胸中沉默下来。他没有落泪，只把诗册贴近怀里，像藏住一盏不会熄灭的灯。
                </p>
                <p className="indent-[2em]">
                  再后来，清代一间客栈中，一个漂泊异乡的商旅独坐灯下。窗外细雨敲檐，远处驿道泥泞。他翻到《琵琶行》，读着读着，久久没有翻页。生意的成败、路途的辛苦、独在他乡的孤单，在那一句诗里都有了回声。
                </p>
                <p className="indent-[2em]">
                  朝代更迭，江山改换，读诗的人换了一代又一代。有人是书生，有人是将士，有人是商旅；有人春风得意时读它，有人深夜失意时读它。身份不同，来处不同，命运不同，可他们都曾在某一个孤独的时刻，从那一夜的琵琶声中听见自己的名字。
                </p>
                <p className="indent-[2em]">
                  于是，浔阳江上的那支曲子不再只属于琵琶女，也不再只属于白居易。它像一条由墨色汇成的长河，从唐代的月夜流向宋人的书窗，流向明代的边塞，流向清代的雨夜客栈，也流向更远更远的后来。
                </p>
                <p className="indent-[2em]">
                  千年过去，江月依旧照着水面，秋风依旧掠过枫叶。
                </p>
                <p className="indent-[2em]">
                  只是这一次，月光下站着的，已不再只有白居易和琵琶女。书生、将士、商旅，以及千百年来所有在《琵琶行》中停下脚步的人，都静静来到江边。他们来自不同的时代，穿着不同的衣裳，却一同望向江心那叶小舟。
                </p>
                <p className="indent-[2em]">
                  舟中，琵琶声再次响起。
                </p>
                <p className="indent-[2em]">
                  那声音穿过风，穿过月，穿过一代又一代人的悲欢。它告诉每一个孤独的人：你并非独自漂泊。世间总会有一颗心，在某个遥远的时刻，听懂你的沉默。
                </p>

                <p className="text-[#C8AA73]/90 text-center text-sm md:text-base font-serif pl-[0.2em] tracking-[0.2em] mt-6">
                  一曲琵琶越千年，知音共此情。
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ================================== TAB 2: EXQUISITE FULL ORIGINAL TEXT SCROLL ================================== */
          <motion.div
            key="classical-original-unbroken-scroll"
            initial={{ opacity: 0, y: 35, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -25 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl p-8 sm:p-12 md:p-16 rounded border border-[#C8AA73]/25 shadow-[0_25px_60px_rgba(0,0,0,0.65)] overflow-hidden text-center"
            style={{ background: 'linear-gradient(180deg, rgba(27, 36, 46, 0.95) 0%, rgba(21, 27, 34, 0.95) 100%)' }}
            id="original-poetry-unbroken-scroll"
          >
            {/* Corner Decorative Frames */}
            <span className="absolute top-6 left-6 w-3 h-3 border-t-2 border-l-2 border-[#C8AA73]/30" />
            <span className="absolute top-6 right-6 w-3 h-3 border-t-2 border-r-2 border-[#C8AA73]/30" />
            <span className="absolute bottom-6 left-6 w-3 h-3 border-b-2 border-l-2 border-[#C8AA73]/30" />
            <span className="absolute bottom-6 right-6 w-3 h-3 border-b-2 border-r-2 border-[#C8AA73]/30" />

            <div className="space-y-12">
              {/* Core Headings */}
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-[#C8AA73] tracking-[0.45em] mb-2 pl-[0.45em]">
                  琵琶行 （并序）
                </h1>
                <p className="text-xs sm:text-sm font-serif text-[#E6DDC8]/45 tracking-[0.3em] pl-[0.3em]">
                  [ 唐 ] · 白居易
                </p>
              </div>

              <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#C8AA73]/30 to-transparent mx-auto" />

              {/* Classical Cinnabar Framed Preface (序) */}
              <div 
                className="bg-black/20 p-6 sm:p-8 rounded border border-[#C8AA73]/15 text-justify text-xs sm:text-sm leading-relaxed tracking-widest max-w-2xl mx-auto"
                style={{ background: 'rgba(0, 0, 0, 0.15)' }}
              >
                <div className="text-[10px] sm:text-xs font-serif text-[#C8AA73] bg-[#7A4038]/10 border border-[#7A4038]/30 px-3 py-1 rounded w-max mx-auto mb-4 tracking-[0.3em] select-none">
                  序
                </div>
                <p className="text-[#E6DDC8]/80 text-justify font-serif leading-loose text-xs sm:text-sm tracking-widest indent-[2em]">
                  元和十年，予左迁九江郡司马。明年秋，送客湓浦口，闻舟中夜弹琵琶者，听其音，铮铮然有京都声。问其人，本长安倡女，尝学琵琶于穆、曹二善才，年长色衰，委身贾人妇。遂命酒，使快弹数曲。曲罢悯然，自叙少小时欢乐事，今漂沦憔悴，转徙于江湖间。予出官二年，恬然自安，感斯人言，是夕始觉有迁谪意。因为长句，歌以赠之，凡六百一十六言，命曰《琵琶行》。
                </p>
              </div>

              {/* Unbroken Center calligraphed poem verses system */}
              <div 
                className="space-y-8 select-text font-serif text-[#E6DDC8]/90 text-sm sm:text-base md:text-lg tracking-[0.22em] leading-[2.1] text-center max-w-2xl mx-auto px-2"
                id="unbroken-verses-grid"
              >
                <div className="space-y-1">
                  <p>浔阳江头夜送客，枫叶荻花秋瑟瑟。</p>
                  <p>主人下马客在船，举酒欲饮无管弦。</p>
                  <p>醉不成欢惨将别，别时茫茫江浸月。</p>
                  <p>忽闻水上琵琶声，主人忘归客不发。</p>
                </div>

                <div className="text-[#C8AA73]/20 text-xs font-sans select-none tracking-widest">◇</div>

                <div className="space-y-1">
                  <p>寻声暗问弹者谁，琵琶声停欲语迟。</p>
                  <p>移船相近邀相见，添酒回灯重开宴。</p>
                  <p>千呼万唤始出来，犹抱琵琶半遮面。</p>
                  <p>转轴拨弦三两声，未成曲调先有情。</p>
                </div>

                <div className="text-[#C8AA73]/20 text-xs font-sans select-none tracking-widest">◇</div>

                <div className="space-y-1">
                  <p>弦弦掩抑声声思，似诉平生不得志。</p>
                  <p>低眉信手续续弹，说尽心中无限事。</p>
                  <p>轻拢慢捻抹复挑，初为《霓裳》后《六幺》。</p>
                  <p>大弦嘈嘈如急雨，小弦切切如私语。</p>
                  <p>嘈嘈切切错杂弹，大珠小珠落玉盘。</p>
                  <p>间关莺语花底滑，幽咽泉流冰下难。</p>
                  <p>冰泉冷涩弦凝绝，凝绝不通声暂歇。</p>
                  <p>别有幽愁暗恨生，此时无声胜有声。</p>
                  <p>银瓶乍破水浆迸，铁骑突出刀枪鸣。</p>
                  <p>曲终收拨当心画，四弦一声如裂帛。</p>
                  <p>东船西舫悄无言，唯见江心秋月白。</p>
                </div>

                <div className="text-[#C8AA73]/20 text-xs font-sans select-none tracking-widest">◇</div>

                <div className="space-y-1">
                  <p>沉吟放拨插弦中，整顿衣裳起敛容。</p>
                  <p>自言本是京城女，家在虾蟆陵下住。</p>
                  <p>十三学得琵琶成，名属教坊第一部。</p>
                  <p>曲罢曾教善才服，妆成每被秋娘妒。</p>
                  <p>五陵年少争缠头，一曲红绡不知数。</p>
                  <p>钿头银篦击节碎，血色罗裙翻酒污。</p>
                  <p>今年欢笑复明年，秋月春风等闲度。</p>
                  <p>弟走从军阿姨死，暮去朝来颜色故。</p>
                  <p>门前冷落鞍马稀，老大嫁作商人妇。</p>
                  <p>商人重利轻别离，前月浮梁买茶去。</p>
                  <p>去来江口守空船，绕船月明江水寒。</p>
                  <p>夜深忽梦少年事，梦啼妆泪红阑干。</p>
                </div>

                <div className="text-[#C8AA73]/20 text-xs font-sans select-none tracking-widest">◇</div>

                <div className="space-y-1">
                  <p>我闻琵琶已叹息，又闻此语重唧唧。</p>
                  <p>同是天涯沦落人，相逢何必曾相识！</p>
                  <p>我从去年辞帝京，谪居卧病九江城。</p>
                  <p>浔阳地僻无音乐，终岁不闻丝竹声。</p>
                  <p>住近湓江地低湿，黄芦苦竹绕宅生。</p>
                  <p>其间旦暮闻何物？杜鹃啼血猿哀鸣。</p>
                  <p>春江花朝秋月夜，往往取酒还独倾。</p>
                  <p>岂无山歌与村笛？呕哑嘲哳难为听。</p>
                  <p>今夜闻君琵琶语，如听仙乐耳暂明。</p>
                  <p>莫辞更坐弹一曲，为君翻作《琵琶行》。</p>
                </div>

                <div className="text-[#C8AA73]/20 text-xs font-sans select-none tracking-widest">◇</div>

                <div className="space-y-1">
                  <p>感我此言良久立，却坐促弦弦转急。</p>
                  <p>凄清不似向前声，满座重闻皆掩泣。</p>
                  <p>座中泣下谁最多？江州司马青衫湿。</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CINEMATIC STANDALONE VIEWPORT EXHIBIT: "同是天涯沦落人，相逢何必曾相识" */}
      <div className="w-full max-w-5xl mt-36 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-20%' }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="relative w-full aspect-[16/9] min-h-[360px] md:min-h-[480px] rounded bg-gradient-to-tr from-[#1b232c] to-[#303B46]/90 border border-[#7A4038]/30 shadow-[0_40px_80px_rgba(0,0,0,0.8)] flex flex-col justify-center items-center overflow-hidden px-8 text-center"
        >
          {/* Glowing water reflection wave effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#7A4038]/10 to-transparent pointer-events-none" />

          {/* Left calligraphed scroll borders */}
          <div className="absolute top-8 left-8 bottom-8 w-[1px] bg-[#C8AA73]/25" />
          <div className="absolute top-8 right-8 bottom-8 w-[1px] bg-[#C8AA73]/25" />

          <div className="absolute bottom-12 right-12 text-[10px] font-serif text-[#C8AA73]/40 tracking-[0.2em] uppercase [writing-mode:vertical-rl] select-none pl-3">
            元和 十年 秋 · 司马悲江
          </div>

          {/* Main big poetry text */}
          <div className="relative z-10 max-w-2xl flex flex-col items-center space-y-6">
            <span className="text-[11px] font-serif tracking-[0.55em] text-[#C8AA73] uppercase pl-[0.55em]">
              永 恒 · 沦 落 知 音
            </span>

            {/* Split layout to make it look breathtaking */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif text-[#E6DDC8] tracking-[0.3em] font-medium leading-relaxed my-2 pl-[0.3em] flex flex-col md:flex-row md:space-x-8 items-center justify-center">
              <span className="text-[#C8AA73] shadow-text-gold whitespace-nowrap">同是天涯沦落人</span>
              <span className="text-[#E6DDC8] mt-2 md:mt-0 font-light whitespace-nowrap">相逢何必曾相识</span>
            </h1>

            <div className="h-[2px] w-28 bg-gradient-to-r from-transparent via-[#7A4038] to-transparent my-1" />

            <p className="text-xs sm:text-sm font-sans text-[#E6DDC8]/65 max-w-lg leading-relaxed tracking-[0.2em]">
              “琵琶女在弦音中挥洒半生漂泊，白司马在青衫湿处感喟羁旅沉沦。这千古一叹，跨越了江水与教坊，连接了时空。”
            </p>
          </div>

          {/* Frame decoration corners */}
          <span className="absolute top-6 left-6 w-3 h-3 border-t-2 border-l-2 border-[#C8AA73]/30" />
          <span className="absolute top-6 right-6 w-3 h-3 border-t-2 border-r-2 border-[#C8AA73]/30" />
          <span className="absolute bottom-6 left-6 w-3 h-3 border-b-2 border-l-2 border-[#C8AA73]/30" />
          <span className="absolute bottom-6 right-6 w-3 h-3 border-b-2 border-r-2 border-[#C8AA73]/30" />
        </motion.div>
      </div>
    </div>
  );
}
