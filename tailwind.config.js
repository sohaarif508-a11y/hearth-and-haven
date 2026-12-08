/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          cream: '#FAF8F5',
          linen: '#F3EFE9',
          sage: '#2D4A3E',
          'sage-dark': '#21382E',
          terracotta: '#B85D3B',
          charcoal: '#1C1917',
        },
      },
    },
  },
  plugins: [],
};
