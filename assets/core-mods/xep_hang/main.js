import { buildRankingBoards, RANKING_BOARDS } from './rankings.js';

const MOD_ID = 'xep_hang';
const REFRESH_INTERVAL = 10;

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

    let refreshPending = false;
    const refreshRankings = () => {
      const run = tt.state()?.run;
      if (!run || refreshPending) return;
      const lastYear = run.modData?.[MOD_ID]?.lastUpdatedYear;
      if (Number.isFinite(lastYear) && run.nam - lastYear < REFRESH_INTERVAL) return;
      refreshPending = true;
      Promise.resolve(tt.game.modAction(MOD_ID, 'refresh_rankings', {}))
        .catch((error) => {
          console.error('[Bảng xếp hạng] Không thể cập nhật dữ liệu:', error);
        })
        .finally(() => {
          refreshPending = false;
        });
    };
    tt.subscribe(refreshRankings);
    refreshRankings();
  },
  boot(tt, mod) {
    mod.addAction('refresh_rankings', (ctx, _args, h) => {
      const data = h.data() ?? {};
      const tienGioiNpcIds = Array.isArray(data.tienGioiNpcIds)
        ? data.tienGioiNpcIds
        : [];
      const snapshot = buildRankingBoards({
        run: ctx.run,
        items: ctx.content.items,
        enemies: ctx.content.enemies,
        npcTemplates: ctx.content.npc,
        tienGioiNpcIds,
        factions: buildFactionRows(ctx, tt),
      });
      h.setData({
        ...data,
        snapshot,
        lastUpdatedYear: ctx.run.nam,
      });
      return 'khong_tick';
    });
  },
});
