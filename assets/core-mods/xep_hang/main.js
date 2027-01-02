import { buildRankingBoards, hasPlayerEnteredTienGioi, RANKING_BOARDS } from './rankings.js';

const MOD_ID = 'xep_hang';

function valuesOf(value) {
  if (value instanceof Map) return [...value.values()];
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') return Object.values(value);
  return [];
}

function buildFactionRows(ctx, tt) {
  const factionApi = tt.core?.['world/faction'];
  const warApi = tt.core?.['world/sect_war'];
  if (
    typeof factionApi?.factionKeyOf !== 'function'
    || typeof factionApi?.factionMembers !== 'function'
    || typeof warApi?.sectPower !== 'function'
    || !ctx.world?.data?.diaDanh
  ) {
    return [];
  }

  const factions = new Map();
  const places = ctx.world.data.diaDanh;
  for (const place of places) {
    if (!['mon_phai', 'tong_mon', 'dai_tong_mon'].includes(place.loai)) continue;
    const key = factionApi.factionKeyOf(ctx, place.id);
    if (!key || factions.has(key)) continue;
    const members = factionApi.factionMembers(ctx, key);
    const power = Number(warApi.sectPower(ctx, key));
    if (!Number.isFinite(power)) {
      throw new TypeError(`Invalid native sect power for faction "${key}".`);
    }
    factions.set(key, {
      id: key,
      placeId: place.id,
      ten: place.ten,
      power,
      members: valuesOf(members).filter((member) => (
        !member.npcId || ctx.run.npc?.[member.npcId]?.song !== false
      )).length,
      territory: 1,
      image: place.anh ?? place.hinh_anh,
    });
  }
  for (const place of places) {
    const key = factionApi.factionKeyOf(ctx, place.id);
    if (key && factions.has(key)) factions.get(key).territory += 1;
  }
  return [...factions.values()];
}

(window.tuTienMods ??= []).push({
  id: MOD_ID,
  ready(tt) {
    globalThis.__tuTienRankings = {
      boards: RANKING_BOARDS,
      isTienGioi(run) {
        const data = run?.modData?.[MOD_ID] ?? {};
        const tienGioiIds = new Set(Array.isArray(data.tienGioiNpcIds) ? data.tienGioiNpcIds : []);
        return hasPlayerEnteredTienGioi(run, tienGioiIds);
      },
      compute(ctx) {
        if (!ctx?.run) return {};
        const data = ctx.run.modData?.[MOD_ID] ?? {};
        const tienGioiNpcIds = Array.isArray(data.tienGioiNpcIds) ? data.tienGioiNpcIds : [];
        return buildRankingBoards({
          run: ctx.run,
          items: ctx.content?.items ?? [],
          enemies: ctx.content?.enemies ?? [],
          npcTemplates: ctx.content?.npc ?? [],
          tienGioiNpcIds,
          factions: buildFactionRows(ctx, tt),
        });
      },
    };
  },
  boot(_tt, mod) {
    // Keep lightweight action for compatibility if called, without bloating save data on every tick.
    mod.addAction('refresh_rankings', (ctx, _args, h) => {
      const data = h.data() ?? {};
      if (data.snapshot) {
        const { snapshot: _drop, ...rest } = data;
        h.setData(rest);
      }
      return 'khong_tick';
    });
  },
});
