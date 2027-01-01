import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function replaceExactlyOnce(source, original, replacement, label) {
  const index = source.indexOf(original);
  if (index < 0 || source.indexOf(original, index + original.length) >= 0) {
    throw new Error(`Expected exactly one ${label} anchor in Hồng Trần Tiên.`);
  }
  return source.slice(0, index) + replacement + source.slice(index + original.length);
}

export function patchHongTranTien(source) {
  let output = replaceExactlyOnce(
    source,
    'installHongTranTienPvpCompatibilityGate(n,0,n=>t.log?.(n))||invokeAfterTuTienReady(()=>{HONG_TRAN_TIEN_PVP_GATE_STATE.installed||installHongTranTienPvpCompatibilityGate(n,0,n=>t.log?.(n))});',
    'HONG_TRAN_TIEN_PVP_GATE_STATE={installed:!1,reason:"Native Game 0.3.7c duel selected.",original:null};',
    'Tiên Đài PVP compatibility gate',
  );
  output = replaceExactlyOnce(
    output,
    'if(!a.has(n.id))return t.ui.addPanel(n);e.set(n.id,n)',
    'if(!a.has(n.id))return t.ui.addPanel(n);if(n.id!=="hong_tran_tien_pvp")e.set(n.id,n)',
    'private Tiên Đài panel registration',
  );
  output = replaceExactlyOnce(
    output,
    ',["duel","Ti\\xean \\u0110\\xe0i","M4 3l4 1 12 16M20 3l-4 1L4 20M3 14l6 5M21 14l-6 5"]',
    '',
    'Tiên Đài navigation tab',
  );
  output = replaceExactlyOnce(
    output,
    '"duel"===n?t.privateRoutes.get("hong_tran_tien_pvp").mount(i,e):T(i,e,n,()=>I("sea",!0),l)',
    '"duel"===n?void 0:T(i,e,n,()=>I("sea",!0),l)',
    'Tiên Đài private route',
  );
  return output;
}

async function main() {
  const input = path.resolve(
    root,
    process.argv[2] || 'assets/core-mods/hong_tran_tien/main.js',
  );
  const source = await readFile(input, 'utf8');
  const output = patchHongTranTien(source);
  await writeFile(input, output);
  console.log(path.relative(root, input));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
