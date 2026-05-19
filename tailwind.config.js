/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        space: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        cyber: {
          400: '#00F0FF', // Cyber Teal
          500: '#00D0FF', 
          600: '#00A0FF',
        },
        violet: {
          400: '#B000FF', // Electric Violet
          500: '#8A2BE2',
        },
        dark: {
          900: '#050505', // Vantablack base
          800: '#0a0a0a',
          700: '#121212',
          600: '#1a1a1a',
        }
      },
      animation: {
        'gradient': 'gradient 8s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 20px rgba(0,240,255,0.2)' },
          '50%': { opacity: .7, boxShadow: '0 0 40px rgba(176,0,255,0.4)' },
        }
      },
    },
  },
  plugins: [],
}
