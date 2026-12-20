import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Copy, FileDown, FileText, Lock, Sparkles, Square, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadPdf, downloadTxt, streamGenerate } from '../lib/ai';
import { trackEvent } from '../lib/analytics';
import { EASE, Reveal, SectionHeading } from '../components/ui';

const FREE_LANG_IDX = [0, 1];
const BASIC_LANG_IDX = [0, 1, 2, 3, 4];
const FREE_STYLE_IDX = [0, 1, 2, 3];
const BASIC_STYLE_IDX = [0, 1, 2, 3, 4, 5];

function Select({ label, value, options, onChange, lockedIdx, premium, lockedLabel }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
        const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        document.addEventListener('pointerdown', h);
        return () => document.removeEventListener('pointerdown', h);
    }, []);
    return (
        <div ref={ref} className="relative">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{label}</p>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 text-left text-[14px] transition hover:border-white/20"
            >
                <span className="truncate">{options[value]}</span>
                <ChevronDown size={14} className={`shrink-0 text-paper/50 transition ${open ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.ul
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        data-lenis-prevent
                        className="absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-white/10 bg-ink-850 p-1 shadow-2xl"
                    >
                        {options.map((o, i) => {
                            const locked = !premium && lockedIdx && !lockedIdx.includes(i);
                            return (
                                <li key={o}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onChange(i, locked);
                                            setOpen(false);
                                        }}
                                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition hover:bg-white/[0.06] ${i === value ? 'text-paper' : locked ? 'text-paper/35' : 'text-paper/70'}`}
                                    >
                                        {o}
                                        {locked ? (
                                            <span className="flex items-center gap-1 font-mono text-[9px] uppercase text-amber-300/70">
                                                <Lock size={10} /> {lockedLabel}
                                            </span>
                                        ) : (
                                            i === value && <Check size={13} className="text-brand-300" />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </motion.ul>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function Studio() {
    const {
        t,
        L,
        user,
        isBasic,
        isUnlimited,
        planTier,
        monthlyLimit,
        humanizerLimit,
        usage,
        humanizerUsage,
        humanizerRemaining,
        refreshUsage,
        registerGeneration,
        openModal,
        toast,
    } = useApp();
    const s = t.studio;
    const [topic, setTopic] = useState('');
    const [langIdx, setLangIdx] = useState(0);
    const [typeIdx, setTypeIdx] = useState(0);
    const [styleIdx, setStyleIdx] = useState(0);
    const [humanizer, setHumanizer] = useState(true);
    const [text, setText] = useState('');
    const [status, setStatus] = useState('idle'); // idle | generating | done | error
    const [isPreview, setIsPreview] = useState(false);
    const [copied, setCopied] = useState(false);
    const [mobileTab, setMobileTab] = useState('controls');
    const abortRef = useRef(null);
    const canvasRef = useRef(null);

    const languages = L.options.languages;
    const types = L.options.types;
    const styles = L.options.styles;

    useEffect(() => {
        if (canvasRef.current && status === 'generating') canvasRef.current.scrollTop = canvasRef.current.scrollHeight;
    }, [text, status]);

    const words = text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const allowedLangIdx = isUnlimited ? null : isBasic ? BASIC_LANG_IDX : FREE_LANG_IDX;
    const allowedStyleIdx = isUnlimited ? null : isBasic ? BASIC_STYLE_IDX : FREE_STYLE_IDX;
    const remaining = isUnlimited ? Infinity : Math.max(0, monthlyLimit - usage);

    const onLocked = () => {
        toast(t.premiumOnly, 'info');
    };

    const toggleHumanizer = () => {
        if (!humanizer && user && !isUnlimited && humanizerUsage >= humanizerLimit) {
            trackEvent('limite_humanizador', { plan: planTier });
            openModal('limit', { reason: 'humanizer' });
            return;
        }
        setHumanizer((h) => !h);
    };

    const generate = async () => {
        if (status === 'generating') {
            abortRef.current?.abort();
            return;
        }
        if (!user) {
            openModal('login');
            return;
        }
        if (topic.trim().length < 3) {
            toast(s.errorEmpty, 'error');
            return;
        }
        if (!isUnlimited) {
            const fresh = await refreshUsage();
            if (fresh.usage >= monthlyLimit) {
                openModal('limit', { reason: 'generations' });
                return;
            }
            if (humanizer && fresh.humanizerUsage >= humanizerLimit) {
                trackEvent('limite_humanizador', { plan: planTier });
                openModal('limit', {
                    reason: 'humanizer',
                    onContinueWithout: () => setHumanizer(false),
                });
                return;
            }
        }
        setIsPreview(false);
        setText('');
        setStatus('generating');
        setMobileTab('canvas');
        const controller = new AbortController();
        abortRef.current = controller;
        const params = {
            topic,
            language: legacyName(languages[langIdx]),
            type: types[typeIdx],
            style: styles[styleIdx],
            humanizer,
            userEmail: user.email,
            mode: 'full',
        };
        try {
            const { text: final, recordedByServer } = await streamGenerate(params, { onChunk: setText, signal: controller.signal });
            setText(final);
            setStatus('done');
            registerGeneration(params.type, { humanizer, recordedByServer });
            toast(s.success);
        } catch (e) {
            if (e.name === 'AbortError') {
                setStatus('done');
                return;
            }
            if (e.code === 'HUMANIZER_LIMIT') {
                setStatus('idle');
                await refreshUsage();
                trackEvent('limite_humanizador', { plan: planTier });
                openModal('limit', {
                    reason: 'humanizer',
                    onContinueWithout: () => setHumanizer(false),
                });
                return;
            }
            if (e.code === 'GENERATION_LIMIT') {
                setStatus('idle');
                await refreshUsage();
                openModal('limit', { reason: 'generations' });
                return;
            }
            setStatus('error');
            toast(e.message, 'error');
        }
    };

    const copy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast(s.copied);
        setTimeout(() => setCopied(false), 1800);
    };

    const meta = { topic, type: types[typeIdx], style: styles[styleIdx], language: languages[langIdx] };
    const hasText = text && status !== 'error';

    return (
        <section id="studio" className="relative py-28 sm:py-40">
            <div className="absolute inset-x-0 top-1/3 -z-10 h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(84,104,255,0.14),transparent_65%)]" />
            <div className="container-x">
                <SectionHeading kicker={s.kicker} l1={s.title1} l2={s.title2} sub={s.sub} align="center" />

                <Reveal delay={0.1} className="mt-16">
                    <div className="overflow-hidden rounded-[30px] border border-white/10 bg-ink-900/80 shadow-[0_60px_160px_-40px_rgba(84,104,255,0.35)] backdrop-blur-2xl">
                        {/* window chrome */}
                        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
                            <div className="flex gap-1.5">
                                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                            </div>
                            <span className="font-mono text-[11px] text-paper/40">redactaia.site — {s.window}</span>
                            <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-paper/50 sm:flex">
                                <span className={`h-1.5 w-1.5 rounded-full ${status === 'generating' ? 'animate-pulse bg-aqua' : 'bg-human'}`} />
                                {status === 'generating' ? (s.statusStreaming || 'escribiendo') : (s.statusReady || 'listo')}
                            </span>
                        </div>

                        {/* mobile tabs */}
                        <div className="flex border-b border-white/[0.06] lg:hidden">
                            {['controls', 'canvas'].map((k) => (
                                <button
                                    key={k}
                                    onClick={() => setMobileTab(k)}
                                    className={`relative flex-1 py-3 text-[13px] ${mobileTab === k ? 'text-paper' : 'text-paper/50'}`}
                                >
                                    {s[k]}
                                    {mobileTab === k && <motion.span layoutId="studio-tab" className="absolute inset-x-6 bottom-0 h-px bg-brand-400" />}
                                </button>
                            ))}
                        </div>

                        <div className="grid lg:grid-cols-[400px_1fr]">
                            {/* controls */}
                            <div className={`flex-col gap-5 border-white/[0.06] p-5 sm:p-6 lg:flex lg:border-r ${mobileTab === 'controls' ? 'flex' : 'hidden'}`}>
                                <div>
                                    <label htmlFor="topic" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">
                                        {s.topic}
                                    </label>
                                    <textarea
                                        id="topic"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        placeholder={s.placeholder}
                                        rows={5}
                                        maxLength={4000}
                                        data-lenis-prevent
                                        className="input-base resize-none leading-relaxed"
                                        onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && generate()}
                                    />
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        {s.ideas.map((idea) => (
                                            <button
                                                key={idea}
                                                onClick={() => setTopic(idea)}
                                                className="rounded-full border border-white/[0.08] px-2.5 py-1 text-[11.5px] text-paper/55 transition hover:border-brand-400/40 hover:text-paper"
                                            >
                                                {idea}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <Select
                                        label={s.language}
                                        value={langIdx}
                                        options={languages}
                                        lockedIdx={allowedLangIdx}
                                        premium={isUnlimited}
                                        lockedLabel={s.locked}
                                        onChange={(i, locked) => (locked ? onLocked() : setLangIdx(i))}
                                    />
                                    <Select label={s.type} value={typeIdx} options={types} onChange={(i) => setTypeIdx(i)} />
                                </div>
                                <Select
                                    label={s.style}
                                    value={styleIdx}
                                    options={styles}
                                    lockedIdx={allowedStyleIdx}
                                    premium={isUnlimited}
                                    lockedLabel={s.locked}
                                    onChange={(i, locked) => (locked ? onLocked() : setStyleIdx(i))}
                                />

                                <button
                                    type="button"
                                    onClick={toggleHumanizer}
                                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${humanizer ? 'border-human/30 bg-human/[0.06]' : 'border-white/[0.08] bg-white/[0.02]'}`}
                                >
                                    <span className="flex items-center gap-3">
                                        <span className={`grid h-9 w-9 place-items-center rounded-xl ${humanizer ? 'bg-human/15 text-human' : 'bg-white/5 text-paper/50'}`}>
                                            <Wand2 size={16} />
                                        </span>
                                        <span>
                                            <span className="block text-[14px] font-medium">{s.humanizer}</span>
                                            <span className="block text-[12px] text-paper/50">{s.humanizerDesc}</span>
                                        </span>
                                    </span>
                                    <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${humanizer ? 'bg-human' : 'bg-white/15'}`}>
                                        <motion.span
                                            layout
                                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow ${humanizer ? 'right-1' : 'left-1'}`}
                                        />
                                    </span>
                                </button>

                                <button
                                    onClick={generate}
                                    className={`group relative flex h-14 items-center justify-center gap-2.5 overflow-hidden rounded-2xl text-[15px] font-medium transition active:scale-[0.98] ${status === 'generating' ? 'bg-white/10 text-paper' : 'bg-brand-500 text-white shadow-[0_14px_50px_-12px_rgba(84,104,255,0.9)] hover:bg-brand-400'}`}
                                >
                                    {status !== 'generating' && (
                                        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                                    )}
                                    {status === 'generating' ? (
                                        <>
                                            <Square size={14} fill="currentColor" /> {s.stop}
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles size={17} /> {s.generate}
                                            <kbd className="ml-1 hidden rounded border border-white/20 px-1.5 font-mono text-[10px] text-white/70 sm:inline">Ctrl ↵</kbd>
                                        </>
                                    )}
                                </button>

                                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                                    {isUnlimited ? (
                                        <p className="flex items-center gap-2 text-[13px] text-amber-300">
                                            <Sparkles size={14} /> {s.unlimited}
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            <div>
                                                <div className="mb-2 flex items-center justify-between text-[12px]">
                                                    <span className="text-paper/50">{isBasic ? (s.usageBasic || s.usage) : s.usage}</span>
                                                    <span className="font-mono text-paper">
                                                        {remaining}/{monthlyLimit}
                                                    </span>
                                                </div>
                                                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-aqua transition-all duration-500"
                                                        style={{ width: `${Math.min(100, (remaining / monthlyLimit) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="mb-2 flex items-center justify-between text-[12px]">
                                                    <span className="text-paper/50">{s.humanizerUsage || 'Humanizaciones este mes'}</span>
                                                    <span className="font-mono text-human">
                                                        {humanizerRemaining}/{humanizerLimit}
                                                    </span>
                                                </div>
                                                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                                                    <div
                                                        className="h-full rounded-full bg-human transition-all duration-500"
                                                        style={{ width: `${Math.min(100, (humanizerRemaining / humanizerLimit) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* canvas */}
                            <div className={`relative min-h-[560px] flex-col lg:flex ${mobileTab === 'canvas' ? 'flex' : 'hidden'}`}>
                                <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3">
                                    <div className="flex items-center gap-2 overflow-hidden font-mono text-[11px] text-paper/45">
                                        <FileText size={13} className="shrink-0" />
                                        <span className="truncate">
                                            {types[typeIdx]} · {styles[styleIdx]} · {languages[langIdx]}
                                        </span>
                                    </div>
                                    <div className="flex shrink-0 gap-1">
                                        {[
                                            { icon: copied ? Check : Copy, label: copied ? s.copied : s.copy, fn: copy },
                                            { icon: FileDown, label: s.pdf, fn: () => downloadPdf(text, meta) },
                                            { icon: FileText, label: s.txt, fn: () => downloadTxt(text, topic) },
                                        ].map(({ icon: Icon, label, fn }) => (
                                            <button
                                                key={label}
                                                disabled={!hasText || status === 'generating' || isPreview}
                                                onClick={fn}
                                                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-paper/70 transition hover:bg-white/[0.06] hover:text-paper disabled:pointer-events-none disabled:opacity-30"
                                            >
                                                <Icon size={13} /> <span className="hidden sm:inline">{label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div ref={canvasRef} data-lenis-prevent className="relative flex-1 overflow-y-auto px-6 py-8 sm:px-12 sm:py-12" style={{ maxHeight: 620 }}>
                                    <AnimatePresence mode="wait">
                                        {!text && status !== 'generating' ? (
                                            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid h-full min-h-[420px] place-items-center text-center">
                                                <div>
                                                    <div className="relative mx-auto mb-6 h-20 w-16">
                                                        {[0, 1, 2].map((i) => (
                                                            <motion.div
                                                                key={i}
                                                                className="absolute inset-0 rounded-lg border border-white/10 bg-ink-800"
                                                                animate={{ rotate: (i - 1) * 8, y: [0, -4, 0] }}
                                                                transition={{ y: { duration: 3, repeat: Infinity, delay: i * 0.3 } }}
                                                            />
                                                        ))}
                                                    </div>
                                                    <p className="font-serif text-2xl text-paper/70">{s.empty}</p>
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <motion.div key="doc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                                                {status === 'generating' && !text && (
                                                    <div className="space-y-3">
                                                        {[90, 75, 85, 60].map((w, i) => (
                                                            <div key={i} className="h-4 animate-shimmer rounded bg-[linear-gradient(90deg,rgba(255,255,255,0.04),rgba(255,255,255,0.12),rgba(255,255,255,0.04))] bg-[length:200%_100%]" style={{ width: `${w}%` }} />
                                                        ))}
                                                    </div>
                                                )}
                                                <div className={`whitespace-pre-wrap font-serif text-[19px] leading-[1.7] text-paper/90 sm:text-[21px] ${status === 'generating' ? 'caret' : ''} ${status === 'error' ? 'text-robot' : ''}`}>
                                                    {text}
                                                </div>
                                                {isPreview && status === 'done' && (
                                                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-900 to-transparent" />
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3 font-mono text-[11px] text-paper/45">
                                    <span>
                                        {words} {s.words} · {text.length} {s.chars} · {Math.max(1, Math.ceil(words / 200))} {s.read}
                                    </span>
                                    {isPreview && status === 'done' ? (
                                        <button onClick={() => openModal('login')} className="flex items-center gap-1.5 text-amber-300 hover:underline">
                                            <Lock size={11} /> {s.previewNote}
                                        </button>
                                    ) : (
                                        humanizer && (
                                            <span className="flex items-center gap-1.5 text-human">
                                                <span className="h-1.5 w-1.5 rounded-full bg-human" /> {s.humanizerOn || 'Humanizador activo'}
                                            </span>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

// Send the model a Spanish/English canonical name regardless of UI language
function legacyName(name) {
    return name;
}
