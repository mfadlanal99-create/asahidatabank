/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        asahimas: {
          red: '#E5322D',
          'red-hover': '#C8231E',
          blue: '#0F4C81',
          'blue-light': '#1E6BB8',
          orange: '#F97316',
          obsidian: '#080C14',
          surface: '#111827',
          'surface-elevated': '#182234',
        },
      },
      boxShadow: {
        'tool-card': '0 4px 20px -4px rgba(15, 76, 129, 0.08), 0 2px 8px -2px rgba(0, 0, 0, 0.04)',
        'tool-card-hover': '0 14px 32px -6px rgba(229, 50, 45, 0.14), 0 6px 14px -4px rgba(15, 76, 129, 0.1)',
      },
    },
  },
  plugins: [],
};
