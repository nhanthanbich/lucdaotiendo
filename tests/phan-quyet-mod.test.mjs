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
const itemIdMap = await readFile(
  path.join(root, 'assets', 'item-id-map.js'),
  'utf8',
);
const hongTranTien = await readFile(
  path.join(root, 'assets', 'core-mods', 'hong_tran_tien', 'main.js'),
  'utf8',
);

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

test('the numeric item catalog includes Phần Quyết and all Hồng Trần Tiên items', () => {
  const mappings = new Map(
    [...itemIdMap.matchAll(/"(\d{5})":\s*"([^"]+)"/g)].map((match) => [
      match[2],
      match[1],
    ]),
  );
  const phanQuyetIds = [
    'item.phan_quyet_cong_phap',
    'item.phan_quyet_hoa_chung',
    'item.phan_quyet_trong_xich',
  ];
  for (const id of phanQuyetIds) assert.ok(mappings.has(id), id);

  const hongTranTienIds = new Set(
    [...hongTranTien.matchAll(
      /id:"(item\.[a-z0-9_]+)",ten:"((?:\\.|[^"\\])*)",loai:"([a-z_]+)"/g,
    )].map((match) => match[1]),
  );
  assert.ok(hongTranTienIds.size > 0);
  for (const id of hongTranTienIds) assert.ok(mappings.has(id), id);
  assert.equal(new Set(mappings.values()).size, mappings.size);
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
