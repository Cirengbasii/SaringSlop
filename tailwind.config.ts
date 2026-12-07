import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Outfit Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      colors: {
        charcoal: {
          DEFAULT: '#18191C',
          surface: '#25272C',
          border: '#2F3239',
        },
        canvas: '#ECECEE',
        lime: {
          acid: '#D2F159',
          hover: '#C6E846',
        },
        lavender: {
          soft: '#C5B9F6',
          tint: '#EFEBFD',
        },
        ink: {
          primary: '#141518',
          muted: '#6E717A',
          subtle: '#9A9DA6',
        },
      },
      borderRadius: {
        shell: '28px',
        bento: '24px',
      },
      boxShadow: {
        bento: '0 2px 10px rgba(0, 0, 0, 0.02)',
      },
    },
  },
  plugins: [],
};

export default config;
