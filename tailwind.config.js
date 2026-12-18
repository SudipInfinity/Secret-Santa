/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,mdx}',
    './components/**/*.{js,jsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        pine: {
          100: '#e3ece6',
          300: '#9db8a9',
          500: '#2f5d47',
          700: '#143526',
          800: '#0e281d',
          900: '#0a1f17',
          950: '#06100c',
        },
        cream: '#fdf6e8',
        gold: '#f0c04a',
        berry: '#d64545',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        // Warm gold accent used for primary actions
        'ida-gradient': 'linear-gradient(to right, #fde047, #fcd34d, #f59e0b)',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 12px 2px currentColor' },
          '50%': { opacity: '0.4', boxShadow: '0 0 2px 0 currentColor' },
        },
        shake: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '20%': { transform: 'rotate(-8deg)' },
          '40%': { transform: 'rotate(8deg)' },
          '60%': { transform: 'rotate(-6deg)' },
          '80%': { transform: 'rotate(6deg)' },
        },
        bobble: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        confetti: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '0' },
        },
        unwrap: {
          '0%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
          '50%': { transform: 'scale(1.2) rotate(-10deg)', opacity: '1' },
          '100%': { transform: 'scale(0.2) rotate(15deg)', opacity: '0' },
        },
        sleigh: {
          '0%': { transform: 'translateX(-15vw)' },
          '40%, 100%': { transform: 'translateX(110vw)' },
        },
        bunting: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },
      animation: {
        twinkle: 'twinkle 2s ease-in-out infinite',
        shake: 'shake 1.6s ease-in-out infinite',
        bobble: 'bobble 2s ease-in-out infinite',
        confetti: 'confetti 3s linear forwards',
        unwrap: 'unwrap 0.9s ease-in forwards',
        sleigh: 'sleigh 22s linear infinite',
        bunting: 'bunting 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
