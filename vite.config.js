import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Local dev only: serves /api/generate through the same handler used on Vercel.
// Without a Groq key it streams a demo text so the UI can be previewed offline.
function localApi(env) {
    return {
        name: 'local-api',
        configureServer(server) {
            server.middlewares.use('/api/generate', async (req, res) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end();
                }
                let raw = '';
                for await (const chunk of req) raw += chunk;
                const key = env.GEMINI_API_KEY || env.VITE_GEMINI_KEY || env.GROQ_API_KEY || env.VITE_GROQ_KEY;

                if (!key) {
                    const body = JSON.parse(raw || '{}');
                    const demo = `MODO DEMO LOCAL\n\nEste texto es una simulación para previsualizar el estudio sin clave de IA. En producción, RedactaIA redactará aquí tu ${body.type || 'documento'} sobre "${body.topic || 'tu tema'}" en tono ${body.style || 'formal'}, con el Modo Humanizador ${body.humanizer === false ? 'desactivado' : 'activado'}.\n\nLa escritura con voz humana no consiste en adornar frases, sino en tomar decisiones: qué contar primero, qué dejar fuera y dónde detenerse para que la idea respire. Un buen párrafo avanza; uno malo solo ocupa espacio.\n\nPor eso cada frase se construye con ritmo variable, ejemplos concretos y cero muletillas de chatbot. El resultado se lee como lo escribiría una persona que domina el tema y respeta el tiempo de quien lee.`;
                    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                    const words = demo.split(/(\s+)/);
                    for (const w of words) {
                        res.write(w);
                        await new Promise((r) => setTimeout(r, 18));
                    }
                    return res.end();
                }

                if (env.GEMINI_API_KEY || env.VITE_GEMINI_KEY) {
                    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY || env.VITE_GEMINI_KEY;
                }
                if (env.GROQ_API_KEY || env.VITE_GROQ_KEY) {
                    process.env.GROQ_API_KEY = env.GROQ_API_KEY || env.VITE_GROQ_KEY;
                }
                if (env.SUPABASE_URL || env.VITE_SUPABASE_URL) {
                    process.env.VITE_SUPABASE_URL = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
                }
                if (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY) {
                    process.env.VITE_SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;
                }
                const { POST } = await server.ssrLoadModule('/api/generate.js');
                const response = await POST(
                    new Request('http://localhost/api/generate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: raw,
                    })
                );
                res.statusCode = response.status;
                response.headers.forEach((v, k) => res.setHeader(k, v));
                const reader = response.body.getReader();
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    res.write(value);
                }
                res.end();
            });
        },
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [react(), localApi(env)],
        build: {
            rollupOptions: {
                output: {
                    manualChunks: {
                        react: ['react', 'react-dom'],
                        motion: ['framer-motion'],
                        supabase: ['@supabase/supabase-js'],
                    },
                },
            },
        },
    };
});
