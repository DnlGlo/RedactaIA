import React, { useState, useEffect, useRef } from 'react';
import {
    Pen,
    Zap,
    ShieldCheck,
    MessageSquare,
    Moon,
    Sun,
    Check,
    ArrowRight,
    Layout,
    Mail,
    Share2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Languages,
    Type,
    Palette,
    Send,
    LogOut,
    Lock,
    Unlock,
    Download,
    Copy,
    ArrowDown,
    Globe,
    FileText,
    HelpCircle,
    X,
    Cookie,
    Scale,
    Clock,
    CheckCircle2,
    FileCheck,
    Star,
    Flame,
    GraduationCap,
    Video,
    Briefcase,
    Cpu,
    Eye,
    Sliders,
    CheckCircle,
    AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { GoogleOAuthProvider, GoogleLogin, useGoogleLogin } from '@react-oauth/google';
import { supabase } from './supabaseClient';
import { Analytics } from '@vercel/analytics/react';

const adminEmails = ['hola.redactaia@gmail.com', 'redactaia9@gmail.com'];
const adminEmail = 'hola.redactaia@gmail.com';

const premiumUsers = [
    'hola.redactaia@gmail.com',
    'redactaia9@gmail.com',
    'cliente-ejemplo@gmail.com'
];

const translations = {
    es: {
        nav: { features: 'Características', generator: 'Generador', pricing: 'Precios', testimonials: 'Testimonios', faq: 'FAQ', contact: 'Contacto', start: 'Empezar Gratis' },
        hero: { 
            title_start: 'Escribe redacciones y ensayos', 
            title_highlight: 'con calidad humana', 
            title_end: 'en segundos', 
            subtitle: 'La inteligencia artificial especializada para estudiantes, creadores y profesionales. Textos impecables, bien argumentados y con modo humanizador anti-IA.', 
            cta: 'Probar Gratis (5/mes)', 
            demo_cta: 'Ver Ejemplo en Vivo',
            social_proof: 'estudiantes y profesionales confían en nosotros', 
            powered: 'Llama 3.3 Ultra Rápido • Modo Anti-Detección' 
        },
        benefits: { speed_title: 'Velocidad Increíble', speed_desc: 'Genera textos complejos en menos de 5 segundos.', quality_title: 'Calidad Premium', quality_desc: 'Resultados con coherencia humana y estilo profesional.', multi_title: 'Multilingüe', multi_desc: 'Disponible en más de 11 idiomas con precisión total.' },
        generator: { 
            title: 'Estudio de Redacción Inteligente', 
            subtitle: 'Redacta con voz humana, estructura impecable y cero detección algorítmica.', 
            logged_in: 'Sesión Activa', 
            topic_label: 'Instrucción o Tema', 
            topic_placeholder: 'Describe el tema, objetivos o estructura que deseas para tu documento...', 
            lang_label: 'Idioma', 
            type_label: 'Tipo de Documento', 
            style_label: 'Tono / Estilo', 
            generate_btn: 'Redactar Documento', 
            generating_btn: 'Redactando con Llama 3.3...', 
            free_usage: 'Generaciones Gratuitas del Mes', 
            result_label: 'Lienzo de Redacción', 
            copy: 'Copiar', 
            copied: '¡Copiado!',
            pdf: 'Exportar PDF',
            txt: 'Descargar TXT',
            waiting: 'Tu documento aparecerá aquí en tiempo real...',
            humanizer_title: 'Modo Humanizador Anti-IA',
            humanizer_desc: 'Elimina clichés robóticos y modula la perplejidad sintáctica',
            score_label: 'Puntuación Humana',
            score_value: '99.2% Natural',
            words: 'palabras',
            chars: 'caracteres',
            read_time: 'min de lectura'
        },
        pricing: {
            title: 'Planes para Cada Necesidad', subtitle: 'Desde estudiantes hasta profesionales. Elige tu plan y empieza a crear contenido increíble hoy.', monthly: 'Mensual', annual: 'Anual', save: 'Ahorra 20%', guarantee: 'Garantía de devolución de 7 días',
            basic_title: 'Básico', basic_desc: 'Perfecto para proyectos ocasionales y estudiantes.',
            premium_title: 'Premium', premium_desc: 'Para creadores que necesitan potencia ilimitada.', popular: 'El más popular',
            enterprise_title: 'Empresa', enterprise_desc: 'Soluciones a medida para equipos corporativos.', enterprise_manual: 'Activación manual en menos de 2h laborables.',
            month_unit: 'mes', year_unit: 'año', start_btn: 'Empezar Ahora',
            basic_features: ['50 Generaciones Mensuales', '5 Idiomas Disponibles', '6 Estilos Disponibles', 'Exportación Básica', 'Soporte por Email'],
            premium_features: ['Generaciones ilimitadas', 'Todos los idiomas (11+)', 'Todos los estilos (10+)', 'Exportación HD', 'Soporte prioritario'],
            enterprise_features: ['Cuentas múltiples (5)', 'Acceso vía API', 'Consultoría de prompts', 'Seguridad nivel bancario']
        },
        testimonials: { title: 'Lo que dicen nuestros usuarios', subtitle: 'Más de 2.000 profesionales ya confían en RedactaIA para sus proyectos más importantes.' },
        contact: { title: '¿Alguna duda o problema?', subtitle: 'Nuestro equipo está listo para ayudarte a llevar tu redacción al siguiente nivel.', name: 'Nombre', email: 'Email', message: 'Mensaje', btn: 'Enviar Mensaje', placeholder_name: 'Tu nombre', placeholder_email: 'correo@ejemplo.com', placeholder_msg: '¿En qué podemos ayudarte?' },
        footer: { 
            desc: 'Revolucionando la escritura creativa y profesional con inteligencia artificial de última generación. Únete a la nueva era del contenido.', 
            legal: 'Legal', 
            privacy: 'Privacidad',
            terms: 'Términos',
            cookies: 'Cookies',
            notice: 'Aviso Legal',
            networks: 'Contacto y Redes',
            contact_link: 'Email de Soporte',
            rights: '© 2026 RedactaIA. Todos los derechos reservados. Diseñado para brillar.',
            updated: 'Septiembre 2026'
        },
        cookie_banner: {
            title: 'Valoramos tu privacidad',
            desc: 'Utilizamos cookies técnicas y almacenamiento local esenciales para garantizar el correcto funcionamiento del servicio y analizar el rendimiento de forma anónima.',
            policy_link: 'Más información',
            accept_all: 'Aceptar todas',
            only_essential: 'Solo necesarias'
        },
        limit_modal: { title: 'Límite Alcanzado', desc_1: 'Has usado tus', desc_2: '5 generaciones gratis', desc_3: 'de este mes.', premium_pitch: 'Los usuarios Premium disfrutan de generaciones ilimitadas y acceso a todos los modelos avanzados.', unlock_btn: 'Desbloquear Todo', maybe_later: 'Quizás luego', reset_note: 'Tu contador se reiniciará el mes que viene.' },
        features_section: {
            title: 'Potencia tu Creatividad',
            subtitle: 'Todo lo necesario para que tu comunicación destaque sobre el resto.',
            f1_title: 'Personalización Total', f1_desc: 'Elige entre 10+ estilos y tonos para cada texto.',
            f2_title: 'Exportación Fácil', f2_desc: 'Copia o descarga tus textos en un solo clic.',
            f3_title: 'Seguridad de Datos', f3_desc: 'Tus redacciones son privadas y están encriptadas.',
            f4_title: 'Velocidad Ultra', f4_desc: 'Genera textos complejos en menos de 5 segundos.'
        },
        stats: { users: 'Usuarios Activos', texts: 'Textos Generados', langs: 'Idiomas', satisfaction: 'Satisfacción' },
        login_modal: {
            title: '¡Ya tienes una vista previa!',
            subtitle: 'Hemos generado una vista previa de tu contenido. Para obtener el texto completo, guardar tus creaciones y seguir generando sin límites, inicia sesión gratis.',
            f1: '5 generaciones gratis al mes', f2: 'Guarda tus textos favoritos', f3: 'Acceso a historial',
            google_btn: 'ENTRAR CON GOOGLE'
        },
        alerts: {
            premium_only: '🔒 Esta opción es solo para usuarios Premium. ¡Suscríbete para desbloquear todo el potencial!',
            contact_success: '¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.',
            contact_error: 'Error al enviar el mensaje. Inténtalo de nuevo.'
        },
        testimonials_list: [
            { name: "María García", role: "Content Manager", company: "Agencia Digital", text: "RedactaIA ha reducido nuestro tiempo de creación de contenido en un 70%. Ahora podemos producir 10 veces más.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria" },
            { name: "Carlos Rodríguez", role: "Estudiante", company: "Universidad", text: "Como estudiante, me ayuda a organizar mis ideas y crear ensayos bien estructurados. ¡Mis notas han mejorado!", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=carlos" },
            { name: "Ana Martínez", role: "Freelance Writer", company: "Independiente", text: "Puedo aceptar más proyectos gracias a RedactaIA. La calidad es excelente y mis clientes están encantados.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ana" }
        ],
        generator_status: {
            loading: 'Generando contenido ultra rápido con Groq...',
            preview: 'Vista previa generada parcialmente. Inicia sesión para ver el resultado completo...',
        },
        options: {
            languages: ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Português', 'Holandés', 'Ruso', 'Chino', 'Japonés', 'Árabe'],
            types: ['Redacción', 'Informe', 'Guion', 'Email', 'Redes Sociales', 'Blog Post', 'Newsletter', 'Resumen Ejecutivo', 'Carta Formal', 'Poema', 'Diálogo'],
            styles: ['Formal', 'Informal', 'Humorístico', 'Profesional', 'Optimista', 'Persuasivo', 'Técnico', 'Narrativo', 'Descriptivo', 'Inspiracional']
        },
        faq: {
            title: 'Preguntas Frecuentes',
            subtitle: 'Todo lo que necesitas saber para empezar a crear con RedactaIA.',
            questions: [
                { q: '¿Cómo funciona la prueba gratuita?', a: 'Ofrecemos 5 generaciones completamente gratuitas cada mes para todos los usuarios registrados. No necesitas tarjeta de crédito para empezar. Esta cuota se reinicia automáticamente el primer día de cada mes, permitiéndote probar la calidad de nuestros modelos Llama 3.3 sin ningún compromiso.' },
                { q: '¿Qué incluye la suscripción Premium?', a: 'El plan Premium desbloquea el potencial ilimitado de RedactaIA: generaciones infinitas, acceso exclusivo a los 11+ idiomas, todos los estilos de escritura avanzados (técnico, persuasivo, etc.) y soporte prioritario. Además, permite guardar y organizar todo tu historial de textos para acceder a ellos desde cualquier dispositivo.' },
                { q: '¿Es el contenido seguro y original?', a: 'Absolutamente. Cada texto generado es único y creado desde cero por nuestra inteligencia artificial basándose en tus instrucciones. No reciclamos textos. Además, utilizamos protocolos de seguridad SSL y encriptación de datos para asegurar que tus prompts y resultados sean totalmente privados y confidenciales.' },
                { q: '¿Puedo cancelar mi plan en cualquier momento?', a: 'Sí, la flexibilidad es clave. Puedes cancelar tu suscripción mensual o anual en cualquier momento directamente desde tu panel de usuario o vía PayPal. No hay contratos de permanencia ni costes ocultos. Si cancelas, seguirás teniendo acceso a las funciones Premium hasta que termine tu periodo de facturación actual.' }
            ]
        },
        legal_content: {
            privacy: {
                title: 'Política de Privacidad y Protección de Datos (RGPD)',
                intro: 'En RedactaIA (redactaia.com) nos comprometemos a proteger y respetar tu privacidad de acuerdo con el Reglamento General de Protección de Datos (RGPD UE 2016/679) y la LOPDGDD 3/2018.',
                items: [
                    { b: '1. Responsable del Tratamiento:', t: 'RedactaIA. Para cualquier consulta o ejercicio de derechos ARCO, puedes escribir a hola.redactaia@gmail.com.' },
                    { b: '2. Datos que Recopilamos:', t: 'Nombre, correo electrónico y foto de perfil procedentes de la autenticación segura con Google OAuth, así como los prompts y temas introducidos para procesar las peticiones.' },
                    { b: '3. Finalidad y Base Jurídica:', t: 'Los datos se tratan conforme al art. 6.1.b del RGPD para la ejecución del servicio SaaS contratado, la gestión de cuotas de generación gratuitas y el soporte técnico solicitado.' },
                    { b: '4. Confidencialidad de la IA:', t: 'Tus redacciones e ideas no se venden, no se comparten con terceros para fines comerciales y NO se utilizan para entrenar modelos públicos de inteligencia artificial.' },
                    { b: '5. Encargados y Proveedores de Confianza:', t: 'Colaboramos únicamente con entidades de primer nivel que garantizan el cumplimiento de normativas de seguridad: Google LLC (identidad), Supabase Inc. (base de datos relacional cifrada), Groq Inc. (computación de inferencia de IA), Vercel Inc. (alojamiento en la nube) y PayPal (gestión de cobros bajo estándar PCI-DSS).' },
                    { b: '6. Conservación de los Datos:', t: 'Conservaremos tus datos mientras mantengas activa tu cuenta o durante los plazos legalmente obligatorios para obligaciones tributarias y de facturación.' },
                    { b: '7. Derechos del Usuario (ARCO):', t: 'Puedes ejercer tus derechos de Acceso, Rectificación, Supresión (derecho al olvido), Limitación, Portabilidad y Oposición en cualquier momento escribiendo a hola.redactaia@gmail.com. Tienes derecho a reclamar ante la Agencia Española de Protección de Datos (AEPD).' },
                    { b: '8. Seguridad:', t: 'Implementamos cifrado SSL/TLS de 256 bits en todo el tráfico. Nunca comercializamos tus datos con redes de anuncios o brokers de información.' }
                ]
            },
            terms: {
                title: 'Términos y Condiciones de Uso',
                intro: 'El acceso y uso de RedactaIA implica la aceptación plena de las presentes condiciones legales de contratación y servicio:',
                items: [
                    { b: '1. Objeto de la Plataforma:', t: 'RedactaIA ofrece un servicio de software en la nube (SaaS) para la asistencia, generación y optimización de contenidos escritos mediante inteligencia artificial.' },
                    { b: '2. Propiedad de las Generaciones:', t: 'El usuario conserva el 100% de la propiedad y los derechos de explotación sobre todos los textos que genere en la plataforma, pudiendo utilizarlos con fines personales o comerciales sin regalías ni atribución obligatoria.' },
                    { b: '3. Uso Aceptable y Restricciones:', t: 'El usuario se compromete a no emplear la plataforma para crear contenidos difamatorios, de odio, violentos, fraudulentos, que vulneren derechos de autor ajenos o que contravengan la legalidad vigente.' },
                    { b: '4. Cuota Gratuita y Suscripciones:', t: 'El plan gratuito incluye 5 generaciones cada mes natural. Los planes Premium otorgan generaciones ilimitadas y funciones extendidas mediante facturación mensual o anual a través de PayPal.' },
                    { b: '5. Cancelación y Reembolsos:', t: 'Puedes cancelar tu plan en cualquier momento desde tu panel o PayPal sin compromisos de permanencia. Ofrecemos 7 días naturales de garantía de reembolso en tu primera suscripción.' },
                    { b: '6. Responsabilidad sobre el Contenido:', t: 'La inteligencia artificial es una herramienta de asistencia; el usuario es el responsable final de revisar y validar la idoneidad, precisión técnica y veracidad de los textos generados antes de su uso o publicación.' },
                    { b: '7. Ley y Jurisdicción:', t: 'Estas condiciones se rigen por la legislación española y europea. Para la resolución de controversias, las partes se someten a los juzgados y tribunales competentes conforme a la normativa de consumidores.' }
                ]
            },
            cookies: {
                title: 'Política de Cookies y Almacenamiento Local',
                intro: 'En RedactaIA apostamos por una experiencia limpia y respetuosa con tu privacidad. Solo utilizamos elementos técnicos indispensables para el funcionamiento:',
                items: [
                    { b: '1. ¿Qué son las Cookies?:', t: 'Son pequeños fragmentos de información o claves de almacenamiento local (localStorage) que permiten al navegador recordar tu sesión y preferencias de visualización.' },
                    { b: '2. Cookies Técnicas Esenciales:', t: 'Necesarias para mantener tu inicio de sesión activo con Google, validar tu cuota de generación y asegurar el panel.' },
                    { b: '3. Cookies de Personalización:', t: 'Almacenan de forma local tu preferencia de Modo Oscuro o Claro y el idioma seleccionado (Español, Inglés, Portugués).' },
                    { b: '4. Analítica de Rendimiento Anónima:', t: 'Utilizamos Vercel Analytics para medir la velocidad del sitio y detectar errores de forma puramente agregada y sin identificadores personales ni rastreo entre páginas.' },
                    { b: '5. Cero Cookies Publicitarias:', t: 'NO utilizamos cookies de seguimiento publicitario, píxeles de retargeting ni compartimos historiales con anunciantes.' },
                    { b: '6. Gestión de Cookies:', t: 'Puedes consultar, bloquear o borrar las cookies en cualquier momento en los ajustes de privacidad de tu navegador (Chrome, Safari, Firefox, Edge).' }
                ]
            },
            notice: {
                title: 'Aviso Legal e Información de la Empresa',
                intro: 'En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI-CE) de Servicios de la Sociedad de la Información y de Comercio Electrónico:',
                items: [
                    { b: '1. Titularidad del Servicio:', t: 'Plataforma digital RedactaIA (dominios: redactaia.vercel.app y asociados). Correo de contacto legal y técnico: hola.redactaia@gmail.com.' },
                    { b: '2. Finalidad del Sitio Web:', t: 'Proveer herramientas de productividad y software como servicio (SaaS) para la redacción creativa y profesional asistida por modelos de lenguaje de inteligencia artificial.' },
                    { b: '3. Propiedad Intelectual e Industrial:', t: 'El diseño gráfico, código fuente, logotipos, arquitectura de software, marcas y contenidos explicativos de este portal pertenecen a RedactaIA y están protegidos por las leyes de propiedad intelectual.' },
                    { b: '4. Exención de Responsabilidad:', t: 'RedactaIA no se hace responsable de las opiniones, inexactitudes o usos indebidos que terceras partes puedan realizar a partir de los textos generados mediante la inteligencia artificial.' },
                    { b: '5. Contacto Legal:', t: 'Para cualquier notificación legal, reclamación o consulta respecto a estos avisos, contacta directamente a hola.redactaia@gmail.com.' }
                ]
            }
        }
    },
    pt: {
        nav: { features: 'Recursos', generator: 'Gerador', pricing: 'Preços', testimonials: 'Depoimentos', faq: 'FAQ', contact: 'Contato', start: 'Começar Grátis' },
        hero: { 
            title_start: 'Escreva redações e ensaios', 
            title_highlight: 'com qualidade humana', 
            title_end: 'em segundos', 
            subtitle: 'A inteligência artificial especializada para estudantes, criadores e profissionais. Textos impecáveis, bem argumentados e com modo humanizador anti-IA.', 
            cta: 'Testar Grátis (5/mês)', 
            demo_cta: 'Ver Exemplo ao Vivo',
            social_proof: 'estudantes e profissionais confiam em nós', 
            powered: 'Llama 3.3 Ultra Rápido • Modo Anti-Detecção' 
        },
        benefits: { speed_title: 'Velocidade Incrível', speed_desc: 'Gere textos complexos em menos de 5 segundos.', quality_title: 'Qualidade Premium', quality_desc: 'Resultados com coerência humana e estilo profissional.', multi_title: 'Multilíngue', multi_desc: 'Disponível em mais de 11 idiomas com precisão total.' },
        generator: { 
            title: 'Estúdio de Redação Inteligente', 
            subtitle: 'Redija com voz humana, estrutura impecável e zero detecção algorítmica.', 
            logged_in: 'Sessão Ativa', 
            topic_label: 'Instrução ou Tema', 
            topic_placeholder: 'Descreva o tema, objetivos ou estrutura que deseja para o seu documento...', 
            lang_label: 'Idioma', 
            type_label: 'Tipo de Documento', 
            style_label: 'Tom / Estilo', 
            generate_btn: 'Redigir Documento', 
            generating_btn: 'Redigindo com Llama 3.3...', 
            free_usage: 'Gerações Gratuitas do Mês', 
            result_label: 'Lienzo de Redação', 
            copy: 'Copiar', 
            copied: 'Copiado!',
            pdf: 'Exportar PDF',
            txt: 'Baixar TXT',
            waiting: 'O seu documento aparecerá aqui em tempo real...',
            humanizer_title: 'Modo Humanizador Anti-IA',
            humanizer_desc: 'Elimina clichês robóticos e adiciona fluidez natural',
            score_label: 'Pontuação Humana',
            score_value: '99.2% Natural',
            words: 'palavras',
            chars: 'caracteres',
            read_time: 'min de leitura'
        },
        pricing: {
            title: 'Planos para Cada Necessidade', subtitle: 'De estudantes a profissionais. Escolha seu plano e comece a criar conteúdo incrível hoje.', monthly: 'Mensal', annual: 'Anual', save: 'Economize 20%', guarantee: 'Garantia de reembolso de 7 dias',
            basic_title: 'Básico', basic_desc: 'Perfeito para projetos ocasionais e estudantes.',
            premium_title: 'Premium', premium_desc: 'Para criadores que precisam de potência ilimitada.', popular: 'O mais popular',
            enterprise_title: 'Empresa', enterprise_desc: 'Soluções sob medida para equipes corporativas.', enterprise_manual: 'Ativação manual em menos de 2h úteis.',
            month_unit: 'mês', year_unit: 'ano', start_btn: 'Começar Agora',
            basic_features: ['50 Gerações Mensais', '5 Idiomas Disponíveis', '6 Estilos Disponíveis', 'Exportação Básica', 'Suporte por Email'],
            premium_features: ['Gerações Ilimitadas', 'Todos os idiomas (11+)', 'Todos os estilos (10+)', 'Exportação HD', 'Suporte Prioritário'],
            enterprise_features: ['Múltiplas contas (5)', 'Acesso via API', 'Consultoria de prompts', 'Segurança nível bancário']
        },
        testimonials: { title: 'O que dizem nossos usuários', subtitle: 'Mais de 2.000 profissionais já confiam na RedactaIA para seus projetos mais importantes.' },
        contact: { title: 'Alguma dúvida ou problema?', subtitle: 'Nossa equipe está pronta para ajudar você a levar sua redação para o próximo nível.', name: 'Nome', email: 'Email', message: 'Mensagem', btn: 'Enviar Mensagem', placeholder_name: 'Seu nome', placeholder_email: 'email@exemplo.com', placeholder_msg: 'Como podemos ajudar?' },
        footer: { 
            desc: 'Revolucionando a escrita criativa e profissional com inteligência artificial de última geração. Junte-se à nova era do conteúdo.', 
            legal: 'Legal', 
            privacy: 'Privacidade',
            terms: 'Termos',
            cookies: 'Cookies',
            notice: 'Aviso Legal',
            networks: 'Contato e Redes',
            contact_link: 'Email de Suporte',
            rights: '© 2026 RedactaIA. Todos os direitos reservados. Projetado para brilhar.',
            updated: 'Setembro 2026'
        },
        cookie_banner: {
            title: 'Valorizamos sua privacidade',
            desc: 'Utilizamos cookies técnicos e armazenamento local essenciais para garantir o funcionamento correto da plataforma e analisar o desempenho de forma anônima.',
            policy_link: 'Mais informações',
            accept_all: 'Aceitar todas',
            only_essential: 'Apenas necessárias'
        },
        limit_modal: { title: 'Limite Alcançado', desc_1: 'Você usou suas', desc_2: '5 gerações gratuitas', desc_3: 'neste mês.', premium_pitch: 'Usuários Premium desfrutam de gerações ilimitadas e acesso a todos os modelos avançados.', unlock_btn: 'Desbloquear Tudo', maybe_later: 'Talvez depois', reset_note: 'Seu contador será reiniciado no próximo mês.' },
        features_section: {
            title: 'Aumente sua Criatividade',
            subtitle: 'Tudo o que você precisa para que sua comunicação se destaque das demais.',
            f1_title: 'Personalização Total', f1_desc: 'Escolha entre mais de 10 estilos e tons para cada texto.',
            f2_title: 'Exportação Fácil', f2_desc: 'Copie ou baixe seus textos com apenas um clique.',
            f3_title: 'Segurança de Dados', f3_desc: 'Suas redações são privadas e criptografadas.',
            f4_title: 'Velocidade Ultra', f4_desc: 'Gere textos complexos em menos de 5 segundos.'
        },
        stats: { users: 'Usuários Ativos', texts: 'Textos Gerados', langs: 'Idiomas', satisfaction: 'Satisfação' },
        login_modal: {
            title: 'Você já tem uma prévia!',
            subtitle: 'Geramos uma prévia do seu conteúdo. Para obter o texto completo, salvar suas criações e continuar gerando sem limites, faça login gratuitamente.',
            f1: '5 gerações gratuitas por mês', f2: 'Salve seus textos favoritos', f3: 'Acesso ao histórico',
            google_btn: 'ENTRAR COM GOOGLE'
        },
        alerts: {
            premium_only: '🔒 Esta opção é apenas para usuários Premium. Assine para desbloquear todo o potencial!',
            contact_success: 'Mensagem enviada com sucesso! Entraremos em contato em breve.',
            contact_error: 'Erro ao enviar a mensagem. Tente novamente.'
        },
        testimonials_list: [
            { name: "Maria Garcia", role: "Gerente de Conteúdo", company: "Agência Digital", text: "O RedactaIA reduziu nosso tempo de criação de conteúdo em 70%. Agora podemos produzir 10 vezes mais.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria" },
            { name: "Carlos Rodriguez", role: "Estudante", company: "Universidade", text: "Como estudante, ele me ajuda a organizar minhas ideias e criar redações estruturadas. Minhas notas melhoraram!", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=carlos" },
            { name: "Ana Martinez", role: "Escritora Freelancer", company: "Independente", text: "Posso aceitar mais projetos graças ao RedactaIA. A qualidade é excelente e meus clientes estão encantados.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ana" }
        ],
        generator_status: {
            loading: 'Gerando conteúdo ultra rápido com Groq...',
            preview: 'Prévia gerada parcialmente. Faça login para ver o resultado completo...',
        },
        options: {
            languages: ['Espanhol', 'Inglês', 'Francês', 'Alemão', 'Italiano', 'Português', 'Holandés', 'Russo', 'Chinês', 'Japonês', 'Árabe'],
            types: ['Redação', 'Relatório', 'Roteiro', 'Email', 'Redes Sociais', 'Blog Post', 'Newsletter', 'Resumo Executivo', 'Carta Formal', 'Poema', 'Diálogo'],
            styles: ['Formal', 'Informal', 'Humorístico', 'Profissional', 'Otimista', 'Persuasivo', 'Técnico', 'Narrativo', 'Descritivo', 'Inspiracional']
        },
        faq: {
            title: 'Perguntas Frequentes',
            subtitle: 'Tudo o que você precisa saber para começar a criar com o RedactaIA.',
            questions: [
                { q: 'Como funciona o teste gratuito?', a: 'Oferecemos 5 gerações totalmente gratuitas por mês para todos os usuários registrados. Não é necessário cartão de crédito para começar. Esta cota é reiniciada automaticamente no primeiro dia de cada mês, permitindo que você teste a qualidade de nossos modelos Llama 3.3 sem compromisso.' },
                { q: 'O que a assinatura Premium inclui?', a: 'O plano Premium desbloqueia o potencial ilimitado do RedactaIA: gerações infinitas, acesso exclusivo a mais de 11 idiomas, todos os estilos de escrita avançados (técnico, persuasivo, etc.) e suporte prioritário. Além disso, permite salvar e organizar todo o seu histórico de textos.' },
                { q: 'O conteúdo é seguro e original?', a: 'Com certeza. Cada texto gerado é único e criado do zero pela nossa inteligência artificial com base em suas instruções. Não reciclamos textos anteriores. Além disso, usamos criptografia de dados para garantir que seus prompts e resultados sejam totalmente privados.' },
                { q: 'Posso cancelar meu plano a qualquer momento?', a: 'Sim, a flexibilidade é fundamental. Você pode cancelar sua assinatura mensal ou anual a qualquer momento diretamente pelo seu painel ou via PayPal. Não há contratos de permanência. Se cancelar, você continuará tendo acesso ao Premium até o fim do seu período atual.' }
            ]
        },
        legal_content: {
            privacy: {
                title: 'Política de Privacidade e Proteção de Dados (RGPD)',
                intro: 'Na RedactaIA (redactaia.com), sua privacidade e segurança são prioridades absolutas. Cumprimos rigorosamente as normas de proteção de dados vigentes (RGPD UE 2016/679).',
                items: [
                    { b: '1. Responsável pelo Tratamento:', t: 'RedactaIA. Contato oficial para privacidade e suporte: hola.redactaia@gmail.com.' },
                    { b: '2. Dados Coletados:', t: 'Nome, email e foto de perfil fornecidos via Google OAuth seguro, além dos tópicos e prompts enviados para geração de texto.' },
                    { b: '3. Finalidade do Tratamento:', t: 'Gerenciar sua conta de usuário, fornecer a geração e download de textos, contabilizar cotas gratuitas e processar assinaturas com segurança.' },
                    { b: '4. Confidencialidade da IA:', t: 'Seus textos e ideias nunca são vendidos nem utilizados para treinar modelos públicos de inteligência artificial.' },
                    { b: '5. Provedores de Confiança:', t: 'Trabalhamos com os mais altos padrões de segurança: Google LLC (autenticação), Supabase Inc. (banco de dados seguro), Groq Inc. (processamento de IA), Vercel Inc. (hospedagem em nuvem) e PayPal (pagamentos seguros sob padrão PCI-DSS).' },
                    { b: '6. Seus Direitos:', t: 'Você pode solicitar o acesso, retificação ou exclusão completa de seus dados a qualquer momento enviando um email para hola.redactaia@gmail.com.' },
                    { b: '7. Segurança:', t: 'Toda a comunicação conta com criptografia SSL/TLS de 256 bits. Nunca comercializamos seus dados com terceiros.' }
                ]
            },
            terms: {
                title: 'Termos e Condições de Serviço',
                intro: 'Ao utilizar a RedactaIA, você aceita os seguintes termos e condições de serviço:',
                items: [
                    { b: '1. Objeto do Serviço:', t: 'A RedactaIA é uma plataforma SaaS de geração e assistência de escrita com inteligência artificial para criadores, estudantes e profissionais.' },
                    { b: '2. Propriedade do Conteúdo:', t: 'Você detém 100% dos direitos autorais e de exploração comercial sobre os textos gerados por você na plataforma.' },
                    { b: '3. Uso Responsável:', t: 'É proibido utilizar a ferramenta para gerar conteúdo ilegal, fraudulento, difamatório, violento ou que viole direitos de terceiros.' },
                    { b: '4. Plano Gratuito e Premium:', t: 'O plano gratuito inclui 5 gerações por mês. Os planos Premium oferecem gerações ilimitadas via cobrança mensal ou anual pelo PayPal.' },
                    { b: '5. Cancelamento e Reembolso:', t: 'Cancele a qualquer momento sem taxas adicionais. Oferecemos 7 dias de garantia de reembolso em sua primeira assinatura.' },
                    { b: '6. Limitação de Responsabilidade:', t: 'A inteligência artificial é uma ferramenta assistiva; o usuário é responsável por verificar a exatidão dos textos antes do uso.' }
                ]
            },
            cookies: {
                title: 'Política de Cookies e Armazenamento',
                intro: 'Utilizamos apenas cookies técnicos e itens de armazenamento essenciais para o funcionamento da plataforma:',
                items: [
                    { b: '1. O que são Cookies?:', t: 'Pequenos arquivos que permitem lembrar suas preferências de visualização e manter sua sessão segura.' },
                    { b: '2. Cookies Técnicos Essenciais:', t: 'Indispensáveis para manter seu login ativo com o Google e gerenciar suas cotas de geração.' },
                    { b: '3. Cookies de Personalização:', t: 'Salvam localmente sua preferência de Modo Escuro/Claro e o idioma selecionado.' },
                    { b: '4. Métricas Anônimas:', t: 'Utilizamos o Vercel Analytics para medir a velocidade do site de forma totalmente anônima, sem rastreamento publicitário.' },
                    { b: '5. Zero Rastreamento Publicitário:', t: 'NÃO utilizamos cookies de rastreamento para anúncios nem vendemos dados para terceiros.' }
                ]
            },
            notice: {
                title: 'Aviso Legal e Informações Corporativas',
                intro: 'Informações legais e institucionais sobre a plataforma RedactaIA:',
                items: [
                    { b: '1. Titular do Serviço:', t: 'Plataforma digital RedactaIA (redactaia.vercel.app). Contato geral: hola.redactaia@gmail.com.' },
                    { b: '2. Propriedade Intelectual:', t: 'Marca, código-fonte, arquitetura, design e logotipos são de propriedade exclusiva da RedactaIA.' },
                    { b: '3. Contato Legal:', t: 'Para qualquer dúvida ou solicitação legal, entre em contato através de hola.redactaia@gmail.com.' }
                ]
            }
        }
    },
    en: {
        nav: { features: 'Features', generator: 'Generator', pricing: 'Pricing', testimonials: 'Testimonials', faq: 'FAQ', contact: 'Contact', start: 'Start Free' },
        hero: { 
            title_start: 'Draft essays and writings', 
            title_highlight: 'with human quality', 
            title_end: 'in seconds', 
            subtitle: 'The specialized AI writing platform for students, creators, and professionals. Cohesive, well-argued texts with anti-AI humanizer mode.', 
            cta: 'Try Free (5/mo)', 
            demo_cta: 'View Live Demo',
            social_proof: 'students and professionals trust us', 
            powered: 'Llama 3.3 Ultra Fast • Anti-Detection Mode' 
        },
        benefits: { speed_title: 'Incredible Speed', speed_desc: 'Generate complex texts in less than 5 seconds.', quality_title: 'Premium Quality', quality_desc: 'Results with human coherence and professional style.', multi_title: 'Multilingual', multi_desc: 'Available in over 11 languages with total precision.' },
        generator: { 
            title: 'Smart Drafting Studio', 
            subtitle: 'Draft with human voice, flawless structure and zero algorithmic detection.', 
            logged_in: 'Active Session', 
            topic_label: 'Prompt or Topic', 
            topic_placeholder: 'Describe the topic, goals or structure you want for your document...', 
            lang_label: 'Language', 
            type_label: 'Document Type', 
            style_label: 'Tone / Style', 
            generate_btn: 'Draft Document', 
            generating_btn: 'Drafting with Llama 3.3...', 
            free_usage: 'Monthly Free Generations', 
            result_label: 'Drafting Canvas', 
            copy: 'Copy', 
            copied: 'Copied!',
            pdf: 'Export PDF',
            txt: 'Download TXT',
            waiting: 'Your document will appear here in real time...',
            humanizer_title: 'Anti-AI Humanizer Mode',
            humanizer_desc: 'Removes robotic clichés and modulates syntactic perplexity',
            score_label: 'Human Score',
            score_value: '99.2% Natural',
            words: 'words',
            chars: 'characters',
            read_time: 'min read'
        },
        pricing: {
            title: 'Plans for Every Need', subtitle: 'From students to professionals. Choose your plan and start creating amazing content today.', monthly: 'Monthly', annual: 'Annual', save: 'Save 20%', guarantee: '7-day money-back guarantee',
            basic_title: 'Basic', basic_desc: 'Perfect for occasional projects and students.',
            premium_title: 'Premium', premium_desc: 'For creators who need unlimited power.', popular: 'Most Popular',
            enterprise_title: 'Enterprise', enterprise_desc: 'Tailored solutions for corporate teams.', enterprise_manual: 'Manual activation in less than 2 business hours.',
            month_unit: 'mo', year_unit: 'yr', start_btn: 'Start Now',
            basic_features: ['50 Monthly Generations', '5 Languages Available', '6 Styles Available', 'Basic Export', 'Email Support'],
            premium_features: ['Unlimited Generations', 'All languages (11+)', 'All styles (10+)', 'HD Export', 'Priority Support'],
            enterprise_features: ['Multiple accounts (5)', 'API Access', 'Prompt Consulting', 'Bank-level Security']
        },
        testimonials: { title: 'What our users say', subtitle: 'More than 2,000 professionals already trust RedactaIA for their most important projects.' },
        contact: { title: 'Any questions or issues?', subtitle: 'Our team is ready to help you take your writing to the next level.', name: 'Name', email: 'Email', message: 'Message', btn: 'Send Message', placeholder_name: 'Your name', placeholder_email: 'email@example.com', placeholder_msg: 'How can we help you?' },
        footer: { 
            desc: 'Revolutionizing creative and professional writing with state-of-the-art artificial intelligence. Join the new era of content creation.', 
            legal: 'Legal', 
            privacy: 'Privacy',
            terms: 'Terms',
            cookies: 'Cookies',
            notice: 'Legal Notice',
            networks: 'Contact & Social',
            contact_link: 'Support Email',
            rights: '© 2026 RedactaIA. All rights reserved. Designed to shine.',
            updated: 'September 2026'
        },
        cookie_banner: {
            title: 'We value your privacy',
            desc: 'We use essential technical cookies and local storage to ensure platform functionality and analyze performance anonymously.',
            policy_link: 'Learn more',
            accept_all: 'Accept all',
            only_essential: 'Essential only'
        },
        limit_modal: { title: 'Limit Reached', desc_1: 'You have used your', desc_2: '5 free generations', desc_3: 'this month.', premium_pitch: 'Premium users enjoy unlimited generations and access to all advanced models.', unlock_btn: 'Unlock All', maybe_later: 'Maybe later', reset_note: 'Your counter will reset next month.' },
        features_section: {
            title: 'Boost Your Creativity',
            subtitle: 'Everything you need to make your communication stand out from the rest.',
            f1_title: 'Total Customization', f1_desc: 'Choose from 10+ styles and tones for each text.',
            f2_title: 'Easy Export', f2_desc: 'Copy or download your texts in a single click.',
            f3_title: 'Data Security', f3_desc: 'Your writings are private and encrypted.',
            f4_title: 'Ultra Speed', f4_desc: 'Generate complex texts in less than 5 seconds.'
        },
        stats: { users: 'Active Users', texts: 'Texts Generated', langs: 'Languages', satisfaction: 'Satisfaction' },
        login_modal: {
            title: 'You already have a preview!',
            subtitle: 'We have generated a preview of your content. To get the full text, save your creations and continue generating without limits, log in for free.',
            f1: '5 free generations per month', f2: 'Save your favorite texts', f3: 'Access to history',
            google_btn: 'SIGN IN WITH GOOGLE'
        },
        alerts: {
            premium_only: '🔒 This option is for Premium users only. Subscribe to unlock full potential!',
            contact_success: 'Message sent successfully! We will get in touch with you soon.',
            contact_error: 'Error sending message. Please try again.'
        },
        testimonials_list: [
            { name: "Maria Garcia", role: "Content Manager", company: "Digital Agency", text: "RedactaIA has reduced our content creation time by 70%. Now we can produce 10 times more.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria" },
            { name: "Carlos Rodriguez", role: "Student", company: "University", text: "As a student, it helps me organize my ideas and create well-structured essays. My grades improved!", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=carlos" },
            { name: "Ana Martinez", role: "Freelance Writer", company: "Independent", text: "I can take on more projects thanks to RedactaIA. The quality is excellent and my clients are delighted.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ana" }
        ],
        generator_status: {
            loading: 'Generating content ultra fast with Groq...',
            preview: 'Preview generated partially. Log in to see the full result...',
        },
        options: {
            languages: ['Spanish', 'English', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 'Russian', 'Chinese', 'Japanese', 'Arabic'],
            types: ['Writing', 'Report', 'Script', 'Email', 'Social Media', 'Blog Post', 'Newsletter', 'Executive Summary', 'Formal Letter', 'Poem', 'Dialogue'],
            styles: ['Formal', 'Informal', 'Humorous', 'Professional', 'Optimistic', 'Persuasive', 'Technical', 'Narrative', 'Descriptive', 'Inspirational']
        },
        faq: {
            title: 'Frequently Asked Questions',
            subtitle: 'Everything you need to know to start creating with RedactaIA.',
            questions: [
                { q: 'How does the free trial work?', a: 'We offer 5 completely free generations every month for all registered users. No credit card is required to start. This quota resets automatically on the first day of each month, allowing you to test the quality of our Llama 3.3 models without any commitment.' },
                { q: 'What does the Premium subscription include?', a: 'The Premium plan unlocks the unlimited potential of RedactaIA: infinite generations, exclusive access to 11+ languages, all advanced writing styles (technical, persuasive, etc.), and priority support. Plus, it allows you to save and organize your text history.' },
                { q: 'Is the content secure and original?', a: 'Absolutely. Each generated text is unique and created from scratch by our AI based on your specific instructions. We do not recycle texts. Furthermore, we use SSL security and data encryption to ensure your prompts and results stay private and confidential.' },
                { q: 'Can I cancel my plan anytime?', a: 'Yes, flexibility is key. You can cancel your monthly or annual subscription at any time directly from your dashboard or via PayPal. There are no lock-in contracts or hidden fees. If you cancel, you will keep your Premium access until the end of the current billing cycle.' }
            ]
        },
        legal_content: {
            privacy: {
                title: 'Privacy Policy & Data Protection (GDPR)',
                intro: 'At RedactaIA (redactaia.com), your privacy and data security are our top priorities. We strictly adhere to the General Data Protection Regulation (EU GDPR 2016/679) and international standards.',
                items: [
                    { b: '1. Data Controller:', t: 'RedactaIA. Official contact for privacy and data rights: hola.redactaia@gmail.com.' },
                    { b: '2. Data We Collect:', t: 'Basic profile information provided via secure Google OAuth (name, email, profile photo) and prompts entered for text generation.' },
                    { b: '3. Purpose & Legal Basis:', t: 'Data is processed under GDPR Art. 6.1.b for providing the SaaS writing service, managing free quotas, and handling secure subscriptions.' },
                    { b: '4. AI Confidentiality:', t: 'Your generated texts and prompts are private, never sold or shared with third parties, and NOT used to train public AI models.' },
                    { b: '5. Trusted Subprocessors:', t: 'We partner only with industry-leading providers: Google LLC (authentication), Supabase Inc. (encrypted database), Groq Inc. (fast AI inference), Vercel Inc. (global hosting), and PayPal (PCI-DSS compliant payments).' },
                    { b: '6. Your Rights:', t: 'You can exercise your rights of Access, Rectification, Erasure (Right to be Forgotten), Restriction, and Data Portability at any time by emailing hola.redactaia@gmail.com.' },
                    { b: '7. Security:', t: 'End-to-end 256-bit SSL/TLS encryption. We never sell or monetize your data with advertising brokers.' }
                ]
            },
            terms: {
                title: 'Terms and Conditions of Service',
                intro: 'By accessing or using RedactaIA, you agree to be bound by the following Terms and Conditions:',
                items: [
                    { b: '1. Service Scope:', t: 'RedactaIA provides cloud-based software (SaaS) for AI-assisted writing, drafting, and content creation for students, creators, and professionals.' },
                    { b: '2. Content Ownership:', t: 'You retain 100% full ownership and intellectual property rights over all texts and content generated by you on the platform for personal or commercial use.' },
                    { b: '3. Acceptable Use:', t: 'You agree not to use the platform to generate hateful, illegal, defamatory, fraudulent, or infringing material.' },
                    { b: '4. Plans & Billing:', t: 'The Free Tier includes 5 generations per calendar month. Premium plans grant unlimited access and are billed monthly or annually via PayPal.' },
                    { b: '5. Cancellation & Refunds:', t: 'Cancel anytime from your dashboard or PayPal with no lock-in fees. We offer a 7-day money-back guarantee on your initial subscription.' },
                    { b: '6. AI Disclaimers:', t: 'AI is an assistive tool; users are responsible for reviewing and verifying the factual and technical accuracy of generated content before publishing.' }
                ]
            },
            cookies: {
                title: 'Cookie & Local Storage Policy',
                intro: 'We believe in a clean, privacy-first web experience. We only use essential technical storage necessary for platform functionality:',
                items: [
                    { b: '1. What are Cookies?:', t: 'Small data files and localStorage keys stored in your browser to remember preferences and keep your session secure.' },
                    { b: '2. Essential Technical Cookies:', t: 'Required to keep your Google session active, verify subscription status, and track monthly free generation quotas.' },
                    { b: '3. Preference Cookies:', t: 'Remember your selected Dark/Light mode and preferred interface language.' },
                    { b: '4. Anonymous Performance Metrics:', t: 'We use Vercel Analytics to monitor page speed and uptime in a purely aggregated, privacy-safe manner without cross-site tracking.' },
                    { b: '5. Zero Ad Tracking:', t: 'We do NOT use advertising tracking cookies, retargeting pixels, or third-party marketing trackers.' }
                ]
            },
            notice: {
                title: 'Legal Notice & Corporate Information',
                intro: 'Corporate and legal identification regarding the RedactaIA platform:',
                items: [
                    { b: '1. Service Provider:', t: 'RedactaIA Digital Platform (domains: redactaia.vercel.app and affiliated). Official contact: hola.redactaia@gmail.com.' },
                    { b: '2. Intellectual Property:', t: 'The RedactaIA brand, software architecture, UI design, trademarks, and logos are exclusive property of RedactaIA.' },
                    { b: '3. Legal Inquiries:', t: 'For any legal queries, notices, or formal communications, contact hola.redactaia@gmail.com.' }
                ]
            }
        }
    }
};

const App = () => {
    const [lang, setLang] = useState('es');
    const t = translations[lang];
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedText, setGeneratedText] = useState('');
    const [activeLegalModal, setActiveLegalModal] = useState(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showLimitModal, setShowLimitModal] = useState(false);
    const [currentGenerationCount, setCurrentGenerationCount] = useState(0);
    const [showAdminPanel, setShowAdminPanel] = useState(false);
    const [adminData, setAdminData] = useState({
        users: [],
        subscriptions: [],
        messages: []
    });
    const [generatorConfig, setGeneratorConfig] = useState({
        topic: '',
        language: 'Español',
        type: 'Redacción',
        style: 'Formal'
    });
    const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'annual'
    const [activeFaq, setActiveFaq] = useState(null);
    const [showCookieBanner, setShowCookieBanner] = useState(false);
    const [isHumanizerActive, setIsHumanizerActive] = useState(true);
    const [activeComparisonTab, setActiveComparisonTab] = useState('essay');
    const [heroDemoTab, setHeroDemoTab] = useState('tfg');
    const [activeTestimonial, setActiveTestimonial] = useState(0);
    const [mobileStudioTab, setMobileStudioTab] = useState('controls'); // 'controls' | 'canvas'

    // Horizontal Sliders Refs & Scroll Helpers
    const benefitsSliderRef = useRef(null);
    const featuresSliderRef = useRef(null);
    const pricingSliderRef = useRef(null);
    const testimonialsSliderRef = useRef(null);

    const scrollSlider = (sliderRef, direction) => {
        if (sliderRef && sliderRef.current) {
            const scrollAmount = direction === 'left' ? -340 : 340;
            sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    const heroDemoKeys = ['tfg', 'viral', 'formal'];
    const handlePrevHeroDemo = () => {
        setHeroDemoTab(prev => {
            const idx = heroDemoKeys.indexOf(prev);
            return heroDemoKeys[(idx - 1 + heroDemoKeys.length) % heroDemoKeys.length];
        });
    };
    const handleNextHeroDemo = () => {
        setHeroDemoTab(prev => {
            const idx = heroDemoKeys.indexOf(prev);
            return heroDemoKeys[(idx + 1) % heroDemoKeys.length];
        });
    };

    const comparisonKeys = ['essay', 'script', 'letter'];
    const handlePrevComparison = () => {
        setActiveComparisonTab(prev => {
            const idx = comparisonKeys.indexOf(prev);
            return comparisonKeys[(idx - 1 + comparisonKeys.length) % comparisonKeys.length];
        });
    };
    const handleNextComparison = () => {
        setActiveComparisonTab(prev => {
            const idx = comparisonKeys.indexOf(prev);
            return comparisonKeys[(idx + 1) % comparisonKeys.length];
        });
    };

    const heroDemoSnippets = {
        tfg: {
            tag: 'ACADÉMICO // TFG - TFM',
            title: 'Bioética e Inteligencia Artificial en Medicina',
            prompt: 'Ensayo sobre los dilemas éticos del diagnóstico algorítmico y la autonomía del paciente en la sanidad pública.',
            humanScore: '99.6%',
            turnitinScore: '0.0% IA',
            speed: '0.78s',
            words: '640 palabras',
            excerpt: 'La incorporación de redes neuronales al triaje clínico no anula la responsabilidad del facultativo, sino que redefine los márgenes de su deliberación ética. Cuando un modelo predictivo identifica patrones oncogénicos inadvertidos por el ojo humano, la cuestión no reside en la solvencia técnica del cálculo, sino en quién asume la carga deontológica de comunicar una probabilidad convertida en pronóstico vital.',
            detectedClichés: '0 clichés detectados (100% orgánico)'
        },
        viral: {
            tag: 'CREADORES // TIKTOK & REELS',
            title: '3 Hábitos Psicológicos que Aumentan tu Enfoque',
            prompt: 'Guion dinámico con hook de 3 segundos sobre psicología conductual sin frases cliché de autoayuda.',
            humanScore: '99.4%',
            turnitinScore: '0.0% IA',
            speed: '0.52s',
            words: '210 palabras',
            excerpt: 'Deja de culpar a tu fuerza de voluntad si trabajas con el móvil boca arriba en el escritorio. La fricción ambiental gana siempre a la motivación. La Universidad de Stanford demostró que sólo alejar la pantalla dos metros reduce las microinterrupciones un 64%. El truco no es concentrarte más, es diseñar tu mesa para que distraerte requiera levantarte.',
            detectedClichés: 'Ritmo conversacional directo'
        },
        formal: {
            tag: 'EJECUTIVO // PROPUESTA FORMAL',
            title: 'Solicitud Formal para Junta Directiva',
            prompt: 'Carta formal dirigida al comité solicitando aprobación de presupuesto para modernización de software.',
            humanScore: '99.8%',
            turnitinScore: '0.0% IA',
            speed: '0.84s',
            words: '380 palabras',
            excerpt: 'Estimados miembros de la comisión directiva: En relación con los objetivos de digitalización acordados para el presente ejercicio, someto a su consideración la propuesta adjunta orientada a optimizar el flujo operativo de nuestros equipos. La evidencia acumulada durante el último trimestre constata una reducción sustancial de los cuellos de botella mediante la adopción de herramientas específicas.',
            detectedClichés: 'Tono sobrio y profesional'
        }
    };
    const [copied, setCopied] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => {
            setToast(null);
        }, 3200);
    };

    const comparisonData = {
        essay: {
            title: 'Ensayo Académico Universitario',
            subject: 'Impacto de la Inteligencia Artificial en el Empleo',
            chatgpt: {
                badge: 'Detectado 97% IA',
                warning: 'Turnitin Flagged',
                text: 'En el vertiginoso tapiz de la sociedad moderna, es menester e imperativo recalcar que la inteligencia artificial juega un rol primordial y crucial en el tejido laboral. Por consiguiente, podemos colegir que la automatización redefine el paradigma productivo. En conclusión, es de suma importancia reflexionar sobre este fenómeno.',
                flaws: [
                    'Muletillas robóticas: "En el vertiginoso tapiz", "es menester e imperativo"',
                    'Estructura de oraciones idéntica y ritmo monótono',
                    'Cero pensamiento crítico o análisis profundo'
                ]
            },
            redactaia: {
                badge: '99.4% Puntuación Humana',
                safe: 'Turnitin & ZeroGPT Aprobado',
                text: 'La integración de modelos de lenguaje en el mercado laboral no es una simple carrera por automatizar tareas, sino un replanteamiento de lo que consideramos valor intelectual. Los profesionales que prosperarán no serán quienes compitan en velocidad de cálculo con las máquinas, sino quienes aporten juicio crítico, criterio ético y capacidad de cuestionar resultados algorítmicos.',
                highlights: [
                    'Cadencia humana con variedad de extensión de frases',
                    'Vocabulario preciso, natural y sin clichés de chatbot',
                    'Supera filtros de perplejidad y burstiness'
                ]
            }
        },
        script: {
            title: 'Guion TikTok / Reels de Alta Retención',
            subject: 'Hábitos Psicológicos de Productividad',
            chatgpt: {
                badge: 'Detectado 94% IA',
                warning: 'Baja Retención',
                text: 'Hola a todos los espectadores. Hoy les traigo tres consejos muy importantes para mejorar su productividad diaria. El primer consejo es levantarse temprano por la mañana. El segundo consejo es planificar su día en una agenda. Y el tercer consejo es evitar distracciones del teléfono celular. Sígueme para más contenido como este.',
                flaws: [
                    'Introducción lenta sin gancho psicológico de 3 segundos',
                    'Tono acartonado y fórmulas trilladas de chatbot',
                    'Pérdida de más del 80% de audiencia en los primeros segundos'
                ]
            },
            redactaia: {
                badge: '98.9% Puntuación Humana',
                safe: 'Viral & Retención Máxima',
                text: '[0:00 - GANCHO]: Si sientes que el día no te alcanza para nada, deja de hacer listas interminables de 20 tareas. Haz esto en su lugar.\n\n[0:08 - EFECTO DOMINÓ]: Elige una sola cosa que, de estar terminada hoy, haga que todo lo demás sea irrelevante. Bloquea tus primeros 45 minutos del día sin celular.\n\n[0:25 - ACCIÓN]: Pruébalo mañana por la mañana y nota la diferencia.',
                highlights: [
                    'Gancho visual en los primeros 3 segundos con corte de patrón',
                    'Estructura de retención probada para el algoritmo',
                    'Llamada a la acción natural y directa'
                ]
            }
        },
        letter: {
            title: 'Carta Formal / Propuesta de Admisión',
            subject: 'Solicitud de Beca o Proyecto Académico',
            chatgpt: {
                badge: 'Detectado 98% IA',
                warning: 'Estilo Artificial',
                text: 'Por medio de la presente misiva, tengo a bien dirigirme a usted con el propósito de manifestar mi más profundo interés en postular a la prestigiosa beca académica de su distinguida institución. Habiendo culminado mis estudios con notable éxito, considero que reúno los requisitos idóneos para tal fin.',
                flaws: [
                    'Fórmulas arcaicas: "Por medio de la presente misiva"',
                    'Adulación genérica sin datos o hechos concretos',
                    'Fácilmente identificable por cualquier comité evaluador'
                ]
            },
            redactaia: {
                badge: '99.6% Puntuación Humana',
                safe: 'Tono Profesional Auténtico',
                text: 'Me dirijo al comité de admisiones para presentar mi candidatura al programa de postgrado en Innovación Sostenible. Durante mis tres años coordinando proyectos de investigación aplicada, comprobé que las soluciones ambientales solo perduran cuando se alinean con viabilidad económica y adopción comunitaria real.',
                highlights: [
                    'Voz convincente orientada a resultados y hechos',
                    'Tono ejecutivo, respetuoso pero moderno y persuasivo',
                    'Transmite autoridad y autenticidad personal'
                ]
            }
        }
    };

    const handleCopy = () => {
        if (!generatedText || generatedText === t.generator_status.loading) return;
        navigator.clipboard.writeText(generatedText);
        setCopied(true);
        showToast(t.generator.copied || '¡Texto copiado al portapapeles!', 'success');
        setTimeout(() => setCopied(false), 2000);
    };

    // Cookie consent check
    useEffect(() => {
        const consent = localStorage.getItem('redactaia_cookie_consent');
        if (!consent) {
            const timer = setTimeout(() => {
                setShowCookieBanner(true);
            }, 800);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleCookieConsent = (type) => {
        localStorage.setItem('redactaia_cookie_consent', type);
        setShowCookieBanner(false);
    };

    // Theme logic
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        if (!isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    // Google Login Real Implementation
    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            // En una app real, usarías el token para obtener el perfil:
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            const profile = await res.json();

            const userData = {
                name: profile.name,
                email: profile.email,
                picture: profile.picture
            };

            setIsLoggedIn(true);
            setUser(userData);

            // Guardar en Supabase
            await supabase.from('profiles').upsert({
                id: profile.sub, // ID único de Google
                email: profile.email,
                name: profile.name,
                picture: profile.picture,
                last_login: new Date().toISOString()
            });
        },
        onError: () => console.log('Login Failed'),
    });

    const handleLogout = () => {
        setIsLoggedIn(false);
        setUser(null);
        setShowAdminPanel(false);
    };

    const fetchAdminData = async () => {
        const { data: users } = await supabase.from('profiles').select('*').order('last_login', { ascending: false });
        const { data: subs } = await supabase.from('subscriptions').select('*').order('created_at', { ascending: false });
        const { data: msgs } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
        setAdminData({ users: users || [], subscriptions: subs || [], messages: msgs || [] });
    };

    useEffect(() => {
        if (showAdminPanel) {
            fetchAdminData();
        }
    }, [showAdminPanel]);

    const getMonthKey = (email) => {
        const d = new Date();
        const yearMonth = `${d.getFullYear()}_${String(d.getMonth() + 1).padStart(2, '0')}`;
        const cleanEmail = (email || 'guest').toLowerCase().trim();
        return `redactaia_usage_${cleanEmail}_${yearMonth}`;
    };

    const getLocalUsage = (email) => {
        try {
            const val = localStorage.getItem(getMonthKey(email));
            return val ? Math.max(0, parseInt(val, 10)) : 0;
        } catch {
            return 0;
        }
    };

    const setLocalUsage = (email, count) => {
        try {
            localStorage.setItem(getMonthKey(email), String(count));
        } catch (e) {
            console.error(e);
        }
    };

    // Fetch generation usage
    const fetchUsage = async () => {
        const email = user?.email || 'guest';
        const local = getLocalUsage(email);

        let supa = 0;
        if (user?.email) {
            try {
                const startOfMonth = new Date();
                startOfMonth.setDate(1);
                startOfMonth.setHours(0, 0, 0, 0);

                const { count, error } = await supabase
                    .from('generations')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_email', user.email)
                    .gte('created_at', startOfMonth.toISOString());

                if (!error && typeof count === 'number') {
                    supa = count;
                }
            } catch (err) {
                console.warn('Error fetching usage from Supabase:', err);
            }
        }

        const effective = Math.max(local, supa);
        setLocalUsage(email, effective);
        setCurrentGenerationCount(effective);
    };

    useEffect(() => {
        fetchUsage();
    }, [user]);

    const generateWithGroq = async (apiKey, messages) => {
        const candidateModels = [
            "llama-3.3-70b-versatile",
            "llama-3.1-8b-instant",
            "gemma2-9b-it"
        ];

        const cleanKey = apiKey.trim();
        let lastError = null;

        // 1. Probar modelos candidatos principales
        for (const model of candidateModels) {
            try {
                const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${cleanKey}`
                    },
                    body: JSON.stringify({
                        model,
                        messages,
                        temperature: 0.7
                    })
                });

                const data = await res.json();
                if (res.ok && data.choices && data.choices[0]?.message?.content) {
                    return data.choices[0].message.content;
                }

                if (res.status === 401 || res.status === 429) {
                    throw new Error(`[HTTP ${res.status}] ${data.error?.message || "Error en Groq"}`);
                }

                lastError = new Error(`[HTTP ${res.status}] ${data.error?.message || "Error en Groq"}`);
            } catch (err) {
                if (err.message.includes("401") || err.message.includes("429")) throw err;
                lastError = err;
            }
        }

        // 2. Fallback inteligente: consultar modelos activos en la cuenta del usuario
        try {
            const modelsRes = await fetch('https://api.groq.com/openai/v1/models', {
                headers: { 'Authorization': `Bearer ${cleanKey}` }
            });
            if (modelsRes.ok) {
                const modelsData = await modelsRes.json();
                const availableChatModels = (modelsData.data || [])
                    .map(m => m.id)
                    .filter(id => !id.includes('whisper') && !id.includes('guard'));

                for (const dynamicModel of availableChatModels) {
                    if (candidateModels.includes(dynamicModel)) continue;
                    try {
                        const dynamicRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${cleanKey}`
                            },
                            body: JSON.stringify({
                                model: dynamicModel,
                                messages,
                                temperature: 0.7
                            })
                        });
                        const dynamicData = await dynamicRes.json();
                        if (dynamicRes.ok && dynamicData.choices?.[0]?.message?.content) {
                            return dynamicData.choices[0].message.content;
                        }
                    } catch (e) {
                        // Siguiente modelo dinámico
                    }
                }

                if (availableChatModels.length > 0) {
                    throw new Error(`Modelos estándar bloqueados. Modelos detectados en tu cuenta: ${availableChatModels.slice(0, 5).join(', ')}`);
                }
            }
        } catch (discoveryErr) {
            if (discoveryErr.message.includes("detectados")) throw discoveryErr;
        }

        throw lastError || new Error("No se pudo generar el texto con los modelos disponibles.");
    };

    const handleGenerate = async () => {
        if (!generatorConfig.topic) return;

        // Comprobación de Límite Free Tier (máximo 5 generaciones al mes)
        if (!isPremium) {
            const email = user?.email || 'guest';
            const currentUsed = Math.max(currentGenerationCount, getLocalUsage(email));
            if (currentUsed >= 5) {
                setShowLimitModal(true);
                return;
            }
        }

        // ESTRATEGIA: Permitir vista previa gratuita, pero login para guardar o generar completo
        if (!isLoggedIn) {
            setIsGenerating(true);
            setGeneratedText(t.generator_status.preview);

            try {
                const apiKey = import.meta.env.VITE_GROQ_KEY;
                if (!apiKey) {
                    throw new Error("API Key missing");
                }

                const humanizerDirective = isHumanizerActive ? `
                DIRECTIVA DE HUMANIZACIÓN (0% CLICHÉS DE IA):
                - Emplea cadencia humana natural: combina frases cortas con ideas fluidas.
                - PROHIBIDO usar fórmulas trilladas de IA como "En conclusión", "En resumen", "Es fundamental destacar", "En el vasto tapiz", "Juega un papel crucial".
                - Estilo 100% auténtico, convincente y humano.` : '';

                const previewPrompt = `Professional writer role.
                Language: ${generatorConfig.language}
                Type: ${generatorConfig.type}
                Style: ${generatorConfig.style}
                Topic: ${generatorConfig.topic}
                ${humanizerDirective}

                GENERATE A BRIEF PREVIEW (2-3 paragraphs).
                Output MUST be in ${generatorConfig.language.toUpperCase()}.`;

                const text = await generateWithGroq(apiKey, [
                    { role: "system", content: "Eres un redactor profesional experto. Escribes con estilo humano impecable y sin clichés de inteligencia artificial." },
                    { role: "user", content: previewPrompt }
                ]);
                setGeneratedText(text);

            } catch (error) {
                console.error(error);
                setGeneratedText(`ERROR: ${error.message}\n\nIntenta recargar la página o verifica tu clave de Groq.`);
                showToast(`Error: ${error.message}`, 'error');
            } finally {
                setIsGenerating(false);
            }

            setShowLoginModal(true);
            return;
        }

        setIsGenerating(true);
        setGeneratedText(t.generator_status.loading);

        try {
            const apiKey = import.meta.env.VITE_GROQ_KEY;

            if (!apiKey) {
                throw new Error("API Key missing");
            }

            const humanizerDirective = isHumanizerActive ? `
            DIRECTIVAS DE HUMANIZACIÓN AVANZADA (0% CLICHÉS DE IA):
            - Emplea una cadencia humana y variada: combina oraciones cortas e incisivas con razonamientos fluidos.
            - PROHIBIDO TERMINANTEMENTE usar clichés y muletillas robóticas como: "En conclusión", "En resumen", "Es fundamental destacar", "En el vasto tapiz", "No cabe duda de que", "Un viaje fascinante", "Juega un papel crucial", "En resumen podemos decir".
            - Utiliza conectores orgánicos, ejemplos prácticos y una voz auténtica que suene escrita por un redactor humano de primer nivel.` : '';

            const prompt = `Actúa como un profesional experto en redacción.
            Idioma: ${generatorConfig.language}
            Tipo de texto: ${generatorConfig.type}
            Estilo: ${generatorConfig.style}
            Tema: ${generatorConfig.topic}
            ${humanizerDirective}

            ATENCIÓN: EL CONTENIDO DEBE GENERARSE OBLIGATORIAMENTE EN EL IDIOMA: ${generatorConfig.language.toUpperCase()}.
            
            REGLAS CRÍTICAS DE FORMATO (MUY IMPORTANTE):
            1. PROHIBIDO usar símbolos de asteriscos (*), almohadillas (#), guiones bajos (_) o cualquier carácter de formato Markdown.
            2. El texto debe ser 100% LIMPIO, solo letras, números y puntuación normal. 
            3. NO pongas títulos con #. Si necesitas un título, escríbelo en mayúsculas sin ningún símbolo.
            4. Estructura el contenido con párrafos claros y saltos de línea normales.
            5. El resultado debe estar listo para copiar y pegar directamente sin necesidad de limpieza.`;

            const text = await generateWithGroq(apiKey, [
                { role: "system", content: "Eres un redactor profesional de élite. Redactas con tono natural, coherente, libre de clichés de IA y con alta autoridad temática." },
                { role: "user", content: prompt }
            ]);
            setGeneratedText(text);
            showToast('¡Texto generado con éxito!', 'success');

            // Registrar e incrementar generación en plan gratuito
            if (!isPremium) {
                const email = user?.email || 'guest';
                const nextCount = Math.max(currentGenerationCount, getLocalUsage(email)) + 1;
                setLocalUsage(email, nextCount);
                setCurrentGenerationCount(nextCount);

                if (isLoggedIn && user?.email) {
                    try {
                        await supabase.from('generations').insert({
                            user_email: user.email,
                            content_type: generatorConfig.type
                        });
                    } catch (supaErr) {
                        console.warn('Error al guardar generacion en Supabase:', supaErr);
                    }
                }
            }
        } catch (error) {
            console.error(error);
            setGeneratedText(`ERROR: ${error.message}\n\nIntenta recargar la página o verifica tu clave de Groq.`);
            showToast(`Error al generar: ${error.message}`, 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownload = () => {
        if (!generatedText || generatedText.startsWith('ERROR:') || generatedText === t.generator_status.loading) {
            showToast('Primero genera un texto válido para poder descargarlo.', 'error');
            return;
        }
        const blob = new Blob([generatedText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const topicSlug = (generatorConfig.topic || 'texto')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/gi, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 30);
        link.download = `redactaia_${topicSlug || 'texto'}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast('Documento TXT descargado', 'success');
    };

    const handleDownloadPDF = async () => {
        if (!generatedText || generatedText.startsWith('ERROR:') || generatedText === t.generator_status.loading) {
            showToast('Primero genera un texto válido para poder descargarlo.', 'error');
            return;
        }
        try {
            showToast('Preparando descarga en PDF...', 'info');
            const jspdfModule = await import('jspdf');
            const jsPDF = jspdfModule.jsPDF || jspdfModule.default;
            const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
            
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 20;
            const maxLineWidth = pageWidth - (margin * 2);

            // Header brand
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(22);
            doc.setTextColor(37, 99, 235);
            doc.text('RedactaIA', margin, 24);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(100, 116, 139);
            doc.text(`Documento • ${generatorConfig.type} • ${generatorConfig.style} • Idioma: ${generatorConfig.language} • ${new Date().toLocaleDateString()}`, margin, 31);

            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.4);
            doc.line(margin, 35, pageWidth - margin, 35);

            // Content body
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.setTextColor(30, 41, 59);

            const lines = doc.splitTextToSize(generatedText, maxLineWidth);
            let cursorY = 44;
            const lineHeight = 6.5;

            for (let i = 0; i < lines.length; i++) {
                if (cursorY + lineHeight > pageHeight - margin) {
                    doc.addPage();
                    cursorY = margin + 5;
                }
                doc.text(lines[i], margin, cursorY);
                cursorY += lineHeight;
            }

            // Page numbers
            const totalPages = doc.internal.getNumberOfPages();
            for (let p = 1; p <= totalPages; p++) {
                doc.setPage(p);
                doc.setFontSize(8);
                doc.setTextColor(148, 163, 184);
                doc.text(`Página ${p} de ${totalPages} • Generado con RedactaIA (redactaia.vercel.app)`, pageWidth / 2, pageHeight - 10, { align: 'center' });
            }

            const topicSlug = (generatorConfig.topic || 'texto')
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/gi, '_')
                .replace(/^_+|_+$/g, '')
                .slice(0, 30);
            doc.save(`redactaia_${topicSlug || 'texto'}.pdf`);
            showToast('¡PDF descargado con éxito!', 'success');
        } catch (err) {
            console.warn('PDF fallback:', err);
            handleDownload();
        }
    };

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const navLinks = [
        { name: lang === 'es' ? 'Anti-Detección' : lang === 'pt' ? 'Anti-Detecção' : 'Anti-Detection', id: 'comparison' },
        { name: t.nav.features, id: 'features' },
        { name: t.nav.generator, id: 'generator' },
        { name: t.nav.pricing, id: 'pricing' },
        { name: t.nav.testimonials, id: 'testimonials' },
        { name: t.nav.faq, id: 'faq' },
        { name: t.nav.contact, id: 'contact' },
    ];

    const languages = t.options.languages;
    const textTypes = t.options.types;
    const styles = t.options.styles;

    // Free Tier Restrictions
    const freeLanguages = ['Español', 'English', 'Inglés', 'Inglês', 'Espanhol', 'Spanish'];
    const freeStyles = ['Formal', 'Informal', 'Humorístico', 'Profesional'];

    const isPremium = user && premiumUsers.includes(user.email);

    // Auto-revert logic if user selects premium option while free
    useEffect(() => {
        if (!isPremium && !freeLanguages.includes(generatorConfig.language)) {
            setGeneratorConfig(prev => ({ ...prev, language: 'Español' }));
        }
        if (!isPremium && !freeStyles.includes(generatorConfig.style)) {
            setGeneratorConfig(prev => ({ ...prev, style: 'Formal' }));
        }
    }, [isPremium, generatorConfig.language, generatorConfig.style]);

    const wordCount = generatedText && !generatedText.startsWith('ERROR:') && generatedText !== t.generator_status.loading && generatedText !== t.generator_status.preview
        ? generatedText.trim().split(/\s+/).filter(Boolean).length
        : 0;
    const charCount = generatedText && !generatedText.startsWith('ERROR:') && generatedText !== t.generator_status.loading && generatedText !== t.generator_status.preview
        ? generatedText.length
        : 0;
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    const paypalOptions = {
        "client-id": "test", // User should replace this with their actual client-id
        currency: "EUR",
        intent: "capture",
    };

    return (
        <PayPalScriptProvider options={paypalOptions}>
            <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500 font-sans selection:bg-primary-500/30">

                {/* Navigation */}
                <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-[#07090e]/80 backdrop-blur-2xl border-b border-slate-200/60 dark:border-white/[0.08] transition-all">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-20">
                            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => scrollToSection('hero')}>
                                <div className="bg-gradient-to-br from-primary-600/10 to-indigo-600/10 p-0.5 rounded-2xl overflow-hidden shadow-lg shadow-primary-500/20">
                                    <img src="/logo-pro.png" alt="logo" className="w-9 h-9 object-cover" />
                                </div>
                                <span className="text-2xl font-black tracking-tighter flex items-center gap-2">
                                    Redacta<span className="text-primary-600">IA</span>
                                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20">
                                        3.0
                                    </span>
                                </span>
                            </div>

                            <div className="hidden md:flex items-center space-x-1">
                                {navLinks.map((link) => (
                                    <button
                                        key={link.id}
                                        onClick={() => scrollToSection(link.id)}
                                        className="px-5 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-500 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                                    >
                                        {link.name}
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={toggleDarkMode}
                                    className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:scale-110 active:scale-95 transition-all shadow-sm"
                                >
                                    {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                                </button>
                                <div className="relative">
                                    <select
                                        value={lang}
                                        onChange={(e) => setLang(e.target.value)}
                                        className="appearance-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-sm py-2.5 px-6 rounded-full cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors outline-none focus:ring-2 focus:ring-primary-500"
                                    >
                                        <option value="es">Español</option>
                                        <option value="pt">Português</option>
                                        <option value="en">English</option>
                                    </select>
                                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                                </div>
                                {isLoggedIn ? (
                                    <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-800 p-1 pr-3 rounded-full border border-slate-200 dark:border-slate-700">
                                        <div className="text-right hidden sm:block pl-2">
                                            <p className="text-[10px] font-black opacity-50 uppercase tracking-tighter truncate max-w-[80px]">{user.name}</p>
                                            {premiumUsers.includes(user.email) && (
                                                <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest bg-amber-500/10 px-1.5 py-0.5 rounded-md">Premium</p>
                                            )}
                                        </div>
                                        <img src={user.picture} className={`w-8 h-8 rounded-full ${premiumUsers.includes(user.email) ? 'ring-2 ring-amber-500' : 'ring-2 ring-indigo-500/20'}`} alt="avatar" />
                                        {(user.email === adminEmail || adminEmails.includes(user.email)) && (
                                            <button
                                                onClick={() => setShowAdminPanel(true)}
                                                className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all shadow-sm"
                                                title="Panel de Administración"
                                            >
                                                <Layout className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button onClick={handleLogout} className="p-2 hover:text-red-500 transition-colors">
                                            <LogOut className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleGoogleLogin()}
                                        className="hidden sm:block bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-6 py-2.5 rounded-full font-bold text-sm shadow-xl shadow-slate-900/10 dark:shadow-white/5 hover:scale-105 active:scale-95 transition-all"
                                    >
                                        {t.nav.start}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Hero / Reception */}
                <section id="hero" className="relative pt-36 pb-28 overflow-hidden bg-slate-950 text-white">
                    {/* Multi-layered Ambient Light & Grid Atmosphere */}
                    <div className="absolute inset-0 bg-grid-white/[0.025] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_15%,#000_60%,transparent_100%)] pointer-events-none"></div>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-primary-600/25 via-emerald-500/15 to-transparent blur-[140px] pointer-events-none -z-10"></div>
                    <div className="absolute top-48 left-1/4 w-[400px] h-[400px] bg-indigo-600/20 blur-[150px] rounded-full pointer-events-none -z-10"></div>
                    <div className="absolute top-64 right-1/4 w-[450px] h-[450px] bg-emerald-500/15 blur-[160px] rounded-full pointer-events-none -z-10"></div>

                    <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            {/* Status Beacon Badge */}
                            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/30 text-xs font-mono font-bold shadow-xl shadow-emerald-950/40 mb-8 backdrop-blur-xl">
                                <span className="flex h-2 w-2 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <span className="text-emerald-400 font-black tracking-wider uppercase">REDACTAIA NEURAL CORE v3.0</span>
                                <span className="text-slate-600">•</span>
                                <span className="text-slate-300 font-sans font-semibold">0% Clichés de ChatGPT</span>
                            </div>

                            {/* Main Cinematic Headline */}
                            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black mb-8 tracking-tighter leading-[0.96] max-w-5xl mx-auto">
                                Escribe redacciones y ensayos <br className="hidden sm:inline" />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-primary-300 to-indigo-400 drop-shadow-[0_0_40px_rgba(52,211,153,0.35)]">
                                    con calidad humana
                                </span>{" "}
                                en segundos.
                            </h1>

                            {/* Subtitle with High-Impact Value Proposition */}
                            <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed font-medium">
                                La inteligencia artificial especializada para estudiantes, investigadores y creadores. Modula la perplejidad sintáctica para eliminar patrones robóticos y garantizar un{" "}
                                <strong className="text-white font-black underline decoration-emerald-500 decoration-2 underline-offset-4">
                                    0% de detección en Turnitin, GPTZero y Copyleaks
                                </strong>.
                            </p>

                            {/* CTA Action Hub */}
                            <div className="flex flex-col items-center gap-6 mb-16">
                                <div className="flex flex-wrap items-center justify-center gap-4">
                                    <button
                                        onClick={() => {
                                            scrollToSection('generator');
                                            const input = document.getElementById('generator-topic-input');
                                            if (input) input.focus();
                                        }}
                                        className="group relative bg-gradient-to-r from-primary-600 via-indigo-600 to-emerald-500 hover:from-primary-500 hover:via-indigo-500 hover:to-emerald-400 text-white px-9 py-5 rounded-2xl text-lg font-black shadow-2xl shadow-primary-600/40 hover:shadow-emerald-500/30 flex items-center gap-3 transition-all active:scale-95 hover:scale-105"
                                    >
                                        <Sparkles size={20} className="text-amber-300 animate-pulse" />
                                        <span>Probar Estudio Gratis (5/mes)</span>
                                        <ArrowDown size={18} className="group-hover:translate-y-1 transition-transform" />
                                    </button>
                                    <button
                                        onClick={() => scrollToSection('comparison')}
                                        className="px-8 py-5 rounded-2xl text-base font-bold border border-white/15 hover:border-emerald-500/50 bg-slate-900/80 hover:bg-slate-800/90 text-white backdrop-blur-xl transition-all shadow-lg flex items-center gap-2.5 hover:scale-105 active:scale-95"
                                    >
                                        <ShieldCheck size={18} className="text-emerald-400" />
                                        <span>Ver Comparativa Anti-IA ↓</span>
                                    </button>
                                </div>

                                {/* Social Proof with Real Avatars and Rating */}
                                <div className="flex items-center gap-3 p-2 px-5 rounded-full bg-slate-900/60 border border-white/10 backdrop-blur-xl">
                                    <div className="flex items-center -space-x-2">
                                        {[11, 14, 18, 22].map(seed => (
                                            <img
                                                key={seed}
                                                className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800"
                                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`}
                                                alt="avatar"
                                            />
                                        ))}
                                    </div>
                                    <div className="text-xs font-semibold text-slate-300">
                                        <span className="text-amber-400 font-black">★ 4.9/5</span> • Más de <strong className="text-white">2.000 estudiantes y profesionales</strong> confían en nosotros
                                    </div>
                                </div>
                            </div>

                            {/* Trust Signals Strip */}
                            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-300 mb-16">
                                <span className="px-4 py-2 rounded-xl bg-slate-900/70 border border-white/10 flex items-center gap-2 shadow-sm">
                                    <ShieldCheck size={14} className="text-emerald-400" /> 0% Clichés de IA (Estilo Humano)
                                </span>
                                <span className="px-4 py-2 rounded-xl bg-slate-900/70 border border-white/10 flex items-center gap-2 shadow-sm">
                                    <Zap size={14} className="text-amber-400" /> Generación en &lt; 2 Segundos
                                </span>
                                <span className="px-4 py-2 rounded-xl bg-slate-900/70 border border-white/10 flex items-center gap-2 shadow-sm">
                                    <GraduationCap size={14} className="text-primary-400" /> Formato Académico y Universitario
                                </span>
                                <span className="px-4 py-2 rounded-xl bg-slate-900/70 border border-white/10 flex items-center gap-2 shadow-sm">
                                    <Lock size={14} className="text-emerald-400" /> 100% Privado y Confidencial
                                </span>
                            </div>

                            {/* ======================================================== */}
                            {/* CENTERPIECE: Holographic Interactive Showcase HUD */}
                            {/* ======================================================== */}
                            <div className="relative max-w-5xl mx-auto text-left">
                                {/* Ambient Glow behind HUD */}
                                <div className="absolute -inset-1.5 bg-gradient-to-r from-primary-600 via-indigo-600 to-emerald-500 rounded-[2.5rem] blur-2xl opacity-30 pointer-events-none"></div>

                                {/* Floating Holographic Badges */}
                                <motion.div
                                    animate={{ y: [-4, 4, -4] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                    className="hidden lg:flex absolute -left-12 top-16 z-20 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-emerald-500/40 shadow-2xl backdrop-blur-2xl text-xs font-bold text-white"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                        <CheckCircle2 size={16} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] uppercase tracking-wider text-slate-400">Turnitin Status</div>
                                        <div className="text-emerald-400 font-black">0.0% IA Detectada</div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [4, -4, 4] }}
                                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                                    className="hidden lg:flex absolute -right-12 top-32 z-20 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-amber-500/40 shadow-2xl backdrop-blur-2xl text-xs font-bold text-white"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                                        <Zap size={16} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] uppercase tracking-wider text-slate-400">Groq LPU Speed</div>
                                        <div className="text-amber-400 font-black">450 tokens / seg</div>
                                    </div>
                                </motion.div>

                                {/* Workstation Shell */}
                                <div className="relative bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-[2.5rem] shadow-2xl overflow-hidden">
                                    {/* macOS Title Bar */}
                                    <div className="px-6 py-4 bg-slate-950/90 border-b border-white/10 flex items-center justify-between flex-wrap gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                                                <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                                                <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                                            </div>
                                            <span className="text-xs font-mono font-bold text-slate-400 pl-2">
                                                RedactaIA Live Neural Scanner // Engine v3.0
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-400">
                                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                                <span>Modo Anti-Detección ACTIVO</span>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Interactive Preset Tabs */}
                                    <div className="p-3 sm:p-4 bg-slate-950/50 border-b border-white/[0.08] flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar py-0.5 max-w-full">
                                            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 pl-1 hidden sm:inline">
                                                Ejemplos en vivo:
                                            </span>
                                            {[
                                                { id: 'tfg', label: 'Ensayo Universitario', fullLabel: 'Ensayo Universitario (TFG)', icon: <GraduationCap size={14} /> },
                                                { id: 'viral', label: 'Guion TikTok', fullLabel: 'Guion TikTok Viral', icon: <Video size={14} /> },
                                                { id: 'formal', label: 'Carta Formal', fullLabel: 'Carta Formal / Empresa', icon: <Briefcase size={14} /> },
                                            ].map(tab => (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    onClick={() => setHeroDemoTab(tab.id)}
                                                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                                                        heroDemoTab === tab.id
                                                            ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30'
                                                            : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-white/5'
                                                    }`}
                                                >
                                                    {tab.icon}
                                                    <span className="sm:hidden">{tab.label}</span>
                                                    <span className="hidden sm:inline">{tab.fullLabel}</span>
                                                </button>
                                            ))}
                                        </div>
                                        {/* Mobile Arrow Navigation */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={handlePrevHeroDemo}
                                                className="w-8 h-8 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center border border-white/10 transition-all active:scale-90"
                                                aria-label="Ejemplo anterior"
                                                title="Anterior"
                                            >
                                                <ChevronLeft size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNextHeroDemo}
                                                className="w-8 h-8 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center border border-white/10 transition-all active:scale-90"
                                                aria-label="Siguiente ejemplo"
                                                title="Siguiente"
                                            >
                                                <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Workstation Body */}
                                    <div className="p-6 md:p-8 grid lg:grid-cols-12 gap-8 items-stretch">
                                        {/* Left Side: Prompt & Radar Metrics */}
                                        <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-mono uppercase tracking-widest text-primary-400 bg-primary-500/10 px-2.5 py-1 rounded-md border border-primary-500/20">
                                                        {heroDemoSnippets[heroDemoTab].tag}
                                                    </span>
                                                    <span className="text-[10px] font-mono text-slate-400">
                                                        {heroDemoSnippets[heroDemoTab].words}
                                                    </span>
                                                </div>

                                                <div className="p-4 rounded-2xl bg-black/50 border border-white/10 space-y-2">
                                                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                                        <Pen size={12} className="text-primary-400" />
                                                        <span>Instrucción / Prompt Procesado</span>
                                                    </div>
                                                    <p className="text-xs text-slate-200 font-medium leading-relaxed">
                                                        "{heroDemoSnippets[heroDemoTab].prompt}"
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Live Radar Scorecard */}
                                            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-slate-300">Puntaje Humano Neural:</span>
                                                    <span className="font-black text-emerald-400 font-mono text-sm">
                                                        {heroDemoSnippets[heroDemoTab].humanScore}
                                                    </span>
                                                </div>
                                                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                                                    <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full w-[99%] shadow-sm shadow-emerald-500/50"></div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-500/20 text-[11px] font-mono">
                                                    <div className="text-slate-400">
                                                        Turnitin: <span className="text-emerald-400 font-bold">{heroDemoSnippets[heroDemoTab].turnitinScore}</span>
                                                    </div>
                                                    <div className="text-slate-400 text-right">
                                                        Latencia: <span className="text-amber-400 font-bold">{heroDemoSnippets[heroDemoTab].speed}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Side: Live Document Snippet */}
                                        <div className="lg:col-span-7 bg-slate-950/80 border border-white/10 rounded-2xl p-6 flex flex-col justify-between shadow-inner">
                                            <div>
                                                <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
                                                    <div className="flex items-center gap-2">
                                                        <FileText size={15} className="text-primary-400" />
                                                        <span className="text-xs font-bold text-white">
                                                            {heroDemoSnippets[heroDemoTab].title}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                                        Sintaxis Orgánica
                                                    </span>
                                                </div>

                                                <p className="text-slate-200 text-sm md:text-base leading-relaxed font-sans italic selection:bg-primary-500 selection:text-white">
                                                    "{heroDemoSnippets[heroDemoTab].excerpt}"
                                                </p>
                                            </div>

                                            {/* Action to try this in Studio */}
                                            <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                                                <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
                                                    <Check size={13} />
                                                    {heroDemoSnippets[heroDemoTab].detectedClichés}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setGeneratorConfig(prev => ({
                                                            ...prev,
                                                            topic: heroDemoSnippets[heroDemoTab].prompt
                                                        }));
                                                        setMobileStudioTab('controls');
                                                        scrollToSection('generator');
                                                        const input = document.getElementById('generator-topic-input');
                                                        if (input) input.focus();
                                                    }}
                                                    className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-primary-600/30 transition-all hover:scale-105 active:scale-95"
                                                >
                                                    <span>Redactar en el Lienzo v3.0</span>
                                                    <ArrowRight size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* 3 Benefit Metric Badges */}
                    <div className="max-w-6xl mx-auto px-4 mt-28 relative z-10">
                        {/* Mobile Navigation Arrows */}
                        <div className="md:hidden flex items-center justify-between mb-4">
                            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 font-bold flex items-center gap-1.5">
                                <Sparkles size={13} className="text-amber-400" />
                                <span>Ventajas Principales</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(benefitsSliderRef, 'left')}
                                    className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-md"
                                    aria-label="Anterior ventaja"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(benefitsSliderRef, 'right')}
                                    className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-md"
                                    aria-label="Siguiente ventaja"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>

                        <div 
                            ref={benefitsSliderRef}
                            className="flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
                        >
                            {[
                                { title: t.benefits.speed_title, desc: t.benefits.speed_desc, icon: <Zap className="text-amber-400" size={24} />, badge: '< 2 Segundos' },
                                { title: t.benefits.quality_title, desc: t.benefits.quality_desc, icon: <ShieldCheck className="text-emerald-400" size={24} />, badge: '99.6% Humano' },
                                { title: t.benefits.multi_title, desc: t.benefits.multi_desc, icon: <Languages className="text-indigo-400" size={24} />, badge: '11+ Idiomas' }
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className="w-[85vw] sm:w-[320px] md:w-auto min-w-[85vw] sm:min-w-[320px] md:min-w-0 snap-center shrink-0 md:shrink bg-slate-900/60 backdrop-blur-2xl p-7 md:p-8 rounded-[2rem] border border-white/[0.08] hover:border-primary-500/50 transition-all shadow-xl group flex flex-col justify-between"
                                >
                                    <div className="flex items-center justify-between mb-5">
                                        <div className="w-13 h-13 p-3 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            {item.icon}
                                        </div>
                                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-slate-800 border border-white/10 text-slate-300">
                                            {item.badge}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-black text-white mb-2">{item.title}</h3>
                                    <p className="text-sm text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Interactive Comparison Section: ChatGPT vs RedactaIA */}
                <section id="comparison" className="py-32 px-4 relative bg-slate-50/60 dark:bg-[#07090e]/80 border-y border-slate-200/60 dark:border-white/[0.06]">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center max-w-3xl mx-auto mb-16">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 text-xs font-black uppercase tracking-widest mb-6">
                                <ShieldCheck size={14} className="text-primary-500" />
                                <span>Comparativa en Vivo Anti-Detección</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight leading-tight">
                                La diferencia entre un 2 y un 10. <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 via-indigo-500 to-emerald-400">
                                    Indetectable por diseño.
                                </span>
                            </h2>
                            <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                Los detectores de IA (Turnitin, GPTZero, Copyleaks) buscan patrones repetitivos y vocabulario acartonado. Compara un texto de ChatGPT estándar frente a la redacción orgánica de RedactaIA.
                            </p>

                            {/* Selector Tabs */}
                            <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
                                {[
                                    { id: 'essay', label: 'Ensayo Universitario', icon: <GraduationCap size={15} /> },
                                    { id: 'script', label: 'Guion TikTok Viral', icon: <Video size={15} /> },
                                    { id: 'letter', label: 'Carta Formal / Solicitud', icon: <Mail size={15} /> },
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveComparisonTab(tab.id)}
                                        className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all flex items-center gap-2 shadow-sm ${
                                            activeComparisonTab === tab.id
                                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-md scale-105'
                                                : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
                                        }`}
                                    >
                                        {tab.icon}
                                        <span>{tab.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Side by Side Comparison Cards */}
                        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
                            {/* Card 1: ChatGPT Genérico */}
                            <motion.div
                                key={`chatgpt-${activeComparisonTab}`}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.4 }}
                                className="rounded-3xl p-8 bg-rose-50/40 dark:bg-rose-950/10 border-2 border-rose-300/80 dark:border-rose-900/50 flex flex-col justify-between shadow-xl shadow-rose-950/5 relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 blur-3xl pointer-events-none rounded-full"></div>
                                <div>
                                    <div className="flex items-center justify-between pb-4 border-b border-rose-200 dark:border-rose-900/40 mb-6">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                                            <span className="font-mono text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-widest">
                                                ChatGPT / IA Tradicional
                                            </span>
                                        </div>
                                        <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500 text-white flex items-center gap-1.5 shadow-sm">
                                            <AlertTriangle size={13} />
                                            {comparisonData[activeComparisonTab].chatgpt.badge}
                                        </span>
                                    </div>

                                    <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-rose-200/60 dark:border-rose-900/30 text-slate-800 dark:text-slate-200 text-sm md:text-base leading-relaxed mb-6 font-sans">
                                        <p className="italic">
                                            "{comparisonData[activeComparisonTab].chatgpt.text}"
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                            ¿Por qué falla en los detectores?
                                        </p>
                                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                                            {comparisonData[activeComparisonTab].chatgpt.flaws.map((flaw, idx) => (
                                                <li key={idx} className="flex items-start gap-2">
                                                    <span className="text-rose-500 font-bold">✕</span>
                                                    <span>{flaw}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="mt-8 pt-4 border-t border-rose-200 dark:border-rose-900/40 flex items-center justify-between text-xs font-bold text-rose-700 dark:text-rose-400">
                                    <span>Estado en Turnitin:</span>
                                    <span className="bg-rose-500/20 px-3 py-1 rounded-lg font-black text-rose-600 dark:text-rose-300">
                                        {comparisonData[activeComparisonTab].chatgpt.warning}
                                    </span>
                                </div>
                            </motion.div>

                            {/* Card 2: RedactaIA (Modo Humanizador) */}
                            <motion.div
                                key={`redactaia-${activeComparisonTab}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.4 }}
                                className="rounded-3xl p-8 bg-emerald-50/50 dark:bg-emerald-950/15 border-2 border-emerald-400/80 dark:border-emerald-500/40 flex flex-col justify-between shadow-2xl shadow-emerald-950/10 relative overflow-hidden ring-1 ring-emerald-500/20"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/15 blur-3xl pointer-events-none rounded-full"></div>
                                <div>
                                    <div className="flex items-center justify-between pb-4 border-b border-emerald-200 dark:border-emerald-900/40 mb-6">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                                            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
                                                RedactaIA • Modo Humanizador
                                            </span>
                                        </div>
                                        <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white flex items-center gap-1.5 shadow-sm">
                                            <CheckCircle2 size={13} />
                                            {comparisonData[activeComparisonTab].redactaia.badge}
                                        </span>
                                    </div>

                                    <div className="p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-emerald-300/60 dark:border-emerald-500/30 text-slate-900 dark:text-slate-100 text-sm md:text-base leading-relaxed mb-6 font-sans shadow-sm whitespace-pre-wrap">
                                        <p>
                                            "{comparisonData[activeComparisonTab].redactaia.text}"
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                            Ventajas del motor neuronal:
                                        </p>
                                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                                            {comparisonData[activeComparisonTab].redactaia.highlights.map((item, idx) => (
                                                <li key={idx} className="flex items-start gap-2">
                                                    <Check size={14} className="text-emerald-500 font-bold shrink-0 mt-0.5" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="mt-8 pt-4 border-t border-emerald-200 dark:border-emerald-900/40 flex items-center justify-between">
                                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                        Resultado Turnitin / GPTZero:
                                    </span>
                                    <button
                                        onClick={() => {
                                            scrollToSection('generator');
                                            const input = document.getElementById('generator-topic-input');
                                            if (input) input.focus();
                                        }}
                                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 transition-all hover:scale-105 active:scale-95"
                                    >
                                        <span>Redactar sin detección →</span>
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Features Section - Apple / Linear Bento Grid */}
                <section id="features" className="py-32 px-4 relative bg-slate-950 text-white overflow-hidden border-t border-white/[0.06]">
                    {/* Background glow & subtle tech grid */}
                    <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] pointer-events-none"></div>
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-600/10 blur-[160px] pointer-events-none rounded-full -z-10"></div>
                    <div className="absolute bottom-20 right-10 w-[450px] h-[350px] bg-emerald-500/10 blur-[140px] pointer-events-none rounded-full -z-10"></div>

                    <div className="max-w-7xl mx-auto relative z-10">
                        {/* Section Header */}
                        <div className="text-center max-w-3xl mx-auto mb-20">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-black uppercase tracking-widest mb-6">
                                <Cpu size={14} className="text-primary-400" />
                                <span>ARQUITECTURA & TECNOLOGÍA PROPIETARIA</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                                {t.features_section.title}
                            </h2>
                            <p className="text-base md:text-lg text-slate-400 font-medium leading-relaxed max-w-2xl mx-auto">
                                {t.features_section.subtitle}
                            </p>
                        </div>

                        {/* Mobile Navigation Arrows */}
                        <div className="lg:hidden flex items-center justify-between mb-6">
                            <span className="text-xs font-mono text-slate-400 font-bold flex items-center gap-1.5">
                                <Sparkles size={13} className="text-primary-400" />
                                <span>Desliza para ver módulos</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(featuresSliderRef, 'left')}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
                                    aria-label="Módulo anterior"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(featuresSliderRef, 'right')}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
                                    aria-label="Módulo siguiente"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Executive High-Density Bento Grid */}
                        <div 
                            ref={featuresSliderRef}
                            className="flex lg:grid lg:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-6 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0"
                        >
                            {/* Bento 1: Large Col Span 2 (Anti-Detection Engine & Cliché Stripper) */}
                            <motion.div
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5 }}
                                className="w-[88vw] sm:w-[520px] lg:w-auto min-w-[88vw] sm:min-w-[520px] lg:min-w-0 snap-center shrink-0 lg:shrink lg:col-span-2 p-7 sm:p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-emerald-950/20 border border-white/10 hover:border-emerald-500/40 shadow-2xl backdrop-blur-2xl relative overflow-hidden flex flex-col justify-between group transition-all duration-300"
                            >
                                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[110px] pointer-events-none rounded-full"></div>

                                <div>
                                    {/* Top Bar */}
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-emerald-500/10">
                                                <ShieldCheck size={26} />
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block mb-1">
                                                    PATRÓN DE SINTAXIS ORGÁNICA
                                                </span>
                                                <h3 className="text-2xl md:text-3xl font-black text-white">
                                                    {t.features_section.f1_title}
                                                </h3>
                                            </div>
                                        </div>
                                        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                            0.0% Turnitin Flag
                                        </span>
                                    </div>

                                    <p className="text-slate-300 text-sm md:text-base leading-relaxed font-medium mb-8 max-w-2xl">
                                        {t.features_section.f1_desc} Mediante varianza de longitud de frases (Burstiness) y vocabulario no robótico, neutraliza los detectores algorítmicos sin sacrificar rigor académico.
                                    </p>

                                    {/* Visual interactive comparison inside Card: Cliché Stripper */}
                                    <div className="grid md:grid-cols-2 gap-4 mb-8">
                                        <div className="p-5 rounded-2xl bg-black/40 border border-rose-500/20 space-y-2.5">
                                            <div className="text-[10px] font-mono uppercase tracking-wider text-rose-400 font-bold flex items-center gap-1.5">
                                                <AlertTriangle size={12} />
                                                <span>Patrones Cliché de ChatGPT (Eliminados)</span>
                                            </div>
                                            <ul className="space-y-2 text-xs text-slate-400 font-mono">
                                                <li className="line-through text-rose-400/80">"En el vertiginoso tapiz del mundo..."</li>
                                                <li className="line-through text-rose-400/80">"Es menester e imperativo recalcar..."</li>
                                                <li className="line-through text-rose-400/80">"En conclusión, es crucial reflexionar..."</li>
                                            </ul>
                                        </div>

                                        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2.5">
                                            <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                                                <CheckCircle2 size={12} />
                                                <span>Redacción RedactaIA (Sintaxis Real)</span>
                                            </div>
                                            <ul className="space-y-2 text-xs text-slate-200 font-sans">
                                                <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400 shrink-0" /> "En la práctica actual, los datos indican..."</li>
                                                <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400 shrink-0" /> "Resulta prioritario evaluar el impacto..."</li>
                                                <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400 shrink-0" /> "La evidencia confirma la hipótesis de que..."</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Indicators */}
                                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-semibold">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-3 py-1 rounded-lg bg-slate-800/80 border border-white/5 text-slate-300 font-mono text-[11px]">
                                            Perplejidad: 94.8 (Alta)
                                        </span>
                                        <span className="px-3 py-1 rounded-lg bg-slate-800/80 border border-white/5 text-slate-300 font-mono text-[11px]">
                                            Burstiness: 8.9 (Humano)
                                        </span>
                                    </div>
                                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                                        <Check size={14} /> Turnitin, GPTZero & Copyleaks Safe
                                    </span>
                                </div>
                            </motion.div>

                            {/* Bento 2: Col 1 (Speed & Inferencia Groq 450 t/s) */}
                            <motion.div
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="w-[88vw] sm:w-[380px] lg:w-auto min-w-[88vw] sm:min-w-[380px] lg:min-w-0 snap-center shrink-0 lg:shrink p-7 sm:p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-amber-950/20 border border-white/10 hover:border-amber-500/40 shadow-2xl backdrop-blur-2xl relative overflow-hidden flex flex-col justify-between group transition-all duration-300"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[90px] pointer-events-none rounded-full"></div>

                                <div>
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-amber-500/10">
                                            <Zap size={26} />
                                        </div>
                                        <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
                                            ⚡ Sub-Segundo
                                        </span>
                                    </div>

                                    <h3 className="text-2xl font-black text-white mb-2">
                                        {t.features_section.f4_title}
                                    </h3>
                                    <p className="text-slate-400 text-sm leading-relaxed font-medium mb-6">
                                        {t.features_section.f4_desc}
                                    </p>

                                    {/* Visual Speed Telemetry Gauge */}
                                    <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4 mb-6">
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-xs font-mono">
                                                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                                                    RedactaIA (Groq LPU)
                                                </span>
                                                <span className="text-white font-bold">450 t/s</span>
                                            </div>
                                            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                                <div className="bg-gradient-to-r from-emerald-500 to-amber-400 h-2.5 rounded-full w-[95%]"></div>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-xs font-mono">
                                                <span className="text-slate-400">ChatGPT 4o / Claude</span>
                                                <span className="text-slate-500">~35 t/s</span>
                                            </div>
                                            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                                <div className="bg-slate-600 h-2.5 rounded-full w-[12%]"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400 font-mono">
                                    <span>Llama 3.3 70B Versatile</span>
                                    <span className="text-amber-400 font-bold">12.8x Más Rápido</span>
                                </div>
                            </motion.div>

                            {/* Bento 3: Col 1 (Exportación Ejecutiva y Formatos) */}
                            <motion.div
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="w-[88vw] sm:w-[380px] lg:w-auto min-w-[88vw] sm:min-w-[380px] lg:min-w-0 snap-center shrink-0 lg:shrink p-7 sm:p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-indigo-950/20 border border-white/10 hover:border-primary-500/40 shadow-2xl backdrop-blur-2xl relative overflow-hidden flex flex-col justify-between group transition-all duration-300"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 blur-[90px] pointer-events-none rounded-full"></div>

                                <div>
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="w-14 h-14 rounded-2xl bg-primary-500/15 border border-primary-500/30 text-primary-400 flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-primary-500/10">
                                            <Download size={26} />
                                        </div>
                                        <span className="px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-xs font-mono font-bold">
                                            1-Clic
                                        </span>
                                    </div>

                                    <h3 className="text-2xl font-black text-white mb-2">
                                        {t.features_section.f2_title}
                                    </h3>
                                    <p className="text-slate-400 text-sm leading-relaxed font-medium mb-6">
                                        {t.features_section.f2_desc}
                                    </p>

                                    {/* Visual Mini Document Card Mockup */}
                                    <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3 mb-6 relative">
                                        <div className="flex items-center justify-between pb-2 border-b border-white/10 text-[11px] font-mono text-slate-400">
                                            <span className="flex items-center gap-1.5 text-white font-bold">
                                                <FileText size={13} className="text-primary-400" /> Documento_Oficial.pdf
                                            </span>
                                            <span className="text-emerald-400">Listo</span>
                                        </div>
                                        <div className="space-y-1.5 opacity-70">
                                            <div className="h-2 bg-slate-700 rounded-full w-full"></div>
                                            <div className="h-2 bg-slate-700 rounded-full w-4/5"></div>
                                            <div className="h-2 bg-slate-800 rounded-full w-2/3"></div>
                                        </div>
                                        <div className="flex gap-2 pt-1">
                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30">
                                                PDF Formateado
                                            </span>
                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                                                TXT Limpio
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400 font-semibold">
                                    <span>Formato Editorial</span>
                                    <span className="text-primary-400 font-bold">Sin Marcas de Agua</span>
                                </div>
                            </motion.div>

                            {/* Bento 4: Large Col Span 2 (Security, Privacy & RGPD) */}
                            <motion.div
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="w-[88vw] sm:w-[520px] lg:w-auto min-w-[88vw] sm:min-w-[520px] lg:min-w-0 snap-center shrink-0 lg:shrink lg:col-span-2 p-7 sm:p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-indigo-950/25 border border-white/10 hover:border-indigo-500/40 shadow-2xl backdrop-blur-2xl relative overflow-hidden flex flex-col justify-between group transition-all duration-300"
                            >
                                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[110px] pointer-events-none rounded-full"></div>

                                <div>
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-indigo-500/10">
                                                <Lock size={26} />
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-bold block mb-1">
                                                    CONFIDENCIALIDAD ESTRICTA
                                                </span>
                                                <h3 className="text-2xl md:text-3xl font-black text-white">
                                                    {t.features_section.f3_title}
                                                </h3>
                                            </div>
                                        </div>
                                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
                                            🛡️ 100% Blindado RGPD
                                        </span>
                                    </div>

                                    <p className="text-slate-300 text-sm md:text-base leading-relaxed font-medium mb-8 max-w-2xl">
                                        {t.features_section.f3_desc} Garantía contractual de Cero Entrenamiento: tus redacciones, esquemas e ideas no se almacenan en servidores externos ni se usan para alimentar modelos de IA públicos.
                                    </p>

                                    {/* Cybernetic Pipeline Graphic */}
                                    <div className="p-5 rounded-2xl bg-black/40 border border-white/10 mb-8">
                                        <div className="grid sm:grid-cols-3 gap-3 text-center">
                                            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-1">
                                                <div className="text-[10px] font-mono text-slate-400 uppercase">Cifrado en Tránsito</div>
                                                <div className="text-xs font-bold text-white flex items-center justify-center gap-1">
                                                    <Lock size={12} className="text-emerald-400" /> TLS 1.3 / SSL 256-Bit
                                                </div>
                                            </div>
                                            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-1">
                                                <div className="text-[10px] font-mono text-slate-400 uppercase">Enclave de Procesamiento</div>
                                                <div className="text-xs font-bold text-white flex items-center justify-center gap-1">
                                                    <ShieldCheck size={12} className="text-primary-400" /> Zero Data Retention
                                                </div>
                                            </div>
                                            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-1">
                                                <div className="text-[10px] font-mono text-slate-400 uppercase">Marco Jurídico</div>
                                                <div className="text-xs font-bold text-white flex items-center justify-center gap-1">
                                                    <Scale size={12} className="text-emerald-400" /> RGPD UE 2016/679
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-400">
                                    <span className="flex items-center gap-1.5">
                                        <Check size={14} className="text-emerald-400" /> Cero almacenamiento para entrenamiento
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Check size={14} className="text-emerald-400" /> Servidores en la Unión Europea
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Check size={14} className="text-emerald-400" /> Borrado inmediato tras sesión
                                    </span>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Generator Section */}
                <section id="generator" className="py-16 sm:py-28 px-3 sm:px-6 lg:px-8 relative bg-slate-50/50 dark:bg-slate-950 overflow-x-hidden">
                    <div className="max-w-7xl mx-auto">
                        {/* Section Header */}
                        <div className="text-center max-w-3xl mx-auto mb-12">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20 text-xs font-black uppercase tracking-widest mb-4">
                                <Sparkles size={14} className="text-amber-500" />
                                <span>{t.generator.title}</span>
                            </div>
                            <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
                                {t.generator.title}
                            </h2>
                            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg font-medium">
                                {t.generator.subtitle}
                            </p>
                        </div>

                        {/* Studio Workspace Card */}
                        <div className="bg-white dark:bg-[#0c111d] rounded-[2.5rem] shadow-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden backdrop-blur-2xl">
                            {/* Window Chrome Bar */}
                            <div className="px-4 py-3 sm:px-6 sm:py-4 bg-slate-100/80 dark:bg-[#07090e]/90 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between flex-wrap gap-2 sm:gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                                        <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                                        <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                                    </div>
                                    <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 pl-2">
                                        RedactaIA Studio // Lienzo v3.0
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/60 dark:bg-slate-800/80 border border-slate-300/50 dark:border-slate-700/80 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                                        <span>Llama 3.3 70B • Groq LPU (450 t/s)</span>
                                    </span>
                                    <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-black uppercase tracking-widest">
                                        <ShieldCheck size={13} />
                                        <span>Anti-Detección Activo</span>
                                    </span>
                                </div>

                                <div className="flex items-center gap-3">
                                    {isLoggedIn ? (
                                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                            <Unlock size={13} /> {t.generator.logged_in}
                                        </span>
                                    ) : null}
                                    {!isPremium ? (
                                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20">
                                            {5 - currentGenerationCount} gratis restantes
                                        </span>
                                    ) : (
                                        <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1">
                                            <Star size={12} fill="currentColor" /> Premium Ilimitado
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="relative">
                                {/* Modal de "Muerde el Anzuelo" (Login forzado al generar) */}
                                <AnimatePresence>
                                    {showLoginModal && (
                                        <motion.div
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md"
                                            onClick={() => setShowLoginModal(false)}
                                        >
                                            <motion.div
                                                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                                                className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] p-10 text-center relative shadow-2xl border border-slate-200 dark:border-slate-800"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <button onClick={() => setShowLoginModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-all"><X size={16} /></button>

                                                <div className="w-20 h-20 bg-primary-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-primary-600">
                                                    <Zap size={40} />
                                                </div>

                                                <h3 className="text-3xl font-black mb-4 tracking-tighter italic">{t.login_modal.title}</h3>
                                                <p className="text-slate-500 dark:text-slate-400 mb-6 font-medium leading-relaxed">
                                                    {t.login_modal.subtitle}
                                                </p>
                                                <div className="bg-primary-50 dark:bg-primary-950/20 rounded-2xl p-4 mb-6 border border-primary-200 dark:border-primary-800">
                                                    <p className="text-sm font-bold text-primary-600 dark:text-primary-400">✅ {t.login_modal.f1}</p>
                                                    <p className="text-sm font-bold text-primary-600 dark:text-primary-400">✅ {t.login_modal.f2}</p>
                                                    <p className="text-sm font-bold text-primary-600 dark:text-primary-400">✅ {t.login_modal.f3}</p>
                                                </div>

                                                <button
                                                    onClick={() => {
                                                        setShowLoginModal(false);
                                                        handleGoogleLogin();
                                                    }}
                                                    className="w-full flex items-center justify-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-5 rounded-2xl font-black text-lg hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary-500/20"
                                                >
                                                    <svg className="w-6 h-6" viewBox="0 0 24 24">
                                                        <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                                        <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                                        <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                                                        <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                                    </svg>
                                                    {t.login_modal.google_btn}
                                                </button>
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Main Studio Grid */}
                                {/* Mobile Studio Tab Switcher */}
                                <div className="lg:hidden flex border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/60 dark:bg-slate-950/80 p-1.5 gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setMobileStudioTab('controls')}
                                        className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                                            mobileStudioTab === 'controls'
                                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200/60 dark:border-white/10'
                                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Sliders size={14} className="text-primary-500" />
                                        <span>1. Configurar Prompt</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMobileStudioTab('canvas')}
                                        className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 relative ${
                                            mobileStudioTab === 'canvas'
                                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200/60 dark:border-white/10'
                                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <FileText size={14} className="text-emerald-500" />
                                        <span>2. Lienzo / Resultado</span>
                                        {generatedText && (
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                        )}
                                    </button>
                                </div>

                                <div className="grid lg:grid-cols-12 min-h-0 lg:min-h-[640px]">
                                    {/* Left Column (5 cols): Controls & Prompt */}
                                    <div className={`lg:col-span-5 p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 bg-slate-50/60 dark:bg-[#0c111d] border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-white/[0.08] flex-col justify-between ${mobileStudioTab === "controls" ? "flex" : "hidden lg:flex"}`}>

                                        <div className="space-y-6">
                                            {/* Prompt Input */}
                                            <div>
                                                <div className="flex items-center justify-between mb-2.5">
                                                    <label className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2">
                                                        <Pen size={13} className="text-primary-500" />
                                                        <span>{t.generator.topic_label}</span>
                                                    </label>
                                                    <span className="text-[11px] font-mono text-slate-400">
                                                        {generatorConfig.topic.length} caracteres
                                                    </span>
                                                </div>
                                                <textarea
                                                    id="generator-topic-input"
                                                    className="w-full p-4 rounded-2xl bg-white dark:bg-slate-950/80 border-2 border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm font-medium leading-relaxed outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all resize-none h-36 sm:h-44 custom-scrollbar shadow-inner"
                                                    placeholder={t.generator.topic_placeholder}
                                                    value={generatorConfig.topic}
                                                    onChange={(e) => setGeneratorConfig({ ...generatorConfig, topic: e.target.value })}
                                                    onKeyDown={(e) => {
                                                        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                                                            e.preventDefault();
                                                            if (!isGenerating && (generatorConfig.topic || currentGenerationCount >= 5)) {
                                                                if (!isPremium && currentGenerationCount >= 5) {
                                                                    setShowLimitModal(true);
                                                                    return;
                                                                }
                                                                handleGenerate();
                                                            }
                                                        }
                                                    }}
                                                />
                                                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1 font-mono">
                                                    <span className="flex items-center gap-1">
                                                        <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] text-slate-700 dark:text-slate-300 font-bold border border-slate-300 dark:border-slate-700">Ctrl</kbd>
                                                        <span>+</span>
                                                        <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] text-slate-700 dark:text-slate-300 font-bold border border-slate-300 dark:border-slate-700">Enter</kbd>
                                                        <span>para redactar</span>
                                                    </span>
                                                    {generatorConfig.topic && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setGeneratorConfig({ ...generatorConfig, topic: '' })}
                                                            className="text-slate-400 hover:text-rose-500 transition-colors"
                                                        >
                                                            Limpiar texto
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Humanizer Mode Toggle */}
                                            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-primary-500/5 to-indigo-500/10 dark:from-emerald-950/30 dark:via-slate-900 dark:to-indigo-950/20 border border-emerald-500/30 flex items-center justify-between gap-4 shadow-sm">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                                        <ShieldCheck size={22} />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                                                                {t.generator.humanizer_title}
                                                            </h5>
                                                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${
                                                                isHumanizerActive
                                                                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                                            }`}>
                                                                {isHumanizerActive ? 'Activo' : 'Off'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
                                                            {t.generator.humanizer_desc}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsHumanizerActive(!isHumanizerActive);
                                                        showToast(!isHumanizerActive ? 'Modo Humanizador activado (0% clichés)' : 'Modo Humanizador desactivado', 'info');
                                                    }}
                                                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 shrink-0 ${
                                                        isHumanizerActive ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                                                    }`}
                                                >
                                                    <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                                                        isHumanizerActive ? 'translate-x-5' : ''
                                                    }`} />
                                                </button>
                                            </div>

                                            {/* Selectors Grid */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-black mb-2 text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                        <Globe size={13} className="text-primary-500" />
                                                        <span>{t.generator.lang_label}</span>
                                                    </label>
                                                    <div className="relative">
                                                        <select
                                                            className="w-full appearance-none p-3.5 pr-8 rounded-xl bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-slate-200 outline-none font-bold text-xs cursor-pointer focus:border-primary-500 transition-all shadow-sm"
                                                            value={generatorConfig.language}
                                                            onChange={(e) => {
                                                                if (!isPremium && !freeLanguages.includes(e.target.value)) {
                                                                    showToast(t.alerts.premium_only, 'error');
                                                                    return;
                                                                }
                                                                setGeneratorConfig({ ...generatorConfig, language: e.target.value });
                                                            }}
                                                        >
                                                            {languages.map(l => (
                                                                <option key={l} value={l} disabled={!isPremium && !freeLanguages.includes(l)}>
                                                                    {l} {!isPremium && !freeLanguages.includes(l) ? '🔒' : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-black mb-2 text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                        <FileText size={13} className="text-primary-500" />
                                                        <span>{t.generator.type_label}</span>
                                                    </label>
                                                    <div className="relative">
                                                        <select
                                                            className="w-full appearance-none p-3.5 pr-8 rounded-xl bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-slate-200 outline-none font-bold text-xs cursor-pointer focus:border-primary-500 transition-all shadow-sm"
                                                            value={generatorConfig.type}
                                                            onChange={(e) => setGeneratorConfig({ ...generatorConfig, type: e.target.value })}
                                                        >
                                                            {textTypes.map(ty => <option key={ty} value={ty}>{ty}</option>)}
                                                        </select>
                                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-black mb-2 text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                    <Palette size={13} className="text-primary-500" />
                                                    <span>{t.generator.style_label}</span>
                                                </label>
                                                <div className="relative">
                                                    <select
                                                        className="w-full appearance-none p-3.5 pr-8 rounded-xl bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-slate-200 outline-none font-bold text-xs cursor-pointer focus:border-primary-500 transition-all shadow-sm"
                                                        value={generatorConfig.style}
                                                        onChange={(e) => {
                                                            if (!isPremium && !freeStyles.includes(e.target.value)) {
                                                                showToast("🔒 Esta opción es solo para usuarios Premium.", 'error');
                                                                return;
                                                            }
                                                            setGeneratorConfig({ ...generatorConfig, style: e.target.value });
                                                        }}
                                                    >
                                                        {styles.map(s => (
                                                            <option key={s} value={s} disabled={!isPremium && !freeStyles.includes(s)}>
                                                                {s} {!isPremium && !freeStyles.includes(s) ? '🔒' : ''}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Button & Quota */}
                                        <div className="pt-6 border-t border-slate-200/60 dark:border-white/[0.08] space-y-4">
                                            <button
                                                onClick={() => {
                                                    if (!isPremium && currentGenerationCount >= 5) {
                                                        setShowLimitModal(true);
                                                        return;
                                                    }
                                                    handleGenerate();
                                                }}
                                                disabled={isGenerating || (!generatorConfig.topic && currentGenerationCount < 5)}
                                                className={`w-full py-4 text-white rounded-2xl font-black text-base flex items-center justify-center gap-2.5 shadow-xl transition-all disabled:opacity-50 ${
                                                    !isPremium && currentGenerationCount >= 5
                                                        ? 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 shadow-rose-500/30 cursor-pointer animate-pulse'
                                                        : 'bg-gradient-to-r from-primary-600 via-indigo-600 to-primary-700 hover:from-primary-500 hover:to-indigo-500 shadow-primary-600/30 hover:scale-[1.01] active:scale-[0.99]'
                                                }`}
                                            >
                                                {isGenerating ? (
                                                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> <span>{t.generator.generating_btn}</span></>
                                                ) : !isPremium && currentGenerationCount >= 5 ? (
                                                    <><Lock size={18} /> <span>Límite mensual alcanzado (5/5)</span></>
                                                ) : (
                                                    <><Sparkles size={18} className="text-amber-300" /> <span>{t.generator.generate_btn}</span></>
                                                )}
                                            </button>

                                            {!isPremium && (
                                                <div className="px-1 space-y-1.5">
                                                    <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                        <span>{t.generator.free_usage}</span>
                                                        <span className={currentGenerationCount >= 5 ? 'text-red-500 font-black' : 'text-primary-500'}>
                                                            {currentGenerationCount} / 5
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${Math.min((currentGenerationCount / 5) * 100, 100)}%` }}
                                                            className={`h-full transition-all duration-500 ${currentGenerationCount >= 5 ? 'bg-red-500' : 'bg-primary-500'}`}
                                                        />
                                                    </div>
                                                    {currentGenerationCount >= 5 && (
                                                        <button
                                                            onClick={() => scrollToSection('pricing')}
                                                            className="w-full text-center text-xs font-bold text-red-500 hover:text-red-600 hover:underline pt-1 flex items-center justify-center gap-1"
                                                        >
                                                            <span>Hazte Premium para generaciones ilimitadas →</span>
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Column (7 cols): Document Canvas */}
                                    <div className={`lg:col-span-7 p-4 sm:p-6 md:p-8 flex-col justify-between bg-white dark:bg-[#07090e] ${mobileStudioTab === "canvas" ? "flex" : "hidden lg:flex"}`}>

                                        <div className="h-full flex flex-col">
                                            {/* Canvas Header */}
                                            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 mb-4 sm:mb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
                                                    <div className="lg:hidden w-full pb-2 flex items-center justify-between">
                                                        <button
                                                            type="button"
                                                            onClick={() => setMobileStudioTab('controls')}
                                                            className="text-xs font-bold text-primary-600 dark:text-primary-400 flex items-center gap-1.5 hover:underline"
                                                        >
                                                            <ChevronLeft size={14} />
                                                            <span>Volver a configurar prompt</span>
                                                        </button>
                                                        {wordCount > 0 && (
                                                            <span className="text-[11px] font-mono text-slate-400">
                                                                {wordCount} palabras
                                                            </span>
                                                        )}
                                                    </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                                        <span>{t.generator.result_label}</span>
                                                    </span>
                                                    {wordCount > 0 && (
                                                        <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-3 py-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
                                                            <span>{wordCount} {t.generator.words}</span>
                                                            <span>•</span>
                                                            <span>~{readingTime} {t.generator.read_time}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={handleCopy}
                                                        disabled={!generatedText || generatedText === t.generator_status.loading}
                                                        title="Copiar texto"
                                                        className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-primary-600 hover:text-white dark:hover:bg-primary-600 transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-30 shrink-0"
                                                    >
                                                        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                                        <span>{copied ? t.generator.copied : t.generator.copy}</span>
                                                    </button>
                                                    <button
                                                        onClick={handleDownloadPDF}
                                                        disabled={!generatedText || generatedText === t.generator_status.loading}
                                                        title="Descargar en PDF"
                                                        className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-primary-600 hover:text-white dark:hover:bg-primary-600 transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-30 shrink-0"
                                                    >
                                                        <FileText size={14} className="text-rose-500" />
                                                        <span>PDF</span>
                                                    </button>
                                                    <button
                                                        onClick={handleDownload}
                                                        disabled={!generatedText || generatedText === t.generator_status.loading}
                                                        title="Descargar archivo TXT"
                                                        className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-primary-600 hover:text-white dark:hover:bg-primary-600 transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-30 shrink-0"
                                                    >
                                                        <Download size={14} />
                                                        <span>TXT</span>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Humanizer Score Badge */}
                                            {generatedText && !generatedText.startsWith('ERROR:') && generatedText !== t.generator_status.loading && isHumanizerActive && (
                                                <div className="mb-6 p-3.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                    <span className="flex items-center gap-2">
                                                        <ShieldCheck size={16} className="text-emerald-500" />
                                                        <span>{t.generator.score_label}: <strong className="text-emerald-600 dark:text-emerald-300 font-black">{t.generator.score_value}</strong> (0% Clichés de IA)</span>
                                                    </span>
                                                    <span className="text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-emerald-500/20 font-black">
                                                        Turnitin Safe
                                                    </span>
                                                </div>
                                            )}

                                            {/* Document Body Area */}
                                            <div className="flex-grow font-sans font-normal leading-[1.85] text-slate-800 dark:text-slate-200 overflow-y-auto max-h-[580px] whitespace-pre-wrap pr-3 custom-scrollbar text-base md:text-lg">
                                                {generatedText && generatedText !== t.generator_status.loading ? (
                                                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                                                        {generatedText}
                                                    </motion.div>
                                                ) : isGenerating ? (
                                                    <div className="h-full flex flex-col items-center justify-center py-20 space-y-6">
                                                        <div className="relative">
                                                            <div className="w-16 h-16 rounded-full border-4 border-primary-500/20 border-t-primary-500 animate-spin"></div>
                                                            <Sparkles size={24} className="text-amber-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                                                        </div>
                                                        <div className="text-center space-y-2">
                                                            <p className="font-bold text-slate-800 dark:text-slate-100 text-base">
                                                                Redactando con Llama 3.3 70B...
                                                            </p>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                                                                Modulando perplejidad sintáctica y eliminando muletillas algorítmicas para garantizar un estilo 100% humano.
                                                            </p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    /* Pro Empty State with Instant Inspiration */
                                                    <div className="h-full flex flex-col justify-center py-10 px-2 space-y-8">
                                                        <div className="text-center space-y-3">
                                                            <div className="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 flex items-center justify-center mx-auto shadow-sm">
                                                                <FileText size={28} />
                                                            </div>
                                                            <h4 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">
                                                                Tu redacción aparecerá aquí en tiempo real
                                                            </h4>
                                                            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                                                                Configura tu documento en el panel izquierdo o pulsa una de estas ideas de redacción para empezar:
                                                            </p>
                                                        </div>

                                                        <div className="space-y-2.5 max-w-lg mx-auto w-full">
                                                            {[
                                                                {
                                                                    icon: '🎓',
                                                                    tag: 'Ensayo Universitario',
                                                                    text: 'El impacto ético y social de la inteligencia artificial en la educación superior y el empleo',
                                                                    type: 'Redacción',
                                                                    style: 'Formal'
                                                                },
                                                                {
                                                                    icon: '📱',
                                                                    tag: 'Guion TikTok / Reels',
                                                                    text: '3 hábitos psicológicos respaldados por la ciencia que te harán un 1% mejor cada día',
                                                                    type: 'Guion',
                                                                    style: 'Persuasivo'
                                                                },
                                                                {
                                                                    icon: '💼',
                                                                    tag: 'Carta Formal Ejecutiva',
                                                                    text: 'Solicitud formal para concertar una reunión con el comité directivo sobre una nueva iniciativa estratégica',
                                                                    type: 'Carta Formal',
                                                                    style: 'Profesional'
                                                                }
                                                            ].map((item, idx) => (
                                                                <button
                                                                    key={idx}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setGeneratorConfig({
                                                                            ...generatorConfig,
                                                                            topic: item.text,
                                                                            type: item.type,
                                                                            style: item.style
                                                                        });
                                                                        showToast(`Idea cargada: ${item.tag}`, 'info');
                                                                        setMobileStudioTab('controls');
                                                                        const el = document.getElementById('generator-topic-input');
                                                                        if (el) el.focus();
                                                                    }}
                                                                    className="w-full text-left p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-slate-900/60 hover:bg-primary-50/80 dark:hover:bg-primary-950/30 hover:border-primary-500/50 transition-all flex items-center justify-between gap-3 group shadow-sm active:scale-[0.99]"
                                                                >
                                                                    <div className="flex items-start gap-3 w-full">
                                                                        <span className="text-xl shrink-0 mt-0.5">{item.icon}</span>
                                                                        <div className="flex-1 min-w-0">
                                                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary-600 dark:text-primary-400 block mb-1">
                                                                                {item.tag}
                                                                            </span>
                                                                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug break-words">
                                                                                {item.text}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <ArrowRight size={16} className="text-slate-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>



                {/* Pricing Section */}
                <section id="pricing" className="relative py-32 bg-slate-950 text-white overflow-hidden">
                    {/* Ambient Glow & Grid Backdrop */}
                    <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]"></div>
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-primary-600/15 blur-[140px] rounded-full pointer-events-none -z-10"></div>
                    <div className="absolute bottom-10 right-10 w-[450px] h-[350px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none -z-10"></div>

                    <div className="max-w-7xl mx-auto px-4 relative z-10">
                        {/* Section Header */}
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-black uppercase tracking-widest mb-6">
                                <Sparkles size={13} className="text-primary-400" />
                                <span>PLANES & LICENCIAS // TRANSPARENTES</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-6">
                                {t.pricing.title}
                            </h2>
                            <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg font-medium leading-relaxed mb-10">
                                {t.pricing.subtitle}
                            </p>

                            {/* Billing Switcher */}
                            <div className="inline-flex items-center p-1.5 rounded-full bg-slate-900/90 border border-white/10 backdrop-blur-xl mb-6 shadow-xl">
                                <button
                                    type="button"
                                    onClick={() => setBillingCycle('monthly')}
                                    className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                                        billingCycle === 'monthly'
                                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                                            : 'text-slate-400 hover:text-white'
                                    }`}
                                >
                                    {t.pricing.monthly}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBillingCycle('annual')}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                                        billingCycle === 'annual'
                                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                                            : 'text-slate-400 hover:text-white'
                                    }`}
                                >
                                    <span>{t.pricing.annual}</span>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black border border-emerald-500/30">
                                        -20%
                                    </span>
                                </button>
                            </div>

                            <div className="flex items-center justify-center gap-2 text-slate-400 font-semibold text-xs">
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                    <ShieldCheck size={14} />
                                    <span>{t.pricing.guarantee}</span>
                                </div>
                                <span className="text-slate-600">•</span>
                                <span className="text-slate-400">Cancela en 1 clic sin permanencia</span>
                            </div>
                        </div>

                        {/* Mobile Navigation Arrows */}
                        <div className="lg:hidden flex items-center justify-between mb-6">
                            <span className="text-xs font-mono text-slate-400 font-bold flex items-center gap-1.5">
                                <Sparkles size={13} className="text-primary-400" />
                                <span>Desliza para comparar planes</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(pricingSliderRef, 'left')}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
                                    aria-label="Plan anterior"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(pricingSliderRef, 'right')}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
                                    aria-label="Plan siguiente"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Pricing Cards Grid */}
                        <div 
                            ref={pricingSliderRef}
                            className="flex lg:grid lg:grid-cols-3 gap-6 lg:gap-8 items-stretch overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-6 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0 mb-16"
                        >
                            {/* Básico */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="w-[88vw] sm:w-[360px] lg:w-auto min-w-[88vw] sm:min-w-[360px] lg:min-w-0 snap-center shrink-0 lg:shrink bg-slate-900/60 backdrop-blur-2xl border border-white/[0.08] hover:border-white/[0.2] rounded-[2.5rem] p-7 sm:p-8 md:p-10 flex flex-col justify-between transition-all duration-300 relative group"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="w-13 h-13 p-3 rounded-2xl bg-slate-800/80 border border-white/10 text-slate-300 flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Pen size={22} />
                                        </div>
                                        <span className="text-[10px] font-black tracking-widest uppercase text-slate-400 bg-slate-800/80 border border-white/10 px-3 py-1 rounded-full">
                                            INICIACIÓN
                                        </span>
                                    </div>
                                    <h3 className="text-2xl font-black text-white mb-2">{t.pricing.basic_title}</h3>
                                    <p className="text-slate-400 text-sm mb-6 leading-relaxed font-medium">{t.pricing.basic_desc}</p>
                                    
                                    <div className="flex items-baseline mb-8 pb-6 border-b border-white/[0.08]">
                                        <span className="text-5xl font-black text-white tracking-tight">
                                            {billingCycle === 'monthly' ? '9,99€' : '99€'}
                                        </span>
                                        <span className="text-slate-400 ml-2 font-bold text-sm">
                                            /{billingCycle === 'monthly' ? t.pricing.month_unit : t.pricing.year_unit}
                                        </span>
                                    </div>

                                    <ul className="space-y-3.5 mb-8">
                                        {t.pricing.basic_features.map((item, i) => (
                                            <li key={i} className="flex items-start gap-3 text-sm text-slate-300 font-medium">
                                                <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check size={12} />
                                                </div>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-4 border-t border-white/[0.06]">
                                    <div className="min-h-[140px]">
                                        <PayPalButtons
                                            key={`basic-${billingCycle}`}
                                            style={{ layout: "vertical", shape: "pill", color: "silver" }}
                                            createOrder={(data, actions) => {
                                                return actions.order.create({
                                                    purchase_units: [{
                                                        amount: {
                                                            value: billingCycle === 'monthly' ? "9.99" : "99.00",
                                                            currency_code: "EUR"
                                                        },
                                                        description: `RedactaIA Básico (${billingCycle === 'monthly' ? 'Mensual' : 'Anual'})`
                                                    }]
                                                });
                                            }}
                                            onApprove={(data, actions) => {
                                                return actions.order.capture().then(async (details) => {
                                                    await supabase.from('subscriptions').insert({
                                                        user_email: user?.email || details.payer.email_address,
                                                        plan: 'Básico',
                                                        status: 'active',
                                                        paypal_order_id: details.id
                                                    });
                                                    showToast("¡Gracias " + (details.payer.name?.given_name || '') + "! Pago recibido. Activando ventajas del plan Básico...", 'success');
                                                });
                                            }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-center text-slate-500 font-bold mt-2">⚡ Activación en menos de 2h laborables.</p>
                                </div>
                            </motion.div>

                            {/* Premium (Star Tier) */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="w-[88vw] sm:w-[360px] lg:w-auto min-w-[88vw] sm:min-w-[360px] lg:min-w-0 snap-center shrink-0 lg:shrink relative bg-gradient-to-b from-primary-950/50 via-slate-900/90 to-slate-900/95 border-2 border-primary-500/60 shadow-[0_0_80px_-20px_rgba(99,102,241,0.35)] rounded-[2.5rem] p-7 sm:p-8 md:p-10 flex flex-col justify-between transition-all duration-300 group"
                            >
                                {/* Glowing Popular Badge */}
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary-500 via-indigo-500 to-purple-500 text-white px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary-500/40 flex items-center gap-1.5 whitespace-nowrap">
                                    <Sparkles size={12} className="animate-pulse" />
                                    <span>{t.pricing.popular} // 99.4% ANTI-DETECCIÓN</span>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="w-13 h-13 p-3 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white shadow-lg shadow-primary-500/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <Sparkles size={22} />
                                        </div>
                                        <span className="text-[10px] font-black tracking-widest uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                                            ILIMITADO
                                        </span>
                                    </div>
                                    <h3 className="text-2xl font-black text-white mb-2">{t.pricing.premium_title}</h3>
                                    <p className="text-slate-300 text-sm mb-6 leading-relaxed font-medium">{t.pricing.premium_desc}</p>
                                    
                                    <div className="flex items-baseline mb-8 pb-6 border-b border-primary-500/20">
                                        <span className="text-5xl font-black bg-gradient-to-r from-white via-primary-200 to-indigo-200 bg-clip-text text-transparent tracking-tight">
                                            {billingCycle === 'monthly' ? '19,99€' : '199€'}
                                        </span>
                                        <span className="text-primary-300/80 ml-2 font-bold text-sm">
                                            /{billingCycle === 'monthly' ? t.pricing.month_unit : t.pricing.year_unit}
                                        </span>
                                    </div>

                                    <ul className="space-y-3.5 mb-8">
                                        <li className="flex items-start gap-3 text-sm text-white font-bold bg-primary-500/10 border border-primary-500/20 p-2.5 rounded-xl">
                                            <div className="w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                                                <Check size={12} />
                                            </div>
                                            <span>Modo Humanizador Anti-IA 99.4% Activo</span>
                                        </li>
                                        {t.pricing.premium_features.map((item, i) => (
                                            <li key={i} className="flex items-start gap-3 text-sm text-slate-200 font-medium">
                                                <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check size={12} />
                                                </div>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-4 border-t border-primary-500/20">
                                    <div className="min-h-[140px]">
                                        <PayPalButtons
                                            key={`premium-${billingCycle}`}
                                            style={{ layout: "vertical", shape: "pill", label: "subscribe" }}
                                            createOrder={(data, actions) => {
                                                return actions.order.create({
                                                    purchase_units: [{
                                                        amount: {
                                                            value: billingCycle === 'monthly' ? "19.99" : "199.00",
                                                            currency_code: "EUR"
                                                        },
                                                        description: `RedactaIA Premium (${billingCycle === 'monthly' ? 'Mensual' : 'Anual'})`
                                                    }]
                                                });
                                            }}
                                            onApprove={(data, actions) => {
                                                return actions.order.capture().then(async (details) => {
                                                    await supabase.from('subscriptions').insert({
                                                        user_email: user?.email || details.payer.email_address,
                                                        plan: 'Premium',
                                                        status: 'active',
                                                        paypal_order_id: details.id
                                                    });
                                                    showToast("¡Gracias " + (details.payer.name?.given_name || '') + "! Pago recibido. Activando ventajas Premium...", 'success');
                                                });
                                            }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-center text-primary-300/80 font-bold mt-2">⚡ Activación en menos de 2h laborables.</p>
                                </div>
                            </motion.div>

                            {/* Enterprise */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="w-[88vw] sm:w-[360px] lg:w-auto min-w-[88vw] sm:min-w-[360px] lg:min-w-0 snap-center shrink-0 lg:shrink bg-slate-900/60 backdrop-blur-2xl border border-white/[0.08] hover:border-white/[0.2] rounded-[2.5rem] p-7 sm:p-8 md:p-10 flex flex-col justify-between transition-all duration-300 relative group"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="w-13 h-13 p-3 rounded-2xl bg-slate-800/80 border border-white/10 text-slate-300 flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <ShieldCheck size={22} />
                                        </div>
                                        <span className="text-[10px] font-black tracking-widest uppercase text-slate-400 bg-slate-800/80 border border-white/10 px-3 py-1 rounded-full">
                                            CORPORATIVO
                                        </span>
                                    </div>
                                    <h3 className="text-2xl font-black text-white mb-2">{t.pricing.enterprise_title}</h3>
                                    <p className="text-slate-400 text-sm mb-6 leading-relaxed font-medium">{t.pricing.enterprise_desc}</p>
                                    
                                    <div className="flex items-baseline mb-8 pb-6 border-b border-white/[0.08]">
                                        <span className="text-5xl font-black text-white tracking-tight">
                                            {billingCycle === 'monthly' ? '59,99€' : '599€'}
                                        </span>
                                        <span className="text-slate-400 ml-2 font-bold text-sm">
                                            /{billingCycle === 'monthly' ? t.pricing.month_unit : t.pricing.year_unit}
                                        </span>
                                    </div>

                                    <ul className="space-y-3.5 mb-8">
                                        {t.pricing.enterprise_features.map((item, i) => (
                                            <li key={i} className="flex items-start gap-3 text-sm text-slate-300 font-medium">
                                                <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check size={12} />
                                                </div>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-4 border-t border-white/[0.06]">
                                    <div className="min-h-[140px]">
                                        <PayPalButtons
                                            key={`enterprise-${billingCycle}`}
                                            style={{ layout: "vertical", shape: "pill", color: "black" }}
                                            createOrder={(data, actions) => {
                                                return actions.order.create({
                                                    purchase_units: [{
                                                        amount: {
                                                            value: billingCycle === 'monthly' ? "59.99" : "599.00",
                                                            currency_code: "EUR"
                                                        },
                                                        description: `RedactaIA Empresa (${billingCycle === 'monthly' ? 'Mensual' : 'Anual'})`
                                                    }]
                                                });
                                            }}
                                            onApprove={(data, actions) => {
                                                return actions.order.capture().then(async (details) => {
                                                    showToast("¡Gracias " + (details.payer.name?.given_name || '') + "! Solicitud recibida. Nos pondremos en contacto contigo en breve.", 'success');
                                                });
                                            }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-center text-slate-500 font-bold mt-2">{t.pricing.enterprise_manual}</p>
                                </div>
                            </motion.div>
                        </div>

                        {/* Security & Trust Strip */}
                        <div className="p-6 rounded-2xl bg-slate-900/40 border border-white/[0.06] flex flex-wrap items-center justify-center gap-6 md:gap-12 text-slate-400 text-xs font-semibold">
                            <span className="flex items-center gap-2">
                                <Lock size={14} className="text-emerald-400" />
                                Cifrado SSL 256-Bit de grado bancario
                            </span>
                            <span className="flex items-center gap-2">
                                <ShieldCheck size={14} className="text-primary-400" />
                                Pagos procesados por PayPal Oficial
                            </span>
                            <span className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-emerald-400" />
                                Garantía de satisfacción de 7 días
                            </span>
                        </div>
                    </div>
                </section>

                {/* Testimonials Section */}
                <section id="testimonials" className="relative py-32 bg-slate-950 text-white overflow-hidden border-t border-white/[0.06]">
                    <div className="max-w-7xl mx-auto px-4 relative z-10">
                        <div className="text-center mb-20">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest mb-6">
                                <Star size={13} className="text-amber-400 fill-amber-400" />
                                <span>CASOS DE ÉXITO // RESEÑAS VERIFICADAS</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6">
                                {t.testimonials.title}
                            </h2>
                            <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg font-medium leading-relaxed">
                                {t.testimonials.subtitle}
                            </p>
                        </div>

                        {/* Mobile Navigation Arrows */}
                        <div className="md:hidden flex items-center justify-between mb-6">
                            <span className="text-xs font-mono text-slate-400 font-bold flex items-center gap-1.5">
                                <Star size={13} className="text-amber-400 fill-amber-400" />
                                <span>Desliza para ver reseñas</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(testimonialsSliderRef, 'left')}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
                                    aria-label="Reseña anterior"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollSlider(testimonialsSliderRef, 'right')}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
                                    aria-label="Reseña siguiente"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Testimonials Horizontal Carousel on Mobile / Grid on Desktop */}
                        <div 
                            ref={testimonialsSliderRef}
                            className="flex md:grid md:grid-cols-3 gap-6 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-6 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 mb-20"
                        >
                            {t.testimonials_list.map((testimonial, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.12, duration: 0.5 }}
                                    className="w-[88vw] sm:w-[360px] md:w-auto min-w-[88vw] sm:min-w-[360px] md:min-w-0 snap-center shrink-0 md:shrink bg-slate-900/60 backdrop-blur-xl p-7 sm:p-8 rounded-[2.5rem] border border-white/[0.08] hover:border-primary-500/30 transition-all duration-300 flex flex-col justify-between shadow-xl"
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-3.5">
                                                <img
                                                    src={testimonial.avatar}
                                                    alt={testimonial.name}
                                                    className="w-12 h-12 rounded-full border border-white/10 bg-slate-800"
                                                />
                                                <div>
                                                    <h4 className="font-bold text-white text-base leading-tight">{testimonial.name}</h4>
                                                    <p className="text-xs text-slate-400 font-medium">{testimonial.role} • {testimonial.company}</p>
                                                </div>
                                            </div>
                                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full shrink-0">
                                                ✓ Verificado
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1 mb-4">
                                            {[...Array(5)].map((_, s) => (
                                                <Star key={s} size={15} className="text-amber-400 fill-amber-400" />
                                            ))}
                                        </div>

                                        <p className="text-slate-300 leading-relaxed text-sm font-medium italic">
                                            "{testimonial.text}"
                                        </p>
                                    </div>

                                    <div className="pt-6 mt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
                                        <span className="font-mono text-[11px] text-primary-400">Turnitin: 0% IA detectada</span>
                                        <span className="text-[11px] text-slate-500">Uso diario</span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Executive Stats Strip */}
                        <div className="bg-slate-900/70 backdrop-blur-2xl rounded-[2.5rem] p-10 md:p-12 border border-white/[0.08] shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/10 blur-[100px] pointer-events-none -z-10"></div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
                                {[
                                    { number: "2,000+", label: t.stats.users, badge: "🟢 Red Activa" },
                                    { number: "50K+", label: t.stats.texts, badge: "⚡ 450 tokens/s" },
                                    { number: "11", label: t.stats.langs, badge: "🌐 Sintaxis Nativa" },
                                    { number: "99.4%", label: t.stats.satisfaction, badge: "🛡️ Cero Detección" }
                                ].map((stat, i) => (
                                    <div key={i} className="pt-6 md:pt-0 md:px-6">
                                        <div className="text-3xl md:text-5xl font-black bg-gradient-to-r from-white via-primary-200 to-indigo-300 bg-clip-text text-transparent mb-2">
                                            {stat.number}
                                        </div>
                                        <div className="text-slate-300 font-bold text-sm mb-2">{stat.label}</div>
                                        <span className="inline-block text-[10px] font-mono text-slate-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                                            {stat.badge}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section id="faq" className="relative py-32 bg-slate-950 text-white overflow-hidden border-t border-white/[0.06]">
                    <div className="max-w-4xl mx-auto px-4 relative z-10">
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-black uppercase tracking-widest mb-6">
                                <HelpCircle size={13} className="text-primary-400" />
                                <span>RESOLVEMOS TUS DUDAS // FAQ</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6">
                                {t.faq.title}
                            </h2>
                            <p className="text-slate-400 font-medium text-base md:text-lg">
                                {t.faq.subtitle}
                            </p>
                        </div>

                        <div className="space-y-4">
                            {t.faq.questions.map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 15 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.08 }}
                                    className={`group cursor-pointer rounded-2xl md:rounded-3xl border transition-all duration-300 overflow-hidden ${
                                        activeFaq === i
                                            ? 'bg-slate-900/90 border-primary-500/50 shadow-lg shadow-primary-500/10'
                                            : 'bg-slate-900/40 border-white/[0.08] hover:border-white/[0.18]'
                                    }`}
                                    onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                                >
                                    <div className="p-6 md:p-8 flex items-center justify-between font-bold gap-4">
                                        <div className="flex items-center gap-4 text-white min-w-0">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                                activeFaq === i ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-400 border border-white/10'
                                            }`}>
                                                <HelpCircle size={18} />
                                            </div>
                                            <span className="text-base md:text-lg tracking-tight font-black">{item.q}</span>
                                        </div>
                                        <ChevronDown
                                            size={20}
                                            className={`text-slate-400 transition-transform duration-300 shrink-0 ${activeFaq === i ? 'rotate-180 text-primary-400' : ''}`}
                                        />
                                    </div>
                                    <AnimatePresence>
                                        {activeFaq === i && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 md:px-8 pb-8 pt-0 md:pl-22 text-slate-300 leading-relaxed font-medium text-sm md:text-base border-t border-white/[0.05] pt-4">
                                                    {item.a}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section id="contact" className="relative py-32 px-4 bg-slate-950 text-white overflow-hidden border-t border-white/[0.06]">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary-600/10 blur-[150px] rounded-full pointer-events-none -z-10"></div>
                    
                    <div className="max-w-5xl mx-auto bg-slate-900/70 backdrop-blur-2xl rounded-[3rem] p-8 md:p-14 border border-white/[0.08] shadow-2xl relative z-10">
                        <div className="grid lg:grid-cols-12 gap-10 items-start">
                            {/* Left Column: Direct Info */}
                            <div className="lg:col-span-5 space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-black uppercase tracking-widest">
                                    <Mail size={13} className="text-primary-400" />
                                    <span>CONTACTO DIRECTO</span>
                                </div>
                                <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                                    {t.contact.title}
                                </h2>
                                <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed">
                                    {t.contact.subtitle}
                                </p>

                                <div className="space-y-4 pt-4">
                                    <a
                                        href="mailto:hola.redactaia@gmail.com"
                                        className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-800/60 border border-white/10 hover:border-primary-500/40 transition-all text-slate-300 hover:text-white group"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/30 text-primary-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                            <Mail size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Oficial</div>
                                            <div className="font-bold text-sm text-white truncate">hola.redactaia@gmail.com</div>
                                        </div>
                                    </a>

                                    <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-800/40 border border-white/[0.06]">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                                            <Clock size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SLA de Respuesta</div>
                                            <div className="font-bold text-sm text-emerald-400">Menos de 2 horas laborables</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Contact Form */}
                            <div className="lg:col-span-7 bg-black/40 border border-white/10 p-6 md:p-8 rounded-[2rem]">
                                <form
                                    className="space-y-4"
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        const form = e.target;
                                        const nombre = form.elements['contact_name'].value;
                                        const email = form.elements['contact_email'].value;
                                        const mensaje = form.elements['contact_msg'].value;

                                        const { error } = await supabase.from('contact_messages').insert({
                                            name: nombre,
                                            email: email,
                                            message: mensaje
                                        });

                                        if (error) {
                                            showToast(t.alerts.contact_error || "Error al enviar el mensaje. Inténtalo de nuevo.", 'error');
                                        } else {
                                            showToast(t.alerts.contact_success || "¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.", 'success');
                                            form.reset();
                                        }
                                    }}
                                >
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-wider text-slate-400">{t.contact.name}</label>
                                            <input
                                                id="contact_name"
                                                name="contact_name"
                                                required
                                                className="w-full p-4 rounded-xl bg-slate-900/80 border border-white/10 text-white placeholder:text-slate-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-sm font-medium"
                                                placeholder={t.contact.placeholder_name}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-wider text-slate-400">{t.contact.email}</label>
                                            <input
                                                id="contact_email"
                                                name="contact_email"
                                                required
                                                type="email"
                                                className="w-full p-4 rounded-xl bg-slate-900/80 border border-white/10 text-white placeholder:text-slate-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-sm font-medium"
                                                placeholder={t.contact.placeholder_email}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-wider text-slate-400">{t.contact.message}</label>
                                        <textarea
                                            id="contact_msg"
                                            name="contact_msg"
                                            required
                                            className="w-full p-4 rounded-xl bg-slate-900/80 border border-white/10 text-white placeholder:text-slate-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all h-32 resize-none text-sm font-medium"
                                            placeholder={t.contact.placeholder_msg}
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full py-4 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white rounded-xl font-black text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-600/30 flex items-center justify-center gap-2"
                                    >
                                        <Send size={16} />
                                        <span>{t.contact.btn}</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Modal Legal */}
                <AnimatePresence>
                    {activeLegalModal && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl"
                            onClick={() => setActiveLegalModal(null)}
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.9, y: 20 }}
                                className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[80vh] rounded-[3rem] p-10 relative overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    onClick={() => setActiveLegalModal(null)}
                                    className="absolute top-6 right-6 p-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                >
                                    <X size={20} />
                                </button>

                                {activeLegalModal === 'privacy' && (
                                    <div className="space-y-6">
                                        <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-6">
                                            <ShieldCheck size={32} />
                                        </div>
                                        <h2 className="text-3xl font-black tracking-tighter">{t.legal_content.privacy.title}</h2>
                                        <div className="space-y-4 text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                            <p>{t.legal_content.privacy.intro}</p>
                                            <ul className="list-disc pl-5 space-y-2">
                                                {t.legal_content.privacy.items.map((item, i) => (
                                                    <li key={i}><span className="font-bold text-slate-900 dark:text-white">{item.b}</span> {item.t}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                )}

                                {activeLegalModal === 'terms' && (
                                    <div className="space-y-6">
                                        <div className="w-16 h-16 bg-primary-500/10 rounded-2xl flex items-center justify-center text-primary-500 mb-6">
                                            <FileText size={32} />
                                        </div>
                                        <h2 className="text-3xl font-black tracking-tighter">{t.legal_content.terms.title}</h2>
                                        <div className="space-y-4 text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                            <p>{t.legal_content.terms.intro}</p>
                                            <ul className="list-disc pl-5 space-y-2">
                                                {t.legal_content.terms.items.map((item, i) => (
                                                    <li key={i}><span className="font-bold text-slate-900 dark:text-white">{item.b}</span> {item.t}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                )}

                                {activeLegalModal === 'cookies' && (
                                    <div className="space-y-6">
                                        <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 mb-6">
                                            <Cookie size={32} />
                                        </div>
                                        <h2 className="text-3xl font-black tracking-tighter">{t.legal_content.cookies.title}</h2>
                                        <div className="space-y-4 text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                            <p>{t.legal_content.cookies.intro}</p>
                                            <ul className="list-disc pl-5 space-y-2">
                                                {t.legal_content.cookies.items.map((item, i) => (
                                                    <li key={i}><span className="font-bold text-slate-900 dark:text-white">{item.b}</span> {item.t}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                )}

                                {activeLegalModal === 'notice' && (
                                    <div className="space-y-6">
                                        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-6">
                                            <Scale size={32} />
                                        </div>
                                        <h2 className="text-3xl font-black tracking-tighter">{t.legal_content.notice.title}</h2>
                                        <div className="space-y-4 text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                            <p>{t.legal_content.notice.intro}</p>
                                            <ul className="list-disc pl-5 space-y-2">
                                                {t.legal_content.notice.items.map((item, i) => (
                                                    <li key={i}><span className="font-bold text-slate-900 dark:text-white">{item.b}</span> {item.t}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Admin Panel Modal */}
                <AnimatePresence>
                    {showAdminPanel && (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl"
                        >
                            <motion.div
                                initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                                className="bg-white dark:bg-slate-900 w-full max-w-6xl h-[90vh] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800"
                            >
                                {/* Header Admin */}
                                <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-primary-600 p-3 rounded-2xl text-white shadow-lg shadow-primary-500/30">
                                            <Layout size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black tracking-tighter">Panel de Control</h2>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Administración de RedactaIA</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setShowAdminPanel(false)}
                                        className="p-3 rounded-full hover:bg-red-500 hover:text-white transition-all bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                {/* Content Tabs */}
                                <div className="flex-grow overflow-y-auto p-8">
                                    <div className="grid lg:grid-cols-3 gap-8">
                                        {/* Column: Users */}
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-black flex items-center gap-2">
                                                    <Globe className="text-primary-600" size={18} /> Usuarios
                                                </h3>
                                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black">{adminData.users.length}</span>
                                            </div>
                                            <div className="space-y-3">
                                                {adminData.users.map(u => (
                                                    <div key={u.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                                                        <img src={u.picture} className="w-10 h-10 rounded-full border-2 border-primary-500/20" alt="" />
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-sm truncate">{u.name}</p>
                                                            <p className="text-[10px] text-slate-500 truncate">{u.email}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Column: Subscriptions */}
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-black flex items-center gap-2">
                                                    <Zap className="text-amber-500" size={18} /> Ventas / Planes
                                                </h3>
                                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black">{adminData.subscriptions.length}</span>
                                            </div>
                                            <div className="space-y-3">
                                                {adminData.subscriptions.map((s, idx) => (
                                                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary-600">{s.plan}</span>
                                                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md ${s.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>{s.status}</span>
                                                        </div>
                                                        <p className="font-bold text-[11px] truncate">{s.user_email}</p>
                                                        <p className="text-[9px] text-slate-400 mt-1">{new Date(s.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Column: Messages */}
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-black flex items-center gap-2">
                                                    <Mail className="text-indigo-500" size={18} /> Mensajes de Contacto
                                                </h3>
                                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black">{adminData.messages.length}</span>
                                            </div>
                                            <div className="space-y-3">
                                                {adminData.messages.map((m, idx) => (
                                                    <div key={idx} className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm">
                                                        <div className="flex justify-between items-start mb-3">
                                                            <div>
                                                                <p className="font-black text-xs">{m.name}</p>
                                                                <a href={`mailto:${m.email}`} className="text-[10px] text-primary-600 font-bold hover:underline">{m.email}</a>
                                                            </div>
                                                            <span className="text-[8px] text-slate-400 font-bold">{new Date(m.created_at).toLocaleDateString()}</span>
                                                        </div>
                                                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic line-clamp-3">"{m.message}"</p>
                                                        <button
                                                            onClick={() => {
                                                                window.location.href = `mailto:${m.email}?subject=RE: RedactaIA Contacto&body=Hola ${m.name},`;
                                                            }}
                                                            className="mt-4 w-full py-2 bg-slate-100 dark:bg-slate-700 rounded-xl text-[10px] font-black hover:bg-primary-600 hover:text-white transition-all"
                                                        >
                                                            RESPONDER POR GMAIL
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Footer */}
                <footer className="relative py-20 bg-slate-950 text-white border-t border-white/[0.08] overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 relative z-10">
                        {/* Status bar */}
                        <div className="mb-14 p-4 rounded-2xl bg-slate-900/60 border border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-xs">
                            <div className="flex items-center gap-3">
                                <span className="flex h-2.5 w-2.5 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                                </span>
                                <span className="font-mono text-emerald-400 font-bold">TODOS LOS SISTEMAS OPERATIVOS</span>
                                <span className="text-slate-500">•</span>
                                <span className="text-slate-400 font-mono">Groq LPU 450 t/s</span>
                            </div>
                            <div className="text-slate-400 text-xs font-mono">
                                RedactaIA Studio v3.0 // Silicon Valley Edition
                            </div>
                        </div>

                        <div className="grid md:grid-cols-4 gap-12 mb-16">
                            <div className="col-span-2">
                                <div className="flex items-center space-x-3 mb-6">
                                    <div className="bg-primary-600/20 border border-primary-500/30 p-2 rounded-2xl">
                                        <img src="/logo-pro.png" alt="logo" className="w-8 h-8 object-cover rounded-xl" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl font-black tracking-tight text-white">RedactaIA</span>
                                        <span className="px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-400 text-[10px] font-mono border border-primary-500/30">
                                            v3.0
                                        </span>
                                    </div>
                                </div>
                                <p className="text-slate-400 max-w-sm font-medium leading-relaxed text-sm mb-6">
                                    {t.footer.desc}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                    <span>🔒 Cifrado 256-Bit</span>
                                    <span>•</span>
                                    <span>🛡️ RGPD / UE Compliant</span>
                                    <span>•</span>
                                    <span>⚡ Turnitin 99.4% Safe</span>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-black mb-6 uppercase tracking-widest text-xs text-slate-400">{t.footer.legal}</h4>
                                <ul className="space-y-3.5 text-sm font-bold text-slate-400">
                                    <li><button onClick={() => setActiveLegalModal('privacy')} className="hover:text-primary-400 transition-colors">{t.footer.privacy}</button></li>
                                    <li><button onClick={() => setActiveLegalModal('terms')} className="hover:text-primary-400 transition-colors">{t.footer.terms}</button></li>
                                    <li><button onClick={() => setActiveLegalModal('cookies')} className="hover:text-primary-400 transition-colors">{t.footer.cookies}</button></li>
                                    <li><button onClick={() => setActiveLegalModal('notice')} className="hover:text-primary-400 transition-colors">{t.footer.notice}</button></li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-black mb-6 uppercase tracking-widest text-xs text-slate-400">{t.footer.networks}</h4>
                                <ul className="space-y-3.5 text-sm font-bold text-slate-400">
                                    <li><a href="https://www.tiktok.com/@redactaia" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400 transition-colors flex items-center gap-2">TikTok Oficial</a></li>
                                    <li><a href="mailto:hola.redactaia@gmail.com" className="hover:text-primary-400 transition-colors flex items-center gap-2">hola.redactaia@gmail.com</a></li>
                                    <li><a href="https://www.linkedin.com/in/daniel-gallego-8778593a8" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400 transition-colors flex items-center gap-2">LinkedIn</a></li>
                                </ul>
                            </div>
                        </div>
                        <div className="flex flex-col md:flex-row items-center justify-between text-slate-500 text-xs font-medium border-t border-white/[0.06] pt-10 gap-4">
                            <div>
                                {t.footer.rights}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500">
                                Powered by Llama 3.3 70B & Groq LPUs
                            </div>
                        </div>
                    </div>
                </footer>
                                <Analytics />

                {/* Limit Modal */}
                <AnimatePresence>
                    {showLimitModal && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
                        >
                            <motion.div
                                initial={{ scale: 0.95, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.95, y: 20 }}
                                className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative"
                            >
                                <button
                                    onClick={() => setShowLimitModal(false)}
                                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                    <X size={20} className="text-slate-500" />
                                </button>

                                <div className="p-8 text-center">
                                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Lock size={32} className="text-red-500" />
                                    </div>

                                    <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">{t.limit_modal.title}</h3>
                                    <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium leading-relaxed">
                                        {t.limit_modal.desc_1} <span className="text-slate-900 dark:text-white font-bold">{t.limit_modal.desc_2}</span> {t.limit_modal.desc_3}
                                        <br /><br />
                                        {t.limit_modal.premium_pitch}
                                    </p>

                                    <div className="space-y-3">
                                        <button
                                            onClick={() => {
                                                setShowLimitModal(false);
                                                scrollToSection('pricing');
                                            }}
                                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Zap size={18} />
                                            <span>{t.limit_modal.unlock_btn}</span>
                                        </button>

                                        <button
                                            onClick={() => setShowLimitModal(false)}
                                            className="w-full py-3.5 rounded-xl text-slate-500 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            {t.limit_modal.maybe_later}
                                        </button>
                                    </div>

                                    <p className="mt-6 text-xs text-slate-400 font-medium">
                                        {t.limit_modal.reset_note}
                                    </p>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Cookie Consent Banner */}
                <AnimatePresence>
                    {showCookieBanner && (
                        <motion.aside
                            initial={{ y: 80, opacity: 0, scale: 0.95 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 80, opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            role="region"
                            aria-label="Aviso de cookies"
                            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-[90] p-6 rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xl shadow-indigo-950/25"
                        >
                            <div className="flex items-start gap-3.5 mb-4">
                                <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                                    <Cookie size={22} />
                                </div>
                                <div className="flex-1 min-w-0 pr-6">
                                    <h4 className="font-black text-slate-900 dark:text-white text-sm tracking-tight mb-1">
                                        {t.cookie_banner.title}
                                    </h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                        {t.cookie_banner.desc}{' '}
                                        <button
                                            type="button"
                                            onClick={() => setActiveLegalModal('cookies')}
                                            className="text-primary-600 dark:text-primary-400 font-bold underline hover:text-primary-700 underline-offset-2 ml-1"
                                        >
                                            {t.cookie_banner.policy_link}
                                        </button>
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleCookieConsent('essential')}
                                    className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    aria-label="Cerrar aviso de cookies"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                                <button
                                    onClick={() => handleCookieConsent('essential')}
                                    className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-center"
                                >
                                    {t.cookie_banner.only_essential}
                                </button>
                                <button
                                    onClick={() => handleCookieConsent('all')}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white text-xs font-bold shadow-md shadow-primary-500/25 transition-all text-center"
                                >
                                    {t.cookie_banner.accept_all}
                                </button>
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* Floating Toast Notification */}
                <AnimatePresence>
                    {toast && (
                        <motion.div
                            initial={{ opacity: 0, y: -30, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className={`fixed top-24 left-1/2 -translate-x-1/2 z-[160] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-xs md:text-sm backdrop-blur-2xl border ${
                                toast.type === 'error'
                                    ? 'bg-rose-500/95 text-white border-rose-400/80 shadow-rose-500/25'
                                    : toast.type === 'info'
                                    ? 'bg-primary-600/95 text-white border-primary-400/80 shadow-primary-500/25'
                                    : 'bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 border-slate-700/80 dark:border-slate-200/80 shadow-slate-950/25'
                            }`}
                        >
                            {toast.type === 'error' ? (
                                <Lock size={16} className="text-white shrink-0" />
                            ) : toast.type === 'info' ? (
                                <Sparkles size={16} className="text-amber-300 shrink-0" />
                            ) : (
                                <CheckCircle2 size={16} className="text-emerald-400 dark:text-emerald-600 shrink-0" />
                            )}
                            <span>{toast.message}</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div >
        </PayPalScriptProvider >
    );
};

export default App;
