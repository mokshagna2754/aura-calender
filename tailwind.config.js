/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	darkMode: 'class',
	theme: {
		extend: {
			colors: {
				primary: { DEFAULT: "#3B82F6" },
				accent: "#3B82F6",
				bg: "#F9FAFB",
				text: "#1F2937",
				muted: "#6B7280",
				border: "#E5E7EB",
				indicator: "#F97316",
			},
			boxShadow: {
				modal: "0 10px 25px rgba(0,0,0,0.08)",
			},
		},
	},
	plugins: [],
};
