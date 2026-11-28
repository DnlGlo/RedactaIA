import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Star, Zap, FileText, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ShaderBackground from '../components/fx/ShaderBackground';
import { Button, EASE, Magnetic, SplitWords } from '../components/ui';

/* Auto-playing "prompt → document" demo */
function HeroDemo() {
    const { t } = useApp();
    const demos = t.demos;
    const [idx, setIdx] = useState(0);
    const [phase, setPhase] = useState('prompt'); // prompt | writing | done
    const [promptLen, setPromptLen] = useState(0);
    const [wordCount, setWordCount] = useState(0);
    const demo = demos[idx];
    const words = demo.text.split(' ');

    useEffect(() => {
        setPhase('prompt');
        setPromptLen(0);
        setWordCount(0);
    }, [idx, demos]);

    useEffect(() => {
        let timer;
        if (phase === 'prompt') {
            if (promptLen < demo.prompt.length) timer = setTimeout(() => setPromptLen((n) => n + 1), 22);
            else timer = setTimeout(() => setPhase('writing'), 450);
        } else if (phase === 'writing') {
            if (wordCount < words.length) timer = setTimeout(() => setWordCount((n) => n + 1), 38 + Math.random() * 40);
            else timer = setTimeout(() => setPhase('done'), 250);
        } else if (phase === 'done') {
            timer = setTimeout(() => setIdx((i) => (i + 1) % demos.length), 3600);
        }
        return () => clearTimeout(timer);
    }, [phase, promptLen, wordCount, demo, words.length, demos.length]);

    const progress = phase === 'done' ? 1 : phase === 'writing' ? wordCount / words.length : 0;
    const scoreNum = parseFloat(demo.score.replace(',', '.'));
    const shownScore = (scoreNum * progress).toFixed(1);

    return (
        <div className="relative">
            {/* glow */}
            <div className="absolute -inset-10 -z-10 rounded-[3rem] bg-brand-500/20 blur-3xl" />
            <div className="overflow-hidden rounded-[28px] border border-white/10 bg-ink-900/70 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
                {/* chrome */}
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
                    <div className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    </div>
                    <div className="flex gap-1 rounded-full bg-white/[0.04] p-1">
                        {demos.map((d, i) => (
                            <button
                                key={i}
                                onClick={() => setIdx(i)}
                                className={`relative rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${i === idx ? 'text-ink-950' : 'text-paper/50 hover:text-paper'}`}
                            >
                                {i === idx && <motion.span layoutId="demo-tab" className="absolute inset-0 rounded-full bg-paper" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                                <span className="relative">{d.tag.split(' · ')[0]}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* prompt */}
                <div className="border-b border-white/[0.06] px-5 py-4">
                    <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{t.hero.demo.prompt}</p>
                    <p className={`min-h-[44px] text-[14px] leading-relaxed text-paper/85 ${phase === 'prompt' ? 'caret' : ''}`}>
                        {demo.prompt.slice(0, promptLen)}
                    </p>
                </div>

                {/* output */}
                <div className="relative px-5 py-5">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-paper/60">
                            <FileText size={11} /> {demo.tag}
                        </span>
                        <AnimatePresence mode="wait">
                            <motion.span
                                key={phase}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider ${phase === 'done' ? 'text-human' : 'text-paper/50'}`}
                            >
                                <span className={`h-1.5 w-1.5 rounded-full ${phase === 'done' ? 'bg-human' : 'animate-pulse bg-brand-400'}`} />
                                {phase === 'done' ? t.hero.demo.done : t.hero.demo.writing}
                            </motion.span>
                        </AnimatePresence>
                    </div>
                    <p className="min-h-[168px] font-serif text-[19px] leading-[1.5] text-paper sm:text-[21px]">
                        {words.slice(0, wordCount).map((w, i) => (
                            <motion.span key={`${idx}-${i}`} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.35 }}>
                                {w}{' '}
                            </motion.span>
                        ))}
                        {phase === 'writing' && <span className="caret" />}
                    </p>
                </div>

                {/* metrics */}
                <div className="grid grid-cols-3 border-t border-white/[0.06]">
                    <div className="border-r border-white/[0.06] px-5 py-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{t.hero.demo.human}</p>
                        <p className="mt-1 text-xl font-medium tabular-nums text-human">{shownScore}%</p>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                            <motion.div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-human" animate={{ width: `${progress * scoreNum}%` }} transition={{ ease: 'linear', duration: 0.1 }} />
                        </div>
                    </div>
                    <div className="border-r border-white/[0.06] px-5 py-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{t.hero.demo.speed}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xl font-medium tabular-nums">
                            <Zap size={14} className="text-aqua" />
                            {phase === 'done' ? demo.time : '—'}
                        </p>
                    </div>
                    <div className="px-5 py-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{t.hero.demo.words}</p>
                        <p className="mt-1 text-xl font-medium tabular-nums">{Math.round(demo.words * progress)}</p>
                    </div>
                </div>
            </div>

            {/* floating chips */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.6, duration: 0.8, ease: EASE }}
                className="absolute -left-6 top-24 hidden animate-float items-center gap-2 rounded-2xl border border-white/10 bg-ink-850/90 px-3.5 py-2.5 text-[12px] shadow-2xl backdrop-blur-xl xl:flex"
            >
                <ShieldCheck size={15} className="text-human" /> 0 clichés de IA
            </motion.div>
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.9, duration: 0.8, ease: EASE }}
                className="absolute -right-5 bottom-28 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink-850/90 px-3.5 py-2.5 text-[12px] shadow-2xl backdrop-blur-xl xl:flex"
                style={{ animation: 'float 8s ease-in-out infinite 1s' }}
            >
                <Sparkles size={15} className="text-aqua" /> Gemini 3.5 Flash
            </motion.div>
        </div>
    );
}

export default function Hero() {
    const { t, scrollTo } = useApp();
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
    const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
    const demoY = useTransform(scrollYProgress, [0, 1], [0, -60]);
    const avatars = ['maria', 'carlos', 'ana', 'lucia', 'pablo'];

    return (
        <section id="top" ref={ref} className="relative isolate min-h-[100svh] overflow-hidden pb-24 pt-32 sm:pt-40">
            <ShaderBackground />
            <div className="grid-lines absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />
            <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-ink-950" />

            <motion.div style={{ y, opacity }} className="container-x relative">
                {/* badge */}
                <motion.button
                    onClick={() => scrollTo('studio')}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.8, ease: EASE }}
                    className="group mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-4 text-[12.5px] backdrop-blur-xl transition hover:border-white/20"
                >
                    <span className="rounded-full bg-brand-500 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">v4</span>
                    <span className="shimmer-text">{t.hero.badge}</span>
                    <span className="text-paper/40 transition group-hover:translate-x-0.5">→</span>
                </motion.button>

                {/* headline */}
                <h1 className="text-[clamp(2.9rem,8.4vw,8.6rem)] font-medium leading-[0.9] tracking-tightest">
                    <span className="block">
                        <SplitWords text={t.hero.l1a} animateNow delay={0.3} />{' '}
                        <SplitWords text={t.hero.l1b} animateNow delay={0.45} wordClassName="serif-i text-gradient-animated pr-[0.08em]" />
                    </span>
                    <span className="block text-paper/40">
                        <SplitWords text={t.hero.l2a} animateNow delay={0.6} />{' '}
                        <SplitWords text={t.hero.l2b} animateNow delay={0.75} wordClassName="serif-i text-paper/80" />
                    </span>
                </h1>

                <div className="mt-14 grid items-end gap-14 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-5">
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1, duration: 0.9, ease: EASE }}
                            className="max-w-md text-[17px] leading-relaxed text-paper/65 sm:text-[18px]"
                        >
                            {t.hero.sub}
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1.15, duration: 0.9, ease: EASE }}
                            className="mt-9 flex flex-wrap items-center gap-3"
                        >
                            <Magnetic>
                                <Button size="lg" onClick={() => scrollTo('studio')}>
                                    {t.hero.cta}
                                </Button>
                            </Magnetic>
                            <Button size="lg" variant="ghost" icon={false} onClick={() => scrollTo('humanizer')}>
                                {t.hero.cta2}
                            </Button>
                        </motion.div>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.35, duration: 0.9 }}
                            className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/40"
                        >
                            {t.hero.note}
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1.45, duration: 0.9, ease: EASE }}
                            className="mt-10 flex items-center gap-4"
                        >
                            <div className="flex -space-x-2.5">
                                {avatars.map((a) => (
                                    <img
                                        key={a}
                                        src={`https://api.dicebear.com/7.x/notionists/svg?seed=${a}&backgroundColor=c0aede,b6e3f4,d1d4f9`}
                                        alt=""
                                        className="h-9 w-9 rounded-full border-2 border-ink-950 bg-paper"
                                        loading="lazy"
                                    />
                                ))}
                            </div>
                            <div>
                                <div className="flex items-center gap-0.5 text-amber-300">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={13} fill="currentColor" />
                                    ))}
                                    <span className="ml-1.5 text-[13px] font-medium text-paper">4,9</span>
                                </div>
                                <p className="text-[13px] text-paper/55">
                                    +2.000 {t.hero.trust}
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    <motion.div
                        style={{ y: demoY }}
                        initial={{ opacity: 0, y: 60, rotateX: 12 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{ delay: 0.9, duration: 1.3, ease: EASE }}
                        className="[perspective:1400px] lg:col-span-7 lg:pl-10"
                    >
                        <HeroDemo />
                    </motion.div>
                </div>
            </motion.div>

            {/* scroll cue */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2 }}
                className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
            >
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper/40">{t.hero.scroll}</span>
                <span className="relative h-10 w-px overflow-hidden bg-white/10">
                    <motion.span
                        className="absolute inset-x-0 top-0 h-1/2 bg-paper"
                        animate={{ y: ['-100%', '200%'] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                </span>
            </motion.div>
        </section>
    );
}
