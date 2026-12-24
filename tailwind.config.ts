import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0B0C10',
        surface: {
          DEFAULT: '#111319',
          elevated: '#161922',
          subtle: '#0E1016',
        },
        line: {
          DEFAULT: '#232630',
          strong: '#313543',
          subtle: '#1A1C24',
        },
        ink: {
          primary: '#F3F4F8',
          secondary: '#A5AAC0',
          muted: '#858B9F',
        },
        accent: {
          violet: '#9B8AFF',
          'violet-hover': '#AEA0FF',
          'violet-soft': 'rgba(155, 138, 255, 0.12)',
          blue: '#719AFF',
          'blue-soft': 'rgba(113, 154, 255, 0.12)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        card: '10px',
        panel: '12px',
        control: '8px',
      },
      boxShadow: {
        panel: '0 24px 64px -24px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.03) inset',
        layer: '0 12px 32px -12px rgba(0, 0, 0, 0.6)',
        control: '0 1px 2px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.06) inset',
        violet: '0 0 0 1px rgba(155, 138, 255, 0.35), 0 8px 24px -8px rgba(155, 138, 255, 0.25)',
      },
      transitionTimingFunction: {
        craft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config;
