// Una base de datos de mentira, en memoria, con los pocos comandos de Redis que usan api/ranking.js y api/cuenta.js. Para `npm start` y las pruebas: se borra al apagar.
module.exports = () => {
  const B = new Map(), de = (k, f) => { if (!B.has(k)) B.set(k, f()); return B.get(k); }, Z = k => [...de(k, () => new Map())].sort((a, b) => b[1] - a[1]);
  const C = {
    SET: (k, v, nx) => nx === 'NX' && B.has(k) ? null : (B.set(k, String(v)), 'OK'), GET: k => B.get(k) ?? null, DEL: (...k) => k.filter(x => B.delete(x)).length, INCR: k => { const n = +(B.get(k) || 0) + 1; B.set(k, String(n)); return n; }, EXPIRE: () => 1,
    HSET: (k, ...l) => { const m = de(k, () => new Map()); for (let i = 0; i < l.length; i += 2) m.set(l[i], String(l[i + 1])); return l.length / 2; }, HDEL: (k, ...f) => { const m = B.get(k); return m ? f.filter(x => m.delete(x)).length : 0; }, HSETNX: (k, f, v) => { const m = de(k, () => new Map()); return m.has(f) ? 0 : (m.set(f, String(v)), 1); }, HGET: (k, f) => B.get(k)?.get(f) ?? null, HMGET: (k, ...f) => f.map(x => C.HGET(k, x)),
    ZADD: (k, gt, ch, p, x) => { const m = de(k, () => new Map()); if (m.has(x) && m.get(x) >= +p) return 0; m.set(x, +p); return 1; }, ZREM: (k, x) => +!!B.get(k)?.delete(x), ZCARD: k => Z(k).length, ZREVRANK: (k, x) => { const i = Z(k).findIndex(y => y[0] === x); return i < 0 ? null : i; }, ZRANGE: (k, a, b) => Z(k).slice(a, b + 1).flatMap(y => [y[0], String(y[1])])
  };
  return async l => l.map(([c, ...a]) => C[c](...a));
};
