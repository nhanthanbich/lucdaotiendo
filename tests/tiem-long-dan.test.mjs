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

test('pill use, NPC gifts, effect lines, and its item frame use the correct rules', () => {
  const effects = new Map();
  const patches = new Map();
  let blocker;
  let art;
  const definitions = {
    thien: { id: 'linh_can.thien', so_he: [1, 1] },
    bien_di: { id: 'linh_can.bien_di', he_bien_di: ['phong', 'loi', 'am', 'bang'] },
  };
  const patchKey = (moduleId, exportName) => `${moduleId}:${exportName}`;
  const coreFunctions = {
    'core/character/npc_items:npcItemUse': () => ({ branch: 'keep', parts: [] }),
    'core/character/describe:itemUseEffectLines': () => ['Dòng có sẵn'],
    'hud/ui/itemTileLook:itemTileLook': () => ({
      className: 'pham-8 existing-class',
      style: { borderColor: 'red' },
    }),
  };
  const coreExports = {};
  for (const [key, fn] of Object.entries(coreFunctions)) {
    const [moduleId, exportName] = key.split(':');
    coreExports[moduleId] ??= { names: [], values: [] };
    coreExports[moduleId].names.push(exportName);
    coreExports[moduleId].values.push(fn);
  }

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
    ...Object.fromEntries(
      Object.entries(coreExports).map(([moduleId, entry]) => [
        moduleId,
        [entry.names.join(','), () => entry.values],
      ]),
    ),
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
    patch: (moduleId, exportName, wrap) => {
      const original = coreFunctions[patchKey(moduleId, exportName)];
      assert.equal(typeof original, 'function');
      patches.set(patchKey(moduleId, exportName), wrap(original));
    },
  };
  let rootRoll = 63;
  const playerRngFor = () => ({ int: () => rootRoll });

  try {
    installTienLongPillRules(tt, mod);
    const effect = effects.get(TIEM_LONG_DAN_EFFECT);
    assert.equal(typeof effect, 'function');
    effect(true, { run, content: {}, rngFor: playerRngFor });

    assert.deepEqual(run.nhanVat.linhCan, { pham: 'thien', he: ['hoa'] });
    assert.equal(run.flags[TIEM_LONG_DAN_FLAG], true);
    assert.match(
      blocker({ id: TIEM_LONG_DAN_ID, value: undefined }),
      /đã dùng Tiềm Long Đan/,
    );
    assert.throws(
      () => effect(true, { run, content: {}, rngFor: playerRngFor }),
      /already used/,
    );

    run.modData = {};
    const npcContext = {
      run,
      content: {},
      rngFor: (key) => ({
        int: () => key.includes(':npc:npc-two:') ? 87 : 0,
      }),
    };
    const npcItemUse = patches.get(patchKey('core/character/npc_items', 'npcItemUse'));
    const item = { id: TIEM_LONG_DAN_ID };
    const firstNpc = { ten: 'Phàm nhân thứ nhất' };
    const firstUse = npcItemUse(npcContext, 'npc-one', firstNpc, item);
    assert.equal(firstUse.branch, 'use');
    assert.equal(firstUse.stackable, false);
    firstUse.parts[0].apply();
    assert.deepEqual(firstNpc.spiritRoot, { pham: 'thien', he: ['kim'] });
    assert.equal(run.modData.core_gameplay.tiem_long_dan_used['npc-one'], true);
    assert.equal(run.flags[TIEM_LONG_DAN_FLAG], true);

    const duplicateNpc = {};
    assert.equal(npcItemUse(npcContext, 'npc-one', duplicateNpc, item).branch, 'keep');

    const secondNpc = { ten: 'Phàm nhân thứ hai', spiritRoot: { pham: 'phe' } };
    const secondUse = npcItemUse(npcContext, 'npc-two', secondNpc, item);
    secondUse.parts[0].apply();
    assert.deepEqual(secondNpc.spiritRoot, { pham: 'bien_di', he: ['loi'] });
    assert.equal(run.modData.core_gameplay.tiem_long_dan_used['npc-two'], true);

    const rootedNpc = { ten: 'Tu sĩ', spiritRoot: { pham: 'thien', he: ['moc'] } };
    assert.equal(npcItemUse(npcContext, 'npc-rooted', rootedNpc, item).branch, 'keep');

    activeRun = { flags: {}, nhanVat: { linhCan: { pham: 'phe' } } };
    rootRoll = 87;
    effect(true, { run: activeRun, content: {}, rngFor: playerRngFor });
    assert.deepEqual(activeRun.nhanVat.linhCan, { pham: 'bien_di', he: ['loi'] });
    assert.equal(activeRun.flags[TIEM_LONG_DAN_FLAG], true);

    activeRun = { flags: {}, nhanVat: { linhCan: { pham: 'thien', he: ['moc'] } } };
    assert.match(
      blocker({ id: TIEM_LONG_DAN_ID, value: undefined }),
      /chỉ dùng được cho người chưa có linh căn/,
    );
    assert.throws(
      () => effect(true, { run: activeRun, content: {}, rngFor: playerRngFor }),
      /only awaken someone without a spirit root/,
    );
    assert.equal(activeRun.flags[TIEM_LONG_DAN_FLAG], undefined);
    assert.equal(blocker({ id: 'item.other', value: 'unchanged' }), 'unchanged');

    const describeLines = patches.get(
      patchKey('core/character/describe', 'itemUseEffectLines'),
    );
    const pillLines = describeLines(item);
    assert.equal(pillLines.length, 5);
    assert.match(pillLines.join('\n'), /mỗi hệ 16%/);
    assert.match(pillLines.join('\n'), /mỗi hệ 5%/);
    assert.deepEqual(describeLines({ id: 'item.other' }), ['Dòng có sẵn']);

    const itemTileLook = patches.get(patchKey('hud/ui/itemTileLook', 'itemTileLook'));
    assert.deepEqual(itemTileLook(item), {
      className: 'existing-class',
      style: { borderColor: 'red' },
    });
    assert.equal(itemTileLook({ id: 'item.other' }).className, 'pham-8 existing-class');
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

test('the active 0.3.7c content registers the pill with concise copy, art, and a numeric ID', async () => {
  const content = JSON.parse(
    await readFile(
      path.join(rootPath, 'assets', 'content-DqDVq01e-meridian-tuning-v1.json'),
      'utf8',
    ),
  );
  const pills = content['/content/items/pills.yaml'];
  const pill = pills.find((item) => item.id === TIEM_LONG_DAN_ID);
  assert.ok(pill);
  assert.equal(pill.ten, 'Tiềm Long Đan');
  assert.equal(pill.loai, 'dan_duoc');
  assert.equal(pill.pham_cap, 8);
  assert.equal(pill.canh_gioi, 0);
  assert.deepEqual(pill.dung, [{ [TIEM_LONG_DAN_EFFECT]: true }]);
  assert.equal(
    pill.mo_ta,
    'Đan chứa Hỗn Độn Bản Nguyên, có thể tái tạo kinh mạch và đan điền.',
  );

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
