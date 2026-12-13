// Ejecuta las pruebas E2E de forma portable (Windows, Linux, macOS y CI),
// sin depender de la sintaxis `set` de cmd.
//
// - Elimina ELECTRON_RUN_AS_NODE del entorno: si está definida (p. ej. de
//   forma global en Windows), Electron arranca como Node puro y Cypress
//   falla con "bad option: --smoke-test". `delete process.env` es la única
//   forma confiable de quitarla: asignar '' o '0' no equivale a unset.
// - Espera a que el servidor responda y luego lanza Cypress, todo con
//   start-server-and-test.
// - La URL es configurable con CYPRESS_BASE_URL (por defecto, la subruta
//   del dev server de Vite), para apuntar a producción o CI.
import { spawn } from 'node:child_process';

delete process.env.ELECTRON_RUN_AS_NODE;

const url =
  process.env.CYPRESS_BASE_URL ??
  'http://localhost:5173/Exp3_S8_Felipe_Gennari_Fitness/';
const mode = process.argv[2] === 'open' ? 'open' : 'run';

const child = spawn(
  `npx start-server-and-test dev:e2e "${url}" "cypress ${mode}"`,
  { stdio: 'inherit', shell: true }
);

child.on('exit', (code) => process.exit(code ?? 1));
