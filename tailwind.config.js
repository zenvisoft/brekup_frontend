/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        diner: {
          bg: '#0A0C14',
          surface: '#111422',
          'surface-elevated': '#171B2E',
          border: '#1E243A',
          'border-light': '#2A3350',
          lavender: '#B89EFF',
          'lavender-light': '#D4C4FF',
          'lavender-hover': '#A78BFA',
          'lavender-dark': '#8B5CF6',
          emerald: '#34D399',
          'emerald-glow': 'rgba(52, 211, 153, 0.25)',
          'lavender-glow': 'rgba(184, 158, 255, 0.25)',
          'sticky-purple': '#DDD6FE',
          'sticky-mint': '#A7F3D0',
          paper: '#F8F6FF'
        },
        funky: {
          pink: '#FF2A85',
          pinkGlow: 'rgba(255, 42, 133, 0.4)',
          purple: '#9055FF',
          acid: '#39FF14',
          cyan: '#00F0FF',
          amber: '#FFB800',
          coral: '#FF4D6D',
          dark: '#080A11',
          card: '#101322',
          border: '#1E243A'
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
        syne: ['Syne', 'Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'funky-lavender': '0 0 25px rgba(184, 158, 255, 0.35)',
        'funky-pink': '0 0 25px rgba(255, 42, 133, 0.35)',
        'funky-acid': '0 0 20px rgba(57, 255, 20, 0.3)',
        'funky-amber': '0 0 20px rgba(255, 184, 0, 0.35)',
        'inner-card': 'inset 0 1px 1px rgba(255, 255, 255, 0.08), inset 0 -1px 1px rgba(0, 0, 0, 0.5)'
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'orbit-spin': 'orbit 20s linear infinite',
        'fade-in': 'fadeIn 0.25s ease-out forwards',
        'scale-up': 'scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'funky-float': 'funkyFloat 3.5s ease-in-out infinite',
        'funky-wiggle': 'funkyWiggle 1s ease-in-out infinite',
        'sticker-pop': 'stickerPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.6 },
        },
        orbit: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' }
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        scaleUp: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        },
        funkyFloat: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-6px) rotate(1.5deg)' }
        },
        funkyWiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' }
        },
        stickerPop: {
          '0%': { transform: 'scale(0.8) rotate(-10deg)', opacity: '0' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' }
        }
      }
    },
  },
  plugins: [],
}
