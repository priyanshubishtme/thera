/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F5F1ED',
        teal: {
          DEFAULT: '#1B5E5E',
          deep: '#0F4545',
        },
        peach: {
          DEFAULT: '#E8A87C',
          hover: '#DF9A6B',
          ink: '#4A2F1D',
        },
        accent: '#A3562A',
        saved: '#2F6B59',
        coral: '#A8443A',
        neutralink: '#6B6B6B',
        error: '#A8443A',
        night: {
          DEFAULT: '#07152F',
          mid: '#0C2549',
          soft: '#123A6B',
        },
      },
      fontFamily: {
        heading: ['"Cabinet Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Satoshi', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      borderRadius: {
        card: '28px',
        'card-lg': '32px',
      },
      boxShadow: {
        soft: '0 12px 32px -12px rgba(27, 94, 94, 0.18)',
        card: '0 18px 40px -18px rgba(27, 94, 94, 0.25)',
        pill: '0 8px 24px -10px rgba(27, 94, 94, 0.22)',
      },
      maxWidth: {
        column: '480px',
      },
    },
  },
  plugins: [],
};
