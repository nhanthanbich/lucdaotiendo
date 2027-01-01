import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const bundlePath = path.join(root, 'assets', 'index-4b1dbe16.js');
let bundle = await readFile(bundlePath, 'utf8');

const prefixOld = 'else if(!C.startsWith(`${O}.${p.id}_`))b(h("id mới phải dạng {prefix}.{mod}_<tên>",{prefix:O,mod:p.id}),C,w);';
const prefixNew = 'else if(!(globalThis.__tuTienCoreModIds||[]).includes(p.id)&&!C.startsWith(`${O}.${p.id}_`))b(h("id mới phải dạng {prefix}.{mod}_<tên>",{prefix:O,mod:p.id}),C,w);';
if (bundle.includes(prefixOld)) {
  bundle = bundle.replace(prefixOld, prefixNew);
} else if (!bundle.includes(prefixNew)) {
  throw new Error('Missing prefix anchor');
}

const uuaOld = 'const uua=/^(data:|blob:|https:|\\/mods\\/|\\/img\\/)/;';
const uuaNew = 'const uua=/^(data:|blob:|https:|\\/mods\\/|\\/img\\/|\\/assets\\/core-(?:mods|graphics)\\/)/;';
if (bundle.includes(uuaOld)) {
  bundle = bundle.replace(uuaOld, uuaNew);
} else if (!bundle.includes(uuaNew)) {
  throw new Error('Missing uua anchor');
}

bundle = bundle.replace(/\.css\?core-runtime-v2/g, '.css');
bundle = bundle.replace('src:"/icon.svg"', 'src:"/pwa-192.png"');

await writeFile(bundlePath, bundle, 'utf8');

const httPath = path.join(root, 'assets', 'core-mods', 'hong_tran_tien', 'main.js');
let htt = await readFile(httPath, 'utf8');
const toastStr = ',n.ui.toast("Mod H\\u1ed3ng Tr\\u1ea7n Ti\\xean \\u0111\\xe3 n\\u1ea1p")';
if (htt.includes(toastStr)) {
  htt = htt.replace(toastStr, '');
  await writeFile(httPath, htt, 'utf8');
}

const contentPath = path.join(root, 'assets', 'content-DqDVq01e-meridian-tuning-v1.json');
const content = JSON.parse(await readFile(contentPath, 'utf8'));
const tiemLong = content['/content/items/pills.yaml']?.find((item) => item.id === 'item.tiem_long_dan');
if (!tiemLong) throw new Error('Missing item.tiem_long_dan');
if (!tiemLong.goi_y) {
  tiemLong.goi_y = 'Thần đan Hỗn Độn tái tạo linh căn cho kẻ vô căn.';
  await writeFile(contentPath, JSON.stringify(content), 'utf8');
}
console.log('Applied core mod fixes cleanly.');
