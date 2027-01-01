import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const [source, runtime, itemIdMap] = await Promise.all([
  readFile(new URL('../assets/core-graphics/core-mod-items.js', import.meta.url), 'utf8'),
  readFile(new URL('../assets/core-runtime-v2.js', import.meta.url), 'utf8'),
  readFile(new URL('../assets/item-id-map.js', import.meta.url), 'utf8'),
]);
const contentSource = source.match(/String\.raw`([\s\S]*?)`/);
assert.ok(contentSource, 'core mod item definitions must be readable JSON');
const content = JSON.parse(contentSource[1]);
const itemIds = new Set(
  [...itemIdMap.matchAll(/"\d{5}":\s*"([^"]+)"/g)].map((match) => match[1]),
);

function findItem(id) {
  const matches = Object.values(content).flat().filter((item) => item.id === id);
  assert.equal(matches.length, 1, `Expected one core content record for ${id}`);
  return matches[0];
}

test('the new ghost and gu techniques have their requested names, roots, and paths', () => {
  const items = [
    {
      id: 'item.u_minh_tang_hon_luc',
      name: 'U Minh Táng Hồn Lục',
      root: ['bang'],
      path: 'quy',
      familiar: 'hon',
      discount: 0.45,
    },
    {
      id: 'item.van_co_chan_linh_chu',
      name: 'Vạn Cổ Chân Linh Chú',
      root: ['thuy'],
      path: 'doc',
      familiar: 'trung',
      discount: 0.45,
    },
    {
      id: 'item.bang_quy_bao_tang',
      name: 'Băng Quỷ Bạo Táng',
      root: ['bang'],
      path: 'quy',
      familiar: 'hon',
      skillName: 'Băng Quỷ Bạo Táng',
    },
    {
      id: 'item.van_co_phe_huyet_vu',
      name: 'Vạn Cổ Phệ Huyết Vũ',
      root: ['thuy'],
      path: 'doc',
      familiar: 'trung',
      skillName: 'Vạn Cổ Phệ Huyết Vũ',
    },
  ];

  for (const expected of items) {
    const item = findItem(expected.id);
    assert.ok(itemIds.has(expected.id), `${expected.id} must have a numeric ID`);
    assert.equal(item.ten, expected.name);
    assert.deepEqual(item.he, expected.root);
    assert.ok(item.tag.includes(expected.path));
    if (expected.skillName) assert.equal(item.chieu.ten, expected.skillName);
    if (expected.familiar) {
      assert.equal(item.ngu_linh.loai, expected.familiar);
      if (expected.discount !== undefined) {
        assert.equal(item.ngu_linh.giam_ngu_luc, expected.discount);
      }
    }
  }
  assert.match(runtime, /coreMod\.addContent\(CORE_MOD_ITEM_CONTENT\)/);
});
