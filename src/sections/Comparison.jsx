import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, animate } from 'framer-motion';
import { AlertTriangle, CheckCircle2, MoveHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EASE, Marquee, Reveal, SectionHeading } from '../components/ui';

export function TypesMarquee() {
    const { t } = useApp();
    return (
        <section className="relative border-y border-white/[0.06] bg-ink-950 py-7">
            <Marquee duration={45} className="mask-fade-x">
                {t.marquee.map((m, i) => (
                    <span key={i} className="flex items-center gap-10 px-5 text-[clamp(1.6rem,3vw,2.6rem)] font-medium tracking-tightest text-paper/25 transition hover:text-paper">
                        <span className={i % 2 ? 'serif-i' : ''}>{m}</span>
                        <span className="text-brand-400/60">✦</span>
                    </span>
                ))}
            </Marquee>
        </section>
    );
}

function highlight(text, clichés) {
    if (!clichés?.length) return text;
    const esc = clichés.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const parts = text.split(new RegExp(`(${esc.join('|')})`, 'gi'));
    return parts.map((p, i) =>
        clichés.some((c) => c.toLowerCase() === p.toLowerCase()) ? (
            <mark key={i} className="rounded bg-robot/15 px-1 text-robot decoration-robot/60 underline decoration-wavy underline-offset-4">
                {p}
            </mark>
        ) : (
            <span key={i}>{p}</span>
        )
    );
}

export function Comparison() {
    const { t } = useApp();
    const c = t.comparison;
    const keys = ['essay', 'script', 'letter'];
    const [tab, setTab] = useState('essay');
    const data = t.comparisonData[tab];
    const ref = useRef(null);
    const pos = useMotionValue(50);
    const spos = useSpring(pos, { stiffness: 300, damping: 35 });
    const clip = useTransform(spos, (v) => `inset(0 0 0 ${v}%)`);
    const left = useTransform(spos, (v) => `${v}%`);
    const [dragging, setDragging] = useState(false);

    const setFromEvent = (clientX) => {
        const r = ref.current.getBoundingClientRect();
        pos.set(Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100)));
    };

    return (
        <section id="humanizer" className="relative overflow-hidden py-28 sm:py-40">
            <div className="absolute left-1/2 top-40 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-brand-600/10 blur-[120px]" />
            <div className="container-x">
                <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
                    <SectionHeading kicker={c.kicker} l1={c.title1} l2={`${c.title2} ${c.title3}`} sub={c.sub} />
                    <Reveal delay={0.2}>
                        <div className="flex gap-1 self-start rounded-full border border-white/10 bg-white/[0.03] p-1 lg:self-end">
                            {keys.map((k) => (
                                <button
                                    key={k}
                                    onClick={() => {
                                        setTab(k);
                                        animate(pos, 50, { duration: 0.6, ease: EASE });
                                    }}
                                    className={`relative rounded-full px-5 py-2.5 text-[13px] transition ${tab === k ? 'text-ink-950' : 'text-paper/60 hover:text-paper'}`}
                                >
                                    {tab === k && <motion.span layoutId="cmp-tab" className="absolute inset-0 rounded-full bg-paper" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                                    <span className="relative">{c.tabs[k]}</span>
                                </button>
                            ))}
                        </div>
                    </Reveal>
                </div>

                <Reveal delay={0.1} className="mt-16">
                    <div
                        ref={ref}
                        className={`relative select-none overflow-hidden rounded-[32px] border border-white/10 bg-ink-900 ${dragging ? 'cursor-grabbing' : 'cursor-ew-resize'}`}
                        onPointerDown={(e) => {
                            setDragging(true);
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setFromEvent(e.clientX);
                        }}
                        onPointerMove={(e) => dragging && setFromEvent(e.clientX)}
                        onPointerUp={() => setDragging(false)}
                        style={{ touchAction: 'pan-y' }}
                    >
                        {/* Generic side (base) */}
                        <div className="relative grid min-h-[460px] grid-rows-[auto_1fr_auto] bg-[linear-gradient(135deg,#1a0d14,#0a0a12)] p-7 sm:p-12">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">{c.generic}</span>
                                <span className="flex items-center gap-2 rounded-full border border-robot/30 bg-robot/10 px-3 py-1.5 font-mono text-[11px] text-robot">
                                    <AlertTriangle size={12} /> {data.bad} {c.detected}
                                </span>
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.p
                                    key={tab + 'g'}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.4 }}
                                    className="my-10 max-w-[46%] text-[17px] leading-[1.75] text-paper/60 sm:text-[19px] max-md:max-w-full"
                                >
                                    {highlight(data.generic, data.clichés)}
                                </motion.p>
                            </AnimatePresence>
                            <div className="max-w-[46%] max-md:max-w-full">
                                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{c.flawsTitle}</p>
                                <ul className="flex flex-wrap gap-2">
                                    {data.flaws.map((f) => (
                                        <li key={f} className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-paper/55">{f}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Ours (clipped overlay) */}
                        <motion.div style={{ clipPath: clip }} className="absolute inset-0 grid grid-rows-[auto_1fr_auto] bg-[linear-gradient(135deg,#0d1238,#0a0a12_60%)] p-7 sm:p-12">
                            <div className="dot-grid absolute inset-0 opacity-30" />
                            <div className="relative flex items-center justify-end gap-3">
                                <span className="flex items-center gap-2 rounded-full border border-human/30 bg-human/10 px-3 py-1.5 font-mono text-[11px] text-human">
                                    <CheckCircle2 size={12} /> {data.good} {c.human}
                                </span>
                                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper">{c.ours}</span>
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.p
                                    key={tab + 'o'}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.4 }}
                                    className="relative my-10 ml-auto max-w-[46%] font-serif text-[21px] leading-[1.55] text-paper sm:text-[25px] max-md:max-w-full"
                                >
                                    {data.ours}
                                </motion.p>
                            </AnimatePresence>
                            <div className="relative ml-auto max-w-[46%] text-right max-md:max-w-full">
                                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{c.winsTitle}</p>
                                <ul className="flex flex-wrap justify-end gap-2">
                                    {data.wins.map((f) => (
                                        <li key={f} className="rounded-full border border-human/25 bg-human/[0.06] px-3 py-1.5 text-[12px] text-human/90">{f}</li>
                                    ))}
                                </ul>
                            </div>
                        </motion.div>

                        {/* Handle */}
                        <motion.div style={{ left }} className="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-paper to-transparent">
                            <div className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-paper text-ink-950 shadow-[0_0_60px_rgba(124,147,255,0.6)]">
                                <MoveHorizontal size={20} />
                            </div>
                            <span className="absolute left-1/2 top-[calc(50%+42px)] -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60">{c.drag}</span>
                        </motion.div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
