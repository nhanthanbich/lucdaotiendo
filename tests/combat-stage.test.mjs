import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { huongChuanAnh } from '../assets/core-graphics/do_hoa_pixel/hinh.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pixel = await readFile(
  path.join(root, 'assets', 'core-graphics', 'do_hoa_pixel', 'main.js'),
  'utf8',
);

test('Pixel portraits keep one canonical facing per art type on either team', () => {
  assert.equal(huongChuanAnh('enemy_body/xa_con'), -1);
  assert.equal(huongChuanAnh('nam_phap'), -1);
  assert.equal(huongChuanAnh('nam_the'), -1);
  assert.equal(huongChuanAnh('hero_body/player'), 1);
  assert.equal(huongChuanAnh(''), 1);
  assert.equal(huongChuanAnh('pet_body/linh_mieu'), 1);
  assert.equal(huongChuanAnh('hh_body/hh_linh_mieu_nu'), 1);
});

test('Pixel battle UI leaves speed controls to the native HUD and preserves skill timing', () => {
  assert.doesNotMatch(pixel, /\.cdp-toc|\.combat-automation-nut>button\[aria-label\*="×"\]/);
  assert.ok(pixel.includes("mod.patch(F, 'frameSpeed', (goc) => (f, toc, nhanhAi) => goc(f, toc, nhanhAi) * (heSo(f?.skill, f?.actor, mod) || 1))"));
  assert.match(pixel, /getPropertyValue\('--combat-time-scale'\)/);
  assert.match(pixel, /mod\.patch\(F, 'useCombatPlayback'/);
});
