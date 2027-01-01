import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_KEY = 'core-runtime-v2';
const SHARED_CHUNKS = [
  'index-dt1foJjZ.js',
  'browserAll-BRQy4E_O.js',
  'MapWorkshop-Dd0BoBrl.js',
  'webworkerAll-B0ZjF1co.js',
  'translationKit-Bgm6Nefr.js',
  'tablesZip-DD7sy_0z.js',
  'DevPanel-Cb_pRTjo.js',
];

function replaceExactlyOnce(source, original, replacement, label) {
  const index = source.indexOf(original);
  if (index < 0 || source.indexOf(original, index + original.length) >= 0) {
    throw new Error(`Expected exactly one ${label} anchor in the game bundle.`);
  }
  return source.slice(0, index) + replacement + source.slice(index + original.length);
}

function cacheBustSharedChunks(source) {
  let output = source;
  for (const chunk of SHARED_CHUNKS) {
    const escapedChunk = chunk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const withCacheKey = new RegExp(
      `(\\.\\./|\\./|assets/)${escapedChunk}(?:\\?${CACHE_KEY})*`,
      'g',
    );
    output = output.replace(
      withCacheKey,
      (_, prefix) => `${prefix}${chunk}?${CACHE_KEY}`,
    );
  }
  return output;
}

export function patchCoreBundle(source) {
  let output = replaceExactlyOnce(
    source,
    'function QVr(){return ba.filter(n=>n.affectsRules).map(nu)}',
    'function QVr(){return []}',
    'unconditional duel availability guard',
  );
  output = replaceExactlyOnce(
    output,
    'function pBa(n){if(pi()&&!Far(yor(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;',
    'function pBa(n){if((globalThis.__tuTienCoreModIds||[]).includes(n==null?void 0:n.id)&&ba.some(e=>e.info.id===(n==null?void 0:n.id)))return;if(pi()&&!Far(yor(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;',
    'core mod duplicate guard',
  );
  output = replaceExactlyOnce(
    output,
    'Na.packs.filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))',
    'Na.packs.filter(c=>!(globalThis.__tuTienCoreModIds||[]).includes(c.id)).filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))',
    'installed core mod visibility filter',
  );
  output = replaceExactlyOnce(
    output,
    '[...e.values()].filter(c=>!Na.packs.some(l=>l.id===c.info.id))',
    '[...e.values()].filter(c=>!(globalThis.__tuTienCoreModIds||[]).includes(c.info.id)).filter(c=>!Na.packs.some(l=>l.id===c.info.id))',
    'registered core mod visibility filter',
  );
  return cacheBustSharedChunks(output);
}

export function patchDependentChunk(source, bundleName) {
  const output = source.replace(
    /(\.\/|assets\/)index-(?:C6ZGH6Jd|[a-f0-9]{8})\.js(?:\?core-runtime-v2)*/g,
    (_, prefix) => `${prefix}${bundleName}?${CACHE_KEY}`,
  );
  return cacheBustSharedChunks(output);
}

async function main() {
  const input = path.resolve(root, process.argv[2] || 'assets/index-C6ZGH6Jd.js');
  const source = await readFile(input, 'utf8');
  const output = patchCoreBundle(source);
  const hash = createHash('sha256').update(output).digest('hex').slice(0, 8);
  const outputPath = path.join(path.dirname(input), `index-${hash}.js`);

  try {
    await writeFile(outputPath, output, { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST' || (await readFile(outputPath, 'utf8')) !== output) {
      throw error;
    }
  }

  const bundleName = path.basename(outputPath);
  for (const chunk of SHARED_CHUNKS) {
    const chunkPath = path.join(path.dirname(input), chunk);
    const chunkSource = await readFile(chunkPath, 'utf8');
    const patchedChunk = patchDependentChunk(chunkSource, bundleName);
    if (patchedChunk !== chunkSource) await writeFile(chunkPath, patchedChunk);
  }

  console.log(path.relative(root, outputPath));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
