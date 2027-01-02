import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createEnemyAvatarLookup } from '../assets/core-graphics/van_kiep_hoa_do_giam/lib/enemy_avatar_lookup.mjs';
import {
  patchCoreBundle,
  patchDependentChunk,
} from '../scripts/patch_core_mod_runtime.mjs';
import { patchHongTranTien } from '../scripts/patch_hong_tran_tien.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const core = await readFile(path.join(root, 'assets', 'core-runtime-v2.js'), 'utf8');
const hongTranTien = await readFile(
  path.join(root, 'assets', 'core-mods', 'hong_tran_tien', 'main.js'),
  'utf8',
);
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const catalog = JSON.parse(await readFile(path.join(root, 'mods', 'index.json'), 'utf8'));
const bundleName = html.match(/src="\/assets\/(index-[a-f0-9]{8}\.js)(?:\?core-runtime-v2)?"/)?.[1];
assert.ok(bundleName, 'index.html must reference the patched, content-hashed game bundle');
const bundle = await readFile(path.join(root, 'assets', bundleName), 'utf8');

const CORE_IDS = [
  'van_kiep_hoa_do_giam',
  'do_hoa_pixel',
  'son_ha_do',
  'hong_tran_tien',
  'phan_quyet',
  'xep_hang',
  'core_gameplay',
];

test('turn-strip enemy avatars resolve localized names to bundled enemy IDs', () => {
  const avatarForName = createEnemyAvatarLookup([
    { id: 'enemy.xa_con', ten: 'Hương Hỏa Xà' },
  ], (enemy) => `ui/enemy_avatar/${enemy.id.replace(/^enemy\./, '')}.webp`);

  assert.equal(avatarForName('huong_hoa_xa'), 'ui/enemy_avatar/xa_con.webp');
  assert.equal(avatarForName('Hương Hỏa Xà'), 'ui/enemy_avatar/xa_con.webp');
  assert.equal(avatarForName('not an enemy'), null);
});

test('ambiguous enemy names are not mapped to an arbitrary avatar', () => {
  const avatarForName = createEnemyAvatarLookup([
    { id: 'enemy.xa_con', ten: 'Hương Hỏa Xà' },
    { id: 'enemy.xa_co_su', ten: 'Hương Hỏa Xà' },
  ], (enemy) => `ui/enemy_avatar/${enemy.id.replace(/^enemy\./, '')}.webp`);

  assert.equal(avatarForName('huong_hoa_xa'), null);
});

test('Di Hồn Hoán Xá is no longer bundled as a core feature', () => {
  assert.doesNotMatch(core, /di_hon_hoan_xa/);
});

test('combat and mind-method rules are detached from the Pixel graphics plugin', () => {
  assert.match(core, /id: 'core_gameplay'/);
  assert.match(core, /import \{ installTienLongPillRules \} from '\.\/core-graphics\/tiem-long-dan\.js'/);
  assert.match(core, /entry\.id === 'core_gameplay' && phase === 'boot'/);
  assert.match(core, /installCombatTechniqueRules\(coreMod\)/);
  assert.match(core, /installMindMethodRules\(coreMod\)/);
  assert.match(core, /installTienLongPillRules\(tt, coreMod\)/);
  assert.match(core, /entry\.id === 'do_hoa_pixel' && phase === 'boot'\) \{\s*addPixelSkillEffects\(\);/);
});

test('Phần Quyết content and rankings are registered as built-in core modules', async () => {
  assert.match(core, /import '\.\/core-mods\/phan_quyet\/main\.js'/);
  assert.match(core, /import PHAN_QUYET_CONTENT from '\.\/core-mods\/phan_quyet\/content\.json'/);
  assert.match(core, /entry\.id === 'phan_quyet' && phase === 'boot'/);
  assert.match(core, /coreMod\.addContent\(PHAN_QUYET_CONTENT\)/);
  assert.match(core, /\/assets\/core-mods\/phan_quyet\//);
  assert.match(core, /import '\.\/core-mods\/xep_hang\/main\.js'/);
  assert.match(core, /xep_hang: Object\.freeze\(\{/);
  const rankings = await readFile(path.join(root, 'assets', 'core-mods', 'xep_hang', 'main.js'), 'utf8');
  assert.match(rankings, /const MOD_ID = 'xep_hang'/);
  assert.match(rankings, /globalThis\.__tuTienRankings/);
  assert.match(core, /\/assets\/core-mods\/xep_hang\//);
  const phanQuyet = await readFile(
    path.join(root, 'assets', 'core-mods', 'phan_quyet', 'main.js'),
    'utf8',
  );
  assert.doesNotMatch(phanQuyet, /`\/mods\/\$\{MOD_ID\}\/img/);
  assert.match(phanQuyet, /mod\.assetUrl\('img\/dich\/phan_quyet_hoa_ma\.png'\)/);
});

test('Hồng Trần Tiên uses the game-native duel instead of the Tiên Đài relay', () => {
  assert.match(core, /import '\.\/core-mods\/hong_tran_tien\/main\.js'/);
  assert.match(core, /hong_tran_tien: Object\.freeze\(\{/);
  assert.match(core, /entry\.id === 'hong_tran_tien'/);
  assert.match(core, /\/assets\/core-mods\/hong_tran_tien\//);
  assert.match(html, /core-runtime-v2\.js\?core-mods-037c-v2/);
  assert.match(html, /item-id-map\.js\?item-catalog-v2/);
  assert.equal((hongTranTien.match(/installHongTranTienPvpCompatibilityGate\(/g) ?? []).length, 1);
  assert.ok(hongTranTien.includes('if(n.id!=="hong_tran_tien_pvp")e.set(n.id,n)'));
  assert.ok(!hongTranTien.includes('["duel","Ti\\xean \\u0110\\xe0i"'));
  assert.ok(!hongTranTien.includes('"duel"===n?t.privateRoutes.get("hong_tran_tien_pvp").mount(i,e)'));
  assert.ok(hongTranTien.includes('"duel"===n?void 0:'));
});

test('mods are hidden from toggles when built in and never block dueling', () => {
  for (const id of CORE_IDS) assert.ok(core.includes(id));
  const output = patchCoreBundle(
    'function QVr(){return ba.filter(n=>n.affectsRules).map(nu)}' +
      'function pBa(n){if(pi()&&!Far(yor(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;' +
      'Na.packs.filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))' +
      '[...e.values()].filter(c=>!Na.packs.some(l=>l.id===c.info.id))' +
      'import("./browserAll-BRQy4E_O.js")',
  );
  assert.ok(output.includes('function QVr(){return []}'));
  assert.match(output, /includes\(n==null\?void 0:n\.id\)&&ba\.some/);
  assert.match(output, /Na\.packs\.filter\(c=>!\(globalThis\.__tuTienCoreModIds\|\|\[\]\)\.includes\(c\.id\)\)/);
  assert.match(output, /\[\.\.\.e\.values\(\)\]\.filter\(c=>!\(globalThis\.__tuTienCoreModIds\|\|\[\]\)\.includes\(c\.info\.id\)\)/);
  assert.ok(bundle.includes('function eua(){return []}'));
  assert.ok(!catalog.some((entry) => entry.name.includes('xep_hang')));
  assert.ok(bundle.includes('react-Bi8-4sak.js?core-runtime-v2'));
  assert.ok(bundle.includes('browserAll-CRTqnl2d.js?core-runtime-v2'));
  assert.match(html, /index-[a-f0-9]{8}\.js\?core-runtime-v2/);
});

test('0.3.7c core-mod filters and duel guard are patched against its own bundle shape', () => {
  const output = patchCoreBundle(
    'function eua(){return Ca.filter(n=>n.affectsRules).map(wc)}' +
      'function yZa(n){if(vi()&&!qSr(A1r(n==null?void 0:n.id)??(n==null?void 0:n.id)))return;' +
      'ka.packs.filter(c=>c.origin!=="stored"||!n||n.some(l=>l.id===c.id))' +
      '[...e.values()].filter(c=>!ka.packs.some(l=>l.id===c.info.id))' +
      'new URL("content-DqDVq01e.json",import.meta.url).href' +
      'import("./browserAll-CRTqnl2d.js")',
  );
  assert.ok(output.includes('function eua(){return []}'));
  assert.match(output, /includes\(n==null\?void 0:n\.id\)&&Ca\.some/);
  assert.match(output, /ka\.packs\.filter\(c=>!\(globalThis\.__tuTienCoreModIds\|\|\[\]\)\.includes\(c\.id\)\)/);
  assert.match(output, /\[\.\.\.e\.values\(\)\]\.filter\(c=>!\(globalThis\.__tuTienCoreModIds\|\|\[\]\)\.includes\(c\.info\.id\)\)/);
  assert.ok(output.includes('content-DqDVq01e-meridian-tuning-v1.json'));
  assert.ok(output.includes('./browserAll-CRTqnl2d.js?core-runtime-v2'));
});

test('shared game chunks resolve to the patched runtime bundle', () => {
  const patched = patchDependentChunk(
    'import "./index-C6ZGH6Jd.js";import "./webworkerAll-B0ZjF1co.js";' +
      'const deps=["assets/index-C6ZGH6Jd.js","assets/index-dt1foJjZ.js"];' +
      'import "./webworkerAll-B0ZjF1co.js?core-runtime-v2?core-runtime-v2";',
    'index-test.js',
  );
  assert.equal(
    patched,
    'import "./index-test.js?core-runtime-v2";import "./webworkerAll-B0ZjF1co.js?core-runtime-v2";' +
      'const deps=["assets/index-test.js?core-runtime-v2","assets/index-dt1foJjZ.js?core-runtime-v2"];' +
      'import "./webworkerAll-B0ZjF1co.js?core-runtime-v2";',
  );
  assert.equal(
    patchDependentChunk(
      'import "./index-BzMJO9rU.js";',
      'index-test.js',
      'index-BzMJO9rU.js',
    ),
    'import "./index-test.js?core-runtime-v2";',
  );
});

test('Hồng Trần Tiên patch removes both gate entry points and relay navigation', () => {
  const patched = patchHongTranTien(
    'installHongTranTienPvpCompatibilityGate(n,0,n=>t.log?.(n))||' +
      'invokeAfterTuTienReady(()=>{HONG_TRAN_TIEN_PVP_GATE_STATE.installed||' +
      'installHongTranTienPvpCompatibilityGate(n,0,n=>t.log?.(n))});' +
      'if(!a.has(n.id))return t.ui.addPanel(n);e.set(n.id,n)' +
      ',["duel","Ti\\xean \\u0110\\xe0i","M4 3l4 1 12 16M20 3l-4 1L4 20M3 14l6 5M21 14l-6 5"]' +
      '"duel"===n?t.privateRoutes.get("hong_tran_tien_pvp").mount(i,e):T(i,e,n,()=>I("sea",!0),l)',
  );
  assert.ok(patched.includes('Native Game 0.3.7c duel selected.'));
  assert.ok(!patched.includes('installHongTranTienPvpCompatibilityGate(n,0'));
  assert.ok(patched.includes('if(n.id!=="hong_tran_tien_pvp")e.set(n.id,n)'));
  assert.ok(!patched.includes(',["duel","Ti\\xean \\u0110\\xe0i"'));
  assert.ok(patched.includes('"duel"===n?void 0:'));
});
