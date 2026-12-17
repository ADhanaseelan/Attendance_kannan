export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "Arial", "sans-serif"] },
      colors: {
        navy: "#141e32",
        canvas: "#f4f6fa",
        primary: "#4258d6",
        ink: "#19243a",
      },
      boxShadow: { panel: "0 1px 2px #19243a08,0 5px 20px #19243a04" },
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
