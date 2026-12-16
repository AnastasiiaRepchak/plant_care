module.exports = {
  darkMode: "class",
  content: ["./*.html", "./js/**/*.js"],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Lora", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        petal: "#E8DEDE",
        sage: "#BCD1C7",
        plum: {
          DEFAULT: "#5C3268",
          hover: "#482552",
          light: "#C89AD4",
        },
        ink: "#1F2421",
        darkbg: "var(--page-dark-bg)",
        darkcard: "var(--page-dark-card)",
      },
    },
  },
  plugins: [],
};
