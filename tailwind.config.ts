import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          900: '#0c4a6e',
        },
        healthcare: {
          blue: '#0f172a',
          teal: '#14b8a6',
          mint: '#d9f99d',
          red: '#ef4444',
          amber: '#f59e0b',
        },
      },
      fontSize: {
        kiosk: ['20px', '1.5'],
      },
      minHeight: {
        touch: '64px',
      },
      boxShadow: {
        kiosk: '0 20px 50px rgba(15, 23, 42, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;
