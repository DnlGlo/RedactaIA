import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X, Crown, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { trackEvent } from '../lib/analytics';
import { Button, EASE, Logo } from '../components/ui';

const LANGS = [
    { id: 'es', label: 'Español', short: 'ES' },
    { id: 'en', label: 'English', short: 'EN' },
    { id: 'pt', label: 'Português', short: 'PT' },
];

function useOutside(ref, cb) {
    useEffect(() => {
        const h = (e) => ref.current && !ref.current.contains(e.target) && cb();
        document.addEventListener('pointerdown', h);
        return () => document.removeEventListener('pointerdown', h);
    }, [ref, cb]);
}

function LangSwitch() {
    const { lang, setLang } = useApp();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useOutside(ref, () => setOpen(false));
    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen((o) => !o)}
                className="flex h-10 items-center gap-1.5 rounded-full px-3 font-mono text-[12px] text-paper/70 transition hover:bg-white/[0.06] hover:text-paper"
                aria-label="Idioma"
            >
                <Globe size={14} />
                {LANGS.find((l) => l.id === lang)?.short}
                <ChevronDown size={12} className={`transition ${open ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="absolute right-0 top-12 w-40 overflow-hidden rounded-2xl border border-white/10 bg-ink-850/95 p-1.5 shadow-2xl backdrop-blur-xl"
                    >
                        {LANGS.map((l) => (
                            <button
                                key={l.id}
                                onClick={() => {
                                    setLang(l.id);
                                    setOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] transition hover:bg-white/[0.06] ${lang === l.id ? 'text-paper' : 'text-paper/60'}`}
                            >
                                {l.label}
                                <span className="font-mono text-[10px] text-paper/40">{l.short}</span>
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function UserMenu() {
    const { user, t, logout, isUnlimited, isBasic, activePlan, monthlyLimit, humanizerLimit, humanizerUsage, isAdmin, openModal, usage } = useApp();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useOutside(ref, () => setOpen(false));
    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen((o) => !o)}
                className={`flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 transition hover:bg-white/[0.08] ${isUnlimited || isBasic ? 'ring-1 ring-amber-300/40' : ''}`}
            >
                <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full object-cover" />
                <span className="hidden max-w-[90px] truncate text-[13px] text-paper/80 sm:block">{user.name?.split(' ')[0]}</span>
                <ChevronDown size={12} className="text-paper/50" />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-white/10 bg-ink-850/95 p-2 shadow-2xl backdrop-blur-xl"
                    >
                        <div className="flex items-center gap-3 rounded-xl p-3">
                            <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full" />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{user.name}</p>
                                <p className="truncate text-[11px] text-paper/50">{user.email}</p>
                            </div>
                        </div>
                        <div className="mx-3 mb-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-[12px]">
                            {isUnlimited ? (
                                <span className="flex items-center gap-1.5 text-amber-300">
                                    <Crown size={13} /> {activePlan || t.nav.premium}
                                </span>
                            ) : (
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-paper/60">{isBasic ? (activePlan || 'Básico') : t.nav.free}</span>
                                        <span className="font-mono text-paper">{Math.min(usage, monthlyLimit)}/{monthlyLimit} gen.</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-paper/45">Humanizador</span>
                                        <span className="font-mono text-human">{Math.min(humanizerUsage, humanizerLimit)}/{humanizerLimit}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        {isAdmin && (
                            <button
                                onClick={() => {
                                    openModal('admin');
                                    setOpen(false);
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] text-paper/80 transition hover:bg-white/[0.06]"
                            >
                                <LayoutDashboard size={15} /> {t.nav.admin}
                            </button>
                        )}
                        <button
                            onClick={logout}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] text-paper/80 transition hover:bg-robot/10 hover:text-robot"
                        >
                            <LogOut size={15} /> {t.nav.logout}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function Nav() {
    const { t, user, login, scrollTo } = useApp();
    const [hidden, setHidden] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [active, setActive] = useState(null);
    const [hover, setHover] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const { scrollY } = useScroll();

    useMotionValueEvent(scrollY, 'change', (y) => {
        const prev = scrollY.getPrevious() ?? 0;
        setScrolled(y > 40);
        setHidden(y > 400 && y > prev && !mobileOpen);
    });

    useEffect(() => {
        const ids = t.nav.links.map((l) => l.id);
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: '-45% 0px -50% 0px' }
        );
        ids.forEach((id) => {
            const el = document.getElementById(id);
            if (el) io.observe(el);
        });
        return () => io.disconnect();
    }, [t]);

    const go = (id) => {
        setMobileOpen(false);
        setTimeout(() => scrollTo(id), mobileOpen ? 350 : 0);
    };

    return (
        <>
            <motion.header
                animate={{ y: hidden ? -110 : 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 sm:px-5 sm:pt-4"
            >
                <nav
                    className={`mx-auto flex h-16 max-w-[1320px] items-center justify-between rounded-full pl-4 pr-2 transition-all duration-500 sm:pl-5 ${scrolled || mobileOpen
                        ? 'border border-white/[0.08] bg-ink-900/70 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl'
                        : 'border border-transparent'
                        }`}
                >
                    <button onClick={() => go('top')} aria-label="RedactaIA" className="shrink-0">
                        <Logo />
                    </button>

                    <ul className="hidden items-center lg:flex" onMouseLeave={() => setHover(null)}>
                        {t.nav.links.map((l) => (
                            <li key={l.id} className="relative">
                                <button
                                    onMouseEnter={() => setHover(l.id)}
                                    onClick={() => go(l.id)}
                                    className={`relative z-10 px-4 py-2 text-[13.5px] transition-colors ${active === l.id ? 'text-paper' : 'text-paper/60 hover:text-paper'}`}
                                >
                                    {l.label}
                                </button>
                                {hover === l.id && (
                                    <motion.span
                                        layoutId="nav-hover"
                                        className="absolute inset-0 rounded-full bg-white/[0.07]"
                                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                    />
                                )}
                                {active === l.id && (
                                    <motion.span
                                        layoutId="nav-active"
                                        className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand-400"
                                    />
                                )}
                            </li>
                        ))}
                    </ul>

                    <div className="flex items-center gap-1.5">
                        <LangSwitch />
                        {user ? (
                            <UserMenu />
                        ) : (
                            <button onClick={() => login()} className="hidden h-10 rounded-full px-4 text-[13.5px] text-paper/70 transition hover:text-paper sm:block">
                                {t.nav.login}
                            </button>
                        )}
                        <Button
                            size="sm"
                            className="hidden sm:inline-flex"
                            onClick={() => {
                                trackEvent('clic_probar_gratis', { source: 'nav' });
                                go('studio');
                            }}
                        >
                            {t.nav.cta}
                        </Button>
                        <button
                            onClick={() => setMobileOpen((o) => !o)}
                            className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] lg:hidden"
                            aria-label="Menú"
                        >
                            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                        </button>
                    </div>
                </nav>
            </motion.header>

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ clipPath: 'circle(0% at 100% 0%)' }}
                        animate={{ clipPath: 'circle(150% at 100% 0%)' }}
                        exit={{ clipPath: 'circle(0% at 100% 0%)' }}
                        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
                        className="fixed inset-0 z-[65] flex flex-col bg-ink-950 px-6 pb-10 pt-28 lg:hidden"
                    >
                        <div className="dot-grid absolute inset-0 opacity-40" />
                        <ul className="relative space-y-1">
                            {t.nav.links.map((l, i) => (
                                <li key={l.id} className="overflow-hidden">
                                    <motion.button
                                        initial={{ y: '100%' }}
                                        animate={{ y: 0 }}
                                        transition={{ delay: 0.15 + i * 0.06, duration: 0.7, ease: EASE }}
                                        onClick={() => go(l.id)}
                                        className="flex w-full items-baseline gap-4 py-2 text-left text-[2.6rem] font-medium tracking-tightest"
                                    >
                                        <span className="font-mono text-xs text-paper/30">0{i + 1}</span>
                                        {l.label}
                                    </motion.button>
                                </li>
                            ))}
                        </ul>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="relative mt-auto flex flex-col gap-3"
                        >
                            {!user && (
                                <Button variant="ghost" size="lg" icon={false} onClick={() => login()}>
                                    {t.nav.login}
                                </Button>
                            )}
                            <Button
                                size="lg"
                                onClick={() => {
                                    trackEvent('clic_probar_gratis', { source: 'nav_mobile' });
                                    go('studio');
                                }}
                            >
                                {t.nav.cta}
                            </Button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
