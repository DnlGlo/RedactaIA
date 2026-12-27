import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { supabase } from '../lib/supabase';
import { captureUtmParams, trackEvent } from '../lib/analytics';
import { copy } from '../i18n/copy';
import { legacy } from '../i18n/legacy';

export const ADMIN_EMAILS = ['hola.redactaia@gmail.com', 'redactaia9@gmail.com', 'danielgallegoolmo@gmail.com'];
export const PREMIUM_USERS = ['hola.redactaia@gmail.com', 'redactaia9@gmail.com', 'danielgallegoolmo@gmail.com', 'cliente-ejemplo@gmail.com'];
export const FREE_LIMIT = 5;
export const FREE_HUMANIZER_LIMIT = 3;
export const BASIC_HUMANIZER_LIMIT = 20;

const AppContext = createContext(null);

const isHumanizedRow = (ct) => typeof ct === 'string' && /\[Humanizador\]/i.test(ct);

const monthKey = (email, kind = 'usage') => {
    const d = new Date();
    const ym = `${d.getFullYear()}_${String(d.getMonth() + 1).padStart(2, '0')}`;
    return `redactaia_${kind}_${(email || 'guest').toLowerCase().trim()}_${ym}`;
};
const readLocalCount = (email, kind = 'usage') => {
    try {
        return Math.max(0, parseInt(localStorage.getItem(monthKey(email, kind)) || '0', 10) || 0);
    } catch {
        return 0;
    }
};
const writeLocalCount = (email, n, kind = 'usage') => {
    try {
        localStorage.setItem(monthKey(email, kind), String(n));
    } catch {
        /* ignore */
    }
};

const detectLang = () => {
    try {
        const saved = localStorage.getItem('redactaia_lang');
        if (saved && copy[saved]) return saved;
    } catch {
        /* ignore */
    }
    return 'es';
};

const readUser = () => {
    try {
        return JSON.parse(localStorage.getItem('redactaia_user') || 'null');
    } catch {
        return null;
    }
};

export function AppProvider({ children }) {
    const [lang, setLangState] = useState(detectLang);
    const [user, setUser] = useState(readUser);
    const [modal, setModal] = useState(null); // { name, payload }
    const [toasts, setToasts] = useState([]);
    const [usage, setUsage] = useState(0);
    const [humanizerUsage, setHumanizerUsage] = useState(0);
    const [activePlan, setActivePlan] = useState(null);
    const lenisRef = useRef(null);

    const t = copy[lang];
    const L = legacy[lang];

    useEffect(() => {
        captureUtmParams();
        trackEvent('ver_landing');
    }, []);

    const setLang = useCallback((l) => {
        setLangState(l);
        try {
            localStorage.setItem('redactaia_lang', l);
        } catch {
            /* ignore */
        }
    }, []);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const toast = useCallback((message, type = 'success') => {
        const id = Math.random().toString(36).slice(2);
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3600);
    }, []);

    const openModal = useCallback((name, payload = null) => setModal({ name, payload }), []);
    const closeModal = useCallback(() => setModal(null), []);

    // Lock smooth scroll while a modal is open
    useEffect(() => {
        const lenis = lenisRef.current;
        if (!lenis) return;
        if (modal) lenis.stop();
        else lenis.start();
    }, [modal]);

    const scrollTo = useCallback((id) => {
        const target = id === 'top' ? 0 : document.getElementById(id);
        if (lenisRef.current) lenisRef.current.scrollTo(target, { offset: id === 'top' ? 0 : -24, duration: 1.4 });
        else if (target) target.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const refreshSubscription = useCallback(async () => {
        if (!user?.email) {
            setActivePlan(null);
            return null;
        }
        const email = user.email.toLowerCase().trim();
        if (PREMIUM_USERS.includes(email)) {
            setActivePlan('Premium');
            return 'Premium';
        }
        try {
            const { data, error } = await supabase
                .from('subscriptions')
                .select('plan,status,created_at')
                .eq('user_email', email)
                .eq('status', 'active')
                .order('created_at', { ascending: false });
            if (!error && Array.isArray(data) && data.length > 0) {
                const rank = (p = '') =>
                    /premium|empresa|enterprise/i.test(p) ? 2 : /b[aá]sic/i.test(p) ? 1 : 0;
                const best = data.reduce((acc, row) => (rank(row.plan) > rank(acc.plan) ? row : acc), data[0]);
                const resolved = best.plan || 'Premium';
                setActivePlan(resolved);
                return resolved;
            }
        } catch {
            /* ignore */
        }
        setActivePlan(null);
        return null;
    }, [user]);

    useEffect(() => {
        refreshSubscription();
    }, [refreshSubscription]);

    const emailLower = (user?.email || '').toLowerCase().trim();
    const isAdmin = !!user && ADMIN_EMAILS.includes(emailLower);
    const isForcedPremium = !!user && PREMIUM_USERS.includes(emailLower);
    const planTier = !user
        ? 'free'
        : isForcedPremium || /premium|empresa|enterprise/i.test(activePlan || '')
            ? 'unlimited'
            : /b[aá]sic/i.test(activePlan || '')
                ? 'basic'
                : 'free';
    const isUnlimited = planTier === 'unlimited';
    const isBasic = planTier === 'basic';
    const isPremium = planTier !== 'free';
    const monthlyLimit = isUnlimited ? Infinity : isBasic ? 50 : FREE_LIMIT;
    const humanizerLimit = isUnlimited ? Infinity : isBasic ? BASIC_HUMANIZER_LIMIT : FREE_HUMANIZER_LIMIT;
    const humanizerRemaining = isUnlimited ? Infinity : Math.max(0, humanizerLimit - humanizerUsage);

    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const profile = await res.json();
                const u = { name: profile.name, email: profile.email, picture: profile.picture, sub: profile.sub };
                setUser(u);
                localStorage.setItem('redactaia_user', JSON.stringify(u));
                toast(copy[lang].welcome.replace('{name}', (profile.given_name || profile.name || '').split(' ')[0]));
                setModal((m) => (m?.name === 'login' ? null : m));
                trackEvent('registro', { method: 'google' });
                await supabase.from('profiles').upsert({
                    id: profile.sub,
                    email: profile.email,
                    name: profile.name,
                    picture: profile.picture,
                    last_login: new Date().toISOString(),
                });
            } catch (e) {
                console.error(e);
                toast(copy[lang].loginError, 'error');
            }
        },
        onError: () => toast(copy[lang].loginError, 'error'),
    });

    const logout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('redactaia_user');
        setModal(null);
        toast(copy[lang].bye, 'info');
    }, [lang, toast]);

    const refreshUsage = useCallback(async () => {
        const email = (user?.email || 'guest').toLowerCase().trim();
        const localTotal = readLocalCount(email, 'usage');
        const localHum = readLocalCount(email, 'humanizer');
        let remoteTotal = 0;
        let remoteHum = 0;
        if (user?.email) {
            try {
                const start = new Date();
                start.setUTCDate(1);
                start.setUTCHours(0, 0, 0, 0);
                const { data, error } = await supabase
                    .from('generations')
                    .select('content_type')
                    .eq('user_email', email)
                    .gte('created_at', start.toISOString());
                if (!error && Array.isArray(data)) {
                    remoteTotal = data.length;
                    remoteHum = data.filter((r) => isHumanizedRow(r.content_type)).length;
                }
            } catch {
                /* ignore */
            }
        }
        const effTotal = Math.max(localTotal, remoteTotal);
        const effHum = Math.max(localHum, remoteHum);
        writeLocalCount(email, effTotal, 'usage');
        writeLocalCount(email, effHum, 'humanizer');
        setUsage(effTotal);
        setHumanizerUsage(effHum);
        return { usage: effTotal, humanizerUsage: effHum };
    }, [user]);

    useEffect(() => {
        refreshUsage();
    }, [refreshUsage]);

    useEffect(() => {
        if (!user?.email) return;
        const payload = {
            email: user.email,
            name: user.name,
            picture: user.picture,
            last_login: new Date().toISOString(),
        };
        if (user.sub) payload.id = user.sub;
        supabase.from('profiles').upsert(payload).then(() => {}).catch(() => {});
    }, [user?.email, user?.sub, user?.name, user?.picture]);

    const registerGeneration = useCallback(
        async (contentType, { humanizer = false, recordedByServer = false } = {}) => {
            const email = (user?.email || 'guest').toLowerCase().trim();
            const prevTotal = Math.max(usage, readLocalCount(email, 'usage'));
            const prevHum = Math.max(humanizerUsage, readLocalCount(email, 'humanizer'));

            if (prevTotal === 0) {
                trackEvent('primera_generacion', { plan: planTier, humanizer: Boolean(humanizer) });
            }
            if (humanizer) {
                trackEvent('humanizador_prueba', { plan: planTier, count: prevHum + 1 });
            }

            if (!isUnlimited) {
                const nextTotal = prevTotal + 1;
                writeLocalCount(email, nextTotal, 'usage');
                setUsage(nextTotal);
                if (humanizer) {
                    const nextHum = prevHum + 1;
                    writeLocalCount(email, nextHum, 'humanizer');
                    setHumanizerUsage(nextHum);
                }
            }
            if (user?.email && !recordedByServer) {
                try {
                    const storedType = humanizer ? `${contentType} [Humanizador]` : contentType;
                    await supabase.from('generations').insert({ user_email: email, content_type: storedType });
                } catch {
                    /* ignore */
                }
            }
        },
        [isUnlimited, usage, humanizerUsage, planTier, user]
    );

    const value = useMemo(
        () => ({
            lang,
            setLang,
            t,
            L,
            user,
            login,
            logout,
            isPremium,
            isBasic,
            isUnlimited,
            planTier,
            monthlyLimit,
            humanizerLimit,
            humanizerUsage,
            humanizerRemaining,
            isAdmin,
            activePlan,
            refreshSubscription,
            usage,
            refreshUsage,
            registerGeneration,
            modal,
            openModal,
            closeModal,
            toasts,
            toast,
            lenisRef,
            scrollTo,
        }),
        [lang, setLang, t, L, user, login, logout, isPremium, isBasic, isUnlimited, planTier, monthlyLimit, humanizerLimit, humanizerUsage, humanizerRemaining, isAdmin, activePlan, refreshSubscription, usage, refreshUsage, registerGeneration, modal, openModal, closeModal, toasts, toast, scrollTo]
    );

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
