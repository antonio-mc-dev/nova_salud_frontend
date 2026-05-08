/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        verdePrincipal: '#388e3c',
        verdeClaro: '#a5d6a7',
        verdeFondo: '#e8f5e9',
        azulSuave: '#e3f2fd',
        azulOscuro: '#1565c0',
        blanco: '#ffffff',
        grisClaro: '#f5f5f5',
        grisTexto: '#616161',
        rojoEliminar: '#d32f2f',
      }
    },
  },
  plugins: [],
}
