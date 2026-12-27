import { supabase } from './supabase';

const historyKey = (email) => `redactaia_history_${(email || 'guest').toLowerCase().trim()}`;

export function readLocalHistory(email) {
    try {
        const parsed = JSON.parse(localStorage.getItem(historyKey(email)) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function writeLocalHistory(email, items) {
    try {
        localStorage.setItem(historyKey(email), JSON.stringify(items.slice(0, 25)));
    } catch {
        /* ignore */
    }
}

export async function fetchCloudHistory(email) {
    const local = readLocalHistory(email);
    const normalized = (email || '').toLowerCase().trim();
    if (!normalized) return local;

    try {
        const { data, error } = await supabase
            .from('documents')
            .select('id,topic,content,doc_type,style,language,humanizer,created_at')
            .eq('user_email', normalized)
            .order('created_at', { ascending: false })
            .limit(25);

        if (error || !Array.isArray(data)) return local;

        const remote = data.map((row) => ({
            id: String(row.id),
            topic: row.topic || '',
            text: row.content || '',
            type: row.doc_type || 'Redacción',
            style: row.style || 'Formal',
            language: row.language || 'Español',
            humanizer: row.humanizer !== false,
            createdAt: row.created_at,
            synced: true,
        }));

        // Merge remote + any unsynced local entries
        const seen = new Set(remote.map((r) => `${r.topic}|${r.text.slice(0, 60)}`));
        const merged = [...remote];
        for (const item of local) {
            const sig = `${item.topic}|${(item.text || '').slice(0, 60)}`;
            if (!seen.has(sig)) {
                seen.add(sig);
                merged.push(item);
            }
        }
        const final = merged.slice(0, 25);
        writeLocalHistory(normalized, final);
        return final;
    } catch {
        return local;
    }
}

export async function saveCloudHistoryItem(email, entry) {
    const normalized = (email || '').toLowerCase().trim();
    const localNext = [entry, ...readLocalHistory(normalized)].slice(0, 25);
    writeLocalHistory(normalized, localNext);

    if (!normalized) return localNext;

    try {
        const { data, error } = await supabase
            .from('documents')
            .insert([
                {
                    user_email: normalized,
                    topic: entry.topic,
                    content: entry.text,
                    doc_type: entry.type,
                    style: entry.style,
                    language: entry.language,
                    humanizer: !!entry.humanizer,
                },
            ])
            .select('id,created_at')
            .limit(1);

        if (!error && Array.isArray(data) && data[0]?.id) {
            const updated = localNext.map((item) =>
                item.id === entry.id
                    ? { ...item, id: String(data[0].id), createdAt: data[0].created_at || item.createdAt, synced: true }
                    : item
            );
            writeLocalHistory(normalized, updated);
            return updated;
        }
    } catch {
        /* fallback silently to localStorage */
    }
    return localNext;
}

export async function deleteCloudHistoryItem(email, id) {
    const normalized = (email || '').toLowerCase().trim();
    const next = readLocalHistory(normalized).filter((item) => String(item.id) !== String(id));
    writeLocalHistory(normalized, next);

    if (!normalized) return next;

    try {
        await supabase.from('documents').delete().eq('user_email', normalized).eq('id', id);
    } catch {
        /* ignore */
    }
    return next;
}
