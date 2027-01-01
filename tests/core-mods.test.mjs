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

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const core = await readFile(path.join(root, 'assets', 'core-runtime-v2.js'), 'utf8');
const diHon = await readFile(
  path.join(root, 'assets', 'core-mods', 'di_hon_hoan_xa', 'main.js'),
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
  'core_gameplay',
  'di_hon_hoan_xa',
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

test('Di Hồn Hoán Xá is loaded as a core feature with fixed default options', () => {
  assert.match(diHon, /const ID = 'di_hon_hoan_xa'/);
  assert.match(core, /import '\.\/core-mods\/di_hon_hoan_xa\/main\.js'/);
  assert.match(core, /di_hon_hoan_xa: Object\.freeze\(\{/);
  for (const [key, value] of Object.entries({
    cg_toi_thieu: 4,
    hop_toi_thieu: 30,
    lan_toi_da: 0,
    tt_moc: 40,
    tt_tang: 25,
    he_so_tran: 1,
    ti_le_lo: 3,
    ti_le_cuu: 4,
    nghiep: 10,
  })) {
    assert.match(core, new RegExp(`${key}: ${value}(?:,|\\n)`));
  }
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
  assert.ok(bundle.includes('function QVr(){return []}'));
  assert.ok(catalog.every((entry) => !CORE_IDS.some((id) => entry.name.includes(id))));
  assert.ok(bundle.includes('assets/index-dt1foJjZ.js?core-runtime-v2'));
  assert.ok(bundle.includes('./browserAll-BRQy4E_O.js?core-runtime-v2'));
  assert.match(html, /index-[a-f0-9]{8}\.js\?core-runtime-v2/);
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
});
