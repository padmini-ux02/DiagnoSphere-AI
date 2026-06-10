/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        medical: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#0f766e',     // Organic Forest Green
          600: '#0f5132',     // Deep Forest Green
          700: '#064e3b',     
          800: '#134e4a',
          900: '#1c1917',     // Warm Stone Charcoal
          accent: '#b45309',  // Gold-Bronze Highlight
          secondary: '#9f1239', // Rose Burgundy (Critical warnings)
          dark: '#fdfbf7',    // Warm Sand-Cream background
          card: '#ffffff',    // Crisp white cards
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-subtle': 'pulseSubtle 2.2s infinite ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.88', transform: 'scale(0.97)' },
        }
      }
    },
  },
  plugins: [],
}
