import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useMotionValue } from 'framer-motion';
import Lenis from 'lenis';
import { useApp } from '../../context/AppContext';
import { EASE } from '../ui';

/* Smooth scrolling (Lenis) on desktop fine-pointer only; mobile uses native 60/120Hz inertial scroll */
export function SmoothScroll() {
    const { lenisRef } = useApp();
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (!window.matchMedia('(pointer: fine)').matches) return;
        const lenis = new Lenis({ lerp: 0.12, smoothWheel: true, wheelMultiplier: 1.0 });
        lenisRef.current = lenis;
        let raf;
        const loop = (time) => {
            lenis.raf(time);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [lenisRef]);
    return null;
}

export function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
    return (
        <motion.div
            style={{ scaleX }}
            className="fixed inset-x-0 top-0 z-[90] h-[2px] origin-left bg-gradient-to-r from-brand-500 via-aqua to-violet"
        />
    );
}

export function Grain() {
    // Skip full-screen SVG feTurbulence overlay to avoid per-frame compositor overdraw on scroll
    return null;
}

/* Soft glow that trails the cursor (desktop only) */
export function CursorGlow() {
    const x = useMotionValue(-500);
    const y = useMotionValue(-500);
    const sx = useSpring(x, { stiffness: 90, damping: 20, mass: 0.6 });
    const sy = useSpring(y, { stiffness: 90, damping: 20, mass: 0.6 });
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        const fine = window.matchMedia('(pointer: fine)').matches;
        setEnabled(fine);
        if (!fine) return;
        const move = (e) => {
            x.set(e.clientX - 300);
            y.set(e.clientY - 300);
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => window.removeEventListener('pointermove', move);
    }, [x, y]);

    if (!enabled) return null;
    return (
        <motion.div
            aria-hidden
            style={{ x: sx, y: sy }}
            className="pointer-events-none fixed left-0 top-0 z-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(84,104,255,0.10),transparent_60%)]"
        />
    );
}

/* Short branded intro, once per session */
export function Preloader() {
    const { t } = useApp();
    const [show, setShow] = useState(() => {
        try {
            return !sessionStorage.getItem('redactaia_intro');
        } catch {
            return false;
        }
    });
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!show) return;
        document.documentElement.style.overflow = 'hidden';
        const start = performance.now();
        const total = 1300;
        let raf;
        const tick = (now) => {
            const p = Math.min(1, (now - start) / total);
            setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100));
            if (p < 1) raf = requestAnimationFrame(tick);
            else
                setTimeout(() => {
                    setShow(false);
                    document.documentElement.style.overflow = '';
                    try {
                        sessionStorage.setItem('redactaia_intro', '1');
                    } catch {
                        /* ignore */
                    }
                }, 180);
        };
        raf = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(raf);
            document.documentElement.style.overflow = '';
        };
    }, [show]);

    const letters = 'RedactaIA'.split('');

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ink-950"
                    exit={{ clipPath: 'inset(0 0 100% 0)' }}
                    initial={{ clipPath: 'inset(0 0 0% 0)' }}
                    transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
                >
                    <div className="flex overflow-hidden text-[clamp(3rem,10vw,8rem)] font-medium leading-none tracking-tightest">
                        {letters.map((l, i) => (
                            <motion.span
                                key={i}
                                initial={{ y: '110%' }}
                                animate={{ y: 0 }}
                                transition={{ duration: 0.8, delay: 0.05 * i, ease: EASE }}
                                className={i >= 7 ? 'serif-i text-gradient' : ''}
                            >
                                {l}
                            </motion.span>
                        ))}
                    </div>
                    <div className="mt-8 flex w-[min(320px,70vw)] items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
                        <span className="flex-1 truncate">{t.preloader}</span>
                        <span className="tabular-nums text-paper">{String(count).padStart(3, '0')}</span>
                    </div>
                    <div className="mt-3 h-px w-[min(320px,70vw)] overflow-hidden bg-white/10">
                        <div className="h-full bg-gradient-to-r from-brand-500 to-aqua" style={{ width: `${count}%` }} />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
