import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Zap, FileText, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { trackEvent } from '../lib/analytics';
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
    const cardRef = useRef(null);
    const inView = useInView(cardRef, { amount: 0.1 });

    useEffect(() => {
        setPhase('prompt');
        setPromptLen(0);
        setWordCount(0);
    }, [idx, demos]);

    useEffect(() => {
        if (!inView) return;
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
    }, [inView, phase, promptLen, wordCount, demo, words.length, demos.length]);

    const progress = phase === 'done' ? 1 : phase === 'writing' ? wordCount / words.length : 0;

    return (
        <div ref={cardRef} className="relative">
            {/* glow */}
            <div className="absolute -inset-10 -z-10 rounded-[3rem] bg-brand-500/20 blur-3xl" />
            <div className="overflow-hidden rounded-[28px] border border-white/10 bg-ink-900/90 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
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
                            <motion.span key={`${idx}-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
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
                        <p className="mt-1 text-base font-medium text-human sm:text-lg">{phase === 'done' ? (t.hero.demo.natural || 'Voz humana') : t.hero.demo.writing}</p>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                            <motion.div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-human" animate={{ width: `${progress * 100}%` }} transition={{ ease: 'linear', duration: 0.1 }} />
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
                <ShieldCheck size={15} className="text-human" /> {t.hero.demo.chipLeft || 'Sin frases de plantilla'}
            </motion.div>
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.9, duration: 0.8, ease: EASE }}
                className="absolute -right-5 bottom-28 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink-850/90 px-3.5 py-2.5 text-[12px] shadow-2xl backdrop-blur-xl xl:flex"
                style={{ animation: 'float 8s ease-in-out infinite 1s' }}
            >
                <Sparkles size={15} className="text-aqua" /> {t.hero.demo.chipRight || 'Humanizador integrado'}
            </motion.div>
        </div>
    );
}

export default function Hero() {
    const { t, user, openModal, scrollTo } = useApp();
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
    const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
    const demoY = useTransform(scrollYProgress, [0, 1], [0, -60]);

    const handlePrimaryCta = () => {
        trackEvent('clic_probar_gratis', { source: 'hero' });
        if (user) {
            scrollTo('studio');
        } else {
            openModal('login');
        }
    };

    return (
        <section id="top" ref={ref} className="relative isolate min-h-[100svh] overflow-hidden pb-20 pt-24 sm:pb-24 sm:pt-28 lg:pt-28">
            <ShaderBackground />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] bg-[radial-gradient(ellipse_110%_65%_at_50%_12%,rgba(84,104,255,0.52)_0%,rgba(62,224,255,0.18)_42%,rgba(124,58,237,0.10)_68%,transparent_88%)] sm:opacity-60" />
            <div className="grid-lines absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,#000_25%,transparent_80%)]" />
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-ink-950" />

            <motion.div style={{ y, opacity }} className="container-x relative">
                {/* badge */}
                <motion.button
                    onClick={() => scrollTo('studio')}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05, duration: 0.45, ease: EASE }}
                    className="group mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] py-1.5 pl-1.5 pr-3.5 text-[11px] backdrop-blur-xl transition hover:border-white/25 sm:mb-6 sm:pr-4 sm:text-[12.5px]"
                >
                    <span className="shrink-0 rounded-full bg-brand-500 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">v4</span>
                    <span className="shimmer-text truncate">{t.hero.badge}</span>
                    <span className="shrink-0 text-paper/50 transition group-hover:translate-x-0.5">→</span>
                </motion.button>

                {/* headline */}
                <h1 className="text-[clamp(2.85rem,10vw,4.4rem)] font-medium leading-[0.94] tracking-tightest lg:text-[clamp(3.6rem,5.4vw,5.4rem)] lg:leading-[0.96]">
                    <span className="block">
                        <SplitWords text={t.hero.l1a} animateNow delay={0.08} stagger={0.04} />{' '}
                        <SplitWords text={t.hero.l1b} animateNow delay={0.16} stagger={0.04} wordClassName="serif-i text-gradient-animated pr-[0.08em]" />
                    </span>
                    <span className="block text-paper/55 sm:text-paper/40">
                        <SplitWords text={t.hero.l2a} animateNow delay={0.22} stagger={0.04} />{' '}
                        <SplitWords text={t.hero.l2b} animateNow delay={0.3} stagger={0.04} wordClassName="serif-i text-paper/90 sm:text-paper/80" />
                    </span>
                </h1>

                <div className="mt-[15svh] grid items-start gap-36 sm:mt-9 sm:gap-12 lg:mt-9 lg:grid-cols-12 lg:items-start lg:gap-10">
                    <div className="pb-6 sm:pb-0 lg:col-span-5">
                        <motion.p
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.28, duration: 0.5, ease: EASE }}
                            className="max-w-md text-[15.5px] leading-relaxed text-paper/75 sm:text-[18px] sm:text-paper/65"
                        >
                            <span className="sm:hidden">Ensayos, TFG, guiones y correos con voz propia en segundos. Sin sonar a plantilla.</span>
                            <span className="hidden sm:inline">{t.hero.sub}</span>
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.36, duration: 0.5, ease: EASE }}
                            className="mt-6 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"
                        >
                            <Magnetic className="w-full sm:w-auto">
                                <Button size="lg" className="w-full sm:w-auto" onClick={handlePrimaryCta}>
                                    {t.hero.cta}
                                </Button>
                            </Magnetic>
                            <Button size="lg" variant="ghost" icon={false} className="w-full border-white/20 bg-white/[0.06] sm:w-auto" onClick={() => scrollTo('humanizer')}>
                                {t.hero.cta2}
                            </Button>
                        </motion.div>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.45, duration: 0.45 }}
                            className="mt-4 text-center font-mono text-[10.5px] uppercase tracking-[0.15em] text-paper/55 sm:mt-4 sm:text-left sm:text-[11px] sm:tracking-[0.16em] sm:text-paper/40"
                        >
                            {t.hero.note}
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.55, duration: 0.6, ease: EASE }}
                            className="mt-10 hidden items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 sm:flex"
                        >
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-human/15 text-human">
                                <Sparkles size={16} />
                            </span>
                            <p className="text-[13.5px] leading-snug text-paper/70">
                                {t.hero.trust}
                            </p>
                        </motion.div>
                    </div>

                    <motion.div
                        style={{ y: demoY }}
                        initial={{ opacity: 0, y: 36, rotateX: 8 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{ delay: 0.35, duration: 0.8, ease: EASE }}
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
