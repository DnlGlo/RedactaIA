import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Crown, Minus, Plus, Mail, Clock, Send, ShieldCheck, Star, Building2, Feather, ArrowUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { trackEvent } from '../lib/analytics';
import ShaderBackground from '../components/fx/ShaderBackground';
import { Button, EASE, Logo, Magnetic, Marquee, Reveal, SectionHeading, SplitWords, SpotlightCard } from '../components/ui';

/* ---------------- Pricing ---------------- */
export function Pricing() {
    const { t, L, openModal, scrollTo, user, planTier, activePlan } = useApp();
    const p = t.pricing;
    const [cycle, setCycle] = useState('monthly');
    const yearly = cycle === 'annual';
    const pricingRef = useRef(null);

    useEffect(() => {
        const el = pricingRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        let sent = false;
        const io = new IntersectionObserver(
            (entries) => {
                if (!sent && entries.some((e) => e.isIntersecting)) {
                    sent = true;
                    trackEvent('ver_precios');
                    io.disconnect();
                }
            },
            { threshold: 0.25 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const plans = [
        {
            id: 'basic',
            icon: Feather,
            name: L.pricing.basic_title,
            desc: L.pricing.basic_desc,
            price: yearly ? 99 : 9.99,
            features: L.pricing.basic_features,
        },
        {
            id: 'premium',
            icon: Crown,
            name: L.pricing.premium_title,
            desc: L.pricing.premium_desc,
            price: yearly ? 199 : 19.99,
            features: [p.humanizerIncluded, ...L.pricing.premium_features],
            featured: true,
        },
        {
            id: 'enterprise',
            icon: Building2,
            name: L.pricing.enterprise_title,
            desc: L.pricing.enterprise_desc,
            price: yearly ? 599 : 59.99,
            features: L.pricing.enterprise_features,
        },
    ];

    const fmt = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

    return (
        <section id="pricing" ref={pricingRef} className="relative py-28 sm:py-40">
            <div className="container-x">
                <div className="flex flex-col items-center text-center">
                    <SectionHeading kicker={p.kicker} l1={p.title1} l2={p.title2} align="center" />
                    <Reveal delay={0.15} className="mt-10">
                        <div className="relative flex rounded-full border border-white/10 bg-white/[0.03] p-1">
                            {[
                                ['monthly', L.pricing.monthly],
                                ['annual', L.pricing.annual],
                            ].map(([k, label]) => (
                                <button key={k} onClick={() => setCycle(k)} className={`relative rounded-full px-6 py-2.5 text-[13px] transition ${cycle === k ? 'text-ink-950' : 'text-paper/60'}`}>
                                    {cycle === k && <motion.span layoutId="cycle" className="absolute inset-0 rounded-full bg-paper" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                                    <span className="relative flex items-center gap-2">
                                        {label}
                                        {k === 'annual' && <span className="rounded-full bg-human/20 px-2 py-0.5 font-mono text-[10px] text-human">{L.pricing.save}</span>}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </Reveal>
                </div>

                <div className="mt-16 grid items-stretch gap-5 lg:grid-cols-3">
                    {plans.map((plan, i) => {
                        const Icon = plan.icon;
                        return (
                            <Reveal key={plan.id} delay={i * 0.1} className="h-full">
                                <SpotlightCard
                                    tilt
                                    className={`relative flex h-full flex-col rounded-[30px] p-8 sm:p-9 ${plan.featured ? 'conic-border bg-gradient-to-b from-brand-600/20 via-ink-900 to-ink-900 shadow-[0_40px_120px_-30px_rgba(84,104,255,0.55)] lg:-my-4 lg:py-12' : 'border border-white/[0.08] bg-ink-900/60'}`}
                                >
                                    {plan.featured && (
                                        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-paper px-4 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-950">
                                            {p.recommended}
                                        </span>
                                    )}
                                    <div className="flex items-center justify-between">
                                        <span className={`grid h-11 w-11 place-items-center rounded-2xl ${plan.featured ? 'bg-brand-500 text-white' : 'border border-white/10 bg-white/[0.04] text-paper/80'}`}>
                                            <Icon size={19} />
                                        </span>
                                    </div>
                                    <h3 className="mt-6 text-2xl font-medium tracking-[-0.03em]">{plan.name}</h3>
                                    <p className="mt-1.5 text-[14px] text-paper/50">{plan.desc}</p>
                                    <div className="mt-8 flex items-baseline gap-1.5 border-b border-white/[0.08] pb-8">
                                        <AnimatePresence mode="popLayout">
                                            <motion.span
                                                key={plan.price}
                                                initial={{ y: 20, opacity: 0, filter: 'blur(6px)' }}
                                                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                                                exit={{ y: -20, opacity: 0, filter: 'blur(6px)' }}
                                                transition={{ duration: 0.4, ease: EASE }}
                                                className="text-[3.4rem] font-medium leading-none tracking-tightest"
                                            >
                                                {fmt(plan.price)}€
                                            </motion.span>
                                        </AnimatePresence>
                                        <span className="text-paper/45">{yearly ? p.perYear : p.perMonth}</span>
                                    </div>
                                    <ul className="mt-8 flex-1 space-y-3.5">
                                        {plan.features.map((f, j) => (
                                            <li key={f} className="flex items-start gap-3 text-[14px] text-paper/75">
                                                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${plan.featured && j === 0 ? 'bg-human text-ink-950' : 'bg-white/[0.06] text-human'}`}>
                                                    <Check size={11} strokeWidth={3} />
                                                </span>
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <Button
                                        variant={plan.featured ? 'primary' : 'ghost'}
                                        size="lg"
                                        className="mt-10 w-full"
                                        onClick={() => openModal('checkout', { ...plan, cycle })}
                                    >
                                        {user &&
                                        ((plan.id === 'basic' && planTier === 'basic') ||
                                            (plan.id === 'premium' && planTier === 'unlimited' && !/empresa|enterprise/i.test(activePlan || '')) ||
                                            (plan.id === 'enterprise' && /empresa|enterprise/i.test(activePlan || '')))
                                            ? 'Tu plan actual ✓'
                                            : p.choose}
                                    </Button>
                                </SpotlightCard>
                            </Reveal>
                        );
                    })}
                </div>

                <Reveal delay={0.2}>
                    <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[24px] border border-white/[0.08] bg-white/[0.02] px-7 py-5 sm:flex-row">
                        <div>
                            <span className="text-[15px] font-medium">{p.free}</span>
                            <span className="ml-3 text-[14px] text-paper/50">{p.freeFeatures.join(' · ')}</span>
                        </div>
                        <button
                            onClick={() => {
                                trackEvent('clic_probar_gratis', { source: 'pricing_free' });
                                scrollTo('studio');
                            }}
                            className="text-[14px] text-brand-300 underline-offset-4 hover:underline"
                        >
                            {p.freeCta} →
                        </button>
                    </div>
                    <p className="mt-6 flex items-center justify-center gap-2 text-center text-[13px] text-paper/40">
                        <ShieldCheck size={14} /> {p.secure}
                    </p>
                </Reveal>
            </div>
        </section>
    );
}

/* ---------------- Testimonials ---------------- */
const EXTRA_TESTIMONIALS = {
    es: [
        { name: 'Lucía Fernández', role: 'Estudiante de Derecho', text: 'Me salvó la entrega del TFG. El texto sonaba a mí, no a un robot. Mi tutora ni lo notó.' },
        { name: 'Pablo Ruiz', role: 'Creador de contenido', text: 'Los guiones para TikTok tienen gancho de verdad. Mi retención media subió del 30% al 52%.' },
        { name: 'Elena Torres', role: 'Directora de marketing', text: 'Newsletters semanales en diez minutos y con el tono exacto de la marca. Imprescindible.' },
        { name: 'Javier Morales', role: 'Opositor', text: 'Practico temas de desarrollo cada día. La estructura y la riqueza de vocabulario son brutales.' },
    ],
    en: [
        { name: 'Lucy Fernández', role: 'Law student', text: 'It saved my thesis deadline. The writing sounded like me, not a robot. My supervisor never noticed.' },
        { name: 'Paul Ruiz', role: 'Content creator', text: 'TikTok scripts with a real hook. My average retention jumped from 30% to 52%.' },
        { name: 'Elena Torres', role: 'Marketing director', text: 'Weekly newsletters in ten minutes, in our exact brand voice. Essential.' },
        { name: 'Javier Morales', role: 'Civil service candidate', text: 'I practise essay topics daily. The structure and vocabulary are outstanding.' },
    ],
    pt: [
        { name: 'Lúcia Fernandes', role: 'Estudante de Direito', text: 'Salvou a entrega do meu TCC. O texto soava como eu, não como um robô.' },
        { name: 'Paulo Ruiz', role: 'Criador de conteúdo', text: 'Roteiros para TikTok com gancho de verdade. Minha retenção subiu de 30% para 52%.' },
        { name: 'Elena Torres', role: 'Diretora de marketing', text: 'Newsletters semanais em dez minutos e no tom exato da marca. Indispensável.' },
        { name: 'Javier Morales', role: 'Concurseiro', text: 'Pratico temas todos os dias. A estrutura e o vocabulário são incríveis.' },
    ],
};

function TCard({ item }) {
    return (
        <figure className="mx-2.5 w-[340px] shrink-0 rounded-[24px] border border-white/[0.08] bg-ink-900/70 p-6 transition hover:border-white/20 sm:w-[400px]">
            <div className="flex gap-0.5 text-amber-300">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} fill="currentColor" />
                ))}
            </div>
            <blockquote className="mt-4 font-serif text-[19px] leading-[1.5] text-paper/90">“{item.text}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
                <img
                    src={`https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(item.name)}&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc`}
                    alt=""
                    loading="lazy"
                    className="h-10 w-10 rounded-full bg-paper"
                />
                <div>
                    <p className="text-[14px] font-medium">{item.name}</p>
                    <p className="text-[12px] text-paper/45">{item.role}</p>
                </div>
            </figcaption>
        </figure>
    );
}

export function Testimonials() {
    const { t, L, lang } = useApp();
    const list = [...L.testimonials_list.map((x) => ({ ...x, role: `${x.role} · ${x.company}` })), ...EXTRA_TESTIMONIALS[lang]];
    const half = Math.ceil(list.length / 2);
    return (
        <section id="testimonials" className="relative overflow-hidden py-28 sm:py-40">
            <div className="container-x">
                <SectionHeading kicker={t.testimonials.kicker} l1={t.testimonials.title1} l2={t.testimonials.title2} sub={t.testimonials.rating} />
            </div>
            <div className="mt-16 space-y-5">
                <Marquee duration={55} className="mask-fade-x">
                    {list.slice(0, half).map((x) => (
                        <TCard key={x.name} item={x} />
                    ))}
                </Marquee>
                <Marquee duration={60} reverse className="mask-fade-x">
                    {list.slice(half).map((x) => (
                        <TCard key={x.name} item={x} />
                    ))}
                </Marquee>
            </div>
        </section>
    );
}

/* ---------------- FAQ ---------------- */
export function FAQ() {
    const { t, L } = useApp();
    const items = [...L.faq.questions, ...t.faqExtra];
    const [open, setOpen] = useState(0);
    return (
        <section id="faq" className="relative py-28 sm:py-40">
            <div className="container-x grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-32">
                        <SectionHeading kicker={t.faqKicker} l1={t.faqTitle1} l2={t.faqTitle2} />
                    </div>
                </div>
                <div className="lg:col-span-7">
                    {items.map((item, i) => {
                        const isOpen = open === i;
                        return (
                            <Reveal key={item.q} delay={i * 0.04}>
                                <div className="border-b border-white/[0.08]">
                                    <button onClick={() => setOpen(isOpen ? null : i)} className="group flex w-full items-center justify-between gap-6 py-7 text-left">
                                        <span className="flex items-baseline gap-5">
                                            <span className="font-mono text-[11px] text-paper/30">{String(i + 1).padStart(2, '0')}</span>
                                            <span className={`text-[clamp(1.1rem,2vw,1.4rem)] font-medium tracking-[-0.02em] transition ${isOpen ? 'text-paper' : 'text-paper/75 group-hover:text-paper'}`}>{item.q}</span>
                                        </span>
                                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition ${isOpen ? 'rotate-180 border-brand-400 bg-brand-500 text-white' : 'border-white/15 text-paper/60'}`}>
                                            {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                                        </span>
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.5, ease: EASE }}
                                                className="overflow-hidden"
                                            >
                                                <p className="max-w-2xl pb-8 pl-10 text-[15.5px] leading-relaxed text-paper/55">{item.a}</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/* ---------------- Final CTA ---------------- */
export function FinalCTA() {
    const { t, scrollTo } = useApp();
    return (
        <section className="relative px-3 py-10 sm:px-5">
            <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[40px] border border-white/10 px-6 py-28 text-center sm:py-40">
                <ShaderBackground intensity={1.15} />
                <div className="relative">
                    <h2 className="mx-auto max-w-5xl text-[clamp(2.6rem,7.5vw,7rem)] font-medium leading-[0.92] tracking-tightest">
                        <SplitWords text={t.cta.title1} />
                        <br />
                        <SplitWords text={t.cta.title2} delay={0.15} wordClassName="serif-i text-gradient-animated pr-[0.06em]" />
                    </h2>
                    <Reveal delay={0.2}>
                        <p className="mx-auto mt-8 max-w-lg text-[17px] text-paper/70">{t.cta.sub}</p>
                        <div className="mt-10">
                            <Magnetic strength={0.4}>
                                <Button
                                    size="lg"
                                    onClick={() => {
                                        trackEvent('clic_probar_gratis', { source: 'final_cta' });
                                        scrollTo('studio');
                                    }}
                                >
                                    {t.cta.btn}
                                </Button>
                            </Magnetic>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

/* ---------------- Contact ---------------- */
export function Contact() {
    const { t, L, toast } = useApp();
    const c = t.contact;
    const [sending, setSending] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        const f = e.target;
        const payload = {
            name: f.elements.name.value,
            email: f.elements.email.value,
            message: f.elements.message.value,
        };
        setSending(true);
        const [{ error }, emailRes] = await Promise.all([
            supabase.from('contact_messages').insert(payload),
            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            }).catch(() => ({ ok: false })),
        ]);
        setSending(false);
        if (error && !emailRes.ok) toast(L.alerts.contact_error, 'error');
        else {
            toast(L.alerts.contact_success);
            f.reset();
        }
    };
    return (
        <section id="contact" className="relative py-28 sm:py-40">
            <div className="container-x grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <SectionHeading kicker={c.kicker} l1={c.title1} sub={c.sub} />
                    <Reveal delay={0.2} className="mt-10 space-y-3">
                        <a href="mailto:hola.redactaia@gmail.com" className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-white/20">
                            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
                                <Mail size={18} />
                            </span>
                            <span>
                                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{c.email}</span>
                                <span className="block text-[15px] transition group-hover:text-brand-300">hola.redactaia@gmail.com</span>
                            </span>
                        </a>
                        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
                            <span className="grid h-11 w-11 place-items-center rounded-xl bg-human/15 text-human">
                                <Clock size={18} />
                            </span>
                            <span>
                                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{c.sla}</span>
                                <span className="block text-[15px] text-human">{c.slaValue}</span>
                            </span>
                        </div>
                    </Reveal>
                </div>
                <Reveal delay={0.1} className="lg:col-span-7">
                    <form onSubmit={submit} className="space-y-4 rounded-[30px] border border-white/[0.08] bg-ink-900/60 p-6 sm:p-9">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{L.contact.name}</span>
                                <input name="name" required className="input-base" placeholder={L.contact.placeholder_name} />
                            </label>
                            <label className="block">
                                <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{L.contact.email}</span>
                                <input name="email" type="email" required className="input-base" placeholder={L.contact.placeholder_email} />
                            </label>
                        </div>
                        <label className="block">
                            <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">{L.contact.message}</span>
                            <textarea name="message" required rows={6} data-lenis-prevent className="input-base resize-none" placeholder={L.contact.placeholder_msg} />
                        </label>
                        <Button type="submit" variant="brand" size="lg" icon={false} disabled={sending} className="w-full">
                            <Send size={16} /> {sending ? c.sending : L.contact.btn}
                        </Button>
                    </form>
                </Reveal>
            </div>
        </section>
    );
}

/* ---------------- Footer ---------------- */
export function Footer() {
    const { t, L, scrollTo, openModal } = useApp();
    return (
        <footer className="relative overflow-hidden border-t border-white/[0.06] pt-20">
            <div className="container-x">
                <div className="grid gap-12 md:grid-cols-12">
                    <div className="md:col-span-5">
                        <Logo />
                        <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-paper/50">{L.footer.desc}</p>
                        <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 py-2 font-mono text-[11px] text-paper/60">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-human opacity-70" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-human" />
                            </span>
                            {t.footer.status}
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{t.footer.product}</p>
                        <ul className="space-y-3 text-[14px] text-paper/65">
                            {t.nav.links.map((l) => (
                                <li key={l.id}>
                                    <button onClick={() => scrollTo(l.id)} className="transition hover:text-paper">{l.label}</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="md:col-span-2">
                        <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{L.footer.legal}</p>
                        <ul className="space-y-3 text-[14px] text-paper/65">
                            {['privacy', 'terms', 'cookies', 'notice'].map((k) => (
                                <li key={k}>
                                    <button onClick={() => openModal('legal', k)} className="transition hover:text-paper">{L.footer[k]}</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="md:col-span-3">
                        <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{t.footer.company}</p>
                        <ul className="space-y-3 text-[14px] text-paper/65">
                            <li><a href="mailto:hola.redactaia@gmail.com" className="transition hover:text-paper">hola.redactaia@gmail.com</a></li>
                            <li><a href="https://www.tiktok.com/@redactaia" target="_blank" rel="noopener noreferrer" className="transition hover:text-paper">TikTok ↗</a></li>
                            <li><a href="https://www.instagram.com/redactaia.site" target="_blank" rel="noopener noreferrer" className="transition hover:text-paper">Instagram ↗</a></li>
                        </ul>
                    </div>
                </div>

                <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] py-7 text-[12px] text-paper/40 sm:flex-row">
                    <span>© {new Date().getFullYear()} RedactaIA · {t.footer.made}</span>
                    <button onClick={() => scrollTo('top')} className="group flex items-center gap-2 transition hover:text-paper">
                        {t.footer.top}
                        <span className="grid h-8 w-8 place-items-center rounded-full border border-white/10 transition group-hover:-translate-y-0.5 group-hover:border-white/30">
                            <ArrowUp size={13} />
                        </span>
                    </button>
                </div>
            </div>
            <div aria-hidden className="pointer-events-none select-none overflow-hidden">
                <p className="-mb-[0.22em] whitespace-nowrap text-center text-[22vw] font-medium leading-none tracking-tightest text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.08)]">
                    Redacta<span className="serif-i">IA</span>
                </p>
            </div>
        </footer>
    );
}
