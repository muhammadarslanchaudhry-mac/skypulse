/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#243b53',
          900: '#102a43',
          950: '#0a1c2e',
        },
        skyBrand: {
          50: '#eaf6fc',
          100: '#cdeaf8',
          200: '#9dd4f0',
          500: '#2499d5',
          600: '#1a7fb4',
          700: '#156690',
        },
        brand: {
          50: '#eaf6fc',
          100: '#cdeaf8',
          500: '#2499d5',
          600: '#1a7fb4',
          700: '#156690',
          900: '#102a43',
        },
        surface: '#f4f7fa',
        line: '#e1e7ee',
        ink: '#1f2933',
        muted: '#52606d',
      },
      borderRadius: {
        card: '0.875rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 42, 67, 0.06), 0 4px 16px rgba(16, 42, 67, 0.06)',
        raised: '0 2px 4px rgba(16, 42, 67, 0.06), 0 16px 40px rgba(16, 42, 67, 0.12)',
      },
    },
  },
  plugins: [],
};
