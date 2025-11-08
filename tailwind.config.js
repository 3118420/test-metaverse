/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    // ... your existing content paths
  ],
  theme: {
    extend: {
      // Define custom keyframes for the pulsing effect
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
      // Apply the keyframes as animations
      animation: {
        'pulse-ring': 'pulse-ring 1s infinite alternate',
      },
      // Define custom box shadows for the glows
      boxShadow: {
        'cyan-glow': '0 0 10px #00ffff',
      },
      // Define a custom text shadow utility
      textShadow: {
        'cyberpunk': '0 0 7px #fff, 0 0 10px #fff, 0 0 21px #00ffff, 0 0 42px #00ffff',
      },
    },
  },
  plugins: [
    // Add a simple plugin to enable text shadow utility (if you don't have one already)
    function ({ addUtilities, theme }) {
      const newUtilities = {
        '.text-shadow-cyberpunk': {
          textShadow: theme('textShadow.cyberpunk'),
        },
      }
      addUtilities(newUtilities, ['responsive', 'hover'])
    }
  ],
}