/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'pulse-ring': {
          '0%': { 
            boxShadow: '0 0 20px #00ffff, inset 0 0 20px #00ffff' 
          },
          '100%': { 
            boxShadow: '0 0 35px #00ffff, inset 0 0 35px #00ffff' 
          },
        },
        // NEW: Keyframe for the initial headset appearance and zoom
        'headset-intro': {
          '0%': { 
            transform: 'scale(0.5) translateY(-50%)', 
            opacity: '0',
            filter: 'blur(5px)'
          },
          '50%': { 
            transform: 'scale(1.1) translateY(0%)', 
            opacity: '1',
            filter: 'blur(0px)'
          },
          '100%': { 
            transform: 'scale(1) translateY(0%)', 
            opacity: '1',
            filter: 'blur(0px)'
          },
        }
      },
      animation: {
        'pulse-ring': 'pulse-ring 1s infinite alternate',
        // NEW: Animation for the headset intro
        'headset-intro': 'headset-intro 1.5s ease-out forwards',
      },
      boxShadow: {
        'cyan-glow': '0 0 10px #00ffff',
      },
      textShadow: {
        'cyberpunk': '0 0 7px #fff, 0 0 10px #fff, 0 0 21px #00ffff, 0 0 42px #00ffff',
      },
    },
  },
  plugins: [
    function ({ addUtilities, theme }) {
      const newUtilities = {
        '.text-shadow-cyberpunk': {
          textShadow: theme('textShadow.cyberpunk'),
        },
      }
      addUtilities(newUtilities, ['responsive', 'hover'])
    }
  ],
};