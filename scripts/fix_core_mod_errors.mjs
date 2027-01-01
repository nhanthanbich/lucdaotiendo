import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const bundlePath = path.join(root, 'assets', 'index-4b1dbe16.js');
let bundle = await readFile(bundlePath, 'utf8');

const prefixOld = 'else if(!C.startsWith(`${O}.${p.id}_`))b(h("id mới phải dạng {prefix}.{mod}_<tên>",{prefix:O,mod:p.id}),C,w);';
const prefixNew = 'else if(!(globalThis.__tuTienCoreModIds||[]).includes(p.id)&&!C.startsWith(`${O}.${p.id}_`))b(h("id mới phải dạng {prefix}.{mod}_<tên>",{prefix:O,mod:p.id}),C,w);';
if (!bundle.includes(prefixOld)) throw new Error('Missing prefix anchor');
bundle = bundle.replace(prefixOld, prefixNew);

const uuaOld = 'const uua=/^(data:|blob:|https:|\\/mods\\/|\\/img\\/)/;';
const uuaNew = 'const uua=/^(data:|blob:|https:|\\/mods\\/|\\/img\\/|\\/assets\\/core-(?:mods|graphics)\\/)/;';
if (!bundle.includes(uuaOld)) throw new Error('Missing uua anchor');
bundle = bundle.replace(uuaOld, uuaNew);

await writeFile(bundlePath, bundle, 'utf8');

const contentPath = path.join(root, 'assets', 'content-DqDVq01e-meridian-tuning-v1.json');
const content = JSON.parse(await readFile(contentPath, 'utf8'));
const tiemLong = content['/content/items/pills.yaml']?.find((item) => item.id === 'item.tiem_long_dan');
if (!tiemLong) throw new Error('Missing item.tiem_long_dan');
if (!tiemLong.goi_y) {
  tiemLong.goi_y = 'Thần đan Hỗn Độn tái tạo linh căn cho kẻ vô căn.';
  await writeFile(contentPath, JSON.stringify(content), 'utf8');
}
console.log('Applied core mod fixes cleanly.');
