const BANG_QUY_SKILL_ID = 'bang_quy_bao_tang';
const GHOST_FAMILIAR_KIND = 'hon';
const MAX_SACRIFICE_BONUS_DAMAGE = 18;
const NO_GHOST_MESSAGE = 'Cần có ít nhất một Quỷ Hồn đang xuất trận để thi triển.';

function readCoreExport(moduleId, exportName) {
  const moduleEntry = globalThis.__tuTienPatch?.[moduleId];
  if (!Array.isArray(moduleEntry) || typeof moduleEntry[0] !== 'string' || typeof moduleEntry[1] !== 'function') {
    throw new Error(`Core module "${moduleId}" is unavailable.`);
  }

  const exportIndex = moduleEntry[0].split(',').indexOf(exportName);
  if (exportIndex < 0) {
    throw new Error(`Core export "${exportName}" is unavailable in "${moduleId}".`);
  }

  const value = moduleEntry[1]()[exportIndex];
  if (typeof value !== 'function') {
    throw new TypeError(`Core export "${exportName}" in "${moduleId}" is not callable.`);
  }
  return value;
}

function bareSkillId(id) {
  return String(id ?? '').split('#')[0].replace(/^(item|chieu)\./, '');
}

function sideOfActor(combat, actor) {
  if (actor === combat.ta || combat.dongMinh?.includes(actor)) return 'ta';
  if (combat.dich?.includes(actor)) return 'dich';
  return undefined;
}

function activeGhosts(fieldFamiliars, combat, side) {
  const field = fieldFamiliars(combat, side);
  if (!Array.isArray(field)) {
    throw new TypeError('The familiar field query did not return a list.');
  }
  return field.filter(({ kind, unit }) =>
    kind === GHOST_FAMILIAR_KIND && unit?.khiHuyet > 0 && !unit.nga,
  );
}

export function installCombatTechniqueRules(mod) {
  if (!mod || typeof mod.patch !== 'function' || typeof mod.log !== 'function') {
    throw new TypeError('Combat technique rules require a valid mod handle.');
  }

  const fieldFamiliars = readCoreExport('core/combat/familiarBattle', 'fieldFamiliars');
  const onFamiliarDown = readCoreExport('core/combat/familiarBattle', 'onFamiliarDown');

  mod.patch('core/combat/actions', 'skillBlock', (original) => {
    if (typeof original !== 'function') {
      throw new TypeError('The combat skill-block hook is not callable.');
    }
    return function skillBlockWithGhostRequirement(combat, skill, ...args) {
      const blocked = original(combat, skill, ...args);
      if (blocked || bareSkillId(skill?.id) !== BANG_QUY_SKILL_ID) return blocked;
      return activeGhosts(fieldFamiliars, combat, 'ta').length ? blocked : NO_GHOST_MESSAGE;
    };
  });

  mod.patch('core/combat/damage', 'castSkill', (original) => {
    if (typeof original !== 'function') {
      throw new TypeError('The combat skill-cast hook is not callable.');
    }
    return function castSkillWithGhostSacrifice(combat, actor, skill, ...args) {
      if (bareSkillId(skill?.id) !== BANG_QUY_SKILL_ID) {
        return original(combat, actor, skill, ...args);
      }

      const side = sideOfActor(combat, actor);
      if (!side) return original(combat, actor, skill, ...args);

      const ghosts = activeGhosts(fieldFamiliars, combat, side);
      if (!ghosts.length) {
        mod.log(`Refused ${BANG_QUY_SKILL_ID}: no Quỷ Hồn is active.`);
        return;
      }
      if (typeof skill.uy !== 'number' || !Number.isFinite(skill.uy)) {
        throw new TypeError(`${BANG_QUY_SKILL_ID} has an invalid power coefficient.`);
      }

      const bonusDamage = Math.min(
        MAX_SACRIFICE_BONUS_DAMAGE,
        ghosts.reduce((total, { unit }) => total + unit.khiHuyet * 0.15, 0),
      );

      for (const { unit } of ghosts) {
        unit.khiHuyet = 0;
        unit.nga = true;
        onFamiliarDown(combat, unit, side);
      }

      return original(combat, actor, {
        ...skill,
        uy: skill.uy + bonusDamage,
      }, ...args);
    };
  });
}
