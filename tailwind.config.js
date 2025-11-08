/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        // Keeps the old pulse-ring keyframe
        'pulse-ring': {
          '0%': { 
            boxShadow: '0 0 20px #00ffff, inset 0 0 20px #00ffff' 
          },
          '100%': { 
            boxShadow: '0 0 35px #00ffff, inset 0 0 35px #00ffff' 
          },
        },
        // Keyframe for content fading in when the headset is 'worn'
        'fade-in-content': { 
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        // Keyframe for glitch animation (used by pseudo-elements)
        'glitch-anim': {
            '0%': { clip: 'rect(28px, 9999px, 34px, 0)', transform: 'skew(0.5deg)' },
            '10%': { clip: 'rect(78px, 9999px, 86px, 0)', transform: 'skew(0.2deg)' },
            '20%': { clip: 'rect(61px, 9999px, 73px, 0)', transform: 'skew(-0.5deg)' },
            '30%': { clip: 'rect(10px, 9999px, 20px, 0)', transform: 'skew(0.7deg)' },
            '40%': { clip: 'rect(54px, 9999px, 66px, 0)', transform: 'skew(-0.3deg)' },
            '50%': { clip: 'rect(12px, 9999px, 25px, 0)', transform: 'skew(0.1deg)' },
            '60%': { clip: 'rect(80px, 9999px, 95px, 0)', transform: 'skew(-0.6deg)' },
            '70%': { clip: 'rect(33px, 9999px, 49px, 0)', transform: 'skew(0.4deg)' },
            '80%': { clip: 'rect(66px, 9999px, 79px, 0)', transform: 'skew(-0.2deg)' },
            '90%': { clip: 'rect(40px, 9999px, 55px, 0)', transform: 'skew(0.3deg)' },
            '100%': { clip: 'rect(15px, 9999px, 27px, 0)', transform: 'skew(-0.4deg)' }
        },
        // NEW: Keyframe for the warp/zoom out transition effect
        'warp-zoom-out': {
          '0%': { 
            opacity: '1', 
            transform: 'scale(1)', 
            filter: 'blur(0px) brightness(1)' 
          },
          '100%': { 
            opacity: '0', 
            transform: 'scale(5)', // Significant zoom out
            filter: 'blur(10px) brightness(3)' // Blur and brightness effect
          },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1s infinite alternate',
        'fade-in-content': 'fade-in-content 0.7s ease-out forwards', // Updated duration based on common practice
        'glitch': 'glitch-anim 3s infinite linear alternate-reverse', // Applied to the main title text
        // NEW: Animation utility for the warp effect
        'warp-zoom-out': 'warp-zoom-out 1s cubic-bezier(0.2, 0, 0.8, 1) forwards',
      },
      boxShadow: {
        'cyan-glow': '0 0 10px #00ffff, 0 0 20px rgba(0, 255, 255, 0.4)', // Enhanced glow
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