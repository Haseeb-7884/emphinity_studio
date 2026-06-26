/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#e3f0fd',
          100: '#bbdafb',
          200: '#8ec3f8',
          300: '#61abf5',
          400: '#42A5F5',
          500: '#1E88E5',
          600: '#1565C0',
          700: '#0d47a1',
          800: '#0a3880',
          900: '#072860',
        },
        navy:      '#0D1B2A',
        lightblue: '#F0F4FF',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
