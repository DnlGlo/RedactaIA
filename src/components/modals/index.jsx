import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { AlertCircle, Check, CheckCircle2, Cookie, Crown, FileText, Info, LayoutDashboard, Lock, Mail, Scale, ShieldCheck, Users, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { Button, EASE } from '../ui';

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID || 'test';

function Shell({ children, onClose, wide = false }) {
    useEffect(() => {
        const h = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [onClose]);
    return (
        <motion.div
            className="fixed inset-0 z-[150] flex items-end justify-center bg-ink-950/70 p-0 backdrop-blur-md sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                role="dialog"
                aria-modal="true"
                initial={{ y: 40, opacity: 0, scale: 0.97 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 40, opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: EASE }}
                onClick={(e) => e.stopPropagation()}
                data-lenis-prevent
                className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-[30px] border border-white/10 bg-ink-900 shadow-[0_40px_140px_-20px_rgba(0,0,0,0.9)] sm:rounded-[30px] ${wide ? 'max-w-6xl' : 'max-w-lg'}`}
            >
                <button onClick={onClose} className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-paper/70 transition hover:bg-white/15 hover:text-paper" aria-label="Cerrar">
                    <X size={16} />
                </button>
                {children}
            </motion.div>
        </motion.div>
    );
}

function GoogleIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
    );
}

function LoginModal() {
    const { t, L, login, closeModal, openModal } = useApp();
    return (
        <Shell onClose={closeModal}>
            <div className="relative overflow-hidden p-8 sm:p-10">
                <div className="absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />
                <div className="relative">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500 text-white">
                        <Lock size={20} />
                    </span>
                    <h3 className="mt-6 text-3xl font-medium tracking-tightest">{t.login.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-paper/60">{t.login.sub}</p>
                    <ul className="mt-6 space-y-2.5">
                        {t.login.perks.map((p) => (
                            <li key={p} className="flex items-center gap-3 text-[14px] text-paper/80">
                                <Check size={15} className="text-human" /> {p}
                            </li>
                        ))}
                    </ul>
                    <button onClick={() => login()} className="mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-paper text-[15px] font-medium text-ink-950 transition hover:bg-white active:scale-[0.98]">
                        <GoogleIcon /> {t.login.btn}
                    </button>
                    <p className="mt-4 text-center text-[11px] text-paper/45">
                        {t.login.legal}{' '}
                        <button type="button" onClick={() => openModal('legal', 'terms')} className="underline hover:text-paper/80">{L.footer.terms}</button>
                        {' · '}
                        <button type="button" onClick={() => openModal('legal', 'privacy')} className="underline hover:text-paper/80">{L.footer.privacy}</button>
                    </p>
                </div>
            </div>
        </Shell>
    );
}

function LimitModal() {
    const { t, closeModal, scrollTo } = useApp();
    return (
        <Shell onClose={closeModal}>
            <div className="p-8 text-center sm:p-10">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-300/15 text-amber-300">
                    <Crown size={24} />
                </span>
                <h3 className="mt-6 text-3xl font-medium tracking-tightest">{t.limit.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-paper/60">{t.limit.sub}</p>
                <div className="mt-8 flex flex-col gap-2">
                    <Button
                        size="lg"
                        onClick={() => {
                            closeModal();
                            setTimeout(() => scrollTo('pricing'), 200);
                        }}
                    >
                        {t.limit.btn}
                    </Button>
                    <button onClick={closeModal} className="py-3 text-[14px] text-paper/50 hover:text-paper">
                        {t.limit.later}
                    </button>
                </div>
                <p className="mt-2 text-[12px] text-paper/35">{t.limit.reset}</p>
            </div>
        </Shell>
    );
}

const LEGAL_ICONS = { privacy: ShieldCheck, terms: FileText, cookies: Cookie, notice: Scale };

function LegalModal({ which }) {
    const { L, closeModal } = useApp();
    const doc = L.legal_content[which];
    const Icon = LEGAL_ICONS[which];
    return (
        <Shell onClose={closeModal}>
            <div className="p-8 sm:p-10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.06] text-brand-300">
                    <Icon size={20} />
                </span>
                <h3 className="mt-6 pr-8 text-2xl font-medium tracking-tightest">{doc.title}</h3>
                <p className="mt-4 text-[14px] leading-relaxed text-paper/60">{doc.intro}</p>
                <ul className="mt-6 space-y-4">
                    {doc.items.map((it) => (
                        <li key={it.b} className="text-[14px] leading-relaxed text-paper/60">
                            <span className="font-medium text-paper">{it.b}</span> {it.t}
                        </li>
                    ))}
                </ul>
            </div>
        </Shell>
    );
}

function CheckoutModal({ plan }) {
    const { t, user, closeModal, toast, refreshSubscription } = useApp();
    const p = t.pricing;
    const yearly = plan.cycle === 'annual';
    const amount = plan.price.toFixed(2);
    return (
        <Shell onClose={closeModal}>
            <div className="p-8 sm:p-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{p.checkoutTitle}</p>
                <h3 className="mt-3 text-3xl font-medium tracking-tightest">RedactaIA {plan.name}</h3>
                <p className="mt-2 text-[14px] text-paper/55">{p.checkoutSub}</p>
                <div className="my-7 flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
                    <span className="text-[14px] text-paper/60">
                        {p.total} · {yearly ? p.perYear.replace('/', '') : p.perMonth.replace('/', '')}
                    </span>
                    <span className="text-3xl font-medium tracking-tightest">{amount.replace('.', ',')}€</span>
                </div>
                <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: 'EUR', intent: 'capture' }}>
                    <div className="rounded-2xl bg-paper p-4">
                        <PayPalButtons
                            style={{ layout: 'vertical', shape: 'pill', color: 'black' }}
                            createOrder={(data, actions) =>
                                actions.order.create({
                                    purchase_units: [{ amount: { value: amount, currency_code: 'EUR' }, description: `RedactaIA ${plan.name} (${yearly ? 'Anual' : 'Mensual'})` }],
                                })
                            }
                            onApprove={(data, actions) =>
                                actions.order.capture().then(async (details) => {
                                    const buyerEmail = (user?.email || details.payer?.email_address || '').toLowerCase().trim();
                                    await supabase.from('subscriptions').insert({
                                        user_email: buyerEmail,
                                        plan: plan.name,
                                        status: 'active',
                                        paypal_order_id: details.id,
                                    });
                                    fetch('/api/contact', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            name: `Nueva venta: ${plan.name}`,
                                            email: buyerEmail || 'hola.redactaia@gmail.com',
                                            message: `Plan: ${plan.name} (${yearly ? 'Anual' : 'Mensual'})\nImporte: ${amount} EUR\nUsuario: ${buyerEmail}\nOrder ID: ${details.id}`,
                                        }),
                                    }).catch(() => {});
                                    await refreshSubscription();
                                    toast(plan.id === 'enterprise' ? p.enterpriseThanks : p.thanks);
                                    closeModal();
                                })
                            }
                        />
                    </div>
                </PayPalScriptProvider>
                <p className="mt-4 flex items-center justify-center gap-2 text-[12px] text-paper/40">
                    <Zap size={12} /> {p.activation}
                </p>
            </div>
        </Shell>
    );
}

function AdminModal() {
    const { closeModal } = useApp();
    const [data, setData] = useState({ users: [], subs: [], msgs: [] });
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        (async () => {
            const [{ data: users }, { data: subs }, { data: msgs }] = await Promise.all([
                supabase.from('profiles').select('*').order('last_login', { ascending: false }),
                supabase.from('subscriptions').select('*').order('created_at', { ascending: false }),
                supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
            ]);
            setData({ users: users || [], subs: subs || [], msgs: msgs || [] });
            setLoading(false);
        })();
    }, []);
    const cols = [
        { title: 'Usuarios', icon: Users, items: data.users, render: (u) => (
            <div className="flex items-center gap-3">
                <img src={u.picture} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full bg-white/10" />
                <div className="min-w-0"><p className="truncate text-[13px] font-medium">{u.name}</p><p className="truncate text-[11px] text-paper/45">{u.email}</p></div>
            </div>
        ) },
        { title: 'Ventas / Planes', icon: Crown, items: data.subs, render: (s) => (
            <div>
                <div className="flex justify-between"><span className="font-mono text-[10px] uppercase text-brand-300">{s.plan}</span><span className={`font-mono text-[10px] uppercase ${s.status === 'active' ? 'text-human' : 'text-robot'}`}>{s.status}</span></div>
                <p className="mt-1 truncate text-[12px]">{s.user_email}</p>
                <p className="text-[10px] text-paper/40">{new Date(s.created_at).toLocaleDateString()}</p>
            </div>
        ) },
        { title: 'Mensajes', icon: Mail, items: data.msgs, render: (m) => (
            <div>
                <div className="flex justify-between gap-2"><p className="text-[13px] font-medium">{m.name}</p><span className="text-[10px] text-paper/40">{new Date(m.created_at).toLocaleDateString()}</span></div>
                <a href={`mailto:${m.email}?subject=RE: RedactaIA`} className="text-[11px] text-brand-300 hover:underline">{m.email}</a>
                <p className="mt-2 line-clamp-3 text-[12px] italic text-paper/55">“{m.message}”</p>
            </div>
        ) },
    ];
    return (
        <Shell onClose={closeModal} wide>
            <div className="p-6 sm:p-10">
                <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500 text-white"><LayoutDashboard size={19} /></span>
                    <div><h3 className="text-2xl font-medium tracking-tightest">Panel de Control</h3><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">Administración RedactaIA</p></div>
                </div>
                <div className="mt-8 grid gap-5 lg:grid-cols-3">
                    {cols.map(({ title, icon: Icon, items, render }) => (
                        <div key={title} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="flex items-center gap-2 text-[14px] font-medium"><Icon size={15} className="text-brand-300" /> {title}</span>
                                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px]">{items.length}</span>
                            </div>
                            <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
                                {loading && <p className="text-[12px] text-paper/40">Cargando…</p>}
                                {!loading && !items.length && <p className="text-[12px] text-paper/40">Sin datos</p>}
                                {items.map((it, i) => (
                                    <div key={it.id || i} className="rounded-xl border border-white/[0.06] bg-ink-850 p-3">{render(it)}</div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Shell>
    );
}

export function Modals() {
    const { modal } = useApp();
    return (
        <AnimatePresence>
            {modal?.name === 'login' && <LoginModal key="login" />}
            {modal?.name === 'limit' && <LimitModal key="limit" />}
            {modal?.name === 'legal' && <LegalModal key="legal" which={modal.payload} />}
            {modal?.name === 'checkout' && <CheckoutModal key="checkout" plan={modal.payload} />}
            {modal?.name === 'admin' && <AdminModal key="admin" />}
        </AnimatePresence>
    );
}

export function Toasts() {
    const { toasts } = useApp();
    const icons = { success: CheckCircle2, error: AlertCircle, info: Info };
    const colors = { success: 'text-human', error: 'text-robot', info: 'text-brand-300' };
    return (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-[300] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2">
            <AnimatePresence>
                {toasts.map((x) => {
                    const Icon = icons[x.type] || Info;
                    return (
                        <motion.div
                            key={x.id}
                            layout
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-850/95 px-4 py-3.5 text-[14px] shadow-2xl backdrop-blur-xl"
                        >
                            <Icon size={17} className={`shrink-0 ${colors[x.type]}`} />
                            <span className="text-paper/90">{x.message}</span>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}

export function CookieBanner() {
    const { L, openModal } = useApp();
    const [show, setShow] = useState(false);
    useEffect(() => {
        if (localStorage.getItem('redactaia_cookie_consent')) return;
        const id = setTimeout(() => setShow(true), 2600);
        return () => clearTimeout(id);
    }, []);
    const decide = (v) => {
        localStorage.setItem('redactaia_cookie_consent', v);
        setShow(false);
    };
    const c = L.cookie_banner;
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="fixed bottom-4 left-4 right-4 z-[120] max-w-sm rounded-[22px] border border-white/10 bg-ink-850/95 p-5 shadow-2xl backdrop-blur-xl sm:right-auto"
                >
                    <div className="flex items-start gap-3">
                        <Cookie size={18} className="mt-0.5 shrink-0 text-amber-300" />
                        <div>
                            <p className="text-[14px] font-medium">{c.title}</p>
                            <p className="mt-1.5 text-[12.5px] leading-relaxed text-paper/55">
                                {c.desc}{' '}
                                <button onClick={() => openModal('legal', 'cookies')} className="text-brand-300 underline-offset-2 hover:underline">{c.policy_link}</button>
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <button onClick={() => decide('essential')} className="flex-1 rounded-full border border-white/15 py-2.5 text-[12.5px] text-paper/80 transition hover:bg-white/[0.06]">{c.only_essential}</button>
                        <button onClick={() => decide('all')} className="flex-1 rounded-full bg-paper py-2.5 text-[12.5px] font-medium text-ink-950 transition hover:bg-white">{c.accept_all}</button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
