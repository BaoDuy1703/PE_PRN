/** @type {import('tailwindcss').Config} */
export default {
content: [
'./index.html',
'./src/**/*.{js,jsx,ts,tsx}',
],
theme: {
extend: {
colors: {
base: {
bg: '#ffffff',
card: '#121212',
soft: '#1b1b1b',
line: '#262626',
text: '#e6e6e6',
mute: '#a3a3a3',
},
				// Unified blue brand palette (used across the UI)
				brand: {
					50:  '#eff6ff',
					100: '#dbeafe',
					300: '#93c5fd',
					400: '#60a5fa',
					500: '#3b82f6',
					600: '#2563eb',
                    650: '#6ebbd9',
                    700: '#39a1c8'
				}
},
borderRadius: {
xl2: '1.25rem'
},
boxShadow: {
soft: '0 8px 24px rgba(0,0,0,0.25)'
}
},
},
darkMode: false,
plugins: [],
}