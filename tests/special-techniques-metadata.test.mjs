import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const content = JSON.parse(
  await readFile(
    new URL('../assets/content-DiS_rV-L.json', import.meta.url),
    'utf8',
  ),
);

function findItem(id) {
  const matches = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (value.id === id) matches.push(value);
    for (const child of Object.values(value)) visit(child);
  }

  for (const [source, records] of Object.entries(content)) {
    if (source.startsWith('/content/items/')) visit(records);
  }
  assert.equal(matches.length, 1, `Expected one content record for ${id}`);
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
});
