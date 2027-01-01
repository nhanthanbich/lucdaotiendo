import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  chooseTienLongRoot,
  installTienLongPillRules,
  TIEM_LONG_DAN_ART,
  TIEM_LONG_DAN_EFFECT,
  TIEM_LONG_DAN_FLAG,
  TIEM_LONG_DAN_ID,
} from '../assets/core-graphics/tiem-long-dan.js';

const rootPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Tiềm Long Đan has the exact requested elemental probabilities', () => {
  const counts = new Map();
  for (let roll = 0; roll < 100; roll += 1) {
    const { grade, element } = chooseTienLongRoot(roll);
    const key = `${grade}:${element}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  for (const element of ['kim', 'moc', 'thuy', 'hoa', 'tho']) {
    assert.equal(counts.get(`thien:${element}`), 16);
  }
  for (const element of ['phong', 'loi', 'am', 'bang']) {
    assert.equal(counts.get(`bien_di:${element}`), 5);
  }
  assert.equal(counts.size, 9);
  assert.throws(() => chooseTienLongRoot(-1), RangeError);
  assert.throws(() => chooseTienLongRoot(100), RangeError);
});

test('the registered effect creates one pure root and blocks subsequent use', () => {
  const effects = new Map();
  let blocker;
  let art;
  const definitions = {
    thien: { id: 'linh_can.thien', so_he: [1, 1] },
    bien_di: { id: 'linh_can.bien_di', he_bien_di: ['phong', 'loi', 'am', 'bang'] },
  };

  const previousPatch = globalThis.__tuTienPatch;
  globalThis.__tuTienPatch = {
    'core/kernel/effects': [
      'registerEffect',
      () => [(key, handler) => effects.set(key, handler)],
    ],
    'core/character/spirit_root': [
      'isNoRoot,spiritRootDef,rollElements',
      () => [
        (grade) => grade === 'vo' || grade === 'phe',
        (_content, grade) => definitions[grade],
        (_rng, definition, element) => ({
          pham: definition.id.slice('linh_can.'.length),
          he: [element],
        }),
      ],
    ],
    'hud/art/modArt': [
      'setModArt',
      () => [(kind, id, url) => { art = { kind, id, url }; }],
    ],
  };

  const run = {
    flags: {},
    nhanVat: { linhCan: { pham: 'vo' } },
  };
  let activeRun = run;
  const tt = { state: () => ({ run: activeRun }) };
  const mod = {
    modify: (name, handler) => {
      assert.equal(name, 'itemUseBlock');
      blocker = handler;
    },
  };
  let rootRoll = 63;
  const rngFor = () => ({ int: () => rootRoll });

  try {
    installTienLongPillRules(tt, mod);
    const effect = effects.get(TIEM_LONG_DAN_EFFECT);
    assert.equal(typeof effect, 'function');
    effect(true, { run, content: {}, rngFor });

    assert.deepEqual(run.nhanVat.linhCan, { pham: 'thien', he: ['hoa'] });
    assert.equal(run.flags[TIEM_LONG_DAN_FLAG], true);
    assert.match(
      blocker({ id: TIEM_LONG_DAN_ID, value: undefined }),
      /đã dùng Tiềm Long Đan/,
    );
    assert.throws(() => effect(true, { run, content: {}, rngFor }), /already used/);

    activeRun = { flags: {}, nhanVat: { linhCan: { pham: 'phe' } } };
    rootRoll = 87;
    effect(true, { run: activeRun, content: {}, rngFor });
    assert.deepEqual(activeRun.nhanVat.linhCan, { pham: 'bien_di', he: ['loi'] });
    assert.equal(activeRun.flags[TIEM_LONG_DAN_FLAG], true);

    activeRun = { flags: {}, nhanVat: { linhCan: { pham: 'thien', he: ['moc'] } } };
    assert.match(
      blocker({ id: TIEM_LONG_DAN_ID, value: undefined }),
      /chỉ dùng được cho người chưa có linh căn/,
    );
    assert.throws(
      () => effect(true, { run: activeRun, content: {}, rngFor }),
      /only awaken someone without a spirit root/,
    );
    assert.equal(activeRun.flags[TIEM_LONG_DAN_FLAG], undefined);
    assert.equal(blocker({ id: 'item.other', value: 'unchanged' }), 'unchanged');
    assert.deepEqual(art, {
      kind: 'item',
      id: TIEM_LONG_DAN_ID,
      url: TIEM_LONG_DAN_ART,
    });
  } finally {
    if (previousPatch === undefined) delete globalThis.__tuTienPatch;
    else globalThis.__tuTienPatch = previousPatch;
  }
});

test('the item is registered as a phàm nhân pill with artwork and a numeric ID', async () => {
  const content = JSON.parse(
    await readFile(path.join(rootPath, 'assets', 'content-DiS_rV-L.json'), 'utf8'),
  );
  const pills = content['/content/items/pills.yaml'];
  const pill = pills.find((item) => item.id === TIEM_LONG_DAN_ID);
  assert.ok(pill);
  assert.equal(pill.ten, 'Tiềm Long Đan');
  assert.equal(pill.loai, 'dan_duoc');
  assert.equal(pill.pham_cap, 8);
  assert.equal(pill.canh_gioi, 0);
  assert.deepEqual(pill.dung, [{ [TIEM_LONG_DAN_EFFECT]: true }]);
  assert.match(pill.mo_ta, /16%/);
  assert.match(pill.mo_ta, /5%/);
  assert.match(pill.mo_ta, /một viên trong đời/);

  const registry = JSON.parse(
    await readFile(path.join(rootPath, 'data', 'item-id-registry.json'), 'utf8'),
  );
  assert.ok(Number.isInteger(registry.items[TIEM_LONG_DAN_ID]));
  assert.ok(registry.items[TIEM_LONG_DAN_ID] > 0);

  const artwork = await readFile(
    path.join(rootPath, 'assets', 'core-graphics', 'tiem-long-dan.webp'),
  );
  assert.equal(artwork.toString('ascii', 0, 4), 'RIFF');
  assert.equal(artwork.toString('ascii', 8, 12), 'WEBP');
});
