import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { supabase } from '../lib/supabase';
import { copy } from '../i18n/copy';
import { legacy } from '../i18n/legacy';

export const ADMIN_EMAILS = ['hola.redactaia@gmail.com', 'redactaia9@gmail.com', 'danielgallegoolmo@gmail.com'];
export const PREMIUM_USERS = ['hola.redactaia@gmail.com', 'redactaia9@gmail.com', 'danielgallegoolmo@gmail.com', 'cliente-ejemplo@gmail.com'];
export const FREE_LIMIT = 5;

const AppContext = createContext(null);

const monthKey = (email) => {
    const d = new Date();
    const ym = `${d.getFullYear()}_${String(d.getMonth() + 1).padStart(2, '0')}`;
    return `redactaia_usage_${(email || 'guest').toLowerCase().trim()}_${ym}`;
};
const readLocalUsage = (email) => {
    try {
        return Math.max(0, parseInt(localStorage.getItem(monthKey(email)) || '0', 10) || 0);
    } catch {
        return 0;
    }
};
const writeLocalUsage = (email, n) => {
    try {
        localStorage.setItem(monthKey(email), String(n));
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
    const nav = (navigator.language || 'es').slice(0, 2);
    return copy[nav] ? nav : 'es';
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
    const [activePlan, setActivePlan] = useState(null);
    const lenisRef = useRef(null);

    const t = copy[lang];
    const L = legacy[lang];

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
                .select('plan,status')
                .eq('user_email', email)
                .eq('status', 'active')
                .limit(1);
            if (!error && Array.isArray(data) && data.length > 0) {
                setActivePlan(data[0].plan || 'Premium');
                return data[0].plan || 'Premium';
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
        const local = readLocalUsage(email);
        let remote = 0;
        if (user?.email) {
            try {
                const start = new Date();
                start.setDate(1);
                start.setHours(0, 0, 0, 0);
                const { count, error } = await supabase
                    .from('generations')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_email', email)
                    .gte('created_at', start.toISOString());
                if (!error && typeof count === 'number') remote = count;
            } catch {
                /* ignore */
            }
        }
        const eff = Math.max(local, remote);
        writeLocalUsage(email, eff);
        setUsage(eff);
        return eff;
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
        async (contentType) => {
            const email = (user?.email || 'guest').toLowerCase().trim();
            if (!isUnlimited) {
                const next = Math.max(usage, readLocalUsage(email)) + 1;
                writeLocalUsage(email, next);
                setUsage(next);
            }
            if (user?.email) {
                try {
                    await supabase.from('generations').insert({ user_email: email, content_type: contentType });
                } catch {
                    /* ignore */
                }
            }
        },
        [isUnlimited, usage, user]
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
        [lang, setLang, t, L, user, login, logout, isPremium, isBasic, isUnlimited, planTier, monthlyLimit, isAdmin, activePlan, refreshSubscription, usage, refreshUsage, registerGeneration, modal, openModal, closeModal, toasts, toast, scrollTo]
    );

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
