import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(
  new URL('../assets/core-graphics/combat-techniques.js', import.meta.url),
  'utf8',
);
const { installCombatTechniqueRules } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
);
const effectsSource = await readFile(
  new URL('../assets/core-graphics/do_hoa_pixel/skill-effects.js', import.meta.url),
  'utf8',
);
const { PIXEL_SKILL_EFFECTS } = await import(
  `data:text/javascript;base64,${Buffer.from(effectsSource).toString('base64')}`
);

function setup(familiarRows) {
  const patches = new Map();
  const logs = [];
  const downed = [];

  globalThis.__tuTienPatch = {
    'core/combat/familiarBattle': [
      'fieldFamiliars,onFamiliarDown',
      () => [
        (combat, side) => familiarRows[side],
        (combat, unit, side) => {
          downed.push({ unit, side });
          const familiar = familiarRows[side].find((entry) => entry.unit === unit);
          if (familiar) familiar.state = 'down';
        },
      ],
    ],
  };

  installCombatTechniqueRules({
    patch(module, name, wrapper) {
      patches.set(`${module}:${name}`, wrapper);
    },
    log(message) {
      logs.push(message);
    },
  });

  return { patches, logs, downed };
}

function ghost(familiarId, hp) {
  return { kind: 'hon', unit: { familiarId, khiHuyet: hp, nga: false } };
}

test('Băng Quỷ requires a deployed Quỷ Hồn, not another familiar kind', () => {
  const pet = { kind: 'linh_thu', unit: { familiarId: 'pet-1', khiHuyet: 100, nga: false } };
  const { patches } = setup({ ta: [pet], dich: [] });
  const skillBlock = patches.get('core/combat/actions:skillBlock')(() => undefined);
  const combat = { ta: {}, dongMinh: [], dich: [] };

  assert.equal(
    skillBlock(combat, { id: 'item.bang_quy_bao_tang' }),
    'Cần có ít nhất một Quỷ Hồn đang xuất trận để thi triển.',
  );
  assert.equal(pet.unit.khiHuyet, 100);
});

test('Băng Quỷ adds 15% of a sacrificed Quỷ Hồn current health', () => {
  const deployedGhost = ghost('ghost-1', 80);
  const { patches } = setup({ ta: [deployedGhost], dich: [] });
  const castSkill = patches.get('core/combat/damage:castSkill')(
    (combat, actor, skill) => ({ skill }),
  );
  const combat = { ta: {}, dongMinh: [], dich: [] };

  const result = castSkill(combat, combat.ta, {
    id: 'bang_quy_bao_tang',
    uy: 36,
  });

  assert.equal(result.skill.uy, 48);
  assert.equal(deployedGhost.unit.khiHuyet, 0);
});

test('Băng Quỷ sacrifices only Quỷ Hồn and caps its flat bonus at 18 damage', () => {
  const firstGhost = ghost('ghost-1', 80);
  const secondGhost = ghost('ghost-2', 80);
  const pet = { kind: 'linh_thu', unit: { familiarId: 'pet-1', khiHuyet: 120, nga: false } };
  const { patches, downed } = setup({ ta: [firstGhost, secondGhost, pet], dich: [] });
  const castSkill = patches.get('core/combat/damage:castSkill')(
    (combat, actor, skill, target) => ({ skill, target }),
  );
  const combat = { ta: {}, dongMinh: [], dich: [] };
  const skill = { id: 'chieu.bang_quy_bao_tang#main', uy: 36 };
  const target = {};

  const result = castSkill(combat, combat.ta, skill, target);

  assert.equal(result.skill.uy, 54);
  assert.equal(result.target, target);
  assert.equal(skill.uy, 36);
  assert.deepEqual(downed.map(({ unit }) => unit.familiarId), ['ghost-1', 'ghost-2']);
  assert.equal(firstGhost.unit.khiHuyet, 0);
  assert.equal(secondGhost.unit.khiHuyet, 0);
  assert.equal(pet.unit.khiHuyet, 120);
});

test('a cast that bypasses the skill-block hook is refused when no Quỷ Hồn remains', () => {
  const { patches, logs } = setup({ ta: [], dich: [] });
  let called = false;
  const castSkill = patches.get('core/combat/damage:castSkill')(() => {
    called = true;
  });
  const combat = { ta: {}, dongMinh: [], dich: [] };

  assert.equal(castSkill(combat, combat.ta, { id: 'bang_quy_bao_tang', uy: 36 }), undefined);
  assert.equal(called, false);
  assert.match(logs[0], /no Quỷ Hồn is active/);
});

test('the two new techniques have unique, drawable sprite-sheet mappings', async () => {
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  for (const skillId of ['bang_quy_bao_tang', 'van_co_phe_huyet_vu']) {
    const matches = PIXEL_SKILL_EFFECTS.filter((effect) => effect.skills?.includes(skillId));
    assert.equal(matches.length, 1);
    assert.equal(matches[0].drawing, true);
    for (const phase of Object.values(matches[0].phases)) {
      assert.equal(phase.sheet[0], 8);
      const image = await readFile(
        new URL(`../assets/core-graphics/do_hoa_pixel/${phase.image}`, import.meta.url),
      );
      assert.deepEqual(image.subarray(0, 8), pngSignature);
      assert.equal(image.readUInt32BE(16) % phase.sheet[0], 0);
      assert.equal(image.readUInt32BE(20) % phase.sheet[1], 0);
    }
  }
});
