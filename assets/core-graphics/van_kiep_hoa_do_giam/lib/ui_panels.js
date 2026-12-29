// Giao diện chọn 120 Tạo hình Nhân vật chính & Đổi dạng Hóa hình Linh thú (thuần HUD, không đổi luật game, không khóa Tỉ thí).
import { HERO_PRESETS, HERO_HE, HERO_HE_TEN, heroNhom } from './hero_data.js';

const MOD_ID = 'van_kiep_hoa_do_giam';
const PIXEL_MOD_ID = 'do_hoa_pixel';
const PIXEL_HEROES = [
  { id: 'pixel_nam_phap', gender: 'nam', group: 'pixel', label: 'Thanh Lam Pháp Tu', description: 'Tạo hình Pixel · pháp tu', preview: '/assets/core-graphics/do_hoa_pixel/ui/than/nam_phap.webp' },
  { id: 'pixel_nam_the', gender: 'nam', group: 'pixel', label: 'Lãng Khách Thể Tu', description: 'Tạo hình Pixel · thể tu', preview: '/assets/core-graphics/do_hoa_pixel/ui/than/nam_the.webp' },
  { id: 'game_original', gender: 'all', group: 'pixel', label: 'Ảnh gốc của game', description: 'Không thay tranh nhân vật chính' },
];
const PIXEL_LEGACY_TO_HERO = { nam_phap: 'pixel_nam_phap', nam_the: 'pixel_nam_the', goc: 'game_original' };
const HERO_SPECIAL_IDS = new Set(PIXEL_HEROES.map((h) => h.id));
const isKnownHero = (id, heroIds) => heroIds.has(id) || HERO_SPECIAL_IDS.has(id);

export function pixelHeroId(run) {
  const seed = run?.seed == null ? '' : String(run.seed);
  try {
    const seedChoice = seed && localStorage.getItem(`mod:${MOD_ID}:hero:${seed}`);
    const saveChoice = run?.modData?.[MOD_ID]?.heroId;
    if (seedChoice || saveChoice) return HERO_SPECIAL_IDS.has(seedChoice || saveChoice) ? seedChoice || saveChoice : '';
    const legacySeed = seed && localStorage.getItem(`mod:${PIXEL_MOD_ID}:nv:${seed}`);
    if (PIXEL_LEGACY_TO_HERO[legacySeed]) return PIXEL_LEGACY_TO_HERO[legacySeed];
    const defaultChoice = localStorage.getItem(`mod:${MOD_ID}:hero_default`);
    if (defaultChoice) return HERO_SPECIAL_IDS.has(defaultChoice) ? defaultChoice : '';
    const legacy = localStorage.getItem(`mod:${PIXEL_MOD_ID}:nv`);
    return PIXEL_LEGACY_TO_HERO[legacy] || '';
  } catch { return ''; }
}

const DEFAULT_HH_NU = new Set([
  'linh_ho', 'bach_hac', 'linh_mieu', 'ngoc_tho', 'thanh_dieu', 'cam_ly', 'ngan_giac_loc',
]);

export function defaultFamFormGender(species) {
  return DEFAULT_HH_NU.has(species) ? 'nu' : 'nam';
}

export function getFamFormKey(seed, famId) {
  return `mod:${MOD_ID}:fam:${seed || '0'}:${famId || ''}`;
}

export function readFamFormMode(run, fam, species) {
  if (!fam) return defaultFamFormGender(species);
  try {
    const k = getFamFormKey(run?.seed, fam.id);
    const saved = localStorage.getItem(k);
    if (saved === 'nu' || saved === 'nam' || saved === 'thu') return saved;
  } catch {}
  // Tương thích dữ liệu hóa hình cũ từ bản 1.9.1 (nếu có trong save cũ)
  const oldGender = run?.modData?.[MOD_ID]?.hh?.pets?.[fam.ten]?.gioi;
  if (oldGender === 'nam' || oldGender === 'nu') return oldGender;
  return defaultFamFormGender(species);
}

export function writeFamFormMode(tt, run, fam, mode) {
  if (!fam?.id) return;
  try {
    localStorage.setItem(getFamFormKey(run?.seed, fam.id), mode);
  } catch {}
  // Kích hoạt HUD vẽ lại ngay lập tức
  try { tt?.hud?.setState?.((s) => ({ ...s })); } catch {}
}

// Đọc kiếp đang chơi. Tải lại giữa trận thì game lấy ảnh trước khi mod đọc được kiếp (chưa có seed), lựa chọn theo kiếp
// (màu linh thú, dạng hóa hình) bị bỏ qua: chờ đọc được rồi bảo game vẽ lại ảnh một lần.
export function taoDocKiep(tt, hen = setTimeout) {
  let dangCho = false;
  const doc = () => { try { return tt.state()?.run ?? null; } catch { return null; } };
  const cho = (lan) => hen(() => {
    if (doc()?.seed) {
      dangCho = false;
      try { tt.ui?.refreshPortraits?.(); } catch {}
    } else if (lan < 40) cho(lan + 1);
    else dangCho = false;
  }, 250);
  return () => {
    const r = doc();
    if (!r?.seed && !dangCho) { dangCho = true; cho(0); }
    return r;
  };
}

// Màu linh thú: mặc định luôn đúng màu theo tên. Dị sắc chỉ khi người chơi tự chọn cho từng con.
const khoaMauThu = (run, fam) => `mod:${MOD_ID}:mau:${run?.seed || '0'}:${fam?.id || ''}`;

export function readPetColor(run, fam) {
  if (!fam?.id) return 'thuong';
  try { return localStorage.getItem(khoaMauThu(run, fam)) === 'di' ? 'di' : 'thuong'; } catch { return 'thuong'; }
}

export function writePetColor(tt, run, fam, mau) {
  if (!fam?.id) return;
  try { localStorage.setItem(khoaMauThu(run, fam), mau === 'di' ? 'di' : 'thuong'); } catch {}
  try { tt?.hud?.setState?.((s) => ({ ...s })); } catch {}
}

// Gợi ý tạo hình mặc định khớp giới tính + đường tu / linh căn khi kiếp mới chưa chọn tay
export function autoHeroForPlayer(nv) {
  const g = nv?.gioiTinh === 'nu' ? 'nu' : 'nam';
  const kieu = String(nv?.kieuTuSi || '');
  const isTa = nv?.path === 'ta' || kieu === 'ma';
  const he = Array.isArray(nv?.linhCan?.he) ? nv.linhCan.he[0] : '';
  if (g === 'nu') {
    if (isTa) return 'nu_ma';
    if (kieu === 'tang') return 'nu_ni_co';
    if (kieu === 'the_tu') return 'nu_the_tu';
    if (kieu === 'kiem') return 'nu_kiem';
    if (he === 'bang') return 'nu_bang_tu';
    if (he === 'hoa') return 'nu_hoa_tu';
    if (he === 'loi') return 'nu_loi_tu';
    if (he === 'moc') return 'nu_duoc_tien';
    return 'nu_tien_tu';
  }
  if (isTa) return 'nam_ma';
  if (kieu === 'tang') return 'nam_phat_tu';
  if (kieu === 'the_tu') return 'nam_the';
  if (kieu === 'kiem') return 'nam_kiem';
  if (he === 'bang') return 'nam_bang_tu';
  if (he === 'hoa') return 'nam_hoa_tu';
  if (he === 'loi') return 'nam_loi_tu';
  if (he === 'moc') return 'nam_dan_su';
  return 'nam_kiem';
}

export function resolveActiveHeroId(run, heroIds) {
  const nv = run?.nhanVat;
  const seed = run?.seed ? String(run.seed) : '';
  // Lần bấm "Áp dụng" mới nhất trên máy này thắng; save chỉ dùng khi máy chưa ghi gì (chơi tiếp trên máy khác)
  try {
    const bySeed = seed && localStorage.getItem(`mod:${MOD_ID}:hero:${seed}`);
    if (bySeed && isKnownHero(bySeed, heroIds)) return bySeed;
  } catch {}
  const modHero = run?.modData?.[MOD_ID]?.heroId;
  if (modHero && isKnownHero(modHero, heroIds)) return modHero;
  const legacyPixel = pixelHeroId(run);
  if (legacyPixel) return legacyPixel;
  try {
    const def = localStorage.getItem(`mod:${MOD_ID}:hero_default`);
    if (def && isKnownHero(def, heroIds)) {
      const preset = HERO_PRESETS.find((h) => h.id === def);
      // Nếu kiếp mới khác giới tính với tạo hình mặc định của kiếp trước thì tự lấy tạo hình đúng giới tính
      if (!preset || !nv?.gioiTinh || preset.gender === nv.gioiTinh) return def;
    }
  } catch {}
  const auto = autoHeroForPlayer(nv);
  return heroIds.has(auto) ? auto : HERO_PRESETS[0].id;
}

export function saveActiveHeroId(tt, run, heroId) {
  const seed = run?.seed ? String(run.seed) : '';
  try {
    if (seed) localStorage.setItem(`mod:${MOD_ID}:hero:${seed}`, heroId);
    localStorage.setItem(`mod:${MOD_ID}:hero_default`, heroId);
    const legacy = Object.entries(PIXEL_LEGACY_TO_HERO).find(([, id]) => id === heroId)?.[0];
    if (legacy) {
      localStorage.setItem(`mod:${PIXEL_MOD_ID}:nv:${seed || '0'}`, legacy);
      localStorage.setItem(`mod:${PIXEL_MOD_ID}:nv`, legacy);
    } else {
      localStorage.removeItem(`mod:${PIXEL_MOD_ID}:nv:${seed || '0'}`);
      localStorage.removeItem(`mod:${PIXEL_MOD_ID}:nv`);
    }
  } catch {}
  // Ghi cả vào save để lựa chọn đi theo kiếp này
  if (run?.nhanVat) { try { tt?.game?.modAction?.(MOD_ID, 'chon_tao_hinh', { heroId }); } catch {} }
  try { tt?.hud?.setState?.((s) => ({ ...s })); } catch {}
}

export function allHeroList(heroIds) {
  const known = new Set(HERO_PRESETS.map((h) => h.id));
  const extra = [];
  for (const id of heroIds) {
    if (!known.has(id)) {
      const gender = id.startsWith('nu_') || id.includes('_nu_') ? 'nu' : 'nam';
      extra.push({ id, gender, label: id.replace(/^(nam|nu|yt|q)_/, '').replace(/_/g, ' ') });
    }
  }
  return [...HERO_PRESETS, ...extra, ...PIXEL_HEROES];
}

export function injectUiPanelCss() {
  if (typeof document === 'undefined' || document.getElementById('hdg-v2-panel-css')) return;
  const st = document.createElement('style');
  st.id = 'hdg-v2-panel-css';
  st.textContent = `
    .hdg-hh-bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: 5px;
      margin: 6px 0 4px; padding: 5px 8px; border-radius: 5px;
      border: 1px solid var(--vien-hud, #cbb994); background: rgba(247, 241, 227, 0.85);
      font-size: calc(11.5px * var(--co-chu, 1));
    }
    .hdg-hh-lbl { font-weight: 600; color: var(--muc-nhat, #6b5a45); margin-right: 2px; }
    .hdg-hh-chip {
      padding: 2px 8px; border-radius: 4px; cursor: pointer;
      border: 1px solid var(--vien-hud, #c5b596); background: var(--giay, #fbf7ef);
      color: var(--muc, #2c2218); font-size: calc(11.5px * var(--co-chu, 1));
    }
    .hdg-hh-chip.is-on {
      border-color: var(--chu-do, #991b1b); background: var(--chu-do, #991b1b); color: #fff; font-weight: 600;
    }
    .hdg-hero-top {
      position: sticky; top: 0; z-index: 3;
      display: flex; gap: 10px; align-items: center; flex-wrap: wrap;
      padding: 8px; margin-bottom: 8px; border-radius: 6px;
      border: 1px solid var(--vien-muc, #9c8463); background: var(--giay, #f6efe0);
      box-shadow: 0 3px 10px rgba(30, 20, 10, 0.10);
    }
    .hdg-hero-prev-av {
      width: 54px; height: 54px; border-radius: 50%; object-fit: cover;
      border: 2px solid var(--vien-muc, #8c7353); background: #efe7d6; flex-shrink: 0;
    }
    .hdg-hero-prev-body {
      width: 66px; height: 82px; object-fit: contain;
      border: 1px solid var(--vien-hud, #cbb994); border-radius: 4px; background: rgba(255,255,255,0.55); flex-shrink: 0;
    }
    .hdg-hero-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
      gap: 7px; max-height: 52vh; overflow-y: auto; padding: 2px;
    }
    .hdg-hero-card {
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      padding: 6px 4px; border-radius: 5px; cursor: pointer; text-align: center;
      border: 1px solid var(--vien-hud, #cbb994); background: rgba(255, 255, 255, 0.55);
      transition: background .12s, border-color .12s;
    }
    .hdg-hero-card:hover { background: rgba(255, 255, 255, 0.9); }
    .hdg-hero-card.is-sel {
      border: 2px solid var(--chu-do, #991b1b); background: #fffdf8;
    }
    .hdg-hero-card img {
      width: 52px; height: 52px; border-radius: 50%; object-fit: cover;
      border: 1px solid var(--vien-hud, #cbb994); background: #efe7d6;
    }
    .hdg-hero-original {
      width: 52px; height: 52px; display: grid; place-items: center;
      border: 1px solid var(--vien-hud, #cbb994); border-radius: 50%;
      color: var(--muc-nhat, #6b5a45); background: #efe7d6; font-size: 10px;
    }
    .hdg-hero-card span {
      font-size: 11px; line-height: 1.25; color: var(--muc, #2a2015);
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
  `;
  document.head.appendChild(st);
}

export function mountHeroSelectorPanel(el, tt, { asset, heroIds, onApplied, gioiTinh = '' }) {
  injectUiPanelCss();
  const kit = tt.ui.kit;
  const run = () => tt.state?.()?.run;
  const list = allHeroList(heroIds);

  let curPicked = resolveActiveHeroId(run(), heroIds);
  const nvGender = gioiTinh || run()?.nhanVat?.gioiTinh;
  let filterGender = nvGender === 'nu' ? 'nu' : nvGender === 'nam' ? 'nam' : 'all';
  const selected = list.find((h) => h.id === curPicked);
  if (selected?.group === 'pixel') filterGender = 'pixel';
  else if (selected && heroNhom(selected) === 'yeu') filterGender = 'yeu';
  let filterHe = '';

  const wrap = document.createElement('div');

  // 1. Thanh xem trước & nút Xác nhận dính cố định trên đầu (không phải cuộn xuống cuối)
  const topBar = document.createElement('div');
  topBar.className = 'hdg-hero-top';
  const prevAv = document.createElement('img');
  prevAv.className = 'hdg-hero-prev-av';
  const prevBody = document.createElement('img');
  prevBody.className = 'hdg-hero-prev-body';
  const metaCol = document.createElement('div');
  metaCol.style.cssText = 'flex:1;min-width:130px;display:flex;flex-direction:column;gap:5px';
  const titleEl = document.createElement('div');
  titleEl.style.cssText = 'font-weight:700;font-size:calc(13.5px * var(--co-chu, 1))';
  const subEl = document.createElement('div');
  subEl.style.cssText = 'font-size:11.5px;opacity:.8';

  const applyNow = (hid) => {
    curPicked = hid;
    saveActiveHeroId(tt, run(), hid);
    onApplied?.(hid);
    const item = list.find((x) => x.id === hid);
    tt.ui.toast(`Đã chọn tạo hình: ${item?.label || hid}`);
    updateTop();
    renderGrid();
  };

  const applyBtn = kit.button({
    text: 'Áp dụng tạo hình này',
    kind: 'primary',
    size: 'sm',
    onClick: () => applyNow(curPicked),
  });
  metaCol.append(titleEl, subEl, applyBtn);
  topBar.append(prevAv, prevBody, metaCol);

  function updateTop() {
    const item = list.find((x) => x.id === curPicked) || list[0];
    const activeId = resolveActiveHeroId(run(), heroIds);
    const avatar = item.preview || (HERO_SPECIAL_IDS.has(item.id) ? '' : asset(`ui/hero_avatar/${item.id}.webp`));
    const body = item.preview || (HERO_SPECIAL_IDS.has(item.id) ? '' : asset(`ui/hero_body/${item.id}.webp`));
    prevAv.hidden = !avatar;
    prevBody.hidden = !body;
    if (avatar) prevAv.src = avatar;
    if (body) prevBody.src = body;
    titleEl.textContent = item.label;
    subEl.textContent = item.id === activeId ? '✓ Đang dùng cho nhân vật hiện tại' : 'Chọn mẫu để áp dụng ngay';
  }

  // 2. Hàng bộ lọc Giới tính & Hệ tu
  const filterRow = document.createElement('div');
  filterRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px';
  const gSeg = kit.segmented({
    options: [
      { value: 'nam', label: 'Nam' },
      { value: 'nu', label: 'Nữ' },
      { value: 'yeu', label: 'Yêu tộc' },
      { value: 'pixel', label: 'Pixel' },
      { value: 'all', label: 'Tất cả' },
    ],
    value: filterGender,
    onChange: (v) => { filterGender = v; renderGrid(); },
  });
  const heSel = kit.select({
    size: 'sm',
    options: Object.entries(HERO_HE_TEN).map(([value, label]) => ({ value, label })),
    value: filterHe,
    onChange: (v) => { filterHe = v; renderGrid(); },
  });
  filterRow.append(gSeg, heSel);

  // 3. Lưới tạo hình dùng chung của Vạn Kiếp và Pixel
  const grid = document.createElement('div');
  grid.className = 'hdg-hero-grid';

  function renderGrid() {
    grid.replaceChildren();
    const filtered = list.filter((h) => {
      if (filterGender !== 'all') {
        const nhom = h.group || heroNhom(h);
        if (filterGender === 'yeu' || filterGender === 'pixel') {
          if (nhom !== filterGender) return false;
        } else if (h.group ? h.group !== filterGender : h.gender !== filterGender) return false;
      }
      if (filterHe && !HERO_SPECIAL_IDS.has(h.id) && (HERO_HE[h.id] || 'tan') !== filterHe) return false;
      return true;
    });

    for (const h of filtered) {
      const card = document.createElement('div');
      card.className = 'hdg-hero-card' + (h.id === curPicked ? ' is-sel' : '');
      if (h.preview) {
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = h.preview;
        card.append(img);
      } else if (HERO_SPECIAL_IDS.has(h.id)) {
        const original = document.createElement('div');
        original.className = 'hdg-hero-original';
        original.textContent = 'Ảnh game';
        card.append(original);
      } else {
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = asset(`ui/hero_avatar/${h.id}.webp`);
        card.append(img);
      }
      const lbl = document.createElement('span');
      lbl.textContent = h.label;
      if (h.description) card.title = h.description;
      card.append(lbl);
      card.onclick = () => applyNow(h.id);
      grid.append(card);
    }
  }

  updateTop();
  renderGrid();
  wrap.append(topBar, filterRow, grid);
  el.append(wrap);
}
