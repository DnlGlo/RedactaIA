// Vercel Function (Node.js runtime) — server-side AI generation with streaming.
// Primary: Google Gemini (gemini-2.5-flash -> gemini-2.5-flash-lite).
// Optional fallback: Groq if GROQ_API_KEY is configured.

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-lite-latest'];
const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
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

export function buildPrompt({ topic, language, type, style, humanizer, mode }) {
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

    return {
        system: 'Eres un redactor profesional de élite. Redactas con tono natural, coherente, libre de clichés de IA y con alta autoridad temática.',
        user: `Actúa como un profesional experto en redacción.
Idioma: ${language}
Tipo de texto: ${type}
Estilo: ${style}
Tema: ${topic}
${humanizerDirective}
${formatRules}

${length}
ATENCIÓN: EL CONTENIDO DEBE ESTAR OBLIGATORIAMENTE EN EL IDIOMA: ${language.toUpperCase()}.`,
    };
}

const json = (status, body) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });

async function openGeminiStream(apiKey, prompt) {
    let lastError = 'No se pudo generar el texto con Gemini.';
    for (const model of GEMINI_MODELS) {
        try {
            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-goog-api-key': apiKey,
                    },
                    body: JSON.stringify({
                        systemInstruction: { parts: [{ text: prompt.system }] },
                        contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
                        generationConfig: { temperature: 0.75 },
                    }),
                    signal: AbortSignal.timeout(20000),
                }
            );
            if (res.ok && res.body) return res;
            let detail = '';
            try {
                detail = (await res.json())?.error?.message || '';
            } catch {
                /* ignore */
            }
            lastError = `[${res.status}] ${detail || 'Error en Gemini'}`;
            if (res.status === 401 || res.status === 403) break;
        } catch (err) {
            lastError = err.message || 'Timeout al conectar con Gemini';
        }
    }
    throw new Error(lastError);
}

async function openGroqStream(apiKey, prompt) {
    const messages = [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
    ];
    let lastError = 'No se pudo generar el texto.';
    for (const model of GROQ_MODELS) {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ model, messages, temperature: 0.75, stream: true }),
        });
        if (res.ok && res.body) return res;
        let detail = '';
        try {
            detail = (await res.json())?.error?.message || '';
        } catch {
            /* ignore */
        }
        lastError = `[${res.status}] ${detail || 'Error en Groq'}`;
        if (res.status === 401) break;
    }
    throw new Error(lastError);
}

function createSseTextStream(upstreamBody, extractDelta) {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const reader = upstreamBody.getReader();

    return new ReadableStream({
        async start(controller) {
            let buffer = '';
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || '';
                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (!trimmed.startsWith('data:')) continue;
                        const data = trimmed.slice(5).trim();
                        if (!data || data === '[DONE]') continue;
                        try {
                            const delta = extractDelta(JSON.parse(data));
                            if (delta) controller.enqueue(encoder.encode(delta));
                        } catch {
                            /* partial JSON line */
                        }
                    }
                }
                controller.close();
            } catch (err) {
                controller.error(err);
            }
        },
        cancel() {
            reader.cancel();
        },
    });
}

export async function POST(request) {
    if (!isAllowedOrigin(request.headers.get('origin'))) {
        return json(403, { error: 'Origen no permitido' });
    }

    const geminiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_KEY || '').trim();
    const groqKey = (process.env.GROQ_API_KEY || process.env.VITE_GROQ_KEY || '').trim();
    if (!geminiKey && !groqKey) {
        return json(500, { error: 'Falta configurar GEMINI_API_KEY en el servidor.' });
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return json(400, { error: 'Petición inválida' });
    }

    const topic = clean(body.topic, MAX_TOPIC);
    if (topic.length < 3) return json(400, { error: 'Describe un tema un poco más largo' });

    const prompt = buildPrompt({
        topic,
        language: clean(body.language) || 'Español',
        type: clean(body.type) || 'Redacción',
        style: clean(body.style) || 'Formal',
        humanizer: body.humanizer !== false,
        mode: body.mode === 'preview' ? 'preview' : 'full',
    });

    let stream;
    try {
        if (geminiKey) {
            const upstream = await openGeminiStream(geminiKey, prompt);
            stream = createSseTextStream(
                upstream.body,
                (p) => p.candidates?.[0]?.content?.parts?.map((x) => x.text || '').join('') || ''
            );
        } else {
            const upstream = await openGroqStream(groqKey, prompt);
            stream = createSseTextStream(upstream.body, (p) => p.choices?.[0]?.delta?.content || '');
        }
    } catch (err) {
        return json(502, { error: err.message });
    }

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Accel-Buffering': 'no',
        },
    });
}
