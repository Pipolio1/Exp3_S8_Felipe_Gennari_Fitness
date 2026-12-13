import { reloadPage } from '../navigation';

describe('reloadPage', () => {
  test('invoca window.location.reload sin lanzar errores', () => {
    // jsdom registra la navegación como "no implementada" en la consola
    // virtual, pero la llamada en sí no falla.
    expect(() => reloadPage()).not.toThrow();
  });
});
