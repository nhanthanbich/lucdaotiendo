export const TIEM_LONG_DAN_ID = 'item.tiem_long_dan';
export const TIEM_LONG_DAN_EFFECT = 'tiem_long_khai_menh';
export const TIEM_LONG_DAN_FLAG = 'core_gameplay.tiem_long_dan_used';
export const TIEM_LONG_DAN_ART = '/assets/core-graphics/tiem-long-dan.webp';

const FIVE_ELEMENTS = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
const VARIANT_ELEMENTS = ['phong', 'loi', 'am', 'bang'];
const NPC_USE_DATA_KEY = 'tiem_long_dan_used';
const EFFECT_LINES = Object.freeze([
  'Khai mệnh: Chắc chắn thức tỉnh một linh căn thuần khiết 100%.',
  'Ngũ hành: Kim, Mộc, Thủy, Hỏa, Thổ — mỗi hệ 16%.',
  'Dị linh căn: Phong, Lôi, Ám, Băng — mỗi hệ 5%.',
  'Giới hạn: Chỉ dùng cho người chưa có linh căn; mỗi người một viên trong đời.',
]);

function readCoreExport(moduleId, exportName) {
  const moduleEntry = globalThis.__tuTienPatch?.[moduleId];
  if (
    !Array.isArray(moduleEntry) ||
    typeof moduleEntry[0] !== 'string' ||
    typeof moduleEntry[1] !== 'function'
  ) {
    throw new Error(`Core module "${moduleId}" is unavailable.`);
  }

  const exportIndex = moduleEntry[0].split(',').indexOf(exportName);
  if (exportIndex < 0) {
    throw new Error(`Core export "${exportName}" is unavailable in "${moduleId}".`);
  }
  return moduleEntry[1]()[exportIndex];
}

export function chooseTienLongRoot(roll) {
  if (!Number.isInteger(roll) || roll < 0 || roll > 99) {
    throw new RangeError('Tiềm Long Đan requires a whole-number roll from 0 through 99.');
  }

  if (roll < 80) {
    return {
      grade: 'thien',
      element: FIVE_ELEMENTS[Math.floor(roll / 16)],
    };
  }

  return {
    grade: 'bien_di',
    element: VARIANT_ELEMENTS[Math.floor((roll - 80) / 5)],
  };
}

function createTienLongRoot(ctx, userKey, spiritRootDef, rollElements) {
  if (typeof ctx?.rngFor !== 'function') {
    throw new TypeError('Tiềm Long Đan requires the game random-number API.');
  }

  const roll = ctx.rngFor(`${TIEM_LONG_DAN_ID}:${userKey}:element`).int(0, 99);
  const choice = chooseTienLongRoot(roll);
  const definition = spiritRootDef(ctx.content, choice.grade);
  const root = rollElements(
    ctx.rngFor(`${TIEM_LONG_DAN_ID}:${userKey}:root`),
    definition,
    choice.element,
  );

  if (
    root?.pham !== choice.grade ||
    !Array.isArray(root.he) ||
    root.he.length !== 1 ||
    root.he[0] !== choice.element
  ) {
    throw new Error(`Tiềm Long Đan produced an invalid ${choice.grade} spirit root.`);
  }

  return root;
}

function hasNpcUsedPill(run, npcId) {
  const used = run?.modData?.core_gameplay?.[NPC_USE_DATA_KEY];
  if (used === undefined) return false;
  if (!used || typeof used !== 'object' || Array.isArray(used)) {
    throw new TypeError('Tiềm Long Đan NPC usage data is invalid.');
  }
  return Object.prototype.hasOwnProperty.call(used, npcId) && used[npcId] === true;
}

function npcHasSpiritRoot(npc, isNoRoot) {
  const root = npc?.spiritRoot;
  return root != null && !isNoRoot(root.pham);
}

function markNpcUsedPill(run, npcId) {
  if (!run || typeof run !== 'object') {
    throw new TypeError('Tiềm Long Đan requires an active NPC game state.');
  }
  const modData = run.modData ??= {};
  if (typeof modData !== 'object' || Array.isArray(modData)) {
    throw new TypeError('Tiềm Long Đan game mod data is invalid.');
  }
  const coreData = modData.core_gameplay ??= {};
  if (!coreData || typeof coreData !== 'object' || Array.isArray(coreData)) {
    throw new TypeError('Tiềm Long Đan core gameplay data is invalid.');
  }
  const used = coreData[NPC_USE_DATA_KEY] ??= {};
  if (!used || typeof used !== 'object' || Array.isArray(used)) {
    throw new TypeError('Tiềm Long Đan NPC usage data is invalid.');
  }
  Object.defineProperty(used, npcId, {
    value: true,
    configurable: true,
    enumerable: true,
    writable: true,
  });
}

export function installTienLongPillRules(tt, mod) {
  if (!tt || typeof tt.state !== 'function') {
    throw new TypeError('Tiềm Long Đan rules require the game state API.');
  }
  if (!mod || typeof mod.modify !== 'function') {
    throw new TypeError('Tiềm Long Đan rules require a valid mod handle.');
  }
  if (typeof mod.patch !== 'function') {
    throw new TypeError('Tiềm Long Đan rules require the game patch API.');
  }

  const registerEffect = readCoreExport('core/kernel/effects', 'registerEffect');
  const isNoRoot = readCoreExport('core/character/spirit_root', 'isNoRoot');
  const spiritRootDef = readCoreExport('core/character/spirit_root', 'spiritRootDef');
  const rollElements = readCoreExport('core/character/spirit_root', 'rollElements');
  const npcItemUse = readCoreExport('core/character/npc_items', 'npcItemUse');
  const itemUseEffectLines = readCoreExport(
    'core/character/describe',
    'itemUseEffectLines',
  );
  const itemTileLook = readCoreExport('hud/ui/itemTileLook', 'itemTileLook');
  const setModArt = readCoreExport('hud/art/modArt', 'setModArt');

  for (const [name, value] of Object.entries({
    registerEffect,
    isNoRoot,
    spiritRootDef,
    rollElements,
    npcItemUse,
    itemUseEffectLines,
    itemTileLook,
    setModArt,
  })) {
    if (typeof value !== 'function') {
      throw new TypeError(`Tiềm Long Đan requires the ${name} core API.`);
    }
  }

  registerEffect(TIEM_LONG_DAN_EFFECT, (enabled, ctx) => {
    if (enabled !== true) {
      throw new TypeError('Tiềm Long Đan effect must be enabled with true.');
    }

    const run = ctx?.run;
    const character = run?.nhanVat;
    if (!run || !character) {
      throw new Error('Tiềm Long Đan cannot be used without an active character.');
    }
    if (run.flags?.[TIEM_LONG_DAN_FLAG]) {
      throw new Error('This character has already used Tiềm Long Đan.');
    }
    if (!isNoRoot(character.linhCan?.pham)) {
      throw new Error('Tiềm Long Đan can only awaken someone without a spirit root.');
    }
    character.linhCan = createTienLongRoot(
      ctx,
      'player',
      spiritRootDef,
      rollElements,
    );
    (run.flags ??= {})[TIEM_LONG_DAN_FLAG] = true;
  });

  mod.patch('core/character/npc_items', 'npcItemUse', (original) => function (
    ctx,
    npcId,
    npc,
    item,
    ...args
  ) {
    const result = original.call(this, ctx, npcId, npc, item, ...args);
    if (item?.id !== TIEM_LONG_DAN_ID) return result;
    if (typeof npcId !== 'string' || !npcId || !npc || !ctx?.run) {
      throw new TypeError('Tiềm Long Đan NPC use requires an NPC and active game state.');
    }
    if (npcHasSpiritRoot(npc, isNoRoot) || hasNpcUsedPill(ctx.run, npcId)) {
      return result;
    }

    return {
      branch: 'use',
      preview: 'Khai mệnh: thức tỉnh linh căn thuần khiết',
      stackable: false,
      single: true,
      parts: [{
        preview: 'Thức tỉnh một linh căn thuần khiết',
        log: `${npc.ten || npcId} dùng Tiềm Long Đan, thức tỉnh linh căn.`,
        apply: () => {
          if (npcHasSpiritRoot(npc, isNoRoot) || hasNpcUsedPill(ctx.run, npcId)) {
            throw new Error('Tiềm Long Đan NPC target is no longer eligible.');
          }
          const root = createTienLongRoot(
            ctx,
            `npc:${npcId}`,
            spiritRootDef,
            rollElements,
          );
          markNpcUsedPill(ctx.run, npcId);
          npc.spiritRoot = root;
        },
      }],
    };
  });

  mod.patch(
    'core/character/describe',
    'itemUseEffectLines',
    (original) => function (item, ...args) {
      const lines = original.call(this, item, ...args);
      if (item?.id !== TIEM_LONG_DAN_ID) return lines;
      if (!Array.isArray(lines)) {
        throw new TypeError('Tiềm Long Đan item effect lines are invalid.');
      }
      return [...lines, ...EFFECT_LINES];
    },
  );

  mod.patch('hud/ui/itemTileLook', 'itemTileLook', (original) => function (
    item,
    ...args
  ) {
    const look = original.call(this, item, ...args);
    if (item?.id !== TIEM_LONG_DAN_ID || typeof look?.className !== 'string') {
      return look;
    }
    return {
      ...look,
      className: look.className
        .split(/\s+/)
        .filter((className) => className !== 'pham-8')
        .join(' '),
    };
  });

  mod.modify('itemUseBlock', (args) => {
    if (args?.id !== TIEM_LONG_DAN_ID) return args?.value;

    const run = tt.state()?.run;
    if (!run?.nhanVat) return 'Không thể dùng Tiềm Long Đan khi chưa có nhân vật.';
    if (run.flags?.[TIEM_LONG_DAN_FLAG]) {
      return 'Ngươi đã dùng Tiềm Long Đan trong đời này; bản nguyên không thể chịu thêm viên thứ hai.';
    }
    if (!isNoRoot(run.nhanVat.linhCan?.pham)) {
      return 'Tiềm Long Đan chỉ dùng được cho người chưa có linh căn.';
    }
    return args.value;
  });

  setModArt('item', TIEM_LONG_DAN_ID, TIEM_LONG_DAN_ART);
}
