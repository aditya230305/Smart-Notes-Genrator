/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#202237",
        muted: "#777b91",
        brand: "#684be8",
        "brand-dark": "#5339ce",
      },
      boxShadow: {
        card: "0 10px 35px rgba(34, 36, 67, 0.055)",
      },
    },
  },
  plugins: [],
};
