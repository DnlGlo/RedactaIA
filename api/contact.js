// Vercel Function (Node.js runtime) — forwards contact form messages to email via Resend.

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'hola.redactaia@gmail.com';
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'RedactaIA <onboarding@resend.dev>';

const clean = (v, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const json = (status, body) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });

const isAllowedOrigin = (origin) => {
    if (!origin) return true;
    try {
        const { hostname } = new URL(origin);
        return (
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === 'redactaia.site' ||
            hostname.endsWith('.redactaia.site') ||
            hostname.endsWith('.vercel.app')
        );
    } catch {
        return false;
    }
};

export async function POST(request) {
    if (!isAllowedOrigin(request.headers.get('origin'))) {
        return json(403, { error: 'Origen no permitido' });
    }
    let body;
    try {
        body = await request.json();
    } catch {
        return json(400, { error: 'Petición inválida' });
    }

    const name = clean(body.name, 120);
    const email = clean(body.email, 200);
    const message = clean(body.message, 4000);

    if (!name || !email || !message) {
        return json(400, { error: 'Faltan campos obligatorios' });
    }

    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    if (!apiKey) {
        return json(200, { ok: true, emailed: false, reason: 'RESEND_API_KEY not configured' });
    }

    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            from: FROM_EMAIL,
            to: [TO_EMAIL],
            reply_to: email,
            subject: `[RedactaIA Contacto] Mensaje de ${name}`,
            text: `Nombre: ${name}\nEmail: ${email}\n\nMensaje:\n${message}`,
        }),
    });

    if (!res.ok) {
        let detail = '';
        try {
            detail = (await res.json())?.message || '';
        } catch {
            /* ignore */
        }
        return json(502, { error: detail || 'Error al enviar el email con Resend' });
    }

    return json(200, { ok: true, emailed: true });
}
