// Genera los datos cifrados de cada empresa (carpeta datos/).
// Cada empresa recibe SOLO sus filas y el agregado del resto (media, P25, P75), cifrado con una clave propia.
// Lo corre la GitHub Action «Datos por empresa» (todos los días y a mano). Necesita los secretos SHEET_ID y MASTER.
//   SHEET_ID=... MASTER=... node scripts/empresas.mjs            (lee la planilla)
//   CSV_DIR=/carpeta MASTER=... node scripts/empresas.mjs        (lee CSV locales, para probar)
import vm from 'node:vm';
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync } from 'node:fs';
import { createHmac, webcrypto as c } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const MASTER = process.env.MASTER; if (!MASTER) throw new Error('Falta MASTER');
const GIDS = { res: '580287880', mb: '0', pat: '1523790835', exi: '707284321', ger: '1786228840', gan: '251823015', hac: '903355593', act: '570494048' };

const html = readFileSync(join(raiz, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const P = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : P, set: () => true, apply: () => P, construct: () => P });
const store = { getItem: () => null, setItem() {}, removeItem() {} };
const ctx = { console, crypto: c, atob, btoa, TextEncoder, TextDecoder, Intl, setTimeout, clearTimeout, sessionStorage: store, localStorage: store,
  document: { querySelector: () => P, querySelectorAll: () => [], getElementById: () => P, createElement: () => P, createElementNS: () => P, addEventListener() {}, body: P, documentElement: P },
  addEventListener() {}, getComputedStyle: () => ({ getPropertyValue: () => '' }), innerWidth: 1200, innerHeight: 800, fetch: async () => { throw new Error('sin red') } };
ctx.window = ctx; vm.createContext(ctx);
for (const s of scripts) vm.runInContext(s, ctx);

async function hoja(n) {
  if (process.env.CSV_DIR) { try { return readFileSync(join(process.env.CSV_DIR, n + '.csv'), 'utf8') } catch { return null } }
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${process.env.SHEET_ID}/export?format=csv&gid=${GIDS[n]}`);
  if (!r.ok) { if (n === 'res' || n === 'mb') throw new Error(`No se pudo leer la hoja ${n}: HTTP ${r.status}`); return null }
  return r.text();
}
const T = {};
for (const n of Object.keys(GIDS)) { const t = await hoja(n); T[n] = t == null ? null : vm.runInContext('parseCSV', ctx)(t) }
ctx.__T = T;
vm.runInContext('parseAll(__T.res,__T.mb,__T.pat,__T.exi,__T.ger,__T.gan,__T.hac,__T.act)', ctx);
const emps = JSON.parse(vm.runInContext('JSON.stringify(ALL.EMPS)', ctx));

const dir = join(raiz, 'datos'); mkdirSync(dir, { recursive: true });
const hm = (msg) => createHmac('sha256', MASTER).update(msg).digest();
const escritos = new Set();
for (const E of emps) {
  const json = vm.runInContext(`JSON.stringify(bundleFor(${JSON.stringify(E)}))`, ctx);
  const kb = hm('empresa:' + E), nombre = hm('archivo:' + E).toString('hex').slice(0, 24);
  const iv = createHmac('sha256', kb).update(json).digest().subarray(0, 12); // mismo contenido -> mismo archivo
  const key = await c.subtle.importKey('raw', kb, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(json)));
  writeFileSync(join(dir, nombre + '.bin'), Buffer.concat([iv, ct]));
  escritos.add(nombre + '.bin');
  console.log(`${E}: ${(json.length / 1024).toFixed(0)} KB`);
}
for (const f of readdirSync(dir)) if (f.endsWith('.bin') && !escritos.has(f)) unlinkSync(join(dir, f));
console.log(`Listo: ${emps.length} empresas.`);
