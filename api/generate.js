// Vercel Function (Node.js runtime) — server-side AI generation with streaming.
// The Groq key never reaches the browser anymore.

const MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
const MAX_TOPIC = 4000;

const clean = (v, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const isAllowedOrigin = (origin) => {
    if (!origin) return true;
    try {
        const { hostname } = new URL(origin);
        return (
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === 'redactaia.vercel.app' ||
            hostname.endsWith('.vercel.app') ||
            hostname.endsWith('redactaia.com')
        );
    } catch {
        return false;
    }
};

export function buildMessages({ topic, language, type, style, humanizer, mode }) {
    const humanizerDirective = humanizer
        ? `
DIRECTIVAS DE HUMANIZACIÓN AVANZADA (0% CLICHÉS DE IA):
- Cadencia humana y variada: alterna oraciones cortas e incisivas con razonamientos fluidos.
- PROHIBIDO usar muletillas robóticas como: "En conclusión", "En resumen", "Es fundamental destacar", "En el vasto tapiz", "No cabe duda de que", "Un viaje fascinante", "Juega un papel crucial", "Cabe destacar".
- Usa conectores orgánicos, ejemplos concretos y una voz auténtica de redactor humano de primer nivel.`
        : '';

    const formatRules = `
REGLAS CRÍTICAS DE FORMATO:
1. PROHIBIDO usar asteriscos (*), almohadillas (#), guiones bajos (_) o cualquier sintaxis Markdown.
2. Texto 100% limpio: solo letras, números y puntuación normal.
3. Si necesitas un título, escríbelo en MAYÚSCULAS sin símbolos.
4. Párrafos claros separados por saltos de línea.`;

    const length =
        mode === 'preview'
            ? 'GENERA UNA VISTA PREVIA BREVE (2-3 párrafos).'
            : 'Genera el documento completo, bien estructurado y con la extensión adecuada para su tipo.';

    return [
        {
            role: 'system',
            content:
                'Eres un redactor profesional de élite. Redactas con tono natural, coherente, libre de clichés de IA y con alta autoridad temática.',
        },
        {
            role: 'user',
            content: `Actúa como un profesional experto en redacción.
Idioma: ${language}
Tipo de texto: ${type}
Estilo: ${style}
Tema: ${topic}
${humanizerDirective}
${formatRules}

${length}
ATENCIÓN: EL CONTENIDO DEBE ESTAR OBLIGATORIAMENTE EN EL IDIOMA: ${language.toUpperCase()}.`,
        },
    ];
}

const json = (status, body) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });

async function tryStreamModel(apiKey, model, messages) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages, temperature: 0.75, stream: true }),
    });
    if (res.ok && res.body) return { ok: true, res };
    let detail = '';
    try {
        detail = (await res.json())?.error?.message || '';
    } catch {
        /* ignore */
    }
    return { ok: false, status: res.status, error: `[${res.status}] ${detail || 'Error del proveedor de IA'}` };
}

async function openGroqStream(apiKey, messages) {
    let lastError = 'No se pudo generar el texto.';
    for (const model of MODELS) {
        const attempt = await tryStreamModel(apiKey, model, messages);
        if (attempt.ok) return attempt.res;
        lastError = attempt.error;
        if (attempt.status === 401) throw new Error(lastError);
    }

    // Dynamic fallback: discover active chat models on the account
    try {
        const modelsRes = await fetch('https://api.groq.com/openai/v1/models', {
            headers: { Authorization: `Bearer ${apiKey}` },
        });
        if (modelsRes.ok) {
            const modelsData = await modelsRes.json();
            const available = (modelsData.data || [])
                .map((m) => m.id)
                .filter((id) => !MODELS.includes(id) && !/whisper|guard|tts|playai|distil/i.test(id));
            for (const dynamicModel of available) {
                const attempt = await tryStreamModel(apiKey, dynamicModel, messages);
                if (attempt.ok) return attempt.res;
                lastError = attempt.error;
            }
        }
    } catch {
        /* ignore discovery errors */
    }

    throw new Error(lastError);
}

export async function POST(request) {
    if (!isAllowedOrigin(request.headers.get('origin'))) {
        return json(403, { error: 'Origen no permitido' });
    }

    const apiKey = (process.env.GROQ_API_KEY || process.env.VITE_GROQ_KEY || '').trim();
    if (!apiKey) return json(500, { error: 'Servicio de IA no configurado' });

    let body;
    try {
        body = await request.json();
    } catch {
        return json(400, { error: 'Petición inválida' });
    }

    const topic = clean(body.topic, MAX_TOPIC);
    if (topic.length < 3) return json(400, { error: 'Describe un tema un poco más largo' });

    const messages = buildMessages({
        topic,
        language: clean(body.language) || 'Español',
        type: clean(body.type) || 'Redacción',
        style: clean(body.style) || 'Formal',
        humanizer: body.humanizer !== false,
        mode: body.mode === 'preview' ? 'preview' : 'full',
    });

    let upstream;
    try {
        upstream = await openGroqStream(apiKey, messages);
    } catch (err) {
        return json(502, { error: err.message });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const reader = upstream.body.getReader();
    let buffer = '';

    const stream = new ReadableStream({
        async pull(controller) {
            const { done, value } = await reader.read();
            if (done) {
                controller.close();
                return;
            }
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed.startsWith('data:')) continue;
                const data = trimmed.slice(5).trim();
                if (data === '[DONE]') continue;
                try {
                    const delta = JSON.parse(data).choices?.[0]?.delta?.content;
                    if (delta) controller.enqueue(encoder.encode(delta));
                } catch {
                    /* partial line */
                }
            }
        },
        cancel() {
            reader.cancel();
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Accel-Buffering': 'no',
        },
    });
}
