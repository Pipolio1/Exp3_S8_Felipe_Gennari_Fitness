import { defineConfig } from 'cypress';

// La URL es configurable con CYPRESS_BASE_URL para correr las pruebas
// contra otro servidor (CI, preview de producción, etc.). Por defecto
// apunta a la subruta del base de Vite en el puerto dev.
export default defineConfig({
  e2e: {
    baseUrl:
      process.env.CYPRESS_BASE_URL ??
      'http://localhost:5173/Exp3_S8_Felipe_Gennari_Fitness/',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    video: false,
  },
});
