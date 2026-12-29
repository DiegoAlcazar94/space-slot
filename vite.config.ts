import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: el juego funciona igual en la raíz de un dominio que en una subcarpeta,
  // como la de GitHub Pages.
  base: './',
});
