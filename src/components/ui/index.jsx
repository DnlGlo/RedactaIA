import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, animate } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export const EASE = [0.22, 1, 0.36, 1];

/* Fade + rise when entering the viewport (GPU-only transform + opacity, zero blur repaint) */
export function Reveal({ children, delay = 0, y = 22, className = '', as = 'div', once = true, amount = 0.15 }) {
    const Comp = motion[as];
    return (
        <Comp
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once, amount }}
            transition={{ duration: 0.65, delay, ease: EASE }}
        >
            {children}
        </Comp>
    );
}

/* Masked word-by-word headline reveal */
export function SplitWords({ text, className = '', wordClassName = '', delay = 0, stagger = 0.06, animateNow = false }) {
    const words = String(text).split(' ');
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.4 });
    const show = animateNow || inView;
    return (
        <span ref={ref} className={className} aria-label={text}>
            {words.map((w, i) => (
                <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.22em] -mb-[0.18em] align-bottom">
                    <motion.span
                        className={`inline-block will-change-transform ${wordClassName}`}
                        initial={{ y: '105%', rotate: 2 }}
                        animate={show ? { y: '0%', rotate: 0 } : {}}
                        transition={{ duration: 0.65, delay: delay + i * stagger, ease: EASE }}
                    >
                        {w}
                        {i < words.length - 1 ? '\u00A0' : ''}
                    </motion.span>
                </span>
            ))}
        </span>
    );
}

/* Element gently follows the cursor (mouse only) and always snaps back on click/release */
export function Magnetic({ children, strength = 0.35, className = '' }) {
    const ref = useRef(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
    const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

    const onMove = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const reset = () => {
        x.set(0);
        y.set(0);
    };
    return (
        <motion.div
            ref={ref}
            onPointerMove={onMove}
            onPointerLeave={reset}
            onPointerUp={reset}
            onPointerCancel={reset}
            onClick={reset}
            style={{ x: sx, y: sy }}
            className={`inline-block ${className}`}
        >
            {children}
        </motion.div>
    );
}

/* Primary / ghost buttons with sliding arrow */
export function Button({ children, variant = 'primary', icon = true, className = '', size = 'md', ...props }) {
    const sizes = {
        sm: 'h-10 px-4 text-[13px]',
        md: 'h-12 px-6 text-[14px]',
        lg: 'h-14 px-7 text-[15px]',
    };
    const variants = {
        primary: 'bg-paper text-ink-950 hover:bg-white shadow-[0_8px_40px_-8px_rgba(124,147,255,0.55)]',
        brand: 'bg-brand-500 text-white hover:bg-brand-400 shadow-[0_10px_40px_-10px_rgba(84,104,255,0.9)]',
        ghost: 'border border-white/15 bg-white/[0.03] text-paper hover:bg-white/[0.08] hover:border-white/25 backdrop-blur',
    };
    return (
        <button
            className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium tracking-[-0.01em] transition-all duration-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${className}`}
            {...props}
        >
            <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
            {icon && (
                <span className="relative z-10 grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-current/10">
                    <span className={`absolute inset-0 rounded-full ${variant === 'primary' ? 'bg-ink-950' : 'bg-white/15'}`} />
                    <ArrowUpRight
                        size={14}
                        className={`relative transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-[150%] group-hover:translate-x-[150%] ${variant === 'primary' ? 'text-paper' : ''}`}
                    />
                    <ArrowUpRight
                        size={14}
                        className={`absolute -translate-x-[150%] translate-y-[150%] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 ${variant === 'primary' ? 'text-paper' : ''}`}
                    />
                </span>
            )}
        </button>
    );
}

/* Card with cursor-tracking spotlight border */
export function SpotlightCard({ children, className = '', tilt = false, ...props }) {
    const ref = useRef(null);
    const rx = useMotionValue(0);
    const ry = useMotionValue(0);
    const srx = useSpring(rx, { stiffness: 150, damping: 20 });
    const sry = useSpring(ry, { stiffness: 150, damping: 20 });

    const onMove = (e) => {
        const r = ref.current.getBoundingClientRect();
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        ref.current.style.setProperty('--mx', `${px}px`);
        ref.current.style.setProperty('--my', `${py}px`);
        if (tilt) {
            rx.set(((py / r.height) - 0.5) * -6);
            ry.set(((px / r.width) - 0.5) * 6);
        }
    };
    const onLeave = () => {
        rx.set(0);
        ry.set(0);
    };
    return (
        <motion.div
            ref={ref}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            style={tilt ? { rotateX: srx, rotateY: sry, transformPerspective: 1200 } : undefined}
            className={`spotlight ${className}`}
            {...props}
        >
            {children}
        </motion.div>
    );
}

export function Marquee({ children, duration = 40, reverse = false, className = '', pauseOnHover = true }) {
    return (
        <div className={`group flex overflow-hidden ${className}`} style={{ '--marquee-duration': `${duration}s` }}>
            <div
                className={`flex w-max shrink-0 ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'} ${pauseOnHover ? 'group-hover:[animation-play-state:paused]' : ''}`}
            >
                <div className="flex shrink-0 items-center">{children}</div>
                <div className="flex shrink-0 items-center" aria-hidden>
                    {children}
                </div>
            </div>
        </div>
    );
}

export function Counter({ value, decimals = 0, prefix = '', suffix = '', duration = 2, locale = 'es-ES' }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.1 });
    const [display, setDisplay] = useState(value);
    useEffect(() => {
        if (!inView) {
            setDisplay(value);
            return;
        }
        const from = value > 1 ? Math.max(1, Math.floor(value * 0.4)) : value;
        const controls = animate(from, value, {
            duration,
            ease: EASE,
            onUpdate: (v) => setDisplay(v),
        });
        return () => controls.stop();
    }, [inView, value, duration]);
    return (
        <span ref={ref} className="tabular-nums">
            {prefix}
            {display.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
            {suffix}
        </span>
    );
}

export function Kicker({ children, className = '' }) {
    return (
        <span className={`kicker ${className}`}>
            <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-400" />
            </span>
            {children}
        </span>
    );
}

export function Logo({ className = '', showText = true }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl ring-1 ring-white/15">
                <img src="/logo-pro.png" alt="RedactaIA" className="h-full w-full object-cover" />
            </span>
            {showText && (
                <span className="text-[19px] font-semibold tracking-[-0.04em]">
                    Redacta<span className="text-gradient">IA</span>
                </span>
            )}
        </span>
    );
}

/* Large section heading: plain + serif italic gradient part */
export function SectionHeading({ kicker, l1, l2, l3, sub, align = 'left', className = '' }) {
    const center = align === 'center';
    return (
        <div className={`${center ? 'mx-auto text-center' : ''} max-w-4xl ${className}`}>
            {kicker && (
                <Reveal>
                    <Kicker>{kicker}</Kicker>
                </Reveal>
            )}
            <h2 className="mt-6 text-[clamp(2.4rem,6vw,5.2rem)] font-medium leading-[0.95] tracking-tightest">
                <SplitWords text={l1} />
                {l2 && (
                    <>
                        <br />
                        <SplitWords text={l2} delay={0.12} wordClassName="serif-i text-gradient pr-[0.06em]" />
                    </>
                )}
                {l3 && (
                    <>
                        {' '}
                        <SplitWords text={l3} delay={0.2} />
                    </>
                )}
            </h2>
            {sub && (
                <Reveal delay={0.2}>
                    <p className={`mt-6 max-w-xl text-[17px] leading-relaxed text-paper/60 ${center ? 'mx-auto' : ''}`}>{sub}</p>
                </Reveal>
            )}
        </div>
    );
}
