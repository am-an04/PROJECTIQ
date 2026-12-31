/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#040805',
        darkCard: '#09120c',
        darkCardGlass: 'rgba(9, 18, 12, 0.9)',
        darkBorder: '#122a1a',
        redPrimary: '#10b981',
        redDark: '#047857',
        redAccent: '#00ff87',
        greenPrimary: '#10b981',
        greenDark: '#047857',
        greenAccent: '#00ff87',
        rcbRed: '#10b981',
        rcbDarkRed: '#047857',
        rcbGold: '#10b981',
        rcbMetallicGold: '#00ff87',
        aiCyan: '#10b981',
        aiBlue: '#00ff87',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'glow-cyan': '0 0 25px rgba(16, 185, 129, 0.45)',
        'glow-red': '0 0 25px rgba(16, 185, 129, 0.45)',
        'glow-green': '0 0 25px rgba(16, 185, 129, 0.5)',
        'glow-gold': '0 0 25px rgba(0, 255, 135, 0.45)',
        'glow-border': 'inset 0 1px 1px rgba(16, 185, 129, 0.25)',
      },
      backgroundImage: {
        'grid-pattern': "radial-gradient(circle at 1px 1px, rgba(16, 185, 129, 0.1) 1px, transparent 0)",
        'red-black-gradient': "linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(4,8,5,0.98) 50%, rgba(4,120,87,0.35) 100%)",
        'green-black-gradient': "linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(4,8,5,0.98) 50%, rgba(4,120,87,0.35) 100%)",
      },
      animation: {
        'pulse-slow': 'pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        }
      }
    },
  },
  plugins: [],
}
