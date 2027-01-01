import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tunedContentName = 'content-DqDVq01e-meridian-tuning-v1.json';

test('heaven-defying artifacts have the requested meridian shape and breakthrough chance', async () => {
  const [tunedContent, html] = await Promise.all([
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

  const coldStar = tunedContent['/content/items/heaven_defying/battle.yaml']
    .find((item) => item.id === 'item.van_tai_han_tinh');
  const threeLivesStone = tunedContent['/content/items/heaven_defying/relics.yaml']
    .find((item) => item.id === 'item.tam_sinh_thach');
  assert.ok(coldStar);
  assert.ok(threeLivesStone);
  assert.deepEqual(coldStar.hinh, ['X']);
  assert.equal(threeLivesStone.bi_dong.dot_pha, 0.1);
});
