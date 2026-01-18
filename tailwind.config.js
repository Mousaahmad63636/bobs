/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        'menu-gray': {
          50: '#ffffff',
          100: '#f8f8f8',
          200: '#eaeaea',
          300: '#d1d1d1',
          400: '#9e9e9e',
          500: '#6b6b6b',
          600: '#4b4b4b',
          700: '#2b2b2b',
          800: '#121212',
          900: '#000000',
        },
        'menu-accent': {
          50: '#f7f7f7',
          500: '#111111',
          600: '#0b0b0b',
          700: '#000000',
        }
      },
      spacing: {
        '15': '3.75rem',
        '18': '4.5rem',
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem',
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
      },
      maxWidth: {
        'mobile': '420px',
      },
      borderRadius: {
        'lg': '0.5rem',
        'xl': '0.75rem',
      }
    },
  },
  plugins: [],
}
