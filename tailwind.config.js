/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mitra: {
          primary: '#38BDF8',
          secondary: '#22D3EE',
          dark: '#F8FAFC',
          lavender: '#1C293A',
          cream: '#0B0F17',
          sidebar: '#0D1420',
          card: '#161F2E',
          cardSecondary: '#1C293A',
          elevated: '#223249',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          subtle: '#94A3B8',
          green: '#0F2D27',
          greenText: '#34D399',
          peach: '#223249',
          peachText: '#CBD5E1',
          border: '#334155',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Plus Jakarta Sans',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 4px 16px rgba(0, 0, 0, 0.35)',
        card: '0 8px 24px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
