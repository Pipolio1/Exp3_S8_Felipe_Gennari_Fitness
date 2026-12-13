import {
  getCached,
  setCached,
  invalidate,
  pruneExpired,
  getPending,
  setPending,
  clearPending,
} from '../cache';

describe('cache en memoria', () => {
  test('guarda y recupera un valor por clave', () => {
    setCached('k1', { hola: 'mundo' });
    expect(getCached('k1')).toEqual({ hola: 'mundo' });
  });

  test('devuelve undefined para una clave inexistente', () => {
    expect(getCached('clave-que-no-existe')).toBeUndefined();
  });

  test('invalidate elimina la entrada', () => {
    setCached('k2', 'valor');
    invalidate('k2');
    expect(getCached('k2')).toBeUndefined();
  });

  test('expira las entradas pasado el TTL de 5 minutos', () => {
    const realNow = Date.now();
    setCached('k3', 'antiguo');

    const spy = jest.spyOn(Date, 'now').mockReturnValue(realNow + 6 * 60 * 1000);
    expect(getCached('k3')).toBeUndefined();
    spy.mockRestore();
    invalidate('k3');
  });

  test('la lectura es pura: no borra la entrada vencida', () => {
    const realNow = Date.now();
    setCached('k4', 'antiguo');

    const spy = jest.spyOn(Date, 'now').mockReturnValue(realNow + 6 * 60 * 1000);
    expect(getCached('k4')).toBeUndefined();
    spy.mockRestore();

    // La entrada sigue almacenada: no se eliminó durante la lectura.
    expect(getCached('k4')).toBe('antiguo');
    invalidate('k4');
  });

  test('pruneExpired elimina las entradas vencidas fuera del render', () => {
    const realNow = Date.now();
    setCached('k5', 'antiguo');

    const spy = jest.spyOn(Date, 'now').mockReturnValue(realNow + 6 * 60 * 1000);
    pruneExpired();
    spy.mockRestore();

    expect(getCached('k5')).toBeUndefined();
  });
});

describe('registro de peticiones en curso', () => {
  test('setPending registra la promesa y la limpia al resolverse', async () => {
    const promise = Promise.resolve('listo');
    setPending('p1', promise);
    expect(getPending('p1')).toBe(promise);

    await promise;
    // El callback de limpieza corre como microtarea tras la resolución.
    await Promise.resolve();
    expect(getPending('p1')).toBeUndefined();
  });

  test('clearPending solo quita la promesa si sigue siendo la misma', () => {
    const original = Promise.resolve('a');
    const otra = Promise.resolve('b');
    setPending('p2', original);

    // Una promesa distinta no debe borrar el registro.
    clearPending('p2', otra);
    expect(getPending('p2')).toBe(original);

    clearPending('p2', original);
    expect(getPending('p2')).toBeUndefined();
  });
});
