// Vạn Kiếp Họa Đồ Giám v2: ghép ảnh & hiệu ứng trực tiếp theo dữ liệu ID qua mod.patch (chỉ chạm hud/*, không khóa Tỉ thí, không đọc chữ DOM).
import { getCandidatePool, mapSchoolToClass, ROLE_NGHE, RACE_TRIBE, stripVi, detectRealmTier, MAT_MOI, POOLS } from './lib/face_engine.js';
import { resolveEnemyArt, evolvePetArt, detectPetTierFromObj, PET_FORM, chonMau, EXACT_ID_MAP, MAU_CO } from './lib/enemy_engine.js';
import { HERO_PRESETS } from './lib/hero_data.js';
import { ASSET_HASHES } from './lib/asset_hashes.js';
import { BODY_BOUNDS } from './lib/body_bounds.js';
import { RIENG_GAME, MUC_DUNG_ANH_GAME } from './lib/rieng_game.js';
import { taoSkill3d } from './lib/skill3d.js';
import { createOptimizer as taoGiamLag } from './lib/giam_lag.js';
import { dangKyHanhDong, khoiTaoTaoNhanVat } from './lib/tao_nhan_vat.js';
import { taoKhoAnhNpc, dangKyBangAnhNpc } from './lib/anh_npc_tu_up.js';
import { dangKyBangUngHo } from './lib/ung_ho.js';
import { taoCuuAnh } from './lib/cuu_anh.js';
import { ganCoNgonNgu } from './lib/co_ngon_ngu.js';
import {
  fxKeyOf,
  injectFxStyle,
  syncPathFx,
  heFxNhanVat,
  phaMauLinhCan,
  ganVongAvatarTa,
  ganHaoQuangTa,
} from './lib/fx_engine.js';
import {
  readFamFormMode,
  taoDocKiep,
  writeFamFormMode,
  readPetColor,
  writePetColor,
  resolveActiveHeroId,
  allHeroList,
  injectUiPanelCss,
  mountHeroSelectorPanel,
} from './lib/ui_panels.js';
import { createEnemyAvatarLookup } from './lib/enemy_avatar_lookup.mjs';

const MOD_ID = 'van_kiep_hoa_do_giam';
const NGUOI_RE = /(?:^|\/)img\/nguoi\/([^?#]+)/i;
const BODY_RE = /^ui\/(enemy|pet|hero|hh)_body\/([^/]+)\.webp$/;
const REALM_TXT = ['Phàm nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư'];
const bandOf = (age) => (age < 30 ? 'tre' : age < 60 ? 'trung' : 'lao');
let enemyAvatarLookup;
const enemyAvatarForName = (name) => enemyAvatarLookup?.(name) ?? null;
// Mặt đã soi là lọt sai nhóm. Không gỡ khỏi bể (gỡ sẽ xáo mặt của mọi người); chỉ người đang trúng mặt sai mới được chọn lại
const MAT_NAM_LOT_NU = new Set(['df_nu_3', 'df_nu_6', 'df_nu_8', 'nu2_2', 'nu2_8', 'v8_dao_co_ngan_nu', 'pham_lao_dong_nu_tre_1', 'pham_lao_dong_nu_trung_3', 'pham_tho_nu_trung_1']);
const MAT_NU_LOT_NAM = new Set(['v10_laoto_nam_3', 'v10_tre_tu_nam_2', 'v10_tre_tu_nam_4', 'tre_nam_g4']);
const MAT_BE_LOT_LON = new Set(['v10_tang_ni_6', 'v12_tang_nam_1']);
const MAT_TRE_LOT_GIA = new Set(['df_lao_8']);
const saiMat = (ma, g, band, tuoi) => (g === 'nu' && MAT_NAM_LOT_NU.has(ma)) || (g === 'nam' && MAT_NU_LOT_NAM.has(ma)) || (tuoi >= 16 && MAT_BE_LOT_LON.has(ma)) || (band === 'lao' && MAT_TRE_LOT_GIA.has(ma));
const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const HERO_IDS = new Set(HERO_PRESETS.map((h) => h.id));
// Bảng mặt riêng độc quyền cho NPC cụ thể (đặt file ui/faces/npc_<id>.webp hoặc ui/faces/npc_<id>_<tre|trung|lao>.webp)
const CUSTOM_NPC_FACES = new Map();
const CUSTOM_ENEMY_BODIES = new Set();
const MAT_MOI_HE_ALIAS = { nhac: 'cam', the: 'the_tu' };

// Tự động quét mọi file ảnh có trong ASSET_HASHES để tác giả chỉ cần bỏ ảnh mới vào ui/ rồi bấm phat_hanh.bat là game tự nhận, khỏi sửa code tay!
for (const rel of Object.keys(ASSET_HASHES)) {
  const mf = /^ui\/faces\/([^/]+)\.(?:webp|png)$/i.exec(rel);
  if (mf) {
    const stem = mf[1];
    // 1. Ảnh độc quyền cho 1 NPC có tên: npc_<mã_npc>[_<tre|trung|lao>].webp
    const mNpc = /^npc_(.+?)(?:_(tre|trung|lao))?$/.exec(stem);
    if (mNpc) {
      const idKey = mNpc[1];
      const ageKey = mNpc[2] || 'all';
      if (!CUSTOM_NPC_FACES.has(idKey)) CUSTOM_NPC_FACES.set(idKey, {});
      CUSTOM_NPC_FACES.get(idKey)[ageKey] = stem;
      continue;
    }
    // 2. Ảnh trẻ con thêm mới: tre_tu_<nam|nu>_<số>.webp hoặc tre_pham_<nam|nu>_<số>.webp
    const mChild = /^tre_(tu|pham)_(nam|nu)_\d+$/.exec(stem);
    if (mChild) {
      const arr = POOLS.tre_con?.[mChild[1]]?.[mChild[2]];
      if (Array.isArray(arr) && !arr.includes(stem)) arr.push(stem);
      continue;
    }
    // 3. Ảnh mặt theo chuẩn <hệ>_<nam|nu>_<tre|trung|lao>_<số>, pham_<nghề>_..., yt_<tộc>_...
    if (!MAT_MOI.has(stem)) {
      const mPool = /^(.+)_(nam|nu)_(tre|trung|lao)_\d+$/.exec(stem);
      if (mPool) {
        const goc = mPool[1];
        const rec = { g: mPool[2], t: mPool[3], he: '', nghe: '', toc: '' };
        if (goc.startsWith('pham_')) rec.nghe = goc.slice(5);
        else if (goc.startsWith('yt_')) rec.toc = goc.slice(3);
        else rec.he = MAT_MOI_HE_ALIAS[goc] || goc;
        MAT_MOI.set(stem, rec);
      }
    }
    continue;
  }
  const me = /^ui\/enemy_body\/([^/]+)\.(?:webp|png)$/i.exec(rel);
  if (me) {
    const stem = me[1];
    // Biến thể màu/mẫu phụ thêm mới: <khóa>_m2, _m3, _m5...
    const mVar = /^(.+)_m(\d+)$/.exec(stem);
    if (mVar) {
      const baseKey = mVar[1], num = mVar[2];
      if (!MAU_CO[baseKey]) MAU_CO[baseKey] = { '1': baseKey };
      if (!MAU_CO[baseKey][num]) MAU_CO[baseKey][num] = stem;
    } else if (stem.startsWith('id_')) {
      EXACT_ID_MAP['enemy.' + stem.slice(3)] = stem;
    } else {
      CUSTOM_ENEMY_BODIES.add(stem);
    }
    continue;
  }
  const mh = /^ui\/hero_body\/([^/]+)\.(?:webp|png)$/i.exec(rel);
  if (mh) HERO_IDS.add(mh[1]);
}

// Ánh xạ đầy đủ 26 phái của game 0.3.3 (cả khóa school.<id> lẫn tên hiển thị tiếng Việt) sang bể mặt của mod
const SCHOOL_EXACT = {
  kiem: 'kiem', 'kiem tu': 'kiem',
  the: 'the_tu', 'the tu': 'the_tu',
  phat: 'phat', 'phat tu': 'phat',
  am: 'cam', 'nhac tu': 'cam', 'cam tu': 'cam',
  nho: 'cam', 'nho tu': 'cam',
  dan: 'dan', 'dan tu': 'dan',
  khi: 'khi', 'khi tu': 'khi',
  phu: 'phu', 'phu tu': 'phu',
  tran: 'tran', 'tran tu': 'tran',
  ngu_thu: 'ngu_thu', 'ngu thu su': 'ngu_thu',
  khoi_loi: 'khoi_loi', 'khoi loi su': 'khoi_loi',
  ma: 'ma', 'ma tu': 'ma',
  ma_huyet: 'ma', 'huyet tu': 'ma',
  thi: 'quy', 'thi tu': 'quy',
  quy: 'quy', 'quy tu': 'quy',
  doc: 'doc', 'doc tu': 'doc',
  hop_hoan: 'hop_hoan', 'hop hoan': 'hop_hoan',
  hoa_phap: 'hoa', 'hoa tu': 'hoa',
  loi_phap: 'loi', 'loi tu': 'loi',
  bang_phap: 'bang', 'bang tu': 'bang',
  am_sat: 'am_sat', 'thich khach': 'am_sat',
  am_phap: 'am_sat', 'am tu': 'am_sat',
  kim_phap: 'phap', 'kim tu': 'phap',
  moc_phap: 'phap', 'moc tu': 'phap',
  tho_phap: 'phap', 'tho tu': 'phap',
  phong_phap: 'phap', 'phong tu': 'phap',
};

// Ánh xạ cả tên phái tiếng Việt lẫn khóa school.<id> sang đúng 28 chủ đề màu hiệu ứng FX_THEME
const VN_SCHOOL_FX = {
  'kiem tu': 'kiem',
  'the tu': 'the',
  'phat tu': 'phat',
  'nhac tu': 'am', 'cam tu': 'am',
  'nho tu': 'nho',
  'dan tu': 'dan',
  'khi tu': 'khi',
  'phu tu': 'phu',
  'tran tu': 'tran',
  'ngu thu su': 'ngu_thu',
  'khoi loi su': 'khoi_loi',
  'ma tu': 'ma',
  'huyet tu': 'ma',
  'thi tu': 'thi',
  'quy tu': 'quy',
  'doc tu': 'doc',
  'hop hoan': 'hop_hoan',
  'hoa tu': 'hoa',
  'loi tu': 'loi',
  'bang tu': 'bang',
  'thich khach': 'am_sat',
  'am tu': 'he_am',
  'kim tu': 'he_kim',
  'moc tu': 'he_moc',
  'tho tu': 'he_tho',
  'phong tu': 'he_phong',
};

const HE_TO_CLS = {
  hoa: 'hoa', bang: 'bang', loi: 'loi', doc: 'doc', am: 'am_sat',
  thuy: 'phap', moc: 'phap', kim: 'phap', tho: 'phap', phong: 'phap',
};

const HE_TO_FX = {
  hoa: 'hoa', bang: 'bang', loi: 'loi', doc: 'doc',
  kim: 'he_kim', moc: 'he_moc', thuy: 'he_thuy', tho: 'he_tho', phong: 'he_phong', am: 'he_am',
};

function schoolToCls(rawSchool, gender) {
  if (!rawSchool) return null;
  const clean = stripVi(String(rawSchool)).replace(/^school[._\s]+/, '').trim();
  if (!clean) return null;
  const exact = SCHOOL_EXACT[clean] || SCHOOL_EXACT[clean.replace(/[-\s.]+/g, '_')] || mapSchoolToClass(clean);
  if (exact === 'phat' || exact === 'tang' || exact === 'ni') return gender === 'nu' ? 'ni' : 'tang';
  return exact || null;
}

function schoolToFx(rawSchool) {
  if (!rawSchool) return '';
  const clean = stripVi(String(rawSchool)).replace(/^school[._\s]+/, '').trim();
  if (!clean) return '';
  if (VN_SCHOOL_FX[clean]) return VN_SCHOOL_FX[clean];
  const underscored = clean.replace(/[-\s.]+/g, '_');
  const k = fxKeyOf(underscored);
  return k && k !== 'chung' ? k : '';
}

function firstHeOf(linhCan) {
  const he = Array.isArray(linhCan?.he) ? linhCan.he[0] : (typeof linhCan?.he === 'string' ? linhCan.he : (typeof linhCan === 'string' ? linhCan : ''));
  return stripVi(he);
}

function injectStageCss() {
  if (typeof document === 'undefined' || document.getElementById('hdg-v2-combat-css')) return;
  const st = document.createElement('style');
  st.id = 'hdg-v2-combat-css';
  st.textContent = `
    /* Bỏ mặt nạ làm mờ 20% đáy của game gốc (vốn dành cho tranh thủy mặc), giữ rõ chân/bụng thú và nâng thú nằm ngang lên giữa sân */
    img.chan-dung.hdg-stage-body {
      -webkit-mask-image: none !important;
      mask-image: none !important;
      /* Cân cỡ: phóng quanh điểm chân (vạch đáy 98% của khung ảnh) nên ai cũng đứng cùng một mặt đất.
         Dùng transform, không dùng thuộc tính scale: nhịp thở 2.5D của Skill 3D ghi đè scale. */
      transform-origin: 50% 98%;
      transform: scale(var(--hdg-scale, 1));
      filter: drop-shadow(0 6px 12px rgba(24, 18, 12, 0.24));
    }
    .san-nguoi.left img.chan-dung.hdg-stage-body {
      transform: scaleX(-1) scale(var(--hdg-scale, 1));
    }
    /* Ảnh hero_body, pet_body, hh_body đã vẽ quay sẵn sang phải (về phía địch) -> không cho CSS sân trái của game lật ngược lưng lại */
    .san-nguoi.left img.chan-dung.hdg-quay-phai {
      transform: scale(var(--hdg-scale, 1)) !important;
    }
    /* 5 tầng linh quang & lơ lửng của Linh thú trên sân đấu.
       Bậc gắn ở khung .san-nguoi vì tấm ảnh do thành phần Portrait bên trong vẽ. */
    [data-hdg-pet-tier="2"] img.chan-dung:not(.chan-dung-cu) {
      filter: drop-shadow(0 0 7px rgba(108, 224, 168, 0.48)) drop-shadow(0 5px 10px rgba(24, 18, 12, 0.24));
    }
    [data-hdg-pet-tier="3"] img.chan-dung:not(.chan-dung-cu) {
      filter: drop-shadow(0 0 11px rgba(96, 198, 255, 0.62)) drop-shadow(0 0 4px rgba(255, 232, 150, 0.45));
    }
    [data-hdg-pet-tier="4"] img.chan-dung:not(.chan-dung-cu) {
      filter: drop-shadow(0 0 15px rgba(255, 204, 88, 0.78)) drop-shadow(0 0 6px rgba(130, 235, 255, 0.52));
    }
    [data-hdg-pet-tier="5"] img.chan-dung:not(.chan-dung-cu) {
      filter: drop-shadow(0 0 19px rgba(255, 164, 62, 0.90)) drop-shadow(0 0 9px rgba(255, 238, 168, 0.80));
    }
    [data-hdg-pet-tier="3"] img.chan-dung:not(.chan-dung-cu):not(.chan-dung-moi) { animation: hdg-pet-float 3.2s ease-in-out infinite; }
    [data-hdg-pet-tier="4"] img.chan-dung:not(.chan-dung-cu):not(.chan-dung-moi) { animation: hdg-pet-float 2.7s ease-in-out infinite; }
    [data-hdg-pet-tier="5"] img.chan-dung:not(.chan-dung-cu):not(.chan-dung-moi) { animation: hdg-pet-divine 2.4s ease-in-out infinite; }
    @keyframes hdg-pet-float {
      0%, 100% { translate: 0 0; scale: 1; }
      50% { translate: 0 -5px; scale: 1.015; }
    }
    @keyframes hdg-pet-divine {
      0%, 100% { translate: 0 0; scale: 1; }
      50% { translate: 0 -7px; scale: 1.022; }
    }
    /* Avatar tròn trên thanh lượt & danh sách linh thú: căn chính giữa ảnh cận cảnh 1:1 thay vì cắt đỉnh 12% */
    .luot-vong img.hdg-circle-av,
    .fam-hrow-av img.hdg-circle-av {
      object-fit: cover !important;
      object-position: 50% 50% !important;
    }
    /* Thẻ linh thú trong Ngự Linh Đại: bỏ mờ đáy & nâng nhẹ thú nằm ngang */
    .fam-card-pic img.hdg-fam-card {
      -webkit-mask-image: none !important;
      mask-image: none !important;
      translate: 0 var(--hdg-lift-sm, 0%);
    }
  `;
  document.head.appendChild(st);
}

// Quái cấp cao có ảnh riêng của game mà mod không có ảnh riêng đúng mã → để game tự vẽ (tránh Hải Thận Vương = cá nhỏ)
function nenDungAnhGame(e, coAnhRiengMod) {
  const shortId = String(e?.id || '').replace(/^enemy\./, '');
  if (!shortId || coAnhRiengMod || !RIENG_GAME.has(shortId)) return false;
  if (EXACT_ID_MAP[shortId] || EXACT_ID_MAP[`enemy.${shortId}`]) return false;
  return MUC_DUNG_ANH_GAME.has(String(e?.muc || ''));
}

export function createMod({ base = '', remoteBase = '', version = '', localHashes = null } = {}) {
  const webBase = base || remoteBase;
  const bodyToAvatarUrl = new Map();
  const bodyMetaByUrl = new Map();
  const cardHints = new Map();
  let scheduleFxSync = () => {};
  let giamLag = null;
  const khoAnhNpc = taoKhoAnhNpc({ stripVi });

  // Ảnh mod hỏng hẳn thì trả về ảnh gốc (lib/cuu_anh.js). Hai sổ để tìm lại ảnh gốc:
  const gocCua = new Map();    // URL ảnh mod → hàm lấy ảnh gốc của lượt gọi gần nhất (chỉ chạy khi ảnh lỗi)
  const gocTheoId = new Map(); // mã quái → ảnh gốc, lấy TRƯỚC khi đăng ký ảnh mod vào tt.assets
  let chiLayGoc = false;       // bật khi cần ảnh gốc: các hàm đã vá trả thẳng kết quả của game
  const laUrlMod = (u) => typeof u === 'string' &&
    ((!!webBase && u.startsWith(webBase + '/')) || u.includes(`/assets/core-graphics/${MOD_ID}/`) || u.startsWith('blob:'));
  function anhGoc(src) {
    let g = gocCua.get(src)?.();
    if (g) return g;
    for (const [than, av] of bodyToAvatarUrl) if (av === src && (g = gocCua.get(than)?.())) return g; // ảnh cận mặt
    return null;
  }
  const cuuAnh = taoCuuAnh({ laAnhMod: laUrlMod, anhGoc });

  // Tải nền các ảnh có trên web mà gói cài trong máy chưa có / đã cũ; trình duyệt giữ lại trong bộ nhớ đệm.
  // Nhớ ảnh nào (đường dẫn + mã băm) đã tải xong → mỗi lần cập nhật chỉ tải phần MỚI, cộng dồn qua các bản.
  function taiTruocAnhMoi() {
    // Dùng webBase, không chỉ base: gói nhẹ cài đúng bản đang trên web thì chạy mã trong máy (base rỗng) mà máy chưa có ảnh nào
    if (!webBase || typeof fetch === 'undefined') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const khoa = `mod:${MOD_ID}:anh_da_tai`;
    let daTai = {};
    try { daTai = JSON.parse(localStorage.getItem(khoa) || '{}') || {}; } catch {}
    const ds = Object.keys(ASSET_HASHES).filter(
      (rel) => (!localHashes || localHashes[rel] !== ASSET_HASHES[rel]) && daTai[rel] !== ASSET_HASHES[rel]
    );
    if (!ds.length) return;
    let i = 0, loi = 0, chuaLuu = 0;
    const luu = () => { chuaLuu = 0; try { localStorage.setItem(khoa, JSON.stringify(daTai)); } catch {} };
    const lamMot = async () => {
      while (i < ds.length && loi < 15) {
        const rel = ds[i++];
        try {
          const url = `${webBase}/${rel}?h=${ASSET_HASHES[rel]}`;
          let r = await fetch(url);
          if (!r.ok) r = await fetch(url, { cache: 'reload' }); // lỗi 404 cũ còn nằm trong bộ đệm
          if (!r.ok) { loi++; continue; }
          await r.arrayBuffer();
          daTai[rel] = ASSET_HASHES[rel];
          if (++chuaLuu >= 25) luu();
        } catch { loi++; }
      }
    };
    setTimeout(async () => {
      await Promise.all([lamMot(), lamMot(), lamMot()]);
      luu();
    }, 8000);
  }

  const makeAsset = (mod) => {
    const rawUrl = (rel) => {
      const hRemote = ASSET_HASHES[rel];
      const hLocal = localHashes ? localHashes[rel] : hRemote;
      if (base && hRemote && hRemote !== hLocal) {
        return `${base}/${rel}?h=${hRemote}`;
      }
      try {
        const localUrl = mod?.assetUrl?.(rel);
        if (localUrl) return localUrl;
      } catch {}
      if (webBase) return `${webBase}/${rel}${hRemote ? '?h=' + hRemote : ''}`;
      return `/assets/core-graphics/${MOD_ID}/${rel}`;
    };

    return (rel) => {
      const u = rawUrl(rel);
      const m = BODY_RE.exec(rel);
      if (m && u && !bodyMetaByUrl.has(u)) {
        const kind = m[1], name = m[2];
        const avRel = `ui/${kind}_avatar/${name}.webp`;
        if (ASSET_HASHES[avRel]) bodyToAvatarUrl.set(u, rawUrl(avRel));
        const bKey = `${kind}_body/${name}`;
        const [lift = 0, scale = 1] = BODY_BOUNDS[bKey] || [0, 1];
        bodyMetaByUrl.set(u, {
          lift,
          scale,
          quayPhai: kind === 'hero' || kind === 'pet' || kind === 'hh',
        });
      }
      return u;
    };
  };

  return {
    id: MOD_ID,
    apiVersion: 1,

    boot(tt, mod) {
      const on = (k) => k === "bat_skill_3d" ? false : mod.options?.[k] !== false;
      // Hành động ghi save: tạo / đổi tên nhân vật, đổi giới tính Đạo lữ
      try { dangKyHanhDong(tt, mod); } catch (e) { console.warn('[van_kiep_hoa_do_giam:tao_nhan_vat:boot]', e); }
      // Skill 3D (Diệt Thiên Đạo): giảm lag cần cài móc sớm, trước khi canvas Skill 3D được tạo
      if (on('bat_skill_3d')) {
        try { giamLag = taoGiamLag(mod); giamLag.installEarlyHooks(); } catch (e) { console.warn('[van_kiep_hoa_do_giam:giam_lag:boot]', e); }
      }
      const asset = makeAsset(mod);
      if (typeof document !== 'undefined') cuuAnh.cai(document);
      const run = taoDocKiep(tt);
      const A = 'hud/art/combatArt';
      // Vá hàm ảnh và nhớ cách lấy ảnh gốc của đúng lượt gọi đó
      const va = (ten, tao, maQuai) => mod.patch(A, ten, (goc) => {
        const sua = tao(goc);
        return (...args) => {
          if (chiLayGoc) return goc(...args);
          const u = sua(...args);
          if (laUrlMod(u)) gocCua.set(u, () => { const g = goc(...args); return g && !laUrlMod(g) ? g : gocTheoId.get(maQuai?.(args)); });
          return u;
        };
      });
      const R = tt.React;

      let cachedNpcObj = null;
      let lanDungBang = 0;
      let byFaceKey = new Map();
      let idTheoFaceKey = new Map();
      function findNpcRecord(r, id) {
        if (!r?.npc || !id) return null;
        if (r.npc[id]) return r.npc[id];
        const promId = r.promoted?.[id];
        if (promId && r.npc[promId]) return r.npc[promId];
        const biHut = r.npc === cachedNpcObj && !byFaceKey.has(id) && Date.now() - lanDungBang > 500; // game có thể thêm NPC mới vào cùng đối tượng
        if (r.npc !== cachedNpcObj || biHut) {
          cachedNpcObj = r.npc; lanDungBang = Date.now();
          byFaceKey = new Map();
          idTheoFaceKey = new Map();
          for (const [nid, rec] of Object.entries(r.npc)) {
            if (rec?.faceKey) { byFaceKey.set(rec.faceKey, rec); idTheoFaceKey.set(rec.faceKey, nid); }
          }
        }
        return byFaceKey.get(id) || null;
      }

      function sectSchoolOf(sectId) {
        if (!sectId || typeof sectId !== 'string') return '';
        try {
          const m = tt?.map?.diaDanhById;
          const d = typeof m?.get === 'function' ? m.get(sectId) : m?.[sectId];
          if (d?.phai) return d.phai;
        } catch {}
        return '';
      }

      // Tính khóa hiệu ứng (28 chủ đề FX_THEME) & bậc cảnh giới hiển thị (0..6) hoàn toàn từ dữ liệu cấu trúc
      function computeNpcFx({ rec, card, faction, rank, seenOnly }) {
        const r = run();
        const playerCg = Number(r?.nhanVat?.canhGioi) || 0;

        let tier = -1;
        if (card?.realm) {
          if (card.realm.kind === 'mortal' || card.cultivator === false) tier = 0;
          else if (card.realm.kind === 'deep') tier = playerCg >= 1 ? Math.min(6, Math.max(3, playerCg + 2)) : 0;
          else if (card.realm.text) tier = detectRealmTier(card.realm.text);
        }
        if (tier < 0 && rec) {
          const cg = seenOnly && rec.seen?.canhGioi != null ? rec.seen.canhGioi : rec.canhGioi;
          if (cg != null) tier = Number(cg) || 0;
        }
        if (tier < 0 && rank) {
          tier = rank === 'ancestor' ? 4 : rank === 'elder' ? 3 : 2;
        }
        if (tier < 0) tier = 0;

        const rawSchool = rec?.school || card?.school || sectSchoolOf(rec?.theLuc || faction);
        let fxKey = schoolToFx(rawSchool);
        if (!fxKey) {
          const roleKey = String(rec?.role || '').replace(/^role\./, '');
          const roleLbl = stripVi(card?.role || '');
          if (roleKey === 'kho_hanh' || /\b(kho hanh|hoa thuong|tang|thien su|ni co|su thai)\b/.test(roleLbl)) fxKey = 'phat';
        }
        if (!fxKey && rec?.linhCan) {
          fxKey = HE_TO_FX[firstHeOf(rec.linhCan)] || '';
        }
        if (!fxKey) {
          const isTribe = Boolean(card?.faceTribe?.toc) || Boolean(rec?.race && !/^(nhan|nhan toc|nguoi|human|pham)$/i.test(stripVi(rec.race)));
          fxKey = isTribe ? 'yeu_toc' : 'chung';
        }
        return { fxKey, tier };
      }

      function mapReactImgs(node, transformImg) {
        if (Array.isArray(node)) {
          let changed = false;
          const out = node.map((c) => {
            const m = mapReactImgs(c, transformImg);
            if (m !== c) changed = true;
            return m;
          });
          return changed ? out : node;
        }
        if (!node || typeof node !== 'object' || !R?.isValidElement?.(node)) return node;
        if (node.type === 'img') return transformImg(node);
        const ch = node.props?.children;
        if (!ch) return node;
        const mapped = mapReactImgs(ch, transformImg);
        return mapped === ch ? node : R.cloneElement(node, undefined, mapped);
      }

      function stampNpcFxTree(tree, fx) {
        if (!R || !fx) return tree;
        scheduleFxSync();
        return mapReactImgs(tree, (img) =>
          R.cloneElement(img, {
            'data-hdg-fx': fx.fxKey || 'chung',
            'data-hdg-tier': String(fx.tier ?? 0),
          })
        );
      }

      // 1. Thẻ người ở Nơi chốn / Popup / Sự kiện
      try {
        mod.patch('hud/people/PersonFace', 'PersonFace', (Goc) => (props) => {
          const p = props?.p;
          if (p?.faceId) cardHints.set(p.faceId, p);
          const tree = Goc(props);
          const rec = findNpcRecord(run(), p?.npcId || p?.faceId);
          return stampNpcFxTree(tree, computeNpcFx({ rec, card: p }));
        });
      } catch {}

      // 2. Màn Nhân mạch (Sơ đồ, Thiên Kiêu Bảng, Chi tiết — dùng cảnh giới đã biết seen.canhGioi)
      try {
        mod.patch('hud/screens/RelationsScreen', 'Face', (Goc) => (props) => {
          const tree = Goc(props);
          return stampNpcFxTree(tree, computeNpcFx({ rec: props?.n, seenOnly: true }));
        });
      } catch {}

      // 3. Màn Đấu đài / Đại hội tỉ thí
      try {
        mod.patch('hud/screens/contest/contestParts', 'NpcFace', (Goc) => (props) => {
          const tree = Goc(props);
          return stampNpcFxTree(tree, computeNpcFx({ rec: props?.n }));
        });
      } catch {}

      // 4. Màn Thế lực / Tông môn / Gia tộc
      try {
        mod.patch('hud/manor/ManorScreen', 'MemberFace', (Goc) => (props) => {
          const tree = Goc(props);
          const m = props?.m;
          const rec = m?.npcId ? findNpcRecord(run(), m.npcId) : null;
          return stampNpcFxTree(tree, computeNpcFx({ rec, faction: props?.faction, rank: m?.rank }));
        });
      } catch {}

      // ---------- NPC: npcFace(faceId, gender, faceAge, danhPhan, faceGroup, faceTribe) ----------
      const faceCache = new Map();
      const matConTam = new Map(); // mặt con cái vừa chọn, chờ ghi vào save
      let matConCho = null;
      let matConSeed = null;
      // ---- Người ngồi ghế trong thế lực (Hoàng thành / Phủ / Tông môn): danh sách chỉ có "ghế ảo" (khóa `thế lực|ghế`, tuổi giả),
      // bấm vào mới dựng NPC thật (mã mới, không có khóa mặt) → hai bên không có gì chung để ra cùng một mặt.
      // Nối hai đầu bằng (thế lực, ghế, tên) và khóa mặt đã chọn lần đầu (lưu vào save).
      const GHE_RE = /^([^|:]+)\|([a-z_]+\.\d+)$/;
      const gheCache = new Map();
      const matGheTam = new Map();
      let matGheCho = null;
      function gheCuaNguoi(r, id, rec, nid) {
        if (!r) return null;
        const kc = `${id}|${r.nam}`;
        if (gheCache.has(kc)) return gheCache.get(kc);
        let kq = null;
        try {
          if (rec && nid) {
            if (rec.seat) {
              const fs = r.factionSeats || {};
              const f = Object.keys(fs).find((k) => fs[k]?.[rec.seat] === nid);
              if (f) kq = { skey: `${f}|${rec.seat}|${rec.ten}` };
            }
          } else if (!rec) {
            const mt = GHE_RE.exec(String(id || ''));
            const wf = tt.core?.['world/faction'];
            if (mt && wf?.factionMembers && tt.game?.read) {
              tt.game.read((ctx) => {
                const m = wf.factionMembers(ctx, mt[1]).find((x) => x.seat === mt[2]);
                if (m?.virtual) kq = { skey: `${id}|${m.virtual.name}`, vm: m.virtual };
              });
            }
          }
        } catch {}
        if (gheCache.size > 400) gheCache.clear();
        gheCache.set(kc, kq);
        return kq;
      }
      function khoaMatGhe(skey, ma) {
        if (matGheTam.has(skey)) return;
        matGheTam.set(skey, ma);
        if (!matGheCho) {
          matGheCho = {};
          setTimeout(() => {
            const mat = matGheCho; matGheCho = null;
            try { tt.game.modAction(MOD_ID, 'mat_ghe', { mat }); } catch (e) { mod.log('mat_ghe lỗi', e?.message); }
          }, 0);
        }
        matGheCho[skey] = ma;
      }
      const seedThat = new Map(); // faceId → hạt giống thật của người chưa vào sổ NPC (null = không lấy được)
      function seedThatCua(id, hint) {
        if (seedThat.has(id)) return seedThat.get(id);
        const loc = hint?.locator;
        if (!loc || loc.kind === 'npc') return null;
        let sd = null;
        try {
          const fn = tt.core?.['character/place_people']?.resolvePerson;
          if (fn && tt.game?.read) tt.game.read((ctx) => { sd = fn(ctx, loc)?.seed || null; });
        } catch {}
        seedThat.set(id, sd);
        return sd;
      }
      function khoaMatCon(nid, bac, ma) {
        matConTam.set(`${nid}|${bac}`, ma);
        if (!matConCho) {
          matConCho = {};
          setTimeout(() => { // không ghi save ngay trong lúc vẽ
            const mat = matConCho; matConCho = null;
            try { tt.game.modAction(MOD_ID, 'mat_con', { mat }); } catch (e) { mod.log('mat_con lỗi', e?.message); }
          }, 0);
        }
        (matConCho[nid] ??= {})[bac] = ma;
      }
      const hintThieu = new Map(); // id không lấy được hồ sơ từ game → thời điểm thử (thử lại sau 2 giây, không bỏ hẳn)
      // Hồ sơ người theo đúng thẻ chi tiết (personCard): danh sách Thế lực / Hoàng thành chỉ truyền tuổi giả + id ghế
      function layHoSoNguoi(id) {
        if (typeof id !== 'string' || !id) return null;
        const co = cardHints.get(id);
        if (co) return co;
        const t = hintThieu.get(id);
        if (t && Date.now() - t < 2000) return null;
        try {
          const r0 = run();
          findNpcRecord(r0, id); // nạp bảng faceKey → id
          const nid = r0?.npc?.[id] ? id : (r0?.promoted?.[id] || idTheoFaceKey.get(id) || id);
          const pp = tt.game?.personCard?.({ kind: 'npc', id: nid })?.person;
          if (pp) { cardHints.set(id, pp); if (pp.faceId) cardHints.set(pp.faceId, pp); hintThieu.delete(id); return pp; }
        } catch {}
        hintThieu.set(id, Date.now());
        return null;
      }
      // Ảnh NPC tự tải thay đổi: xóa nhớ đệm và vẽ lại
      khoAnhNpc.onDoi = () => { faceCache.clear(); try { tt.hud?.setState?.((s) => ({ ...s })); } catch {} };
      // Tính lại tham số npcFace từ hồ sơ NPC theo đúng công thức của game (appearance.npcFace*), giống thẻ chi tiết
      function chuanHoaThamSo(args) {
        const r = run();
        const id = args[0];
        if (!r?.npc || typeof id !== 'string') return null;
        const rec = findNpcRecord(r, id);
        if (!rec) {
          // Người ở ghế triều đình / thế lực chưa vào sổ NPC: lấy tham số đúng như thẻ chi tiết (tuổi thật, nhóm, tộc, khóa mặt)
          const pp = layHoSoNguoi(id);
          if (!pp || !pp.faceId || (pp.faceAge == null && pp.age == null)) return null;
          return { nid: pp.faceId, args: [pp.faceId, pp.gender === 'nu' ? 'nu' : 'nam', pp.faceAge ?? args[2], pp.danhPhan ?? args[3], pp.faceGroup ?? args[4], pp.faceTribe ?? args[5]] };
        }
        const nid = r.npc[id] ? id : (r.promoted?.[id] || idTheoFaceKey.get(id));
        if (!nid || r.npc[nid] !== rec) return null;
        const ap = tt.core?.['character/appearance'];
        if (!ap?.npcFaceAge) return null;
        try {
          const tuoi = (rec.song ? r.nam : (rec.namMat ?? r.nam)) - rec.namSinh;
          const khoa = ap.npcFaceKey ? ap.npcFaceKey(nid, rec) : (rec.faceKey ?? nid);
          const faceAge = ap.npcFaceAge(rec, tuoi);
          const nhom = ap.npcFaceGroup ? ap.npcFaceGroup(rec, tuoi) : args[4];
          let toc = args[5];
          try { if (ap.npcFaceTribe && tt.content) toc = ap.npcFaceTribe(tt.content, rec) ?? toc; } catch {}
          return { nid, args: [khoa, rec.gioiTinh === 'nu' ? 'nu' : 'nam', faceAge ?? args[2], rec.danhPhan ?? args[3], nhom, toc] };
        } catch { return null; }
      }
      va('npcFace', (goc) => (...args) => {
        // Ảnh người chơi tự tải cho đúng NPC này luôn được ưu tiên (kể cả khi tắt ảnh NPC của mod)
        try {
          const du = khoAnhNpc.layUrl(args[0], findNpcRecord(run(), args[0]));
          if (du) return du;
        } catch {}
        if (!on('bat_anh_npc')) return goc(...args);
        try {
          // Mỗi màn game gọi npcFace một kiểu (Thế lực / Phủ truyền tuổi giả 22·30·52, không có danhPhan / nhóm / tộc, và id NPC
          // thay vì khóa mặt) nên cùng một người ra mặt khác nhau. Có hồ sơ NPC thì tính lại mọi tham số đúng như thẻ chi tiết.
          const chuan = chuanHoaThamSo(args);
          if (chuan) args = chuan.args;
          const idRieng = chuan?.nid ?? args[0];
          const [id, gender, faceAge, danhPhan, group, tribe] = args;
          const g = gender === 'nu' ? 'nu' : 'nam';
          const band = bandOf(faceAge ?? 30);

          // Ưu tiên 1: Nếu tác giả đã đặt ảnh mặt riêng cho NPC này (ui/faces/npc_<id>.webp hoặc npc_<id>_<tre|trung|lao>.webp)
          const shortNpcId = String(idRieng || '').replace(/^npc\./, '');
          const dedicated = CUSTOM_NPC_FACES.get(shortNpcId);
          if (dedicated) {
            const stemPick = dedicated[band] || dedicated.trung || dedicated.tre || dedicated.lao || dedicated.all;
            if (stemPick) return asset(`ui/faces/${stemPick}.webp`);
          }
          const r = run();
          const rec = findNpcRecord(r, id);
          // Con cái đẻ ra (trong run.family.members): mặt chỉ chọn lại khi sang bậc tuổi mới, đổi hệ / nghề / cảnh giới không đổi mặt
          const nidCon = rec && (r.npc?.[id] ? id : (r.promoted?.[id] || idTheoFaceKey.get(id) || id));
          if (matConSeed !== r.seed) { matConSeed = r.seed; matConTam.clear(); seedThat.clear(); gheCache.clear(); matGheTam.clear(); }
          const laConRuot = !!(nidCon && r.family?.members?.includes(nidCon));
          // Bậc khóa mặt con: dưới 16 tuổi là 'be' (mặt trẻ con), từ 16 theo bậc tuổi dung mạo. Bậc 'tre' của game kéo dài tới 29 tuổi
          // nên nếu khóa chung thì con lớn lấy chồng / vợ vẫn giữ mặt trẻ con.
          const tuoiThatCon = rec && r?.nam != null ? Math.floor(r.nam - rec.namSinh) : null;
          const laBe = tuoiThatCon != null && tuoiThatCon < 16;
          const bacKhoa = laBe ? 'be' : band;
          if (laConRuot) {
            let daKhoa = r.modData?.[MOD_ID]?.matCon?.[nidCon]?.[bacKhoa] || matConTam.get(`${nidCon}|${bacKhoa}`);
            // Khóa cũ (bản trước) lỡ lưu mặt trẻ con ở bậc 'tre': bỏ qua khi đã đủ lớn
            if (daKhoa && !laBe && /tre_con|hai_nhi/.test(daKhoa)) daKhoa = null;
            if (daKhoa && saiMat(daKhoa, g, band, tuoiThatCon ?? faceAge ?? 30)) daKhoa = null;
            if (daKhoa) return asset(`ui/faces/${daKhoa}.webp`);
          }
          // Danh sách (Nhân mạch, Thế lực, Phủ…) chưa có thẻ chi tiết nên thiếu nghề / phái / tộc → ra mặt khác với thẻ chi tiết.
          // Tự lấy hồ sơ người từ dữ liệu game để mọi nơi chọn cùng một mặt.
          const ghe = gheCuaNguoi(r, id, rec, chuan?.nid);
          if (ghe) {
            const daKhoa = r.modData?.[MOD_ID]?.matGhe?.[ghe.skey] || matGheTam.get(ghe.skey);
            if (daKhoa && !saiMat(daKhoa, g, band, faceAge ?? 30)) return asset(`ui/faces/${daKhoa}.webp`);
          }
          const hint = cardHints.get(id) || layHoSoNguoi(id);

          // Người chưa vào sổ NPC (khách / chủ tiệm): thẻ chỉ hiện cảnh giới "khí tức thâm sâu"; lấy số thật từ hạt giống của game
          // để mặt trước và sau khi xác nhận (thành NPC có hồ sơ) là cùng một mặt
          const sd = !rec ? (seedThatCua(id, hint) || ghe?.vm || null) : null;
          let realm = rec && rec.canhGioi != null ? Number(rec.canhGioi) : (typeof sd?.realm === 'number' ? sd.realm : -1);
          if (realm < 0 && hint) {
            if (hint.realm?.kind === 'mortal' || hint.cultivator === false) realm = 0;
            else if (hint.realm?.text) {
              const parsed = detectRealmTier(hint.realm.text);
              realm = parsed >= 0 ? parsed : (hint.cultivator ? 2 : -1);
            } else if (hint.cultivator) realm = 2;
          }

          const seatSect = typeof id === 'string' && id.includes('|') ? id.split('|')[0] : '';
          if (realm < 0 && seatSect) realm = (faceAge ?? 30) >= 70 ? 4 : (faceAge ?? 30) >= 45 ? 3 : 2;

          const roleKey = String(rec?.role || sd?.role || '').replace(/^role\./, '');
          const roleLabel = stripVi(hint?.role || '');
          let cls = ROLE_NGHE[roleKey] || null;
          if (!cls && roleLabel) {
            if (/\b(kho hanh|hoa thuong|tang|thien su)\b/.test(roleLabel)) cls = g === 'nu' ? 'ni' : 'tang';
            else if (/\b(ni co|su thai)\b/.test(roleLabel)) cls = 'ni';
          }
          const rawSchool = rec?.school || sd?.school || hint?.school || sectSchoolOf(rec?.theLuc || seatSect);
          if (!cls && rawSchool) cls = schoolToCls(rawSchool, g);
          if (!cls && rec?.linhCan && realm >= 1) cls = HE_TO_CLS[firstHeOf(rec.linhCan)] || null;
          if (cls === 'tang' && g === 'nu') cls = 'ni';

          // Tộc thật theo dữ liệu NPC (race) đi trước tham số `tribe` của game: game chỉ có ảnh gốc cho 9 tộc,
          // tộc khác (Thử, Quy, Hạc…) có thể bị game đưa ảnh dự phòng của tộc khác (vd. Thử tộc ra mặt Hạt tộc đuôi bọ cạp)
          const raceRaw = stripVi(String(rec?.race || sd?.race || hint?.race || hint?.faceTribe?.toc || '')).replace(/^toc\./, '').replace(/\s+toc$/, '').trim().replace(/\s+/g, '_');
          const tocThat = (RACE_TRIBE[raceRaw] ? raceRaw : '') || (tribe?.toc || '');
          const cacheKey = [id, g, band, laBe ? 'be' : '', danhPhan, group, tocThat, tribe?.elite, realm, cls].join('|');
          if (faceCache.has(cacheKey)) return faceCache.get(cacheKey) || goc(...args);

          const orig = goc(...args) || '';
          let stem = NGUOI_RE.exec(orig)?.[1] || `x.${g}.${band}.webp`;
          if (realm >= 1) stem = stem.replace(/^pham\.(?:[a-z_]+\.)?/, 'x.');
          // Ảnh gốc game thuộc tộc khác với tộc thật: bỏ dấu vết tộc trong tên ảnh để không bị chọn nhầm tộc
          if (tocThat && /^toc\./.test(stem)) stem = `toc.${tocThat}.${g}.thuong.1.webp`;

          const realAge = rec && r?.nam != null ? Math.floor(r.nam - rec.namSinh) : (sd?.age ?? hint?.age ?? faceAge ?? 30);
          const lines = [
            `Cảnh giới: ${realm >= 0 ? REALM_TXT[Math.min(realm, 6)] : ''}`,
            `Tuổi: ${realAge}`,
            `Giới tính: ${g}`,
          ];
          if (tocThat && RACE_TRIBE[tocThat]) lines.push(`yêu tộc ${tocThat}`);
          if (tribe?.elite) lines.push('yêu vương');
          if (danhPhan === 'dao_lu') lines.push('đạo lữ');
          if (group === 'tre_con' || realAge < 16) lines.push('trẻ con');

          const res = getCandidatePool(stem, true, cls, lines.join('\n'), '', false, band);
          const pool = (res?.pool?.length ? res.pool : res?.fallback || []).filter((x) => !String(x).startsWith('custom:'));
          const bam = pool.length ? hash(`${id}|${g}|${res.ageBucket || band}`) : 0;
          let pick = pool.length ? pool[bam % pool.length] : null;
          if (pick && saiMat(pick, g, band, realAge)) {
            const sach = pool.filter((x) => !saiMat(x, g, band, realAge));
            if (sach.length) pick = sach[bam % sach.length];
          }
          const url = pick ? asset(`ui/faces/${pick}.webp`) : '';
          if (rec || hint) faceCache.set(cacheKey, url); // chưa có hồ sơ thì không nhớ, lần vẽ sau có hồ sơ sẽ chọn lại
          if (laConRuot && pick) khoaMatCon(nidCon, bacKhoa, pick);
          if (ghe && pick) khoaMatGhe(ghe.skey, pick);
          return url || orig || undefined;
        } catch (e) {
          mod.log('npcFace lỗi', e?.message);
          return goc(...args);
        }
      });

      // ---------- Nhân vật chính: playerPortrait ----------
      va('playerPortrait', (goc) => (...args) => {
        if (!on('bat_anh_tao_hinh')) return goc(...args);
        const h = resolveActiveHeroId(run(), HERO_IDS);
        if (h === 'pixel_nam_phap' || h === 'pixel_nam_the') {
          const pixelId = h === 'pixel_nam_phap' ? 'nam_phap' : 'nam_the';
          return window.__tuTienPixelHeroPortrait?.(pixelId) || goc(...args);
        }
        if (h === 'game_original') return goc(...args);
        return h ? asset(`ui/hero_body/${h}.webp`) : goc(...args);
      });

      // ---------- Quái / tu sĩ địch (toàn thân): enemyPortrait ----------
      const bodyUrl = (artKey, khoa, ten) => asset(`ui/enemy_body/${chonMau(artKey, khoa, ten)}.webp`);
      va('enemyPortrait', (goc) => (content, n, seed) => {
        if (!on('bat_anh_tao_hinh')) return goc(content, n, seed);
        try {
          const shortId = String(n?.id || '').replace(/^enemy\./, '');
          if (CUSTOM_ENEMY_BODIES.has(shortId)) return bodyUrl(shortId, n.id, n?.ten);
          const rec = content?.enemies?.get?.(n.id);
          const e = { ...(rec || {}), ...n };
          if (nenDungAnhGame(e, false)) return goc(content, n, seed);
          const key = resolveEnemyArt(e);
          return key ? bodyUrl(key, n.id, e.ten) : goc(content, n, seed);
        } catch (err) { mod.log('enemyPortrait lỗi', err?.message); return goc(content, n, seed); }
      }, (a) => a[1]?.id);

      // ---------- Linh thú: familiarPortrait (bám chuẩn cờ fam.transformed ở Nguyên Anh+ của game 0.3.3) ----------
      va('familiarPortrait', (goc) => (content, fam) => {
        if (!on('bat_anh_tao_hinh')) return goc(content, fam);
        try {
          const tpl = String(fam?.template || '');
          const pf = PET_FORM[tpl] || PET_FORM[`enemy.${tpl.replace(/^enemy\./, '')}`];
          if (pf) {
            const realm = typeof fam.realm === 'number' ? fam.realm : 0;
            // Đúng màu theo tên; dị sắc chỉ khi người chơi bật cho con huyết mạch cao (xem thanh chọn trong Ngự linh)
            const di = (Number(fam.aptitude) || 0) >= 5 && readPetColor(run(), fam) === 'di' ? 'di_' : '';
            // Hình tiến hóa cấp 5 (Hóa Thần): có ảnh `..._cap5` thì dùng, chưa vẽ thì giữ hình cũ
            const cap5 = (rel) => (realm >= 5 && ASSET_HASHES[rel] ? asset(rel) : null);
            // Đã vượt Lôi Kiếp Hóa Hình của game gốc (fam.transformed === true, từ Nguyên Anh+):
            if (fam?.transformed) {
              const mode = readFamFormMode(run(), fam, pf.l);
              if (mode === 'thu') return cap5(`ui/pet_body/pet_${pf.l}_${di}cap5.webp`) || asset(`ui/pet_body/pet_${pf.l}_${di}3.webp`);
              return cap5(`ui/hh_body/hh_${pf.l}_${di}${mode}_cap5.webp`) || asset(`ui/hh_body/hh_${pf.l}_${di}${mode}.webp`);
            }
            // Trước khi hóa hình (Luyện Khí 1 -> Trúc Cơ 2 -> Kết Đan 3): đủ 3 bậc tiến hóa thú
            let d = pf.d;
            if (d === 0) d = realm >= 3 ? 3 : realm >= 2 ? 2 : 1;
            else if (pf.len && d === 2 && realm >= 3) d = 3;
            return cap5(`ui/pet_body/pet_${pf.l}_${di}cap5.webp`) || asset(`ui/pet_body/pet_${pf.l}_${di}${d}.webp`);
          }
          const rec = content?.enemies?.get?.(tpl);
          if (rec) {
            // Quái có ảnh riêng đúng mã (vd. 10 loài Kỳ trùng bảng) thì dùng đúng ảnh đó, giống lúc gặp trong trận
            const maRieng = tpl.replace(/^enemy\./, '');
            if (fam.realm >= 5 && CUSTOM_ENEMY_BODIES.has(`${maRieng}_cap5`)) return bodyUrl(`${maRieng}_cap5`, fam.id || tpl, rec.ten);
            if (CUSTOM_ENEMY_BODIES.has(maRieng)) return bodyUrl(maRieng, fam.id || tpl, rec.ten);
            let key = resolveEnemyArt(rec);
            const tier = detectPetTierFromObj(fam, rec.ten);
            key = evolvePetArt(key, typeof fam.realm === 'number' ? Math.max(tier, Math.min(5, fam.realm)) : tier);
            if (key) return bodyUrl(key, fam.id || tpl, rec.ten);
          }
        } catch (err) { mod.log('familiarPortrait lỗi', err?.message); }
        return goc(content, fam);
      }, (a) => a[1]?.template);
      window.__tuTienHdgCombatArtOwner = true;

      // ---------- Thanh chọn trong màn Ngự Linh Đại: dạng Hóa Hình (Nữ / Nam / Bản thể Thú) và màu (Thường / Dị sắc) ----------
      try {
        // Thanh chọn: component riêng (hook luôn gọi đúng thứ tự, không phụ thuộc return sớm)
        const hangChon = (nhan, dang, ds, chon) => R.createElement(
          'div',
          { className: 'hdg-hh-bar' },
          R.createElement('span', { className: 'hdg-hh-lbl' }, nhan),
          ...ds.map(([val, lbl]) =>
            R.createElement(
              'button',
              { key: val, type: 'button', className: 'hdg-hh-chip' + (dang === val ? ' is-on' : ''), onClick: () => chon(val) },
              lbl
            )
          )
        );
        const HhBar = ({ fam, pf, coDang, coMau, doi }) => {
          const veLai = () => { doi?.(); try { tt.ui?.refreshPortraits?.(); } catch {} };
          return R.createElement(
            R.Fragment,
            null,
            coDang && hangChon('Hóa hình:', readFamFormMode(run(), fam, pf.l),
              [['nu', 'Hình người (Nữ)'], ['nam', 'Hình người (Nam)'], ['thu', 'Bản thể Thú']],
              (val) => {
                try { writeFamFormMode(tt, run(), fam, val); } catch (e) { mod.log('đổi dạng hóa hình lỗi', e?.message); }
                veLai();
              }),
            coMau && hangChon('Màu:', readPetColor(run(), fam), [['thuong', 'Thường'], ['di', 'Dị sắc']],
              (val) => {
                try { writePetColor(tt, run(), fam, val); } catch (e) { mod.log('đổi màu linh thú lỗi', e?.message); }
                veLai();
              })
          );
        };
        // Bọc Head: luôn render bản gốc bằng createElement (không gọi Goc như hàm thường); mọi lỗi của mod chỉ làm mất thanh, không làm game ngắt mod
        mod.patch('hud/screens/familiar/FamiliarInfo', 'Head', (Goc) => function HeadHdg(props) {
          // Đổi dạng / màu phải vẽ lại cả ảnh thú (nằm trong Goc), không chỉ thanh nút: đổi `key` để Goc dựng lại ngay
          const [, setTick] = R.useState(0);
          let pf = null, coDang = false, coMau = false, khoa = '';
          const fam = props && props.f;

          try {
            if (R && fam && on('bat_anh_tao_hinh')) {
              const tpl = String(fam.template || '');
              pf = PET_FORM[tpl] || PET_FORM[`enemy.${tpl.replace(/^enemy\./, '')}`] || null;
              coDang = !!(pf && fam.transformed);
              coMau = !!(pf && (Number(fam.aptitude) || 0) >= 5);
              if (coDang || coMau) khoa = `${readFamFormMode(run(), fam, pf.l)}-${readPetColor(run(), fam)}`;
            }
          } catch { coDang = false; coMau = false; }
          const goc = R.createElement(Goc, props);
          if (!coDang && !coMau) return goc;
          const gocMoi = R.createElement(Goc, { ...props, key: 'dang-' + khoa });
          return R.createElement(R.Fragment, null, gocMoi, R.createElement(HhBar, { fam, pf, coDang, coMau, doi: () => setTick((x) => x + 1) }));
        });
      } catch (e) { mod.log('patch FamiliarInfo.Head lỗi', e?.message); }

      // ---------- Sân khấu Combat: nâng thú nằm ngang + hướng quay + linh quang 5 tầng của linh thú + kích hoạt hào quang người chơi ----------
      try {
        mod.patch('hud/screens/combat/CombatStage', 'Portrait', (Goc) => (props) => {
          const tree = Goc(props);
          scheduleFxSync();
          if (!on('bat_anh_tao_hinh') || !R) return tree;
          return mapReactImgs(tree, (img) => {
            const meta = bodyMetaByUrl.get(img.props?.src);
            if (!meta) return img;
            const cls = [img.props.className || '', 'hdg-stage-body', meta.quayPhai ? 'hdg-quay-phai' : ''].filter(Boolean).join(' ');
            const style = {
              ...(img.props.style || {}),
              '--hdg-scale': String(meta.scale || 1),
            };
            return R.cloneElement(img, { className: cls, style });
          });
        });

        mod.patch('hud/screens/combat/CombatStage', 'StageFigure', (Goc) => (props) => {
          const tree = Goc(props);
          scheduleFxSync();
          if (!on('bat_hieu_ung_he_tu') || !R) return tree;
          const famId = props?.who?.unit?.familiarId;
          if (!famId) return tree;
          const fams = run()?.nhanVat?.familiars;
          const fam = Array.isArray(fams) ? fams.find((f) => f?.id === famId) : null;
          if (!fam) return tree;
          const petTier = Math.max(1, Math.min(5, Math.round(Number(fam.realm) || 1)));
          if (petTier < 2) return tree;
          // StageFigure chỉ trả khung .san-nguoi, <img> nằm trong Portrait nên không sửa thẳng được
          if (typeof tree?.type !== 'string') return tree;
          return R.cloneElement(tree, { 'data-hdg-pet-tier': String(petTier) });
        });
      } catch (e) { mod.log('patch CombatStage lỗi', e?.message); }

      // ---------- Thanh vòng tròn lượt trên đỉnh trận đấu: đổi sang bộ ảnh cận cảnh 1:1 (*_avatar) + kích hoạt vòng khí người chơi ----------
      try {
        mod.patch('hud/screens/combat/TurnStrip', 'StripRow', (Goc) => (props) => {
          const tree = Goc(props);
          scheduleFxSync();
          if (!on('bat_anh_tao_hinh') || !R) return tree;
          return mapReactImgs(tree, (img) => {
            const src = String(img.props?.src ?? '');
            const av = bodyToAvatarUrl.get(src);
            const name = /\/ui\/enemy_avatar\/([^/?#]+)\.webp(?:[?#].*)?$/i.exec(src)?.[1];
            const fallback = av ? null : name && enemyAvatarForName(name);
            const avatar = av || (fallback && asset(fallback));
            if (!avatar) return img;
            const cls = [img.props.className || '', 'hdg-circle-av'].filter(Boolean).join(' ');
            return R.cloneElement(img, { src: avatar, className: cls });
          });
        });
      } catch (e) { mod.log('patch TurnStrip.StripRow lỗi', e?.message); }
    },

    ready(tt, mod) {
      const on = (k) => k === "bat_skill_3d" ? false : mod.options?.[k] !== false;
      // Tải trước ảnh mới/sửa từ web (một lần cho mỗi phiên bản) để chơi offline vẫn đủ ảnh
      try { taiTruocAnhMoi(); } catch {}
      injectStageCss();
      if (typeof document !== 'undefined') {
        injectFxStyle();
        injectUiPanelCss();
      }
      const asset = makeAsset(mod);
      const enemies = tt.content?.enemies;
      if (enemies?.size) {
        enemyAvatarLookup = createEnemyAvatarLookup(enemies.values(), (enemy) => {
          const keys = [
            String(enemy?.id ?? '').replace(/^enemy\./, ''),
            resolveEnemyArt(enemy),
          ].filter(Boolean);
          return keys
            .map((key) => `ui/enemy_avatar/${key}.webp`)
            .find((candidate) => ASSET_HASHES[candidate]) ?? null;
        });
      }

      // 3 lá cờ đổi ngôn ngữ phần hướng dẫn ở thẻ mod (màn Mods)
      try { ganCoNgonNgu(); } catch (e) { console.warn('[van_kiep_hoa_do_giam:co]', e); }

      // Skill 3D + nhân vật 2.5D + âm thanh (một công tắc bat_skill_3d), chạy độc lập với các công tắc ảnh
      if (on('bat_skill_3d')) {
        try {
          const skill3d = taoSkill3d({ asset });
          skill3d?.ready?.(tt, mod);
          giamLag?.attachGame(tt, mod);
        } catch (e) { console.warn('[van_kiep_hoa_do_giam:skill3d]', e); }
      }

      // Tạo nhân vật (tên, giới tính, tạo hình khi bắt đầu kiếp) và ảnh NPC người chơi tự tải
      try {
        khoiTaoTaoNhanVat(tt, mod, { asset, heroIds: HERO_IDS, onApplied: () => scheduleFxSync() });
      } catch (e) { console.warn('[van_kiep_hoa_do_giam:tao_nhan_vat]', e); }
      try {
        dangKyBangAnhNpc(tt, mod, khoAnhNpc);
        dangKyBangUngHo(tt, mod);
        khoAnhNpc.tai();
      } catch (e) { console.warn('[van_kiep_hoa_do_giam:anh_npc]', e); }

      // Bảng chọn 120 Tạo hình Nhân vật chính (mở từ nút Mod nổi hoặc ngay trong tab Nhân vật)
      try {
        mod.ui.addPanel({
          id: 'tao_hinh',
          title: 'Tạo hình',
          mount(el) {
            mountHeroSelectorPanel(el, tt, {
              asset,
              heroIds: HERO_IDS,
              onApplied: () => scheduleFxSync(),
            });
          },
        });
        mod.ui.addSlot('characterTab', {
          id: 'chon_tao_hinh',
          title: 'Tạo hình nhân vật',
          mount(el) {
            const kit = tt.ui.kit;
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
            const av = document.createElement('img');
            av.style.cssText = 'width:38px;height:38px;border-radius:50%;object-fit:cover;border:1px solid var(--vien-muc,#8c7353);background:#efe7d6';
            const nameSpan = document.createElement('span');
            nameSpan.style.cssText = 'flex:1;min-width:90px;font-weight:500';
            const list = allHeroList(HERO_IDS);
            const btn = kit.button({
              text: `Đổi tạo hình (${list.length} mẫu)`,
              kind: 'flat',
              size: 'sm',
              // Màn Nhân vật che mất khung của mod: đóng màn đó trước rồi mới mở bảng Tạo hình
              onClick: () => { try { mod.ui.gamePanel?.('character', false); } catch (_) {} mod.ui.openPanel('tao_hinh'); },
            });
            const draw = () => {
              const hid = resolveActiveHeroId(tt.state?.()?.run, HERO_IDS);
              const item = list.find((x) => x.id === hid) || list[0];
              const special = item.id === 'pixel_nam_phap' || item.id === 'pixel_nam_the' || item.id === 'game_original';
              av.hidden = item.id === 'game_original';
              if (item.preview) av.src = item.preview;
              else if (!special) av.src = asset(`ui/hero_avatar/${item.id}.webp`);
              nameSpan.textContent = item.label;
            };
            row.append(av, nameSpan, btn);
            el.append(row);
            draw();
            return tt.subscribe?.(draw);
          },
        });
      } catch (e) { mod.log('gắn bảng tạo hình lỗi', e?.message); }

      const enableFx = () => mod.options?.bat_hieu_ung_he_tu !== false;

      // Đồng bộ toàn bộ Khung hiệu ứng NPC (Kết Đan+) & Hào quang 3D + Vòng khí của Nhân vật chính (gộp gọn 1 lần mỗi khung hình)
      let rafId = 0;
      const runFxSync = () => {
        rafId = 0;
        if (typeof document === 'undefined') return;
        const fxOn = enableFx();

        // 1. Khung hiệu ứng hệ tu trên mọi ảnh NPC đã được React gắn nhãn data-hdg-fx / data-hdg-tier
        for (const img of document.querySelectorAll('img[data-hdg-fx]')) {
          try {
            const fxKey = img.dataset.hdgFx || 'chung';
            const tier = Number(img.dataset.hdgTier) || 0;
            syncPathFx(img, fxKey, tier, fxOn);
          } catch {}
        }

        // 2. Hào quang 3D trên sân đấu & Vòng khí đa hệ trên thanh lượt của Nhân vật chính (Kết Đan+)
        const nv = tt.state?.()?.run?.nhanVat;
        const cg = nv && typeof nv.canhGioi === 'number' ? nv.canhGioi : -1;
        const pTier = fxOn && cg >= 3 ? Math.min(6, Math.floor(cg)) : -1;
        const pha = pTier >= 3 ? phaMauLinhCan(nv, tt.core || window?.tuTien?.core, tt.content) : [];
        const pKey = pTier >= 3 ? (pha.length ? pha[0].key : heFxNhanVat(nv)) : '';

        for (const host of document.querySelectorAll('.san-nguoi[data-ma="ta"], .luot-anh[data-ma="ta"]')) {
          try {
            if (host.classList.contains('san-nguoi')) {
              const img = host.querySelector('img.chan-dung:not(.chan-dung-cu)');
              if (img) ganHaoQuangTa(img, pKey, pTier, pha);
              else for (const cu of host.querySelectorAll('.hdg-hao-quang, .hdg-hq-truoc')) cu.remove();
            } else {
              ganVongAvatarTa(host, host.querySelector('.luot-vong'), pKey, pTier, pha);
            }
          } catch {}
        }
      };

      scheduleFxSync = () => {
        if (typeof requestAnimationFrame !== 'function') return;
        if (!rafId) rafId = requestAnimationFrame(runFxSync);
      };

      try { tt.subscribe?.(() => scheduleFxSync()); } catch {}
      try { tt.hud?.subscribe?.(() => scheduleFxSync()); } catch {}
      if (typeof window !== 'undefined') window.addEventListener('resize', () => scheduleFxSync(), { passive: true });

      if (typeof document !== 'undefined') {
        document.addEventListener(
          'load',
          (ev) => {
            const img = ev.target;
            if (!img || img.tagName !== 'IMG') return;
            if (img.dataset?.hdgFx || img.closest?.('.san-nguoi[data-ma="ta"], .luot-anh[data-ma="ta"]')) {
              scheduleFxSync();
            }
            const src = img.getAttribute('src') || img.src;
            // Ô ảnh nhỏ (Kỳ trùng bảng 52px, thanh lượt, danh sách linh thú…): ảnh toàn thân đứng sát đáy khung 4:5 sẽ lọt xuống
            // dưới và bị cắt, nên đổi sang ảnh cận mặt 1:1
            const khung = img.parentElement;
            const oNho = !!khung && khung.clientWidth > 0 && khung.clientWidth <= 72 && khung.clientHeight > 0 && khung.clientHeight <= 72;
            if (oNho || img.closest?.('.fam-hrow-av, .luot-vong')) {
              const av = bodyToAvatarUrl.get(src);
              if (av && src !== av) {
                img.classList.add('hdg-circle-av');
                img.src = av;
              }
            } else if (img.closest?.('.fam-card-pic')) {
              const meta = bodyMetaByUrl.get(src);
              if (meta?.lift) {
                img.classList.add('hdg-fam-card');
                img.style.setProperty('--hdg-lift-sm', `-${Math.round(meta.lift * 0.65)}%`);
              }
            }
          },
          true
        );
      }

      scheduleFxSync();

      if (mod.options?.bat_anh_tao_hinh === false) return;
      let n = 0;
      try {
        const raw = tt.content?.enemies;
        const list = raw instanceof Map ? [...raw.values()] : Array.isArray(raw) ? raw : Object.values(raw || {});
        for (const e of list) {
          if (!e?.id) continue;
          const shortId = e.id.replace(/^enemy\./, '');
          if (nenDungAnhGame(e, CUSTOM_ENEMY_BODIES.has(shortId))) continue;
          const key = CUSTOM_ENEMY_BODIES.has(shortId) ? shortId : resolveEnemyArt(e);
          if (!key) continue;
          const url = asset(`ui/enemy_body/${chonMau(key, e.id, e.ten)}.webp`);
          if (!gocTheoId.has(e.id)) {
            chiLayGoc = true; // tt.assets.get gọi qua enemyPortrait đã vá
            try { const g = tt.assets.get?.('enemy', e.id); if (g && !laUrlMod(g)) gocTheoId.set(e.id, g); } catch {}
            chiLayGoc = false;
          }
          if (!gocCua.has(url)) gocCua.set(url, () => gocTheoId.get(e.id));
          tt.assets.set('enemy', e.id, url);
          n++;
        }
      } catch (err) { mod.log('đăng ký ảnh quái lỗi', err?.message); }
      mod.log(`đã gán ảnh toàn thân cho ${n} quái${version ? ' · v' + version : ''}`);
    },
  };
}
