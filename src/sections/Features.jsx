import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Download, Globe2, Lock, Sliders, Sparkles, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Counter, EASE, Reveal, SectionHeading, SpotlightCard } from '../components/ui';

function ClicheStripper({ items }) {
    const ref = useRef(null);
    const inView = useInView(ref, { amount: 0.5 });
    const [struck, setStruck] = useState(0);
    useEffect(() => {
        if (!inView) return;
        const id = setInterval(() => setStruck((s) => (s >= items.length + 3 ? 0 : s + 1)), 650);
        return () => clearInterval(id);
    }, [inView, items.length]);
    return (
        <div ref={ref} className="flex flex-wrap gap-2.5">
            {items.map((c, i) => {
                const off = i < struck;
                return (
                    <motion.span
                        key={c}
                        animate={{ opacity: off ? 0.25 : 1, scale: off ? 0.95 : 1 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className={`relative rounded-full border px-3.5 py-2 text-[13px] ${off ? 'border-white/10 text-paper/40' : 'border-robot/30 bg-robot/10 text-robot'}`}
                    >
                        “{c}”
                        <motion.span
                            className="absolute left-3 right-3 top-1/2 h-px origin-left bg-paper/70"
                            animate={{ scaleX: off ? 1 : 0 }}
                            transition={{ duration: 0.35, ease: EASE }}
                        />
                    </motion.span>
                );
            })}
        </div>
    );
}

function SpeedMeter({ label }) {
    const ref = useRef(null);
    const inView = useInView(ref, { amount: 0.2 });
    const bars = 24;
    return (
        <div ref={ref}>
            <div className="flex items-end gap-1 h-24">
                {[...Array(bars)].map((_, i) => {
                    const lo = 0.2 + ((i * 37) % 55) / 100;
                    const hi = 0.45 + ((i * 53) % 55) / 100;
                    return (
                        <motion.span
                            key={i}
                            className="h-full flex-1 origin-bottom rounded-sm bg-gradient-to-t from-brand-600 to-aqua will-change-transform"
                            initial={{ scaleY: lo }}
                            animate={inView ? { scaleY: [lo, hi, lo] } : { scaleY: lo }}
                            transition={{ duration: 1.6 + (i % 5) * 0.2, repeat: inView ? Infinity : 0, ease: 'easeInOut', delay: i * 0.03 }}
                        />
                    );
                })}
            </div>
            <p className="mt-4 text-4xl font-medium tracking-tightest">
                <Counter value={450} /> <span className="text-base text-paper/50">{label}</span>
            </p>
        </div>
    );
}

function LangOrbit() {
    const langs = ['ES', 'EN', 'FR', 'DE', 'IT', 'PT', 'NL', 'RU', '中文', '日本', 'عر'];
    return (
        <div className="relative mx-auto aspect-square w-full max-w-[220px]">
            <div className="absolute inset-0 rounded-full border border-dashed border-white/10" />
            <div className="absolute inset-[22%] rounded-full border border-white/10" />
            <div className="absolute inset-0 animate-spin-slow">
                {langs.map((l, i) => {
                    const a = (i / langs.length) * Math.PI * 2;
                    return (
                        <span
                            key={l}
                            className="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-ink-800 font-mono text-[10px] text-paper/80"
                            style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%`, animation: 'spin 14s linear infinite reverse' }}
                        >
                            {l}
                        </span>
                    );
                })}
            </div>
            <div className="absolute inset-[36%] grid place-items-center rounded-full bg-brand-500/20 shadow-[0_0_60px_rgba(84,104,255,0.5)]">
                <Globe2 className="text-brand-300" />
            </div>
        </div>
    );
}

function Card({ icon: Icon, title, desc, children, className = '' }) {
    return (
        <SpotlightCard className={`group flex flex-col overflow-hidden rounded-[28px] border border-white/[0.08] bg-ink-900/60 p-7 sm:p-8 ${className}`}>
            <div className="mb-6 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-300 transition group-hover:scale-110 group-hover:text-aqua">
                    <Icon size={18} />
                </span>
                <h3 className="text-[20px] font-medium tracking-[-0.03em]">{title}</h3>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-paper/55">{desc}</p>
            {children && <div className="mt-8 flex-1">{children}</div>}
        </SpotlightCard>
    );
}

export function Features() {
    const { t } = useApp();
    const f = t.features;
    return (
        <section id="features" className="relative py-28 sm:py-40">
            <div className="container-x">
                <SectionHeading kicker={f.kicker} l1={f.title1} l2={f.title2} l3={f.title3} />
                <div className="mt-16 grid gap-4 md:grid-cols-6">
                    <Reveal className="md:col-span-4">
                        <Card icon={Sparkles} title={f.humanizer.t} desc={f.humanizer.d} className="h-full">
                            <ClicheStripper items={f.clichés} />
                        </Card>
                    </Reveal>
                    <Reveal delay={0.08} className="md:col-span-2">
                        <Card icon={Globe2} title={f.langs.t} desc={f.langs.d} className="h-full">
                            <LangOrbit />
                        </Card>
                    </Reveal>
                    <Reveal delay={0.05} className="md:col-span-2">
                        <Card icon={Zap} title={f.speed.t} desc={f.speed.d} className="h-full">
                            <SpeedMeter label={f.tokens} />
                        </Card>
                    </Reveal>
                    <Reveal delay={0.1} className="md:col-span-2">
                        <Card icon={Download} title={f.export.t} desc={f.export.d} className="h-full">
                            <div className="relative h-36">
                                {[0, 1, 2].map((i) => (
                                    <motion.div
                                        key={i}
                                        className="absolute left-1/2 top-2 h-32 w-24 rounded-lg border border-white/10 bg-paper p-3 shadow-2xl"
                                        initial={{ x: '-50%', rotate: 0 }}
                                        whileInView={{ x: `${-50 + (i - 1) * 45}%`, rotate: (i - 1) * 9, y: i === 1 ? -6 : 4 }}
                                        transition={{ delay: 0.3 + i * 0.1, duration: 0.9, ease: EASE }}
                                    >
                                        <div className="mb-2 h-1.5 w-10 rounded bg-brand-500" />
                                        {[...Array(6)].map((_, j) => (
                                            <div key={j} className="mb-1.5 h-1 rounded bg-ink-950/15" style={{ width: `${60 + ((j * 23 + i * 11) % 40)}%` }} />
                                        ))}
                                        <span className="absolute bottom-2 right-2 rounded bg-robot px-1 font-mono text-[8px] font-bold text-white">{['TXT', 'PDF', 'DOC'][i]}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </Card>
                    </Reveal>
                    <Reveal delay={0.15} className="md:col-span-2">
                        <Card icon={Lock} title={f.privacy.t} desc={f.privacy.d} className="h-full">
                            <div className="relative grid h-36 place-items-center">
                                {[0, 1, 2].map((i) => (
                                    <motion.span
                                        key={i}
                                        className="absolute rounded-full border border-human/30"
                                        style={{ width: 60 + i * 40, height: 60 + i * 40 }}
                                        animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.2, 0.6] }}
                                        transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
                                    />
                                ))}
                                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-human/15 text-human">
                                    <Lock size={22} />
                                </span>
                            </div>
                        </Card>
                    </Reveal>
                    <Reveal className="md:col-span-6">
                        <SpotlightCard className="flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[28px] border border-white/[0.08] bg-ink-900/60 p-7 sm:p-8 md:flex-row md:items-center">
                            <div className="flex items-center gap-3">
                                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-300">
                                    <Sliders size={18} />
                                </span>
                                <div>
                                    <h3 className="text-[20px] font-medium tracking-[-0.03em]">{f.styles.t}</h3>
                                    <p className="text-[15px] text-paper/55">{f.styles.d}</p>
                                </div>
                            </div>
                            <div className="flex max-w-xl flex-wrap gap-2">
                                {['Formal', 'Persuasivo', 'Narrativo', 'Técnico', 'Humorístico', 'Inspiracional', 'Informal', 'Optimista'].map((s, i) => (
                                    <motion.span
                                        key={s}
                                        initial={{ opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.05 }}
                                        className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[13px] text-paper/70 transition hover:border-brand-400/50 hover:text-paper"
                                    >
                                        {s}
                                    </motion.span>
                                ))}
                            </div>
                        </SpotlightCard>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

export function HowItWorks() {
    const { t } = useApp();
    const h = t.how;
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
    const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
    return (
        <section ref={ref} className="relative py-28 sm:py-36">
            <div className="container-x grid gap-16 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-32">
                        <SectionHeading kicker={h.kicker} l1={h.title1} l2={h.title2} />
                    </div>
                </div>
                <div className="relative lg:col-span-7">
                    <div className="absolute bottom-0 left-[27px] top-0 w-px bg-white/10" />
                    <motion.div style={{ scaleY }} className="absolute bottom-0 left-[27px] top-0 w-px origin-top bg-gradient-to-b from-brand-400 via-aqua to-violet" />
                    <div className="space-y-20">
                        {h.steps.map((s, i) => (
                            <Reveal key={s.n} delay={i * 0.05} className="relative pl-20">
                                <span className="absolute left-0 top-0 grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-ink-900 font-mono text-[13px] text-paper">
                                    {s.n}
                                </span>
                                <h3 className="text-[clamp(1.8rem,3vw,2.6rem)] font-medium tracking-tightest">{s.t}</h3>
                                <p className="mt-3 max-w-md text-[16px] leading-relaxed text-paper/55">{s.d}</p>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

export function Stats() {
    const { t, lang } = useApp();
    return (
        <section className="relative border-y border-white/[0.06] py-16">
            <div className="container-x grid grid-cols-2 gap-y-12 lg:grid-cols-4">
                {t.stats.map((s, i) => (
                    <Reveal key={i} delay={i * 0.08} className={`px-2 ${i > 0 ? 'lg:border-l lg:border-white/[0.06] lg:pl-10' : ''}`}>
                        <p className="text-[clamp(2.6rem,5vw,4.4rem)] font-medium leading-none tracking-tightest">
                            <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals || 0} locale={lang === 'en' ? 'en-US' : 'es-ES'} />
                        </p>
                        <p className="mt-3 text-[14px] text-paper/50">{s.label}</p>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}
