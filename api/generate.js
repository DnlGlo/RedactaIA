// Vercel Function (Node.js runtime) — server-side AI generation with streaming.
// Primary: Google Gemini (gemini-2.5-flash -> gemini-2.5-flash-lite).
// Optional fallback: Groq if GROQ_API_KEY is configured.

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-lite-latest'];
const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
const MAX_TOPIC = 8000;
const MAX_PREVIEW_TOPIC = 1500;
const MAX_SOURCE_TEXT = 10000;
const PREVIEW_RATE_LIMIT = new Map(); // ip -> { count, resetAt }

function checkPreviewRateLimit(request) {
    const ip =
        (request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown')
            .split(',')[0]
            .trim();
    const now = Date.now();
    const windowMs = 60 * 60 * 1000; // 1 hour
    const entry = PREVIEW_RATE_LIMIT.get(ip);
    if (!entry || now > entry.resetAt) {
        PREVIEW_RATE_LIMIT.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
    }
    if (entry.count >= 5) return false;
    entry.count += 1;
    return true;
}

export const PREMIUM_USERS = [
    'hola.redactaia@gmail.com',
    'redactaia9@gmail.com',
    'danielgallegoolmo@gmail.com',
    'cliente-ejemplo@gmail.com',
];

export const PLAN_QUOTAS = {
    free: { generations: 5, humanizations: 3 },
    basic: { generations: 50, humanizations: 20 },
    unlimited: { generations: 1000, humanizations: 1000 }, // Technical anti-abuse ceiling
};

const HUMANIZER_TAG = '[Humanizador]';

const clean = (v, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function isHumanizedContentType(ct) {
    return typeof ct === 'string' && /\[Humanizador\]/i.test(ct);
}

export function resolvePlanTier(email, activePlan) {
    const normalized = (email || '').toLowerCase().trim();
    if (PREMIUM_USERS.includes(normalized)) return 'unlimited';
    if (/premium|empresa|enterprise/i.test(activePlan || '')) return 'unlimited';
    if (/b[aá]sic/i.test(activePlan || '')) return 'basic';
    return 'free';
}

const TIER_RANK = { free: 0, basic: 1, unlimited: 2 };

export function resolveHighestActivePlan(email, activeRows = []) {
    const normalized = (email || '').toLowerCase().trim();
    if (PREMIUM_USERS.includes(normalized)) return { tier: 'unlimited', plan: 'Premium' };
    let bestTier = 'free';
    let bestPlan = null;
    for (const row of activeRows) {
        const t = resolvePlanTier(normalized, row?.plan);
        if (TIER_RANK[t] > TIER_RANK[bestTier]) {
            bestTier = t;
            bestPlan = row?.plan || null;
        }
    }
    return { tier: bestTier, plan: bestPlan };
}

function getMonthStartIso() {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCHours(0, 0, 0, 0);
    return d.toISOString();
}

function getSupabaseConfig() {
    const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
    return url && key ? { url, key } : null;
}

async function checkAndEnforceQuota({ email, humanizer }) {
    const sb = getSupabaseConfig();
    if (!sb || !email) {
        return { allowed: true, recordedPossible: false, tier: 'free' };
    }

    const headers = {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        Accept: 'application/json',
    };

    try {
        let activeRows = [];
        if (!PREMIUM_USERS.includes(email)) {
            const subRes = await fetch(
                `${sb.url}/rest/v1/subscriptions?user_email=eq.${encodeURIComponent(email)}&status=eq.active&select=plan,created_at&order=created_at.desc`,
                { headers, signal: AbortSignal.timeout(5000) }
            );
            if (subRes.ok) {
                const subRows = await subRes.json();
                if (Array.isArray(subRows)) activeRows = subRows;
            }
        }

        const { tier } = resolveHighestActivePlan(email, activeRows);
        const limits = PLAN_QUOTAS[tier];

        const genRes = await fetch(
            `${sb.url}/rest/v1/generations?user_email=eq.${encodeURIComponent(email)}&created_at=gte.${encodeURIComponent(getMonthStartIso())}&select=content_type`,
            { headers, signal: AbortSignal.timeout(5000) }
        );

        let totalCount = 0;
        let humanizerCount = 0;
        if (genRes.ok) {
            const rows = await genRes.json();
            if (Array.isArray(rows)) {
                totalCount = rows.length;
                humanizerCount = rows.filter((r) => isHumanizedContentType(r.content_type)).length;
            }
        }

        if (totalCount >= limits.generations) {
            return {
                allowed: false,
                code: 'GENERATION_LIMIT',
                tier,
                usage: totalCount,
                limit: limits.generations,
                humanizerUsage: humanizerCount,
                humanizerLimit: limits.humanizations,
            };
        }

        if (humanizer && humanizerCount >= limits.humanizations) {
            return {
                allowed: false,
                code: 'HUMANIZER_LIMIT',
                tier,
                usage: totalCount,
                limit: limits.generations,
                humanizerUsage: humanizerCount,
                humanizerLimit: limits.humanizations,
            };
        }

        return {
            allowed: true,
            recordedPossible: true,
            tier,
            usage: totalCount,
            limit: limits.generations,
            humanizerUsage: humanizerCount,
            humanizerLimit: limits.humanizations,
        };
    } catch {
        // Fail open only on transient DB network timeout so paying users aren't blocked
        return { allowed: true, recordedPossible: false, tier: 'free' };
    }
}

async function recordServerGeneration({ email, type, humanizer }) {
    const sb = getSupabaseConfig();
    if (!sb || !email) return false;
    const contentType = humanizer ? `${type} ${HUMANIZER_TAG}` : type;
    try {
        const res = await fetch(`${sb.url}/rest/v1/generations`, {
            method: 'POST',
            headers: {
                apikey: sb.key,
                Authorization: `Bearer ${sb.key}`,
                'Content-Type': 'application/json',
                Prefer: 'return=minimal',
            },
            body: JSON.stringify({ user_email: email, content_type: contentType }),
            signal: AbortSignal.timeout(5000),
        });
        return res.ok;
    } catch {
        return false;
    }
}

const isAllowedOrigin = (origin) => {
    if (!origin) return true;
    try {
        const { hostname } = new URL(origin);
        return (
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === 'redactaia.vercel.app' ||
            hostname.endsWith('.vercel.app') ||
            hostname === 'redactaia.site' ||
            hostname.endsWith('.redactaia.site') ||
            hostname.endsWith('redactaia.com')
        );
    } catch {
        return false;
    }
};

const SPELLED_WORDS = {
    cien: 100,
    doscientas: 200,
    doscientos: 200,
    trescientas: 300,
    trescientos: 300,
    cuatrocientas: 400,
    cuatrocientos: 400,
    quinientas: 500,
    quinientos: 500,
    seiscientas: 600,
    seiscientos: 600,
    setecientas: 700,
    setecientos: 700,
    ochocientas: 800,
    ochocientos: 800,
    novecientas: 900,
    novecientos: 900,
    mil: 1000,
    'dos mil': 2000,
    'tres mil': 3000,
};

function countWords(str) {
    const trimmed = String(str || '').trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
}

function buildLengthDirective({ topic, type, mode }) {
    if (mode === 'preview') {
        return 'EXTENSIÓN: GENERA UNA VISTA PREVIA BREVE (2-3 párrafos, unas 120-180 palabras).';
    }

    const t = String(topic || '');
    const lower = t.toLowerCase();

    // 1. Explicit numeric word count: "1000 palabras", "1.000 palabras", "500 words"
    const numWords = lower.match(/\b(\d{1,2}[.,]\d{3}|\d{2,4})\s*(?:palabras?|words?)\b/);
    if (numWords) {
        const raw = parseInt(numWords[1].replace(/[.,]/g, ''), 10);
        if (raw >= 30 && raw <= 5000) {
            const min = Math.round(raw * 0.93);
            const max = Math.round(raw * 1.08);
            return `EXTENSIÓN OBLIGATORIA SOLICITADA POR EL USUARIO: el texto DEBE tener aproximadamente ${raw} palabras (rango estricto: entre ${min} y ${max} palabras). Planifica suficientes secciones, argumentos y ejemplos concretos para alcanzar realmente las ${raw} palabras con contenido útil y natural; NO te quedes corto ni cierres el documento antes de llegar a esa cifra.`;
        }
    }

    // 2. Spelled-out Spanish word counts: "mil palabras", "quinientas palabras", "dos mil palabras"
    for (const [label, num] of Object.entries(SPELLED_WORDS)) {
        if (new RegExp(`\\b${label}\\s+palabras?\\b`, 'i').test(lower)) {
            const min = Math.round(num * 0.93);
            const max = Math.round(num * 1.08);
            return `EXTENSIÓN OBLIGATORIA SOLICITADA POR EL USUARIO: el texto DEBE tener aproximadamente ${num} palabras (rango estricto: entre ${min} y ${max} palabras). Desarrolla el contenido con suficiente profundidad y detalle para alcanzar realmente las ${num} palabras sin relleno vacío; NO te quedes corto.`;
        }
    }

    // 3. Explicit page / folio count: "2 páginas", "3 folios", "4 pages"
    const pagesMatch = lower.match(/\b(\d{1,2})\s*(?:p[aá]ginas?|folios?|caras?|pages?)\b/);
    if (pagesMatch) {
        const pages = Math.min(10, Math.max(1, parseInt(pagesMatch[1], 10)));
        const target = pages * 450;
        return `EXTENSIÓN OBLIGATORIA SOLICITADA POR EL USUARIO: el usuario pide ${pages} ${pages === 1 ? 'página' : 'páginas'} (equivalente a unas ${target} palabras). Desarrolla el texto completo para cubrir de verdad esa extensión (entre ${Math.round(target * 0.9)} y ${Math.round(target * 1.1)} palabras).`;
    }

    // 4. Explicit paragraph count: "3 párrafos", "5 paragraphs"
    const paraMatch = lower.match(/\b(\d{1,2})\s*(?:p[aá]rrafos?|paragraphs?)\b/);
    if (paraMatch) {
        const n = Math.min(20, Math.max(1, parseInt(paraMatch[1], 10)));
        return `EXTENSIÓN OBLIGATORIA SOLICITADA POR EL USUARIO: escribe exactamente ${n} ${n === 1 ? 'párrafo' : 'párrafos'} bien desarrollados.`;
    }

    // 5. Video/audio duration: "30 segundos", "30s", "2 minutos"
    const secMatch = lower.match(/\b(\d{1,3})\s*(?:segundos?|seg\b|s\b|seconds?)/);
    if (secMatch) {
        const secs = Math.min(300, Math.max(5, parseInt(secMatch[1], 10)));
        const target = Math.max(20, Math.round(secs * 2.5));
        return `EXTENSIÓN OBLIGATORIA POR DURACIÓN: el usuario pide un guion de ${secs} segundos, lo que equivale a unas ${target} palabras habladas a ritmo natural (entre ${Math.round(target * 0.85)} y ${Math.round(target * 1.15)} palabras).`;
    }
    const minMatch = lower.match(/\b(\d{1,2})\s*(?:minutos?|min\b|minutes?)/);
    if (minMatch) {
        const mins = Math.min(15, Math.max(1, parseInt(minMatch[1], 10)));
        const target = mins * 145;
        return `EXTENSIÓN OBLIGATORIA POR DURACIÓN: el usuario pide contenido de ${mins} ${mins === 1 ? 'minuto' : 'minutos'} (~${target} palabras habladas).`;
    }

    // 6. Qualitative length hints in prompt
    if (/\b(muy corto|muy breve|corto|breve|conciso|resumido|short|brief)\b/i.test(lower)) {
        return 'EXTENSIÓN: el usuario pide un texto breve y directo (unas 100-200 palabras), sin relleno.';
    }
    if (/\b(largo|extenso|detallado|profundo|exhaustivo|completo|amplio|long|detailed)\b/i.test(lower)) {
        return 'EXTENSIÓN: el usuario pide un texto extenso y profundo (entre 900 y 1.300 palabras), con desarrollo completo, matices y ejemplos.';
    }

    // 7. Adaptive length based on document type (so every format feels natural, never one-size-fits-all)
    const fmt = String(type || '').toLowerCase();
    if (/poema|poem/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: escribe entre 3 y 6 estrofas con ritmo cuidado (salvo que el tema indique otra extensión).';
    }
    if (/di[aá]logo|dialogue/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: desarrolla una conversación viva de unas 12 a 20 intervenciones bien diferenciadas.';
    }
    if (/correo|email|carta|letter|mensaje/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: redacta con la longitud real de un correo o carta bien escrita (120-260 palabras), directo y claro.';
    }
    if (/resumen|summary/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: resumen ejecutivo claro y bien sintetizado (180-320 palabras).';
    }
    if (/guion|script/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: guion ágil con ritmo natural y gancho (150-320 palabras, adaptado al tema).';
    }
    if (/anuncio|post|redes|copy|social/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: texto breve, directo y con gancho para redes sociales (80-200 palabras).';
    }
    if (/bolet[ií]n|newsletter/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: boletín ágil y fácil de leer (250-450 palabras).';
    }
    if (/blog|art[ií]culo|article/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: artículo completo y ameno con apartados claros (550-900 palabras).';
    }
    if (/tfg|tfm|tesis|informe|report|acad[eé]mic/.test(fmt)) {
        return 'EXTENSIÓN ADECUADA AL FORMATO: desarrollo riguroso y bien estructurado en apartados (800-1.250 palabras).';
    }

    return 'EXTENSIÓN ADECUADA AL TEMA Y FORMATO: adapta la longitud de forma natural a lo que pida el tema (ni artificialmente corto ni inflado; normalmente entre 400 y 850 palabras según la complejidad del tema).';
}

function buildFormatDirective(type) {
    const fmt = String(type || '').toLowerCase();
    if (/informe|report/.test(fmt)) {
        return 'ESTRUCTURA DE INFORME: organiza el documento con título en MAYÚSCULAS, contexto breve, análisis dividido en apartados claros en MAYÚSCULAS, hallazgos concretos y recomendaciones prácticas al final.';
    }
    if (/guion|script/.test(fmt)) {
        return 'ESTRUCTURA DE GUION: abre con un gancho fuerte en la primera línea, escribe para ser leído en voz alta con frases cortas y ritmo real, incluye indicaciones breves de acción o tono entre paréntesis solo donde aporten valor y remata con un cierre memorable.';
    }
    if (/correo|email/.test(fmt)) {
        return 'ESTRUCTURA DE CORREO ELECTRÓNICO: empieza con una línea "Asunto: ..." clara y atractiva, saludo natural acorde al tono, cuerpo directo en párrafos cortos, petición o siguiente paso concreto y despedida con firma ("[Tu nombre]").';
    }
    if (/redes|social/.test(fmt)) {
        return 'ESTRUCTURA DE REDES SOCIALES: primera línea tipo gancho que frene el scroll, párrafos muy breves de 1-2 líneas, tono vivo y cercano, pregunta o llamada a la interacción al final y de 3 a 5 hashtags relevantes en la última línea.';
    }
    if (/blog|art[ií]culo|article/.test(fmt)) {
        return 'ESTRUCTURA DE ARTÍCULO DE BLOG: titular atractivo en MAYÚSCULAS, introducción que enganche sin rodeos, subtítulos claros en MAYÚSCULAS para facilitar la lectura rápida, ejemplos concretos y un cierre con conclusión útil.';
    }
    if (/bolet[ií]n|newsletter/.test(fmt)) {
        return 'ESTRUCTURA DE BOLETÍN (NEWSLETTER): empieza con "Asunto: ...", saludo directo al suscriptor, contenido dividido en 2 o 3 bloques ágiles con títulos breves en MAYÚSCULAS, una llamada a la acción clara y despedida cercana.';
    }
    if (/resumen|summary/.test(fmt)) {
        return 'ESTRUCTURA DE RESUMEN EJECUTIVO: síntesis directa en el primer párrafo con la idea central, luego puntos clave o hallazgos ordenados con guiones simples (-), impacto principal y recomendación o decisión sugerida. Cero paja.';
    }
    if (/carta|letter/.test(fmt)) {
        return 'ESTRUCTURA DE CARTA FORMAL: incluye lugar y fecha (o marcador breve), saludo formal de cortesía, exposición ordenada del motivo y argumentos en párrafos bien hilados, cierre agradeciendo la atención y despedida formal con firma.';
    }
    if (/poema|poem/.test(fmt)) {
        return 'ESTRUCTURA DE POEMA: escribe EXCLUSIVAMENTE en versos agrupados en estrofas (nunca en prosa). Cuida la musicalidad, el ritmo, las imágenes poéticas y la emoción acorde al tono elegido.';
    }
    if (/di[aá]logo|dialogue/.test(fmt)) {
        return 'ESTRUCTURA DE DIÁLOGO: escribe una conversación real entre personajes diferenciados, cada intervención en su propia línea encabezada por el nombre seguido de dos puntos (ej. "Marta: ...") o raya de diálogo. Réplicas naturales, ritmo ágil y subtexto real, sin bloques largos de narración.';
    }
    return 'ESTRUCTURA DE REDACCIÓN / ENSAYO: introducción directa que plantee el enfoque sin clichés, desarrollo en párrafos bien conectados con argumentos y ejemplos concretos, y un cierre sólido con criterio propio.';
}

function buildToneDirective(style) {
    const st = String(style || '').toLowerCase();
    if (/informal|casual/.test(st)) {
        return 'TONO INFORMAL: tutea al lector, usa lenguaje cotidiano, fluido y cercano, como una conversación natural con alguien de confianza, sin perder claridad.';
    }
    if (/humor|gracioso|c[oó]mico/.test(st)) {
        return 'TONO HUMORÍSTICO: aplica ingenio real, ironía fina, comparaciones ocurrentes y remates inesperados que saquen una sonrisa de verdad, sin chistes forzados ni relleno.';
    }
    if (/profesional|professional/.test(st)) {
        return 'TONO PROFESIONAL: claro, seguro, resolutivo y orientado a resultados; vocabulario laboral limpio y preciso, sin burocracia innecesaria ni muletillas vacías.';
    }
    if (/optimista|optimistic/.test(st)) {
        return 'TONO OPTIMISTA: enfoque constructivo y luminoso, energía positiva genuina orientada a oportunidades, avances y soluciones reales, sin sonar ingenuo ni empalagoso.';
    }
    if (/persuasivo|persuasive/.test(st)) {
        return 'TONO PERSUASIVO: habla directamente a las necesidades del lector, destaca beneficios concretos, usa argumentos sólidos y ejemplos convincentes, y cierra moviendo a la acción.';
    }
    if (/t[eé]cnico|technical/.test(st)) {
        return 'TONO TÉCNICO: máximo rigor conceptual y terminología precisa del ámbito tratado, explicando causas, procesos o datos con exactitud y sin adornos superfluos.';
    }
    if (/narrativo|narrative/.test(st)) {
        return 'TONO NARRATIVO: cuenta el contenido como un relato con hilo conductor, ritmo envolvente, escenas concretas y progresión que enganche de principio a fin.';
    }
    if (/descriptivo|descriptive/.test(st)) {
        return 'TONO DESCRIPTIVO: riqueza sensorial y precisión en los detalles (imágenes, texturas, ambientes, matices) para que el lector visualice claramente lo que se cuenta.';
    }
    if (/inspiracional|inspirational/.test(st)) {
        return 'TONO INSPIRACIONAL: voz auténtica, emotiva y motivadora, con frases memorables y ritmo ascendente que conecten con la experiencia real sin caer en tópicos vacíos.';
    }
    return 'TONO FORMAL: registro cuidado y respetuoso, vocabulario preciso y redacción impecable, elegante y clara, sin coloquialismos pero nunca acartonada.';
}

export function buildPrompt({ topic, language, type, style, humanizer, mode, task = 'write', refinement = '', sourceText = '' }) {
    const isTechnical = /t[eé]cnico|technical/i.test(style);
    const formatDirective = buildFormatDirective(type);
    const toneDirective = buildToneDirective(style);
    const humanizerDirective = humanizer
        ? `
MODO HUMANIZADOR PROFUNDO ACTIVO (QUE SE NOTE DE VERDAD QUE LO ESCRIBIÓ UNA PERSONA):
- REESCRITURA REAL, NO SINÓNIMOS: piensa como un editor humano que lee la idea y la vuelve a escribir con su propia voz, cambiando el orden y la estructura de las frases en lugar de calcar moldes de IA.
- RITMO HUMANO VARIABLE: alterna frases cortas y contundentes (4-9 palabras) con otras más desarrolladas. Varía también el tamaño de los párrafos para que no parezcan bloques simétricos de plantilla.
- VOZ ACTIVA Y CONCRETA: sustituye frases abstractas o pasivas ("se ha producido una transformación significativa") por verbos directos y vivos ("ha cambiado de raíz"). ${isTechnical ? 'Mantén el rigor técnico propio del ámbito, pero explicado con naturalidad humana.' : 'Usa vocabulario claro, natural y propio de una persona real; evita sonar pomposo o enciclopédico.'}
- LISTA NEGRA ESTRICTA (PROHIBIDO USAR): "En el vertiginoso mundo actual", "En el mundo actual", "Hoy en día", "Cabe destacar", "Cabe señalar", "Es fundamental destacar", "Es importante mencionar", "Juega un papel crucial/fundamental", "Sin lugar a dudas", "No cabe duda de que", "En conclusión", "En resumen", "En definitiva", "Asimismo", "Por otro lado" repetido, "De manera significativa", "A lo largo de la historia", "Un viaje fascinante", "Paradigma", "Ecosistema" metafórico, o abusar de la estructura "No solo X, sino también Y".
- APERTURA Y CIERRE REALES: entra directo al grano desde la primera frase (cero introducciones obvias) y cierra con una idea concreta o reflexión natural, NUNCA recapitulando lo que ya dijiste.
- REFERENCIA DE ESTILO: en vez de "Cabe destacar que la inteligencia artificial juega un papel crucial en la transformación del entorno laboral actual", escribe algo como "La inteligencia artificial ya está cambiando cómo trabajamos cada día, y se nota sobre todo en las tareas más repetitivas."`
        : '';

    const formatRules = `
REGLAS CRÍTICAS DE FORMATO:
1. PROHIBIDO usar asteriscos (*), almohadillas (#), guiones bajos (_) o cualquier sintaxis Markdown.
2. Texto 100% limpio: solo letras, números y puntuación normal.
3. Si necesitas un título, escríbelo en MAYÚSCULAS sin símbolos (o omítelo si el formato es un email, carta o guion).
4. Párrafos claros separados por saltos de línea.
5. Devuelve ÚNICAMENTE el texto final, sin comentarios previos ni despedidas.`;

    if (task === 'humanize') {
        const origWords = countWords(topic);
        const previewNote =
            mode === 'preview'
                ? 'GENERA UNA VISTA PREVIA BREVE HUMANIZADA (los primeros 2-3 párrafos).'
                : `Humaniza el texto completo respetando todos los datos, argumentos e ideas originales y manteniendo una extensión muy similar a la original (aproximadamente ${origWords} palabras, dentro de un ±15 %).`;

        return {
            system: 'Eres un editor y redactor humano experto. Reescribes textos robóticos o generados por IA para que suenen 100% naturales, fluidos y con voz humana propia, sin perder la información original.',
            user: `Humaniza y reescribe el siguiente texto para que suene completamente natural y escrito por una persona real:
Idioma de salida: ${language}
Formato deseado: ${type}
Tono/Estilo: ${style}
${formatDirective}
${toneDirective}
${humanizerDirective}
${formatRules}
${previewNote}

TEXTO ORIGINAL A HUMANIZAR:
"""
${topic}
"""

ATENCIÓN: EL RESULTADO DEBE ESTAR OBLIGATORIAMENTE EN EL IDIOMA: ${language.toUpperCase()}.`,
        };
    }

    if (task === 'refine' && sourceText) {
        const srcWords = countWords(sourceText);
        const refineMap = {
            longer: `Amplía y profundiza el siguiente texto hasta aproximadamente ${Math.min(4000, Math.round(srcWords * 1.55))} palabras (alrededor de un 50 % más extenso que las ${srcWords} palabras actuales), añadiendo desarrollo, matices y ejemplos concretos con voz natural.`,
            shorter: `Condensa y acorta el siguiente texto hasta aproximadamente ${Math.max(40, Math.round(srcWords * 0.55))} palabras (casi la mitad de las ${srcWords} palabras actuales), conservando las ideas clave con claridad.`,
            more_natural: `Reescribe el siguiente texto para que suene todavía más humano, fluido y cercano, variando la longitud de las frases y eliminando cualquier expresión rígida o repetitiva. Mantén una extensión similar (~${srcWords} palabras).`,
            rewrite: `Reescribe el siguiente texto desde cero con un enfoque y redacción distintos, manteniendo el mismo tema, rigor y una extensión similar (~${srcWords} palabras).`,
        };
        const instruction = refineMap[refinement] || refineMap.more_natural;
        return {
            system: 'Eres un redactor humano experto que edita y pule documentos con precisión y naturalidad.',
            user: `${instruction}
Idioma: ${language}
Tipo de texto: ${type}
Tono/Estilo: ${style}
${formatDirective}
${toneDirective}
${humanizerDirective}
${formatRules}

TEXTO ACTUAL:
"""
${sourceText}
"""

ATENCIÓN: EL RESULTADO DEBE ESTAR OBLIGATORIAMENTE EN EL IDIOMA: ${language.toUpperCase()}.`,
        };
    }

    const length = buildLengthDirective({ topic, type, mode });

    return {
        system: humanizer
            ? 'Eres una persona real que escribe con claridad, ritmo y voz propia. Nunca suenas como una enciclopedia, un libro de texto ni un modelo de IA. Cumples con rigor la extensión que pide el usuario.'
            : 'Eres un redactor profesional experto. Redactas con coherencia, estructura clara y cumples con rigor la extensión solicitada.',
        user: `Redacta el siguiente texto según estas indicaciones:
Idioma: ${language}
Tipo de texto: ${type}
Tono/Estilo: ${style}
Tema e instrucciones del usuario: ${topic}
${formatDirective}
${toneDirective}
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

async function openGeminiStream(apiKey, prompt, { humanizer = true, preview = false } = {}) {
    let lastError = 'No se pudo generar el texto con Gemini.';
    const maxOutputTokens = preview ? 480 : 8192;
    const generationConfig = humanizer
        ? { temperature: 0.92, topP: 0.95, maxOutputTokens }
        : { temperature: 0.65, topP: 0.9, maxOutputTokens };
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
                        generationConfig,
                    }),
                    signal: AbortSignal.timeout(35000),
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

async function openGroqStream(apiKey, prompt, { humanizer = true, preview = false } = {}) {
    const messages = [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
    ];
    let lastError = 'No se pudo generar el texto.';
    for (const model of GROQ_MODELS) {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
                model,
                messages,
                temperature: humanizer ? 0.92 : 0.65,
                top_p: humanizer ? 0.95 : 0.9,
                max_tokens: preview ? 480 : 6144,
                stream: true,
            }),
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

    const mode = body.mode === 'preview' ? 'preview' : 'full';
    const task = body.task === 'humanize' ? 'humanize' : body.task === 'refine' ? 'refine' : 'write';
    const refinement = clean(body.refinement, 30);
    const sourceText = clean(body.sourceText, MAX_SOURCE_TEXT);
    const topic = clean(body.topic, mode === 'preview' ? MAX_PREVIEW_TOPIC : MAX_TOPIC);

    if (mode === 'preview' && !checkPreviewRateLimit(request)) {
        return json(429, { error: 'Inicia sesión gratis para seguir generando documentos sin límite de vista previa.', code: 'AUTH_REQUIRED' });
    }

    if (task === 'refine') {
        if (sourceText.length < 10) return json(400, { error: 'No hay suficiente texto para ajustar.' });
    } else if (topic.length < 3) {
        return json(400, { error: task === 'humanize' ? 'Pega un texto más largo para humanizar' : 'Describe un tema un poco más largo' });
    }

    const humanizer = task === 'humanize' || refinement === 'more_natural' ? true : body.humanizer !== false;
    const type = clean(body.type) || 'Redacción';
    const userEmail = clean(body.userEmail, 160).toLowerCase();

    if (mode !== 'preview' && !userEmail) {
        return json(401, { error: 'Inicia sesión para redactar documentos.', code: 'AUTH_REQUIRED' });
    }

    let quotaInfo = { allowed: true, recordedPossible: false };
    if (mode !== 'preview' && userEmail) {
        quotaInfo = await checkAndEnforceQuota({ email: userEmail, humanizer });
        if (!quotaInfo.allowed) {
            if (quotaInfo.code === 'HUMANIZER_LIMIT') {
                return json(429, {
                    error: 'Has usado tus humanizaciones de este mes. Con Premium son ilimitadas.',
                    code: 'HUMANIZER_LIMIT',
                    humanizerUsage: quotaInfo.humanizerUsage,
                    humanizerLimit: quotaInfo.humanizerLimit,
                    tier: quotaInfo.tier,
                });
            }
            return json(429, {
                error: 'Has alcanzado el límite de generaciones de este mes en tu plan actual.',
                code: 'GENERATION_LIMIT',
                usage: quotaInfo.usage,
                limit: quotaInfo.limit,
                tier: quotaInfo.tier,
            });
        }
    }

    const prompt = buildPrompt({
        topic,
        language: clean(body.language) || 'Español',
        type,
        style: clean(body.style) || 'Formal',
        humanizer,
        mode,
        task,
        refinement,
        sourceText,
    });

    let stream;
    try {
        const preview = mode === 'preview';
        if (geminiKey) {
            const upstream = await openGeminiStream(geminiKey, prompt, { humanizer, preview });
            stream = createSseTextStream(
                upstream.body,
                (p) => p.candidates?.[0]?.content?.parts?.map((x) => x.text || '').join('') || ''
            );
        } else {
            const upstream = await openGroqStream(groqKey, prompt, { humanizer, preview });
            stream = createSseTextStream(upstream.body, (p) => p.choices?.[0]?.delta?.content || '');
        }
    } catch (err) {
        return json(502, { error: err.message });
    }

    let recorded = false;
    if (mode !== 'preview' && userEmail && quotaInfo.recordedPossible) {
        recorded = await recordServerGeneration({ email: userEmail, type, humanizer });
    }

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Accel-Buffering': 'no',
            'X-RedactaIA-Recorded': recorded ? '1' : '0',
        },
    });
}
