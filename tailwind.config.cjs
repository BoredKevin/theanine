/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        hearth: {
          text: "var(--th-text-primary)",
          muted: "var(--th-text-muted)",
          focus: "var(--th-focus-ring)",
        },
      },
    },
  },
  plugins: [],
};
