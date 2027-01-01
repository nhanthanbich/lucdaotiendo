import { buildRankingBoards, RANKING_BOARDS } from './rankings.js';

const MOD_ID = 'xep_hang';
const REFRESH_INTERVAL = 10;

function valuesOf(value) {
  if (value instanceof Map) return [...value.values()];
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') return Object.values(value);
  return [];
}

function createAvatar(row, category) {
  const fallback = () => {
    const avatar = document.createElement('span');
    avatar.className = 'xh-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    const initials = String(row.ten ?? '?').trim().split(/\s+/).slice(-2)
      .map((part) => [...part][0] ?? '')
      .join('');
    avatar.textContent = initials || category;
    return avatar;
  };
  if (typeof row.image === 'string' && row.image.trim()) {
    const image = document.createElement('img');
    image.src = row.image;
    image.alt = '';
    image.loading = 'lazy';
    image.addEventListener('error', () => image.replaceWith(fallback()), { once: true });
    return image;
  }
  return fallback();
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

function readSnapshot(data) {
  return data?.snapshot && typeof data.snapshot === 'object' ? data.snapshot : {};
}

(window.tuTienMods ??= []).push({
  id: MOD_ID,
  ready(tt) {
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

    mod.ui.addPanel({
      id: 'bang_xep_hang',
      title: 'Bảng xếp hạng',
      fab: true,
      mount(element) {
        let activeBoard = RANKING_BOARDS[0].id;
        const style = document.createElement('style');
        style.textContent = `
          .xh-tabs{display:flex;gap:.4rem;overflow-x:auto;padding:.35rem 0;position:sticky;top:0;background:var(--panel,#171922);z-index:1}
          .xh-tabs .nut{flex:0 0 auto}
          .xh-list{list-style:none;margin:.5rem 0;padding:0;display:grid;gap:.35rem}
          .xh-entry{display:grid;grid-template-columns:2rem 2.6rem minmax(0,1fr) minmax(7rem,auto);align-items:center;gap:.6rem;padding:.45rem;border-bottom:1px solid #ffffff18}
          .xh-rank{text-align:center;font-weight:700}
          .xh-image,.xh-avatar{width:2.5rem;height:2.5rem;border-radius:50%;object-fit:cover}
          .xh-avatar{display:grid;place-items:center;background:#45445f;color:#fff;font-weight:700}
          .xh-name{font-weight:600;overflow-wrap:anywhere}
          .xh-detail,.xh-updated{opacity:.75}
          .xh-empty{padding:.75rem;text-align:center;opacity:.8}
          @media(max-width:600px){.xh-entry{grid-template-columns:1.6rem 2.2rem minmax(0,1fr)}.xh-detail{grid-column:3}}
        `;

        const render = () => {
          element.replaceChildren(style);
          const state = tt.state();
          const run = state.run;
          if (!run) {
            element.append('Hãy vào một kiếp tu luyện để xem bảng xếp hạng.');
            return;
          }

          const data = run.modData?.[MOD_ID] ?? {};
          const snapshot = readSnapshot(data);
          const tabs = document.createElement('div');
          tabs.className = 'xh-tabs';
          tabs.setAttribute('role', 'tablist');
          for (const board of RANKING_BOARDS) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `nut ${activeBoard === board.id ? 'nut-chinh' : 'nut-phu'}`;
            button.setAttribute('role', 'tab');
            button.setAttribute('aria-selected', String(activeBoard === board.id));
            button.textContent = board.title;
            button.addEventListener('click', () => {
              activeBoard = board.id;
              render();
            });
            tabs.append(button);
          }
          element.append(tabs);

          const selected = RANKING_BOARDS.find((board) => board.id === activeBoard);
          const entries = snapshot[activeBoard] ?? [];
          const list = document.createElement('ol');
          list.className = 'xh-list';
          list.setAttribute('aria-label', selected.title);
          for (const row of entries) {
            const item = document.createElement('li');
            item.className = 'xh-entry';
            const rank = document.createElement('span');
            rank.className = 'xh-rank';
            rank.textContent = String(row.rank);
            const image = createAvatar(row, selected.title.slice(0, 1));
            image.classList.add('xh-image');
            const name = document.createElement('span');
            name.className = 'xh-name';
            name.textContent = row.ten;
            const detail = document.createElement('small');
            detail.className = 'xh-detail';
            detail.textContent = row.power !== undefined
              ? `Sức mạnh ${Math.round(row.power)} · ${row.members ?? 0} thành viên`
              : row.pham_cap !== undefined
                ? `Phẩm ${row.pham_cap}`
                : row.canhGioi !== undefined || row.canh_gioi !== undefined
                  ? `Cảnh giới ${row.canhGioi ?? row.canh_gioi} · ${row.age === undefined ? '' : `${Math.floor(row.age)} tuổi`}`
                  : row.hinh_thai ?? '';
            item.append(rank, image, name, detail);
            list.append(item);
          }
          element.append(list);
          if (entries.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'xh-empty';
            empty.textContent = 'Chưa có ứng viên phù hợp trong dữ liệu hiện tại.';
            element.append(empty);
          }
          const updated = document.createElement('small');
          updated.className = 'xh-updated';
          updated.textContent = `Cập nhật năm ${data.lastUpdatedYear ?? run.nam} · Tối đa 100 mục`;
          element.append(updated);
        };

        let renderedYear = null;
        let renderedBoard = null;
        const unsubscribe = tt.subscribe(() => {
          const run = tt.state()?.run;
          const year = run?.modData?.[MOD_ID]?.lastUpdatedYear ?? run?.nam ?? null;
          if (year === renderedYear && activeBoard === renderedBoard) return;
          renderedYear = year;
          renderedBoard = activeBoard;
          render();
        });
        const initRun = tt.state()?.run;
        renderedYear = initRun?.modData?.[MOD_ID]?.lastUpdatedYear ?? initRun?.nam ?? null;
        renderedBoard = activeBoard;
        render();
        if (initRun && !initRun.modData?.[MOD_ID]?.snapshot) {
          Promise.resolve(tt.game.modAction(MOD_ID, 'refresh_rankings', {})).catch(() => {});
        }
        return unsubscribe;
      },
    });
  },
});
