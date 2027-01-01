import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_KEY = 'core-runtime-v2';
const SHARED_CHUNKS = [
  '2026-12-JXdG4bVW.js',
  '2026-12-RpXmY0fC.js',
  '2027-01-DuF679is.js',
  '2027-01-WyJY97m1.js',
  '400-H-1A4ZOX.css',
  '400-ygMKAxp9.css',
  '700-BMwqzOyF.css',
  '700-D1FCqAeP.css',
  'browserAll-CRTqnl2d.js',
  'DevPanel-DZzJa1il.js',
  'MapWorkshop-DfzYuG75.js',
  'mapJob-C0pHcp0a.js',
  'qrcode-DJw-22Yv.js',
  'react-Bi8-4sak.js',
  'retired-BpM4EIkP.js',
  'tablesZip-D5_CXjxZ.js',
  'translationKit-Ce3jC9lQ.js',
  'webworkerAll-DAqsHgcF.js',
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
  const profiles = [
    {
      duel: 'function QVr(){return ba.filter(n=>n.affectsRules).map(nu)}',
      duelReplacement: 'function QVr(){return []}',
      duplicate: 'function pBa(n){if(pi()&&!Far(yor(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;',
      packs: 'Na.packs.filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))',
      registered: '[...e.values()].filter(c=>!Na.packs.some(l=>l.id===c.info.id))',
      names: { duplicate: 'pBa', packs: 'Na' },
      duplicateReplacement: 'function pBa(n){if((globalThis.__tuTienCoreModIds||[]).includes(n==null?void 0:n.id)&&ba.some(e=>e.info.id===(n==null?void 0:n.id)))return;if(pi()&&!Far(yor(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;',
    },
    {
      duel: 'function eua(){return Ca.filter(n=>n.affectsRules).map(wc)}',
      duelReplacement: 'function eua(){return []}',
      duplicate: 'function yZa(n){if(vi()&&!qSr(A1r(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;',
      packs: 'ka.packs.filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))',
      registered: '[...e.values()].filter(c=>!ka.packs.some(l=>l.id===c.info.id))',
      names: { duplicate: 'yZa', packs: 'ka' },
      duplicateReplacement: 'function yZa(n){if((globalThis.__tuTienCoreModIds||[]).includes(n==null?void 0:n.id)&&Ca.some(e=>e.info.id===(n==null?void 0:n.id)))return;if(vi()&&!qSr(A1r(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;',
      content: {
        source: 'new URL("content-DqDVq01e.json",import.meta.url).href',
        replacement: 'new URL("content-DqDVq01e-meridian-tuning-v1.json",import.meta.url).href',
      },
    },
  ];
  const matchingProfiles = profiles.filter((profile) =>
    [profile.duel, profile.duplicate, profile.packs, profile.registered]
      .concat(profile.content ? [profile.content.source] : [])
      .every((anchor) => source.includes(anchor)),
  );
  if (matchingProfiles.length !== 1) {
    throw new Error('Game bundle does not match exactly one supported core-mod profile.');
  }

  const profile = matchingProfiles[0];
  let output = replaceExactlyOnce(
    source,
    profile.duel,
    profile.duelReplacement,
    'unconditional duel availability guard',
  );
  output = replaceExactlyOnce(
    output,
    profile.duplicate,
    profile.duplicateReplacement,
    `${profile.names.duplicate} core mod duplicate guard`,
  );
  output = replaceExactlyOnce(
    output,
    profile.packs,
    `${profile.names.packs}.packs.filter(c=>!(globalThis.__tuTienCoreModIds||[]).includes(c.id)).filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))`,
    'installed core mod visibility filter',
  );
  output = replaceExactlyOnce(
    output,
    profile.registered,
    profile.registered.replace(
      '[...e.values()]',
      '[...e.values()].filter(c=>!(globalThis.__tuTienCoreModIds||[]).includes(c.info.id))',
    ),
    'registered core mod visibility filter',
  );
  if (profile.content) {
    output = replaceExactlyOnce(
      output,
      profile.content.source,
      profile.content.replacement,
      '0.3.7c tuned content URL',
    );
  }
  return cacheBustSharedChunks(output);
}

export function patchDependentChunk(source, bundleName, sourceBundleName) {
  const originalBundlePattern = sourceBundleName
    ? sourceBundleName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    : 'index-(?:C6ZGH6Jd|[a-f0-9]{8})\\.js';
  const output = source.replace(
    new RegExp(`(\\.\\/|assets/)${originalBundlePattern}(?:\\?${CACHE_KEY})*`, 'g'),
    (_, prefix) => `${prefix}${bundleName}?${CACHE_KEY}`,
  );
  return cacheBustSharedChunks(output);
}

async function main() {
  const input = path.resolve(
    root,
    process.argv[2] || '../Vạn Kiếp Tu Tiên_files/index-BzMJO9rU.js.download',
  );
  const assetDirectory = path.resolve(root, process.argv[3] || 'assets');
  const source = await readFile(input, 'utf8');
  const output = patchCoreBundle(source);
  const hash = createHash('sha256').update(output).digest('hex').slice(0, 8);
  const outputPath = path.join(assetDirectory, `index-${hash}.js`);

  try {
    await writeFile(outputPath, output, { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST' || (await readFile(outputPath, 'utf8')) !== output) {
      throw error;
    }
  }

  const bundleName = path.basename(outputPath);
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  const activeBundleName = html.match(
    /src="\/assets\/(index-[a-f0-9]{8}\.js)(?:\?core-runtime-v2)?"/,
  )?.[1];
  if (!activeBundleName) throw new Error('index.html does not reference an active game bundle.');
  for (const chunk of await readdir(assetDirectory)) {
    if (!chunk.endsWith('.js') || chunk === bundleName) continue;
    const chunkPath = path.join(assetDirectory, chunk);
    const chunkSource = await readFile(chunkPath, 'utf8');
    const sourceBundleName = path.basename(input);
    if (!chunkSource.includes(sourceBundleName) && !chunkSource.includes(activeBundleName)) {
      continue;
    }
    let patchedChunk = patchDependentChunk(chunkSource, bundleName, sourceBundleName);
    if (activeBundleName !== path.basename(input)) {
      patchedChunk = patchDependentChunk(patchedChunk, bundleName, activeBundleName);
    }
    if (patchedChunk !== chunkSource) await writeFile(chunkPath, patchedChunk);
  }

  console.log(path.relative(root, outputPath));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
