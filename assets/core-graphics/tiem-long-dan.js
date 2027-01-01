export const TIEM_LONG_DAN_ID = 'item.tiem_long_dan';
export const TIEM_LONG_DAN_EFFECT = 'tiem_long_khai_menh';
export const TIEM_LONG_DAN_FLAG = 'core_gameplay.tiem_long_dan_used';
export const TIEM_LONG_DAN_ART = '/assets/core-graphics/tiem-long-dan.webp';

const FIVE_ELEMENTS = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
const VARIANT_ELEMENTS = ['phong', 'loi', 'am', 'bang'];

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

export function installTienLongPillRules(tt, mod) {
  if (!tt || typeof tt.state !== 'function') {
    throw new TypeError('Tiềm Long Đan rules require the game state API.');
  }
  if (!mod || typeof mod.modify !== 'function') {
    throw new TypeError('Tiềm Long Đan rules require a valid mod handle.');
  }

  const registerEffect = readCoreExport('core/kernel/effects', 'registerEffect');
  const isNoRoot = readCoreExport('core/character/spirit_root', 'isNoRoot');
  const spiritRootDef = readCoreExport('core/character/spirit_root', 'spiritRootDef');
  const rollElements = readCoreExport('core/character/spirit_root', 'rollElements');
  const setModArt = readCoreExport('hud/art/modArt', 'setModArt');

  for (const [name, value] of Object.entries({
    registerEffect,
    isNoRoot,
    spiritRootDef,
    rollElements,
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
    if (typeof ctx.rngFor !== 'function') {
      throw new TypeError('Tiềm Long Đan requires the game random-number API.');
    }

    const roll = ctx.rngFor(`${TIEM_LONG_DAN_ID}:element`).int(0, 99);
    const choice = chooseTienLongRoot(roll);
    const definition = spiritRootDef(ctx.content, choice.grade);
    const root = rollElements(
      ctx.rngFor(`${TIEM_LONG_DAN_ID}:root`),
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

    character.linhCan = root;
    (run.flags ??= {})[TIEM_LONG_DAN_FLAG] = true;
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
