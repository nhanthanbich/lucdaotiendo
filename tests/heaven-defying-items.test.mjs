import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseContentPath = path.join(root, 'assets', 'content-DiS_rV-L.json');
const tunedContentName = 'content-DiS_rV-L-meridian-tuning-v1.json';

test('heaven-defying artifacts have the requested meridian shape and base bonus', async () => {
  const [baseContent, tunedContent, html] = await Promise.all([
    readFile(baseContentPath, 'utf8').then(JSON.parse),
    readFile(path.join(root, 'assets', tunedContentName), 'utf8').then(JSON.parse),
    readFile(path.join(root, 'index.html'), 'utf8'),
  ]);
  const activeBundleName = html.match(
    /src="\/assets\/(index-[a-f0-9]{8}\.js)\?core-runtime-v2"/,
  )?.[1];
  assert.ok(activeBundleName, 'index.html must load the patched game bundle');

  const activeBundle = await readFile(
    path.join(root, 'assets', activeBundleName),
    'utf8',
  );
  assert.ok(
    activeBundle.includes(`new URL("${tunedContentName}",import.meta.url).href`),
    'the active game bundle must load the tuned content asset',
  );
  assert.ok(html.includes(`/assets/${tunedContentName}`));

  const baseBattle = baseContent['/content/items/heaven_defying/battle.yaml'];
  const tunedBattle = tunedContent['/content/items/heaven_defying/battle.yaml'];
  const baseRelics = baseContent['/content/items/heaven_defying/relics.yaml'];
  const tunedRelics = tunedContent['/content/items/heaven_defying/relics.yaml'];
  const baseColdStar = baseBattle.find((item) => item.id === 'item.van_tai_han_tinh');
  const tunedColdStar = tunedBattle.find((item) => item.id === 'item.van_tai_han_tinh');
  const baseThreeLivesStone = baseRelics.find((item) => item.id === 'item.tam_sinh_thach');
  const tunedThreeLivesStone = tunedRelics.find((item) => item.id === 'item.tam_sinh_thach');

  assert.ok(baseColdStar && tunedColdStar);
  assert.ok(baseThreeLivesStone && tunedThreeLivesStone);
  assert.deepEqual(tunedColdStar, { ...baseColdStar, hinh: ['X'] });
  assert.deepEqual(tunedThreeLivesStone, {
    ...baseThreeLivesStone,
    bi_dong: { ...baseThreeLivesStone.bi_dong, dot_pha: 0.1 },
  });
});
