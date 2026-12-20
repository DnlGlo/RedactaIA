import { track } from '@vercel/analytics';

const UTM_STORAGE_KEY = 'redactaia_utm_params';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'];

export function captureUtmParams() {
    if (typeof window === 'undefined') return {};
    try {
        const search = new URLSearchParams(window.location.search);
        const found = {};
        for (const key of UTM_KEYS) {
            const val = search.get(key);
            if (val && val.trim()) found[key] = val.trim().slice(0, 120);
        }
        if (Object.keys(found).length > 0) {
            const existing = getUtmParams();
            const merged = { ...existing, ...found };
            sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
            return merged;
        }
        return getUtmParams();
    } catch {
        return {};
    }
}

export function getUtmParams() {
    if (typeof window === 'undefined') return {};
    try {
        return JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) || '{}') || {};
    } catch {
        return {};
    }
}

export function trackEvent(name, params = {}) {
    if (typeof window === 'undefined' || !name) return;
    const utms = getUtmParams();
    const payload = { ...utms, ...params };

    try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: name, ...payload });
    } catch {
        /* ignore */
    }

    try {
        // @vercel/analytics track accepts flat primitive values
        const flat = {};
        for (const [k, v] of Object.entries(payload)) {
            if (v === null || v === undefined) continue;
            if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
                flat[k] = v;
            }
        }
        track(name, flat);
    } catch {
        /* ignore */
    }
}
