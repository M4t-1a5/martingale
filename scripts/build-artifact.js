// Martingale — build statique : la même revue, sans serveur.
// Produit dist/ : index.html (fragment de corps, sans doctype ni <head>), css/, js/ et shared/.
// Dans cette version, tout est calculé dans le navigateur ; l’abonnement et l’ingestion arXiv sont désactivés.

import { cp, mkdir, readFile, readdir, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIST = join(ROOT, 'dist');

const html = await readFile(join(ROOT, 'public/index.html'), 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];

const keepHead = head
  .split('\n')
  .filter((l) => !/<meta charset|<meta name="viewport"|<!--ssr:/.test(l))
  .join('\n')
  .trim();

const page = `${keepHead}
<meta name="martingale:mode" content="static">
${body
  .replace(/<!--ssr:[a-z]+-->\n?/g, '')
  .replace(/<li><a href="feed\.xml">Flux RSS<\/a><\/li>/, '')
  .replace(/<li><a href="feed\.json">JSON Feed<\/a><\/li>/, '')
  .trim()}
`;

await mkdir(DIST, { recursive: true });
await writeFile(join(DIST, 'index.html'), page);
await cp(join(ROOT, 'public/css'), join(DIST, 'css'), { recursive: true });
await cp(join(ROOT, 'public/js'), join(DIST, 'js'), { recursive: true });
await cp(join(ROOT, 'shared'), join(DIST, 'shared'), { recursive: true, filter: (src) => !src.endsWith('.md') });

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}
const files = (await walk(DIST)).map((p) => relative(DIST, p)).filter((p) => p !== 'index.html' && p !== 'files.json').sort();
let bytes = 0;
for (const f of files) bytes += (await stat(join(DIST, f))).size;
await writeFile(join(DIST, 'files.json'), JSON.stringify(Object.fromEntries(files.map((f) => [f, `dist/${f}`])), null, 2));
console.log(`dist/ prêt : index.html + ${files.length} fichiers (${(bytes / 1024).toFixed(0)} Ko)`);
