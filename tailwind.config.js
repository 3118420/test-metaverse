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
        // Adjusted for the "hands holding headset" intro image
        'headset-intro-zoom': {
          '0%': {
            transform: 'scale(1)',
            opacity: '1',
            filter: 'blur(0px)'
          },
          '70%': { // Zoom in significantly before fading out
            transform: 'scale(2.5)',
            opacity: '1',
            filter: 'blur(2px)'
          },
          '100%': { // Fade out as it's 'worn'
            transform: 'scale(3)',
            opacity: '0',
            filter: 'blur(5px)'
          },
        },
        'fade-in-content': { // New keyframe for content fading in
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      animation: {
        'pulse-ring': 'pulse-ring 1s infinite alternate',
        'headset-intro-zoom': 'headset-intro-zoom 2s ease-in-out forwards',
        'fade-in-content': 'fade-in-content 0.8s ease-out forwards', // Apply to loading content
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