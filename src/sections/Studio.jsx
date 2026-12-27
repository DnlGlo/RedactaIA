import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
    Check,
    ChevronDown,
    Cloud,
    Copy,
    FileDown,
    FileSpreadsheet,
    FileText,
    History,
    Lock,
    PenLine,
    RefreshCw,
    Sparkles,
    Square,
    Trash2,
    Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadDocx, downloadPdf, downloadTxt, streamGenerate } from '../lib/ai';
import { deleteCloudHistoryItem, fetchCloudHistory, readLocalHistory, saveCloudHistoryItem } from '../lib/history';
import { trackEvent } from '../lib/analytics';
import { EASE, Reveal, SectionHeading } from '../components/ui';

const FREE_LANG_IDX = [0, 1];
const BASIC_LANG_IDX = [0, 1, 2, 3, 4];
const FREE_STYLE_IDX = [0, 1, 2, 3];
const BASIC_STYLE_IDX = [0, 1, 2, 3, 4, 5];

const LANG_FLAGS = ['🇪🇸', '🇬🇧', '🇫🇷', '🇩🇪', '🇮🇹', '🇵🇹', '🇳🇱', '🇷🇺', '🇨🇳', '🇯🇵', '🇸🇦'];
const GUEST_PREVIEW_KEY = 'redactaia_guest_preview_used';

const HUMANIZE_SAMPLES = [
    'En el vertiginoso mundo actual, es fundamental destacar que la inteligencia artificial juega un papel crucial en la transformación del ecosistema educativo moderno.',
    'Cabe señalar que, en conclusión, las redes sociales han revolucionado de manera significativa la forma en que los jóvenes interactúan hoy en día.',
];

const QUICK_REFINEMENTS = [
    { key: 'more_natural', label: 'Más natural' },
    { key: 'longer', label: 'Más largo' },
    { key: 'shorter', label: 'Más corto' },
    { key: 'rewrite', label: 'Reescribir' },
];

function Select({ label, value, options, icons, onChange, lockedIdx, premium, lockedLabel }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
        const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        document.addEventListener('pointerdown', h);
        return () => document.removeEventListener('pointerdown', h);
    }, []);
    return (
        <div ref={ref} className="relative">
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">{label}</p>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-[#0B0F1E]/90 px-3 py-2.5 text-left text-[13.5px] text-paper/90 transition hover:border-brand-400/40"
            >
                <span className="flex min-w-0 items-center gap-2 truncate">
                    {icons?.[value] ? (
                        <span className="shrink-0 text-[14px] leading-none">{icons[value]}</span>
                    ) : null}
                    <span className="truncate">{options[value]}</span>
                </span>
                <ChevronDown size={14} className={`shrink-0 text-paper/45 transition ${open ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.ul
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        data-lenis-prevent
                        className="absolute z-40 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border border-white/15 bg-[#0C1020] p-1 shadow-2xl"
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
                                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition hover:bg-white/[0.07] ${i === value ? 'bg-brand-500/15 text-paper' : locked ? 'text-paper/35' : 'text-paper/75'}`}
                                    >
                                        <span className="flex items-center gap-2 truncate">
                                            {icons?.[i] && <span className="text-[13px]">{icons[i]}</span>}
                                            <span className="truncate">{o}</span>
                                        </span>
                                        {locked ? (
                                            <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] uppercase text-amber-300/75">
                                                <Lock size={10} /> {lockedLabel}
                                            </span>
                                        ) : (
                                            i === value && <Check size={13} className="shrink-0 text-aqua" />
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

function HoloDocumentIcon() {
    return (
        <div className="relative mx-auto mb-6 grid h-28 w-28 place-items-center">
            <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-violet/35 via-brand-500/30 to-aqua/35 blur-2xl" />
            <svg viewBox="0 0 120 120" className="relative h-28 w-28 drop-shadow-[0_0_24px_rgba(56,189,248,0.45)]" aria-hidden>
                <defs>
                    <linearGradient id="holoDocGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
                        <stop offset="50%" stopColor="#818CF8" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#C084FC" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="holoRing" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
                        <stop offset="50%" stopColor="#A855F7" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#34D399" stopOpacity="0.95" />
                    </linearGradient>
                </defs>
                <ellipse cx="60" cy="64" rx="48" ry="18" fill="none" stroke="url(#holoRing)" strokeWidth="2.2" transform="rotate(-22 60 64)" />
                <ellipse cx="60" cy="64" rx="44" ry="15" fill="none" stroke="url(#holoRing)" strokeWidth="1.4" opacity="0.65" transform="rotate(18 60 64)" />
                <rect x="34" y="28" width="44" height="56" rx="8" fill="rgba(15,23,42,0.55)" stroke="url(#holoDocGrad)" strokeWidth="1.5" transform="rotate(-9 56 56)" />
                <rect x="40" y="24" width="46" height="60" rx="9" fill="rgba(30,41,75,0.68)" stroke="url(#holoDocGrad)" strokeWidth="2" transform="rotate(6 63 54)" />
                <line x1="50" y1="42" x2="74" y2="45" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
                <line x1="49" y1="52" x2="72" y2="55" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
                <line x1="48" y1="62" x2="66" y2="64" stroke="#C4B5FD" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
                <circle cx="92" cy="30" r="2.6" fill="#38BDF8" />
                <circle cx="28" cy="40" r="2" fill="#C084FC" />
                <circle cx="88" cy="84" r="2" fill="#34D399" />
            </svg>
        </div>
    );
}

function TypewriterHeading({ text }) {
    const ref = useRef(null);
    const inView = useInView(ref, { amount: 0.2 });
    const [count, setCount] = useState(0);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setCount(0);
        setDeleting(false);
    }, [text]);

    useEffect(() => {
        if (!text || !inView) return undefined;
        let delay = deleting ? 32 : 55;
        if (!deleting && count === text.length) {
            delay = 1600;
        } else if (deleting && count === 0) {
            delay = 450;
        }

        const id = setTimeout(() => {
            if (!deleting) {
                if (count < text.length) {
                    setCount((c) => c + 1);
                } else {
                    setDeleting(true);
                }
            } else if (count > 0) {
                setCount((c) => c - 1);
            } else {
                setDeleting(false);
            }
        }, delay);

        return () => clearTimeout(id);
    }, [count, deleting, text, inView]);

    return (
        <p ref={ref} className="relative font-serif text-[26px] leading-snug text-paper/90 sm:text-[30px]" aria-label={text}>
            <span aria-hidden="true" className="pointer-events-none invisible select-none">
                {text}
            </span>
            <span aria-hidden="true" className="absolute inset-0">
                {text.slice(0, count)}
                <span className="caret" />
            </span>
        </p>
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
    const [studioMode, setStudioMode] = useState('write'); // write | humanize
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
    const [viewMode, setViewMode] = useState('studio'); // studio | history
    const [history, setHistory] = useState(() => readLocalHistory(user?.email));
    const abortRef = useRef(null);
    const canvasRef = useRef(null);

    const languages = L.options.languages;
    const types = L.options.types;
    const styles = L.options.styles;

    useEffect(() => {
        let active = true;
        setHistory(readLocalHistory(user?.email));
        if (user?.email) {
            fetchCloudHistory(user.email).then((items) => {
                if (active) setHistory(items);
            });
        }
        return () => {
            active = false;
        };
    }, [user?.email]);

    // Unlock preview automatically if the guest signs in right after trying
    useEffect(() => {
        if (user && isPreview) {
            setIsPreview(false);
        }
    }, [user, isPreview]);

    useEffect(() => {
        if (canvasRef.current && status === 'generating') canvasRef.current.scrollTop = canvasRef.current.scrollHeight;
    }, [text, status]);

    const words = text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const allowedLangIdx = isUnlimited ? null : isBasic ? BASIC_LANG_IDX : FREE_LANG_IDX;
    const allowedStyleIdx = isUnlimited ? null : isBasic ? BASIC_STYLE_IDX : FREE_STYLE_IDX;
    const remaining = isUnlimited ? Infinity : Math.max(0, monthlyLimit - usage);
    const effectiveHumanizer = studioMode === 'humanize' ? true : humanizer;

    const onLocked = () => {
        toast(t.premiumOnly, 'info');
    };

    const toggleHumanizer = () => {
        if (studioMode === 'humanize') return;
        if (!humanizer && user && !isUnlimited && humanizerUsage >= humanizerLimit) {
            trackEvent('limite_humanizador', { plan: planTier });
            openModal('limit', { reason: 'humanizer' });
            return;
        }
        setHumanizer((h) => !h);
    };

    const saveToHistory = async (entry) => {
        const next = await saveCloudHistoryItem(user?.email, entry);
        setHistory(next);
    };

    const deleteHistoryItem = async (id) => {
        const next = await deleteCloudHistoryItem(user?.email, id);
        setHistory(next);
    };

    const runGeneration = async ({ task = studioMode, refinement = '', sourceText = '' } = {}) => {
        if (status === 'generating') {
            abortRef.current?.abort();
            return;
        }

        const isRefine = task === 'refine';
        const needsHumanizer = task === 'humanize' || refinement === 'more_natural' || effectiveHumanizer;

        if (!isRefine && topic.trim().length < 3) {
            toast(task === 'humanize' ? 'Pega el texto que quieres humanizar primero.' : s.errorEmpty, 'error');
            return;
        }

        // Allow 1 real guest preview without forcing login first
        let guestPreview = false;
        if (!user) {
            let used = false;
            try {
                used = localStorage.getItem(GUEST_PREVIEW_KEY) === '1';
            } catch {
                /* ignore */
            }
            if (used || isRefine) {
                openModal('login');
                return;
            }
            guestPreview = true;
        }

        if (!guestPreview && !isUnlimited) {
            const fresh = await refreshUsage();
            if (fresh.usage >= monthlyLimit) {
                openModal('limit', { reason: 'generations' });
                return;
            }
            if (needsHumanizer && fresh.humanizerUsage >= humanizerLimit) {
                trackEvent('limite_humanizador', { plan: planTier });
                openModal('limit', {
                    reason: 'humanizer',
                    onContinueWithout: task === 'write' ? () => setHumanizer(false) : undefined,
                });
                return;
            }
        }

        setViewMode('studio');
        setIsPreview(guestPreview);
        setText('');
        setStatus('generating');
        setMobileTab('canvas');
        const controller = new AbortController();
        abortRef.current = controller;

        const params = {
            topic: isRefine ? topic || 'Documento refinado' : topic,
            language: legacyName(languages[langIdx]),
            type: types[typeIdx],
            style: styles[styleIdx],
            humanizer: needsHumanizer,
            userEmail: user?.email || '',
            mode: guestPreview ? 'preview' : 'full',
            task,
            refinement,
            sourceText,
        };

        try {
            const { text: final, recordedByServer } = await streamGenerate(params, { onChunk: setText, signal: controller.signal });
            setText(final);
            setStatus('done');

            if (guestPreview) {
                try {
                    localStorage.setItem(GUEST_PREVIEW_KEY, '1');
                } catch {
                    /* ignore */
                }
                trackEvent('primera_generacion', { guest_preview: true, task });
                return;
            }

            registerGeneration(params.type, { humanizer: needsHumanizer, recordedByServer });
            saveToHistory({
                id: `${Date.now()}`,
                topic: params.topic,
                type: params.type,
                style: params.style,
                language: languages[langIdx],
                humanizer: needsHumanizer,
                text: final,
                createdAt: new Date().toISOString(),
            });
            toast(task === 'humanize' ? 'Texto humanizado con éxito' : isRefine ? 'Texto ajustado con éxito' : s.success);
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
                    onContinueWithout: task === 'write' ? () => setHumanizer(false) : undefined,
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

    const generate = () => runGeneration({ task: studioMode });

    const copy = async () => {
        if (!text) return;
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast(s.copied);
        setTimeout(() => setCopied(false), 1800);
    };

    const meta = { topic, type: types[typeIdx], style: styles[styleIdx], language: languages[langIdx] };
    const hasText = Boolean(text && status !== 'error');
    const ideaPrefixes = ['✨', '✉️', '🎬'];

    return (
        <section id="studio" className="relative overflow-x-clip py-28 sm:py-36" style={{ contain: 'layout style' }}>
            <div className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[560px] w-[1080px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(84,104,255,0.16),rgba(34,211,238,0.06)_45%,transparent_72%)]" />
            <div className="container-x max-w-[1480px]">
                <SectionHeading kicker={s.kicker} l1={s.title1} l2={s.title2} sub={s.sub} align="center" />

                <Reveal delay={0.1} className="mt-14">
                    <div className="overflow-hidden rounded-[26px] border border-white/[0.11] bg-[#0B0F1D]/95 shadow-[0_50px_140px_-30px_rgba(0,0,0,0.95),0_0_80px_-30px_rgba(84,104,255,0.28)]">
                        {/* macOS + Studio Header Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0E1325]/95 px-4 py-3 sm:px-5">
                            <div className="flex items-center gap-3">
                                <div className="flex gap-1.5">
                                    <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                                    <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                                    <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                                </div>
                                <div className="h-4 w-px bg-white/10" />
                                <div className="flex items-center gap-2 text-[13px]">
                                    <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-lg ring-1 ring-white/15">
                                        <img src="/logo-pro.png" alt="RedactaIA" className="h-full w-full object-cover" />
                                    </span>
                                    <span className="font-semibold text-paper">redactaia.site</span>
                                    <span className="hidden text-paper/30 sm:inline">›</span>
                                    <span className="hidden text-paper/65 sm:inline">{s.window}</span>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-human/30 bg-human/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-human">
                                    <span className={`h-1.5 w-1.5 rounded-full ${status === 'generating' ? 'animate-pulse bg-aqua' : 'bg-human'}`} />
                                    {status === 'generating' ? (s.statusStreaming || 'escribiendo') : (s.statusReady || 'listo')}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="flex items-center rounded-xl border border-white/[0.08] bg-[#080B16] p-0.5 text-[12px]">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('studio')}
                                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${viewMode === 'studio' ? 'bg-white/[0.1] text-paper shadow-sm' : 'text-paper/50 hover:text-paper/80'}`}
                                    >
                                        <PenLine size={12} /> Estudio
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setViewMode('history');
                                            setMobileTab('canvas');
                                        }}
                                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${viewMode === 'history' ? 'bg-white/[0.1] text-paper shadow-sm' : 'text-paper/50 hover:text-paper/80'}`}
                                    >
                                        <History size={12} /> Historial
                                        {history.length > 0 && (
                                            <span className="rounded-full bg-brand-500/25 px-1.5 font-mono text-[10px] text-brand-300">{history.length}</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Mobile tabs */}
                        <div className="flex border-b border-white/[0.07] bg-[#0B0F1D] lg:hidden">
                            {[
                                { k: 'controls', label: s.controls },
                                { k: 'canvas', label: viewMode === 'history' ? 'Historial' : s.canvas },
                            ].map(({ k, label }) => (
                                <button
                                    key={k}
                                    type="button"
                                    onClick={() => setMobileTab(k)}
                                    className={`relative flex-1 py-3 text-[13px] font-medium ${mobileTab === k ? 'text-paper' : 'text-paper/50'}`}
                                >
                                    {label}
                                    {mobileTab === k && <motion.span layoutId="studio-tab" className="absolute inset-x-8 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-brand-400 to-aqua" />}
                                </button>
                            ))}
                        </div>

                        <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[390px_1fr]">
                            {/* LEFT CONTROLS COLUMN */}
                            <div className={`flex-col gap-3.5 lg:flex ${mobileTab === 'controls' ? 'flex' : 'hidden'}`}>
                                {/* Card 1: Mode Switcher + Instruction / Paste Text */}
                                <div className="studio-card rounded-2xl p-4">
                                    <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#080B16] p-1">
                                        <button
                                            type="button"
                                            onClick={() => setStudioMode('write')}
                                            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-medium transition ${studioMode === 'write' ? 'bg-brand-500/25 text-paper shadow-[0_0_16px_-4px_rgba(84,104,255,0.65)] ring-1 ring-aqua/35' : 'text-paper/55 hover:text-paper/85'}`}
                                        >
                                            <PenLine size={13} /> Redactar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStudioMode('humanize');
                                                setHumanizer(true);
                                            }}
                                            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-medium transition ${studioMode === 'humanize' ? 'bg-human/20 text-paper shadow-[0_0_16px_-4px_rgba(52,211,153,0.65)] ring-1 ring-human/45' : 'text-paper/55 hover:text-paper/85'}`}
                                        >
                                            <Wand2 size={13} /> Humanizar texto
                                        </button>
                                    </div>
                                    <label htmlFor="topic" className="mb-2 flex items-center justify-between gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-paper/75">
                                        <span className="flex items-center gap-1.5">
                                            <Wand2 size={12} className={studioMode === 'humanize' ? 'text-human' : 'text-violet'} />
                                            {studioMode === 'humanize' ? 'Pega tu texto a humanizar' : s.topic}
                                        </span>
                                        {studioMode === 'humanize' && topic.length > 0 && (
                                            <span className="text-[10px] text-paper/40">{topic.length}/8000</span>
                                        )}
                                    </label>
                                    <textarea
                                        id="topic"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        placeholder={
                                            studioMode === 'humanize'
                                                ? 'Pega aquí tu texto generado con IA o borrador para que suene 100 % natural y con voz propia...'
                                                : s.placeholder
                                        }
                                        rows={studioMode === 'humanize' ? 5 : 4}
                                        maxLength={8000}
                                        data-lenis-prevent={topic.length > 180 ? '' : undefined}
                                        className="w-full resize-none rounded-xl border border-white/[0.09] bg-[#080B16]/90 px-3.5 py-3 text-[14px] leading-relaxed text-paper outline-none transition placeholder:text-paper/35 focus:border-aqua/50 focus:ring-2 focus:ring-aqua/15"
                                        onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && generate()}
                                    />
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                        {(studioMode === 'humanize' ? HUMANIZE_SAMPLES : s.ideas).map((idea, idx) => (
                                            <button
                                                key={idea}
                                                type="button"
                                                onClick={() => setTopic(idea)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 py-1.5 text-[11.5px] text-paper/70 transition hover:border-aqua/40 hover:bg-white/[0.06] hover:text-paper"
                                            >
                                                <span>{studioMode === 'humanize' ? '🤖→🧑' : ideaPrefixes[idx] || '✨'}</span>
                                                <span className="truncate max-w-[230px]">{idea}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Card 2: Text Configuration */}
                                <div className="studio-card rounded-2xl p-4">
                                    <p className="mb-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-paper/75">
                                        Configuración de texto
                                    </p>
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <Select
                                            label={s.language}
                                            value={langIdx}
                                            options={languages}
                                            icons={LANG_FLAGS}
                                            lockedIdx={allowedLangIdx}
                                            premium={isUnlimited}
                                            lockedLabel={s.locked}
                                            onChange={(i, locked) => (locked ? onLocked() : setLangIdx(i))}
                                        />
                                        <Select
                                            label={s.type}
                                            value={typeIdx}
                                            options={types}
                                            onChange={(i) => setTypeIdx(i)}
                                        />
                                    </div>
                                    <div className="mt-3">
                                        <Select
                                            label={s.style}
                                            value={styleIdx}
                                            options={styles}
                                            lockedIdx={allowedStyleIdx}
                                            premium={isUnlimited}
                                            lockedLabel={s.locked}
                                            onChange={(i, locked) => (locked ? onLocked() : setStyleIdx(i))}
                                        />
                                    </div>
                                </div>

                                {/* Card 3: Humanizer with looping orbiting light */}
                                <div className="studio-card rounded-2xl p-4">
                                    <p className="mb-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-paper/75">
                                        {s.humanizer}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={toggleHumanizer}
                                        style={effectiveHumanizer ? { '--orbit-fill': 'linear-gradient(135deg, rgba(13, 24, 38, 0.96), rgba(10, 32, 36, 0.95))' } : undefined}
                                        className={`flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition ${effectiveHumanizer ? 'studio-orbit studio-orbit-mint shadow-[0_0_26px_-10px_rgba(52,211,153,0.45)]' : 'border border-white/[0.09] bg-[#080B16]/80'}`}
                                    >
                                        <span className="flex items-center gap-3">
                                            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${effectiveHumanizer ? 'border-aqua/40 bg-gradient-to-br from-violet/30 to-aqua/25 text-aqua' : 'border-white/10 bg-white/5 text-paper/45'}`}>
                                                <Wand2 size={17} />
                                            </span>
                                            <span>
                                                <span className="block text-[13.5px] font-semibold text-paper">{s.humanizer}</span>
                                                <span className="block text-[11.5px] text-paper/55">
                                                    {studioMode === 'humanize' ? 'Activo automáticamente en modo Humanizar' : s.humanizerDesc}
                                                </span>
                                            </span>
                                        </span>
                                        <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${effectiveHumanizer ? 'bg-gradient-to-r from-brand-400 to-aqua' : 'bg-white/15'}`}>
                                            <motion.span
                                                layout
                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow ${effectiveHumanizer ? 'right-1' : 'left-1'}`}
                                            />
                                        </span>
                                    </button>
                                </div>

                                {/* Primary Generate CTA Button with looping orbiting border light */}
                                <button
                                    type="button"
                                    onClick={generate}
                                    style={{
                                        '--orbit-fill':
                                            status === 'generating'
                                                ? 'rgba(20, 26, 46, 0.96)'
                                                : 'linear-gradient(90deg, #8B5CF6, #5468FF, #2DD4BF)',
                                    }}
                                    className={`studio-orbit group relative flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl text-[15px] font-semibold transition active:scale-[0.98] ${status === 'generating' ? 'text-paper' : 'text-white shadow-[0_14px_45px_-10px_rgba(84,104,255,0.75)] hover:brightness-110'}`}
                                >
                                    {status === 'generating' ? (
                                        <>
                                            <Square size={14} fill="currentColor" /> {s.stop}
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles size={17} /> {studioMode === 'humanize' ? 'Humanizar texto' : s.generate}
                                            <kbd className="ml-1 hidden rounded-md border border-white/25 bg-black/20 px-1.5 py-0.5 font-mono text-[10px] text-white/85 sm:inline">Ctrl ↵</kbd>
                                        </>
                                    )}
                                </button>

                                {/* Quota / Unlimited Box with looping orbiting border light */}
                                <div
                                    style={{
                                        '--orbit-fill': isUnlimited
                                            ? 'linear-gradient(90deg, rgba(44, 33, 14, 0.96), rgba(38, 30, 15, 0.96), rgba(46, 32, 13, 0.96))'
                                            : '#0D1224',
                                    }}
                                    className={`studio-orbit rounded-xl p-3.5 ${isUnlimited ? 'studio-orbit-gold shadow-[0_0_28px_-12px_rgba(251,191,36,0.45)]' : 'studio-orbit-mint'}`}
                                >
                                    {isUnlimited ? (
                                        <p className="flex items-center gap-2 text-[13.5px] font-medium text-amber-200">
                                            <Sparkles size={15} className="shrink-0 text-amber-300" /> {s.unlimited}
                                        </p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            <div>
                                                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                                                    <span className="text-paper/60">{isBasic ? (s.usageBasic || s.usage) : s.usage}</span>
                                                    <span className="font-mono text-paper">
                                                        {remaining}/{monthlyLimit}
                                                    </span>
                                                </div>
                                                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-violet via-brand-400 to-aqua transition-all duration-500"
                                                        style={{ width: `${Math.min(100, (remaining / monthlyLimit) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                                                    <span className="text-paper/60">{s.humanizerUsage || 'Humanizaciones este mes'}</span>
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

                            {/* RIGHT CANVAS COLUMN */}
                            <div className={`studio-card relative min-h-[560px] flex-col overflow-hidden rounded-2xl lg:flex ${mobileTab === 'canvas' ? 'flex' : 'hidden'}`}>
                                {/* Top Canvas Toolbar */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0F1E]/75 px-4 py-3 sm:px-5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full border border-aqua/40 bg-brand-500/15 px-3 py-1 text-[12px] font-medium text-paper shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]">
                                            {languages[langIdx]}
                                        </span>
                                        <span className="rounded-full border border-aqua/40 bg-brand-500/15 px-3 py-1 text-[12px] font-medium text-paper shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]">
                                            {types[typeIdx]}
                                        </span>
                                        <span className="rounded-full border border-aqua/40 bg-brand-500/15 px-3 py-1 text-[12px] font-medium text-paper shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]">
                                            {styles[styleIdx]}
                                        </span>
                                    </div>
                                    <div className="flex shrink-0 gap-1.5">
                                        {[
                                            { icon: copied ? Check : Copy, label: copied ? s.copied : s.copy, fn: copy },
                                            { icon: FileSpreadsheet, label: 'DOCX', fn: () => downloadDocx(text, meta) },
                                            { icon: FileDown, label: s.pdf, fn: () => downloadPdf(text, meta) },
                                            { icon: FileText, label: s.txt, fn: () => downloadTxt(text, topic) },
                                        ].map(({ icon: Icon, label, fn }) => (
                                            <button
                                                key={label}
                                                type="button"
                                                disabled={!hasText || status === 'generating' || isPreview}
                                                onClick={fn}
                                                className="flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-[12px] text-paper/80 transition hover:border-aqua/40 hover:bg-white/[0.07] hover:text-paper disabled:pointer-events-none disabled:opacity-35"
                                            >
                                                <Icon size={13} /> <span className="hidden sm:inline">{label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Document Canvas / History View */}
                                <div
                                    ref={canvasRef}
                                    data-lenis-prevent={(viewMode === 'history' ? history.length > 3 : hasText && text.length > 500) ? '' : undefined}
                                    className="dot-grid relative flex-1 overflow-y-auto px-6 py-8 sm:px-10 sm:py-10"
                                    style={{ maxHeight: 620 }}
                                >
                                    {viewMode === 'history' ? (
                                        <div className="space-y-3">
                                            <div className="mb-4 flex items-center justify-between">
                                                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper/55">
                                                    Documentos recientes ({history.length})
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => setViewMode('studio')}
                                                    className="text-[12px] text-aqua hover:underline"
                                                >
                                                    Volver al editor
                                                </button>
                                            </div>
                                            {history.length === 0 ? (
                                                <div className="grid min-h-[360px] place-items-center text-center">
                                                    <div>
                                                        <History size={32} className="mx-auto mb-3 text-paper/30" />
                                                        <p className="text-[15px] text-paper/60">Todavía no has guardado ningún documento.</p>
                                                        <p className="mt-1 text-[13px] text-paper/40">Los textos que generes aparecerán aquí automáticamente.</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                history.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="group flex items-start justify-between gap-4 rounded-xl border border-white/[0.09] bg-[#0B0F1E]/90 p-4 transition hover:border-aqua/35"
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setTopic(item.topic);
                                                                setText(item.text);
                                                                setStatus('done');
                                                                setViewMode('studio');
                                                            }}
                                                            className="min-w-0 flex-1 text-left"
                                                        >
                                                            <p className="truncate text-[14px] font-medium text-paper">{item.topic}</p>
                                                            <p className="mt-1 line-clamp-2 text-[12.5px] text-paper/55">{item.text}</p>
                                                            <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] text-paper/45">
                                                                <span>{item.type}</span>
                                                                <span>·</span>
                                                                <span>{item.style}</span>
                                                                <span>·</span>
                                                                <span>{item.language}</span>
                                                                {item.humanizer && <span className="text-human">· Humanizado</span>}
                                                            </div>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteHistoryItem(item.id)}
                                                            aria-label="Eliminar del historial"
                                                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-paper/35 transition hover:bg-robot/15 hover:text-robot"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    ) : (
                                        <AnimatePresence mode="wait">
                                            {!text && status !== 'generating' ? (
                                                <motion.div
                                                    key="empty"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    className="grid h-full min-h-[420px] place-items-center text-center"
                                                >
                                                    <div className="max-w-md">
                                                        <HoloDocumentIcon />
                                                        <TypewriterHeading text={s.empty} />
                                                        <p className="mt-2.5 text-[13.5px] text-paper/45">
                                                            Escribe tu tema a la izquierda y pulsa «{s.generate}»
                                                        </p>
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <motion.div key="doc" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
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
                                                        <div className="relative mt-6 overflow-hidden rounded-2xl border border-aqua/30 bg-gradient-to-br from-[#0E152B]/95 via-[#101833]/95 to-[#0B1124]/95 p-5 text-center shadow-[0_20px_60px_-20px_rgba(56,189,248,0.45)]">
                                                            <p className="text-[14px] font-medium text-paper">
                                                                Vista previa gratuita lista · Crea tu cuenta en 5 segundos para copiar y descargar en Word, PDF o TXT
                                                            </p>
                                                            <p className="mt-1 text-[12.5px] text-paper/55">
                                                                Incluye 5 generaciones y 3 humanizaciones gratis cada mes, sin tarjeta.
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onClick={() => openModal('login')}
                                                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#5468FF] to-[#2DD4BF] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_30px_-8px_rgba(84,104,255,0.75)] transition hover:brightness-110"
                                                            >
                                                                <Lock size={14} /> Desbloquear gratis
                                                            </button>
                                                        </div>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    )}
                                </div>

                                {/* Quick Refinement Pills (when document is ready for signed-in users) */}
                                {hasText && status === 'done' && !isPreview && viewMode === 'studio' && (
                                    <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] bg-[#0B0F1E]/65 px-5 py-2.5">
                                        <span className="mr-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/45">
                                            <RefreshCw size={10} /> Ajustar:
                                        </span>
                                        {QUICK_REFINEMENTS.map((r) => (
                                            <button
                                                key={r.key}
                                                type="button"
                                                onClick={() => runGeneration({ task: 'refine', refinement: r.key, sourceText: text })}
                                                className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 text-[11.5px] text-paper/75 transition hover:border-aqua/45 hover:bg-brand-500/15 hover:text-paper"
                                            >
                                                {r.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Bottom Status Bar */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0B0F1E]/85 px-5 py-3 font-mono text-[11px] text-paper/50">
                                    <span className="flex items-center gap-2">
                                        {words} {s.words} · {text.length} {s.chars} · {Math.max(1, Math.ceil(words / 200))} {s.read}
                                        {user && (
                                            <span className="hidden items-center gap-1 text-paper/35 sm:inline-flex" title="Historial sincronizado con tu cuenta">
                                                · <Cloud size={11} /> Sincronizado
                                            </span>
                                        )}
                                    </span>
                                    {isPreview && status === 'done' ? (
                                        <button type="button" onClick={() => openModal('login')} className="flex items-center gap-1.5 text-amber-300 hover:underline">
                                            <Lock size={11} /> {s.previewNote}
                                        </button>
                                    ) : (
                                        <span className={`flex items-center gap-1.5 ${effectiveHumanizer ? 'text-human' : 'text-paper/40'}`}>
                                            <span className={`h-1.5 w-1.5 rounded-full ${effectiveHumanizer ? 'bg-human shadow-[0_0_8px_#34D399]' : 'bg-paper/30'}`} />
                                            {effectiveHumanizer ? (s.humanizerOn || 'Humanizador activo') : 'Humanizador inactivo'}
                                        </span>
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
