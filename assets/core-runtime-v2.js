// Register built-in modules before the game bundle discovers mods.
import './core-graphics/van_kiep_hoa_do_giam/main.js?enemy-avatar-ready-v1';
import './core-graphics/do_hoa_pixel/main.js';
import './core-graphics/son_ha_do/main.js';
import './core-mods/di_hon_hoan_xa/main.js';
import { installCombatTechniqueRules } from './core-graphics/combat-techniques.js';
import { installMindMethodRules } from './core-graphics/mind-methods.js';
import { installTienLongPillRules } from './core-graphics/tiem-long-dan.js';
import { PIXEL_SKILL_EFFECTS } from './core-graphics/do_hoa_pixel/skill-effects.js';

const CORE_MODS = Object.freeze({
  van_kiep_hoa_do_giam: Object.freeze({
    name: 'Vạn Kiếp Họa Đồ Giám',
    version: '2.4.5',
    author: 'Thái Bình Dương',
    options: Object.freeze({
      bat_anh_npc: true,
      bat_anh_tao_hinh: true,
      bat_hieu_ung_he_tu: true,
    }),
  }),
  do_hoa_pixel: Object.freeze({
    name: 'Đồ Họa Pixel',
    version: '1.1.1',
    author: 'Mod cá nhân',
    options: Object.freeze({
      tranh_quai: true,
      nen_vung: true,
      dap_khong: true,
      tieng: false,
      ho_than: true,
    }),
  }),
  son_ha_do: Object.freeze({
    name: 'Sơn Hà Đồ',
    version: '1.0.0',
    author: 'XUANPHAT',
    options: Object.freeze({}),
  }),
  core_gameplay: Object.freeze({
    name: 'Quy tắc đấu pháp & tâm pháp',
    version: '1.0.0',
    author: 'Vạn Kiếp Tu Tiên',
    options: Object.freeze({}),
  }),
  di_hon_hoan_xa: Object.freeze({
    name: 'Di Hồn Hoán Xá',
    version: '1.3.6',
    author: 'Stmfko',
    options: Object.freeze({
      cg_toi_thieu: 4,
      hop_toi_thieu: 30,
      lan_toi_da: 0,
      tt_moc: 40,
      tt_tang: 25,
      he_so_tran: 1,
      ti_le_lo: 3,
      ti_le_cuu: 4,
      nghiep: 10,
    }),
  }),
});

const CORE_MOD_IDS = Object.freeze(Object.keys(CORE_MODS));
Object.defineProperty(globalThis, '__tuTienCoreModIds', {
  value: CORE_MOD_IDS,
  configurable: false,
  writable: false,
});

window.tuTienMods.push({
  id: 'core_gameplay',
  apiVersion: 1,
  boot() {},
});

function addPixelSkillEffects() {
  const patch = globalThis.__tuTienPatch?.['hud/art/modSkillEffects'];
  if (!Array.isArray(patch) || typeof patch[1] !== 'function') {
    throw new Error('Pixel skill-effect hook is unavailable.');
  }

  const [addSkillEffects] = patch[1]();
  if (typeof addSkillEffects !== 'function') {
    throw new Error('Pixel skill-effect registration is unavailable.');
  }

  const effects = PIXEL_SKILL_EFFECTS.map((effect) => ({
    ...effect,
    phases: Object.fromEntries(
      Object.entries(effect.phases).map(([phase, config]) => [
        phase,
        {
          ...config,
          image: `/assets/core-graphics/do_hoa_pixel/${config.image}`,
        },
      ]),
    ),
  }));
  addSkillEffects(effects);
}

function wrapEntry(entry, metadata) {
  const { options } = metadata;
  Object.assign(entry, metadata);
  const assetRoot = `/assets/core-graphics/${entry.id}/`;

  for (const phase of ['boot', 'ready']) {
    const original = entry[phase];
    if (typeof original !== 'function') continue;

    entry[phase] = function (tt, mod, ...args) {
      if (!mod || typeof mod !== 'object') {
        throw new TypeError(`Core graphics mod ${entry.id} received an invalid handle.`);
      }
      const coreMod = Object.create(mod);
      Object.defineProperties(coreMod, {
        options: { value: options, enumerable: true },
        assetUrl: {
          value: (path) => {
            const relativePath = String(path).replace(/\\/g, '/').replace(/^\/+/, '');
            if (relativePath.split('/').some((segment) => segment === '..')) {
              throw new TypeError(`Invalid core graphics asset path: ${path}`);
            }
            return `${assetRoot}${relativePath}`;
          },
          enumerable: true,
        },
      });

      if (entry.id === 'do_hoa_pixel' && phase === 'boot') {
        addPixelSkillEffects();
      }
      if (entry.id === 'core_gameplay' && phase === 'boot') {
        installCombatTechniqueRules(coreMod);
        installMindMethodRules(coreMod);
        installTienLongPillRules(tt, coreMod);
      }

      return original.call(this, tt, coreMod, ...args);
    };
  }
}

const entries = new Map((window.tuTienMods ?? []).map((entry) => [entry.id, entry]));
for (const [id, metadata] of Object.entries(CORE_MODS)) {
  const entry = entries.get(id);
  if (!entry) throw new Error(`Core graphics entry "${id}" did not register.`);
  wrapEntry(entry, metadata);
}
