// Tailwind-instellingen van de site. Hieruit wordt css/tailwind.css gebouwd (zie tailwind/README.md).
// Dit is dezelfde config die eerder in elke pagina stond (tailwind.config = {...}).
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['../*.html', '../js/**/*.js'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#FBEEF0',
          100: '#F3D9DD',
          300: '#C77E8C',
          500: '#93374B',
          600: '#7A1F35',
          700: '#5C1727',
          900: '#3A0E18',
        },
        warm: {
          50:  '#FDFAF6',
          100: '#F7F1EA',
        },
        ink: {
          900: '#241B1D',
          700: '#4A3B3E',
          500: '#77646A',
        },
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      maxWidth: {
        'container': '1280px',
      },
    },
  },
};
