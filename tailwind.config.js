export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "Arial", "sans-serif"] },
      colors: {
        navy: "#172536",
        canvas: "#f5f6f8",
        primary: "#2463d7",
        ink: "#192639",
      },
      boxShadow: { panel: "0 1px 2px #19263908,0 5px 20px #19263904" },
      keyframes: {
        enter: {
          from: { opacity: 0, transform: "translateY(7px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: { enter: "enter .3s ease both" },
    },
  },
  plugins: [],
};
