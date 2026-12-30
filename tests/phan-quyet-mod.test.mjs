import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(
  await readFile(path.join(root, 'mods', 'index.json'), 'utf8'),
);
const manifest = await readFile(
  path.join(root, 'mods', 'phan_quyet', 'mod.yaml'),
  'utf8',
);
const content = JSON.parse(
  await readFile(
    new URL('../assets/content-DiS_rV-L.json', import.meta.url),
    'utf8',
  ),
);

function findItems(records, wanted, found = new Map()) {
  if (Array.isArray(records)) {
    for (const record of records) findItems(record, wanted, found);
  } else if (records && typeof records === 'object') {
    if (wanted.has(records.id)) found.set(records.id, records);
    for (const value of Object.values(records)) findItems(value, wanted, found);
  }
  return found;
}

test('Phần Quyết is listed as an installable mod package', async () => {
  const entry = catalog.find((item) => item.name === 'phan_quyet.zip');
  assert.ok(entry);
  assert.equal(entry.kind, 'zip');
  assert.equal(entry.source, 'install');
  assert.ok(Number.isSafeInteger(entry.size) && entry.size > 0);

  const packagePath = path.join(root, 'mods', entry.name);
  const [metadata, signature] = await Promise.all([
    stat(packagePath),
    readFile(packagePath),
  ]);
  assert.equal(metadata.size, entry.size);
  assert.equal(signature.readUInt32LE(0), 0x04034b50);
});

test('the mod keeps its debug-only test option off by default', () => {
  assert.match(manifest, /^id: phan_quyet$/m);
  const testOption = manifest.match(
    /- key: che_do_test([\s\S]*?)(?=\n  - key:|\nscript:)/,
  );
  assert.ok(testOption);
  assert.match(testOption[1], /^\s+default: false$/m);
});

test('new elemental techniques and quality-8 mind methods pass item validation', () => {
  const ids = new Set([
    'item.bang_quy_bao_tang',
    'item.van_co_phe_huyet_vu',
    'item.u_minh_tang_hon_luc',
    'item.van_co_chan_linh_chu',
  ]);
  const items = findItems(content, ids);
  assert.equal(items.size, ids.size);

  for (const [id, root, path, familiar] of [
    ['item.bang_quy_bao_tang', 'bang', 'quy', 'hon'],
    ['item.van_co_phe_huyet_vu', 'thuy', 'doc', 'trung'],
  ]) {
    const item = items.get(id);
    assert.deepEqual(item.he, [root]);
    assert.ok(item.tag.includes(path));
    assert.ok(item.tag.includes('ngu_linh'));
    assert.equal(item.ngu_linh.loai, familiar);
    assert.ok(item.hinh.every((row) => /^[X.]+$/.test(row)));
    assert.ok(item.hinh.some((row) => row.includes('X')));
    assert.ok(item.hinh.some((row) => row.includes('.')));
  }

  for (const id of ['item.u_minh_tang_hon_luc', 'item.van_co_chan_linh_chu']) {
    const item = items.get(id);
    assert.equal(item.pham_cap, 8);
    assert.ok(item.goi_y.trim());
  }
});

test('all image paths used by the mod package are present and valid PNGs', async () => {
  const imageRoot = path.join(root, 'mods', 'phan_quyet', 'img');
  const images = [];
  for (const directory of ['dich', 'vat']) {
    const entries = await readdir(path.join(imageRoot, directory), {
      withFileTypes: true,
    });
    images.push(
      ...entries
        .filter((entry) => entry.isFile() && entry.name.endsWith('.png'))
        .map((entry) => path.join(imageRoot, directory, entry.name)),
    );
  }

  assert.equal(images.length, 20);
  for (const image of images) {
    const bytes = await readFile(image);
    assert.deepEqual(
      [...bytes.subarray(0, 8)],
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
      image,
    );
  }
});
