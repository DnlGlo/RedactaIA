import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { Activity, AlertCircle, BarChart3, Check, CheckCircle2, Cookie, Crown, FileText, Info, LayoutDashboard, Lock, Mail, RefreshCw, Scale, ShieldCheck, TrendingUp, Users, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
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

function LimitModal({ payload }) {
    const { t, closeModal, scrollTo } = useApp();
    const isHumanizer = payload?.reason === 'humanizer';
    const title = isHumanizer ? (t.limit.humanizerTitle || t.limit.title) : t.limit.title;
    const sub = isHumanizer ? (t.limit.humanizerSub || 'Has usado tus humanizaciones de este mes. Con Premium son ilimitadas.') : t.limit.sub;
    const btn = isHumanizer ? (t.limit.humanizerBtn || 'Ver plan Premium') : t.limit.btn;
    const later = isHumanizer ? (t.limit.humanizerLater || 'Seguir sin Humanizador') : t.limit.later;

    const handleLater = () => {
        if (isHumanizer && typeof payload?.onContinueWithout === 'function') {
            payload.onContinueWithout();
        }
        closeModal();
    };

    return (
        <Shell onClose={closeModal}>
            <div className="p-8 text-center sm:p-10">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-300/15 text-amber-300">
                    <Crown size={24} />
                </span>
                <h3 className="mt-6 text-3xl font-medium tracking-tightest">{title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-paper/60">{sub}</p>
                <div className="mt-8 flex flex-col gap-2">
                    <Button
                        size="lg"
                        onClick={() => {
                            closeModal();
                            setTimeout(() => scrollTo('pricing'), 200);
                        }}
                    >
                        {btn}
                    </Button>
                    <button onClick={handleLater} className="py-3 text-[14px] text-paper/50 hover:text-paper">
                        {later}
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
    const { t, user, login, closeModal, toast, refreshSubscription, planTier, activePlan } = useApp();
    const p = t.pricing;
    const yearly = plan.cycle === 'annual';
    const amount = plan.price.toFixed(2);
    const [activating, setActivating] = useState(false);
    const [payError, setPayError] = useState('');

    const targetRank = plan.id === 'basic' ? 1 : 2;
    const currentRank = planTier === 'unlimited' ? 2 : planTier === 'basic' ? 1 : 0;
    const alreadyCovered = Boolean(user && currentRank >= targetRank && plan.id !== 'enterprise');

    useEffect(() => {
        trackEvent('inicio_pago', { plan: plan.id, cycle: plan.cycle, price: plan.price });
    }, [plan.id, plan.cycle, plan.price]);

    const activatePlanInDb = async (buyerEmail, orderId) => {
        // Mark previous active plans for this email as upgraded so only the latest tier stays active
        await supabase
            .from('subscriptions')
            .update({ status: 'upgraded' })
            .eq('user_email', buyerEmail)
            .eq('status', 'active');

        const payload = {
            user_email: buyerEmail,
            plan: `${plan.name}${yearly ? ' (Anual)' : ''}`,
            status: 'active',
            paypal_order_id: orderId,
        };

        let { error } = await supabase.from('subscriptions').insert(payload);
        if (error) {
            // One automatic retry on transient network error
            const retry = await supabase.from('subscriptions').insert(payload);
            error = retry.error;
        }
        return error;
    };

    return (
        <Shell onClose={closeModal}>
            <div className="p-8 sm:p-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">{p.checkoutTitle}</p>
                <h3 className="mt-3 text-3xl font-medium tracking-tightest">RedactaIA {plan.name}</h3>
                <p className="mt-2 text-[14px] text-paper/55">{p.checkoutSub}</p>
                <div className="my-6 flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
                    <span className="text-[14px] text-paper/60">
                        {p.total} · {yearly ? p.perYear.replace('/', '') : p.perMonth.replace('/', '')}
                    </span>
                    <span className="text-3xl font-medium tracking-tightest">{amount.replace('.', ',')}€</span>
                </div>

                {!user ? (
                    <div className="rounded-2xl border border-brand-400/25 bg-brand-500/10 p-5 text-center">
                        <p className="text-[14px] font-medium text-paper">
                            Paso 1 · Inicia sesión con Google para activar el plan en tu cuenta al instante
                        </p>
                        <p className="mt-1.5 text-[12.5px] text-paper/60">
                            Así nos aseguramos de que tu suscripción quede vinculada a tu correo nada más pagar.
                        </p>
                        <button
                            type="button"
                            onClick={() => login()}
                            className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-paper text-[14px] font-semibold text-ink-950 transition hover:bg-white active:scale-[0.98]"
                        >
                            <GoogleIcon /> Continuar con Google
                        </button>
                    </div>
                ) : alreadyCovered ? (
                    <div className="rounded-2xl border border-human/30 bg-human/10 p-5 text-center">
                        <p className="flex items-center justify-center gap-2 text-[14.5px] font-medium text-human">
                            <CheckCircle2 size={17} /> Ya tienes el plan {activePlan || 'Premium'} activo
                        </p>
                        <p className="mt-1.5 text-[13px] text-paper/65">
                            Tu cuenta <span className="text-paper">{user.email}</span> ya disfruta de estas ventajas. No necesitas volver a pagar.
                        </p>
                        <Button variant="ghost" size="md" className="mt-4 w-full" onClick={closeModal}>
                            Volver al Estudio
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-human/25 bg-human/[0.07] px-3.5 py-2.5 text-[12.5px]">
                            <span className="text-paper/70">Se activará en:</span>
                            <span className="truncate font-mono text-[12px] font-medium text-human">{user.email}</span>
                        </div>

                        {payError && (
                            <div className="mb-4 flex items-start gap-2 rounded-xl border border-robot/35 bg-robot/10 p-3.5 text-[12.5px] text-robot">
                                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                                <span>{payError}</span>
                            </div>
                        )}

                        {activating ? (
                            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center">
                                <RefreshCw size={22} className="mx-auto animate-spin text-aqua" />
                                <p className="mt-3 text-[14px] font-medium text-paper">Activando tu plan {plan.name}…</p>
                                <p className="mt-1 text-[12px] text-paper/50">No cierres esta ventana, solo tarda un segundo.</p>
                            </div>
                        ) : PAYPAL_CLIENT_ID === 'test' ? (
                            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-center text-[13px] text-amber-200">
                                Pasarela de pago en modo prueba. Configura <code>VITE_PAYPAL_CLIENT_ID</code> en producción.
                            </div>
                        ) : (
                            <PayPalScriptProvider
                                options={{
                                    clientId: PAYPAL_CLIENT_ID,
                                    currency: 'EUR',
                                    intent: 'capture',
                                    enableFunding: 'card',
                                    locale: 'es_ES',
                                }}
                            >
                                <div className="rounded-2xl bg-paper p-4">
                                    <PayPalButtons
                                        forceReRender={[amount, plan.id, plan.cycle, user?.email]}
                                        style={{ layout: 'vertical', shape: 'pill', color: 'black' }}
                                        createOrder={(data, actions) => {
                                            setPayError('');
                                            return actions.order.create({
                                                purchase_units: [
                                                    {
                                                        amount: { value: amount, currency_code: 'EUR' },
                                                        description: `RedactaIA ${plan.name} (${yearly ? 'Anual' : 'Mensual'})`,
                                                    },
                                                ],
                                            });
                                        }}
                                        onApprove={async (data, actions) => {
                                            setActivating(true);
                                            setPayError('');
                                            try {
                                                const details = await actions.order.capture();
                                                const buyerEmail = user.email.toLowerCase().trim();
                                                const dbErr = await activatePlanInDb(buyerEmail, details.id);

                                                fetch('/api/contact', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({
                                                        name: `Nueva venta: ${plan.name}`,
                                                        email: buyerEmail,
                                                        message: `Plan: ${plan.name} (${yearly ? 'Anual' : 'Mensual'})\nImporte: ${amount} EUR\nUsuario: ${buyerEmail}\nOrder ID: ${details.id}\nDB status: ${dbErr ? 'ERROR: ' + dbErr.message : 'OK'}`,
                                                    }),
                                                }).catch(() => {});

                                                if (dbErr) {
                                                    setPayError(
                                                        `Pago recibido (ID ${details.id}), pero hubo un retraso al activar tu cuenta. Escríbenos a hola.redactaia@gmail.com con ese ID y lo activamos al momento.`
                                                    );
                                                    setActivating(false);
                                                    return;
                                                }

                                                await refreshSubscription();
                                                trackEvent('compra', { plan: plan.id, cycle: plan.cycle, price: plan.price, order_id: details.id });
                                                toast(plan.id === 'enterprise' ? p.enterpriseThanks : p.thanks);
                                                closeModal();
                                            } catch (err) {
                                                setPayError('No se pudo completar el cobro con PayPal. No se ha realizado ningún cargo; inténtalo de nuevo.');
                                                setActivating(false);
                                            }
                                        }}
                                        onCancel={() => {
                                            toast('Pago cancelado. Puedes intentarlo de nuevo cuando quieras.', 'info');
                                        }}
                                        onError={() => {
                                            setPayError('Hubo un problema al conectar con PayPal o con la tarjeta. Revisa los datos e inténtalo de nuevo.');
                                        }}
                                    />
                                </div>
                            </PayPalScriptProvider>
                        )}
                    </>
                )}

                <p className="mt-4 flex items-center justify-center gap-2 text-[12px] text-paper/40">
                    <Zap size={12} /> {p.activation}
                </p>
            </div>
        </Shell>
    );
}

function AdminModal() {
    const { closeModal, user } = useApp();
    const [tab, setTab] = useState('overview');
    const [data, setData] = useState({ users: [], subs: [], msgs: [], gens: [], gensTotal: 0 });
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        try {
            const [uRes, sRes, mRes, gRes] = await Promise.all([
                supabase.from('profiles').select('*').order('last_login', { ascending: false }),
                supabase.from('subscriptions').select('*').order('created_at', { ascending: false }),
                supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
                supabase.from('generations').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(1000),
            ]);
            setData({
                users: uRes.data || [],
                subs: sRes.data || [],
                msgs: mRes.data || [],
                gens: gRes.data || [],
                gensTotal: typeof gRes.count === 'number' ? gRes.count : (gRes.data || []).length,
            });
            setLastUpdated(new Date());
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const metrics = useMemo(() => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const activeSubs = data.subs.filter((s) => s.status === 'active');
        const planPrice = (p = '') => {
            const low = p.toLowerCase();
            const isAnnual = low.includes('anual') || low.includes('annual');
            if (low.includes('empresa') || low.includes('enterprise')) return isAnnual ? 599 / 12 : 59.99;
            if (low.includes('premium')) return isAnnual ? 199 / 12 : 19.99;
            if (low.includes('básico') || low.includes('basico') || low.includes('basic')) return isAnnual ? 99 / 12 : 9.99;
            return 9.99;
        };
        const mrr = activeSubs.reduce((acc, s) => acc + planPrice(s.plan), 0);
        const gensToday = data.gens.filter((g) => new Date(g.created_at) >= startOfToday).length;
        const gensMonth = data.gens.filter((g) => new Date(g.created_at) >= startOfMonth).length;
        const activeUsers7d = data.users.filter((u) => u.last_login && new Date(u.last_login) >= sevenDaysAgo).length;
        const convRate = data.users.length > 0 ? ((activeSubs.length / data.users.length) * 100).toFixed(1) : '0.0';

        // Last 7 days bar chart data
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
            const count = data.gens.filter((g) => {
                const gd = new Date(g.created_at);
                return gd >= d && gd < next;
            }).length;
            days.push({
                label: d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }),
                count,
            });
        }
        const maxDay = Math.max(1, ...days.map((d) => d.count));

        // Top content types
        const typeMap = {};
        data.gens.forEach((g) => {
            const k = g.content_type || 'Redacción';
            typeMap[k] = (typeMap[k] || 0) + 1;
        });
        const topTypes = Object.entries(typeMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        return { activeSubs, mrr, gensToday, gensMonth, activeUsers7d, convRate, days, maxDay, topTypes };
    }, [data]);

    const kpis = [
        { label: 'Usuarios registrados', value: data.users.length, sub: `${metrics.activeUsers7d} activos (7d)`, icon: Users, accent: 'text-brand-300' },
        { label: 'Generaciones totales', value: data.gensTotal, sub: `${metrics.gensToday} hoy · ${metrics.gensMonth} este mes`, icon: Zap, accent: 'text-amber-300' },
        { label: 'Suscripciones activas', value: metrics.activeSubs.length, sub: `Conversión ${metrics.convRate}%`, icon: Crown, accent: 'text-human' },
        { label: 'Ingresos est. (MRR)', value: `${metrics.mrr.toFixed(2).replace('.', ',')} €`, sub: `${data.msgs.length} mensajes recibidos`, icon: TrendingUp, accent: 'text-human' },
    ];

    const tabs = [
        { id: 'overview', label: 'Analíticas', count: null },
        { id: 'users', label: 'Usuarios', count: data.users.length },
        { id: 'subs', label: 'Ventas / Planes', count: data.subs.length },
        { id: 'msgs', label: 'Mensajes', count: data.msgs.length },
    ];

    return (
        <Shell onClose={closeModal} wide>
            <div className="max-h-[88vh] overflow-y-auto p-6 sm:p-8">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5 pr-8">
                    <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500 text-white">
                            <LayoutDashboard size={19} />
                        </span>
                        <div>
                            <h3 className="text-xl font-medium tracking-tightest sm:text-2xl">Panel Admin · Analíticas Reales</h3>
                            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45">
                                {user?.email} · Supabase Live {lastUpdated ? `· ${lastUpdated.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : ''}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={fetchAnalytics}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[12px] font-medium text-paper/85 transition hover:bg-white/[0.08] disabled:opacity-50"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        {loading ? 'Actualizando…' : 'Actualizar datos'}
                    </button>
                </div>

                {/* KPI Strip */}
                <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {kpis.map(({ label, value, sub, icon: Icon, accent }) => (
                        <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[11.5px] text-paper/50">{label}</span>
                                <Icon size={15} className={accent} />
                            </div>
                            <p className="mt-2 text-2xl font-medium tracking-tight text-paper sm:text-3xl">{loading ? '—' : value}</p>
                            <p className="mt-1 font-mono text-[10.5px] text-paper/40">{sub}</p>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="mt-6 flex flex-wrap gap-2">
                    {tabs.map((tb) => (
                        <button
                            key={tb.id}
                            type="button"
                            onClick={() => setTab(tb.id)}
                            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium transition ${
                                tab === tb.id
                                    ? 'bg-paper text-ink-950'
                                    : 'border border-white/10 bg-white/[0.03] text-paper/65 hover:text-paper'
                            }`}
                        >
                            <span>{tb.label}</span>
                            {tb.count !== null && (
                                <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${tab === tb.id ? 'bg-ink-950/10' : 'bg-white/10'}`}>
                                    {tb.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="mt-6">
                    {tab === 'overview' && (
                        <div className="grid gap-5 lg:grid-cols-12">
                            {/* 7-day Activity Bar Chart */}
                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 lg:col-span-7">
                                <div className="mb-5 flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-[14px] font-medium">
                                        <BarChart3 size={15} className="text-brand-300" /> Generaciones (últimos 7 días)
                                    </span>
                                    <span className="font-mono text-[11px] text-paper/45">Total: {data.gens.length}</span>
                                </div>
                                <div className="flex h-44 items-end gap-2.5 pt-4">
                                    {metrics.days.map((d) => (
                                        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                                            <span className="font-mono text-[11px] text-paper/70">{d.count}</span>
                                            <div className="flex h-28 w-full items-end rounded-xl bg-white/[0.03] p-1">
                                                <div
                                                    className="w-full rounded-lg bg-gradient-to-t from-brand-600 to-human transition-all duration-500"
                                                    style={{ height: `${Math.max(d.count > 0 ? 12 : 4, (d.count / metrics.maxDay) * 100)}%`, opacity: d.count > 0 ? 1 : 0.25 }}
                                                />
                                            </div>
                                            <span className="font-mono text-[10px] capitalize text-paper/45">{d.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Top Formats */}
                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 lg:col-span-5">
                                <div className="mb-4 flex items-center gap-2 text-[14px] font-medium">
                                    <Activity size={15} className="text-human" /> Formatos más usados
                                </div>
                                <div className="space-y-3">
                                    {!metrics.topTypes.length && <p className="text-[12px] text-paper/40">Aún no hay generaciones registradas.</p>}
                                    {metrics.topTypes.map(([type, count]) => {
                                        const pct = data.gens.length ? Math.round((count / data.gens.length) * 100) : 0;
                                        return (
                                            <div key={type}>
                                                <div className="mb-1 flex justify-between text-[12.5px]">
                                                    <span className="text-paper/85">{type}</span>
                                                    <span className="font-mono text-[11px] text-paper/50">{count} ({pct}%)</span>
                                                </div>
                                                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                                                    <div className="h-full rounded-full bg-brand-400" style={{ width: `${pct}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Recent Generations Feed */}
                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 lg:col-span-12">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-[14px] font-medium">Últimas generaciones en vivo</span>
                                    <span className="font-mono text-[10px] uppercase text-paper/40">Últimas 10</span>
                                </div>
                                <div className="divide-y divide-white/[0.06]">
                                    {!data.gens.length && <p className="py-3 text-[12px] text-paper/40">Sin generaciones todavía.</p>}
                                    {data.gens.slice(0, 10).map((g, i) => (
                                        <div key={g.id || i} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]">
                                            <span className="font-medium text-paper/85">{g.user_email}</span>
                                            <div className="flex items-center gap-3">
                                                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10.5px] text-brand-300">
                                                    {g.content_type || 'Redacción'}
                                                </span>
                                                <span className="font-mono text-[11px] text-paper/40">
                                                    {g.created_at ? new Date(g.created_at).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {tab === 'users' && (
                        <div className="grid max-h-[50vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                            {!data.users.length && <p className="text-[12px] text-paper/40">Sin usuarios registrados.</p>}
                            {data.users.map((u, i) => (
                                <div key={u.id || u.email || i} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-ink-850 p-3.5">
                                    <img src={u.picture} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full bg-white/10" />
                                    <div className="min-w-0">
                                        <p className="truncate text-[13px] font-medium">{u.name || 'Sin nombre'}</p>
                                        <p className="truncate text-[11px] text-paper/50">{u.email}</p>
                                        {u.last_login && (
                                            <p className="mt-0.5 font-mono text-[10px] text-paper/35">
                                                Último acceso: {new Date(u.last_login).toLocaleDateString('es-ES')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {tab === 'subs' && (
                        <div className="grid max-h-[50vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                            {!data.subs.length && <p className="text-[12px] text-paper/40">Aún no hay suscripciones registradas.</p>}
                            {data.subs.map((s, i) => (
                                <div key={s.id || i} className="rounded-xl border border-white/[0.07] bg-ink-850 p-3.5">
                                    <div className="flex justify-between">
                                        <span className="font-mono text-[10.5px] uppercase text-brand-300">{s.plan}</span>
                                        <span className={`font-mono text-[10.5px] uppercase ${s.status === 'active' ? 'text-human' : s.status === 'upgraded' ? 'text-paper/45' : 'text-robot'}`}>{s.status}</span>
                                    </div>
                                    <p className="mt-1.5 truncate text-[13px] font-medium">{s.user_email}</p>
                                    <p className="mt-1 font-mono text-[10px] text-paper/40">{new Date(s.created_at).toLocaleDateString('es-ES')}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {tab === 'msgs' && (
                        <div className="grid max-h-[50vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                            {!data.msgs.length && <p className="text-[12px] text-paper/40">Sin mensajes de contacto.</p>}
                            {data.msgs.map((m, i) => (
                                <div key={m.id || i} className="rounded-xl border border-white/[0.07] bg-ink-850 p-4">
                                    <div className="flex justify-between gap-2">
                                        <p className="text-[13px] font-medium">{m.name}</p>
                                        <span className="font-mono text-[10px] text-paper/40">{new Date(m.created_at).toLocaleDateString('es-ES')}</span>
                                    </div>
                                    <a href={`mailto:${m.email}?subject=RE: RedactaIA`} className="text-[11.5px] text-brand-300 hover:underline">{m.email}</a>
                                    <p className="mt-2 text-[12.5px] leading-relaxed text-paper/65">“{m.message}”</p>
                                </div>
                            ))}
                        </div>
                    )}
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
            {modal?.name === 'limit' && <LimitModal key="limit" payload={modal.payload} />}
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
