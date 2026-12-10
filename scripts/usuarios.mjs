// Usuarios del tablero (usuario + contraseña).
// Cada usuario guarda, cifrado con su usuario y contraseña, el ID de la planilla: sin credenciales, la página no revela qué planilla lee.
//
//   node scripts/usuarios.mjs listar
//   node scripts/usuarios.mjs agregar <usuario> <contraseña> --con <usuarioExistente> <contraseñaExistente>
//   node scripts/usuarios.mjs quitar <usuario>
//   node scripts/usuarios.mjs inicial <usuario> <contraseña> <ID_PLANILLA>      (solo la primera vez)
//   node scripts/usuarios.mjs maestra --con <admin> <contraseñaAdmin>          (crea la clave maestra de las empresas, una sola vez)
//   node scripts/usuarios.mjs empresa <usuario> <contraseña> <EMPRESA> --con <admin> <contraseñaAdmin>
//       Acceso de una empresa: ve solo sus datos y el resto agregado. No recibe el ID de la planilla.
//
// Después: git commit -am "Usuarios" && git push
import { webcrypto as c, createHash, createHmac, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const GIDS = { resumen: '580287880', mb: '0' };
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
const html = readFileSync(file, 'utf8');
const re = /\/\*CIFRADO\*\/(.*?)\/\*FIN\*\//s;
const lista = JSON.parse(html.match(re)[1]);
const b64 = u => Buffer.from(u).toString('base64');
const b64d = s => Uint8Array.from(Buffer.from(s, 'base64'));
const hu = u => createHash('sha256').update(u.trim().toLowerCase()).digest('hex').slice(0, 12);
const secreto = (u, p) => new TextEncoder().encode(u.trim().toLowerCase() + '\n' + p);
async function clave(u, p, salt, uso) {
  const base = await c.subtle.importKey('raw', secreto(u, p), 'PBKDF2', false, ['deriveKey']);
  return c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, [uso]);
}
async function cifrar(u, p, cfg) {
  const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
  const ct = await c.subtle.encrypt({ name: 'AES-GCM', iv }, await clave(u, p, salt, 'encrypt'), new TextEncoder().encode(JSON.stringify(cfg)));
  return { u: hu(u), salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
async function descifrar(u, p) {
  for (const a of lista) {
    try {
      const pt = await c.subtle.decrypt({ name: 'AES-GCM', iv: b64d(a.iv) }, await clave(u, p, b64d(a.salt), 'decrypt'), b64d(a.ct));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch {}
  }
  throw new Error('Usuario o contraseña existentes incorrectos');
}
const guardar = l => { writeFileSync(file, html.replace(re, `/*CIFRADO*/${JSON.stringify(l)}/*FIN*/`)); console.log(`Listo: ${l.length} usuario(s). Subí el cambio (git commit + git push).`); };

const [cmd, ...a] = process.argv.slice(2);
if (cmd === 'listar') console.log(`${lista.length} usuario(s) cargados (los nombres no se guardan en claro).`);
else if (cmd === 'inicial') { const [u, p, id] = a; guardar([...lista.filter(x => x.u !== hu(u)), await cifrar(u, p, { id, ...GIDS })]); }
else if (cmd === 'agregar') { const [u, p, , eu, ep] = a; const cfg = await descifrar(eu, ep); guardar([...lista.filter(x => x.u !== hu(u)), await cifrar(u, p, cfg)]); }
else if (cmd === 'maestra') { const [, eu, ep] = a; const cfg = await descifrar(eu, ep); if (cfg.modo === 'empresa') throw new Error('Usá un usuario administrador');
  if (cfg.master) console.log('Ya existía la clave maestra.'); else cfg.master = randomBytes(32).toString('base64');
  guardar([...lista.filter(x => x.u !== hu(eu)), await cifrar(eu, ep, cfg)]); console.log('MASTER=' + cfg.master); }
else if (cmd === 'empresa') { const [u, p, emp, , eu, ep] = a; const cfg = await descifrar(eu, ep); if (!cfg.master) throw new Error('Primero: maestra');
  const E = emp.trim().toUpperCase(), hm = m => createHmac('sha256', cfg.master).update(m).digest();
  guardar([...lista.filter(x => x.u !== hu(u)), await cifrar(u, p, { modo: 'empresa', emp: E, f: hm('archivo:' + E).toString('hex').slice(0, 24), k: hm('empresa:' + E).toString('base64') })]); }
else if (cmd === 'quitar') guardar(lista.filter(x => x.u !== hu(a[0])));
else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 10).join('\n'));
