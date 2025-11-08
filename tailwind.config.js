/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Custom Keyframes for VR Headset Pulse
      keyframes: {
        'pulse-ring': {
          '0%': { 
            boxShadow: '0 0 20px #00ffff, inset 0 0 20px #00ffff' 
          },
          '100%': { 
            boxShadow: '0 0 35px #00ffff, inset 0 0 35px #00ffff' 
          },
        },
      },
      // Custom Animations
      animation: {
        'pulse-ring': 'pulse-ring 1s infinite alternate',
      },
      // Custom Glow Box Shadows
      boxShadow: {
        'cyan-glow': '0 0 10px #00ffff',
      },
      // Custom Text Shadows for the Title
      textShadow: {
        'cyberpunk': '0 0 7px #fff, 0 0 10px #fff, 0 0 21px #00ffff, 0 0 42px #00ffff',
      },
    },
  },
  // Plugin to enable the text-shadow utility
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