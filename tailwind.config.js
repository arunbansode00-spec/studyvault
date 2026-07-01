/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50:'#eef2ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81' },
        surface: { 0:'#ffffff',50:'#f8fafc',100:'#f1f5f9',200:'#e2e8f0',300:'#cbd5e1' },
      },
      fontFamily: { sans: ['Inter','system-ui','sans-serif'] },
      boxShadow: {
        'panel': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card': '0 2px 8px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04)',
        'modal': '0 20px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.08)',
        'dropdown': '0 8px 24px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.06)',
      },
      animation: {
        'fade-in':'fadeIn 0.2s ease-out',
        'slide-up':'slideUp 0.3s cubic-bezier(0.16,1,0.3,1)',
        'slide-in-left':'slideInLeft 0.25s cubic-bezier(0.16,1,0.3,1)',
        'shimmer':'shimmer 1.6s infinite',
      },
      keyframes: {
        fadeIn:{ from:{opacity:0}, to:{opacity:1} },
        slideUp:{ from:{opacity:0,transform:'translateY(10px)'}, to:{opacity:1,transform:'translateY(0)'} },
        slideInLeft:{ from:{opacity:0,transform:'translateX(-8px)'}, to:{opacity:1,transform:'translateX(0)'} },
        shimmer:{ '0%':{backgroundPosition:'-400px 0'}, '100%':{backgroundPosition:'400px 0'} },
      }
    }
  },
  plugins: [],
}
