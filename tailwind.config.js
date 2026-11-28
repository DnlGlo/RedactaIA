/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
                mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
            },
            colors: {
                ink: {
                    950: '#05050A',
                    900: '#0A0A12',
                    850: '#0E0E18',
                    800: '#13131F',
                    700: '#1C1C2B',
                    600: '#2A2A3D',
                },
                paper: '#F4F1EA',
                brand: {
                    300: '#A9B8FF',
                    400: '#7C93FF',
                    500: '#5468FF',
                    600: '#3D4EEA',
                    700: '#2F3BC2',
                },
                aqua: '#3EE0FF',
                violet: '#9B6BFF',
                human: '#3DF5A7',
                robot: '#FF5C7A',
            },
            letterSpacing: {
                tightest: '-0.055em',
            },
            animation: {
                'spin-slow': 'spin 14s linear infinite',
                marquee: 'marquee var(--marquee-duration, 40s) linear infinite',
                'marquee-reverse': 'marquee var(--marquee-duration, 40s) linear infinite reverse',
                blink: 'blink 1s steps(2, start) infinite',
                shimmer: 'shimmer 2.4s linear infinite',
                float: 'float 7s ease-in-out infinite',
            },
            keyframes: {
                marquee: {
                    from: { transform: 'translateX(0)' },
                    to: { transform: 'translateX(-50%)' },
                },
                blink: { to: { visibility: 'hidden' } },
                shimmer: {
                    from: { backgroundPosition: '200% 0' },
                    to: { backgroundPosition: '-200% 0' },
                },
                float: {
                    '0%,100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-12px)' },
                },
            },
        },
    },
    plugins: [],
};
