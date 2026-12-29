// Thẻ mod ở màn Mods: 3 lá cờ đổi ngôn ngữ phần mô tả và tùy chọn (Việt / Anh / Trung).
// Chữ gốc lấy từ mod.yaml của gói đã cài (không cập nhật từ xa được) nên đổi ngay trên trang.
const KHOA_LUU = 'mod:van_kiep_hoa_do_giam:ngon_ngu_huong_dan';
const DAU_MO_TA = 'Mod của Thái Bình Dương';

// [Việt, Anh, Trung]. Đổi chữ trong mod.yaml thì sửa ở đây (bộ rà sẽ báo).
export const DICH = [
  ['Mod của Thái Bình Dương: ảnh manhua cho NPC, nhân vật chính, quái và linh thú.\nHiệu ứng Skill 3D là của Diệt Thiên Đạo.',
    'A mod by Thái Bình Dương: manhua-style art for NPCs, your character, monsters and spirit beasts.\nThe 3D skill effects are by Diệt Thiên Đạo.',
    'Thái Bình Dương 制作的模组：为 NPC、主角、怪物和灵兽换上漫画风立绘。\n3D 技能特效由 Diệt Thiên Đạo 制作。'],
  ['Tùy chọn', 'Options', '选项'],
  ['Chân dung NPC', 'NPC portraits', 'NPC 头像'],
  ['Tắt thì trả ảnh gốc của game.', "Turn off to use the game's original art.", '关闭后使用游戏原版图片。'],
  ['Nhân vật chính, quái, linh thú', 'Your character, monsters, spirit beasts', '主角、怪物、灵兽'],
  ['Tắt thì trả ảnh gốc của game (ảnh quái cần tải lại trang).',
    "Turn off to use the game's original art (monster art needs a page reload).", '关闭后使用游戏原版图片（怪物图片需刷新页面）。'],
  ['Hiệu ứng (khung NPC, hào quang nhân vật · Kết Đan+)', 'Effects (NPC frames, character aura · Core Formation+)', '特效（NPC 头像框、角色光环 · 结丹及以上）'],
  ['Tùy chọn sẵn cho hiệu ứng hệ tu.', 'Preset for the cultivation-path effects.', '修炼流派特效的预设选项。'],
  ['Skill 3D & nhân vật 2.5D (hiệu ứng của Diệt Thiên Đạo)', '3D skills & 2.5D characters (effects by Diệt Thiên Đạo)', '3D 技能与 2.5D 角色（特效作者：Diệt Thiên Đạo）'],
  ['Hiệu ứng 3D cho chiêu từ Địa phẩm trở lên, kèm âm thanh và giảm lag. Tắt thì dùng hiệu ứng gốc (cần tải lại trang).',
    '3D effects for Earth-grade skills and above, with sound and lag reduction. Turn off to use the original effects (needs a page reload).',
    '地品及以上招式的 3D 特效，附带音效与降低卡顿功能。关闭后使用原版特效（需刷新页面）。'],
  ['Tự nạp bản cập nhật mới khi mở game', 'Load new updates automatically when the game opens', '打开游戏时自动加载新版本'],
  ['Tắt thì chỉ cập nhật khi bạn bấm nút "Cập nhật ngay" trong bảng Mod.',
    'When off, it only updates when you press the update button ("Cập nhật") in the Mod menu.',
    '关闭后，只有在模组菜单的“Cập nhật”（更新）面板中点击更新按钮时才会更新。'],
];

const gon = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const BANG = new Map(DICH.map(([vi, en, zh]) => [gon(vi), { en, zh }]));

export function dichChu(goc, ngonNgu) {
  return (ngonNgu !== 'vi' && BANG.get(gon(goc))?.[ngonNgu]) || goc;
}

// Chưa bấm cờ nào thì theo ngôn ngữ đang chơi của game
export function ngonNguMacDinh(lang) {
  const l = String(lang || 'vi').toLowerCase();
  return l.startsWith('zh') ? 'zh' : l.startsWith('vi') ? 'vi' : 'en';
}

function docNgonNgu() {
  try {
    const s = localStorage.getItem(KHOA_LUU);
    if (s === 'vi' || s === 'en' || s === 'zh') return s;
  } catch {}
  return ngonNguMacDinh(document.documentElement.lang);
}

const sao = (x, y, r) => {
  const d = [];
  for (let i = 0; i < 10; i++) {
    const g = (Math.PI / 5) * i - Math.PI / 2, k = i % 2 ? r * 0.382 : r;
    d.push(`${(x + k * Math.cos(g)).toFixed(2)},${(y + k * Math.sin(g)).toFixed(2)}`);
  }
  return `<polygon fill="#ffde00" points="${d.join(' ')}"/>`;
};

export const CO = [
  ['vi', 'Tiếng Việt', `<rect width="30" height="20" fill="#da251d"/>${sao(15, 10, 6)}`],
  ['en', 'English', '<rect width="30" height="20" fill="#012169"/>'
    + '<path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/>'
    + '<path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6.6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="4"/>'],
  ['zh', '中文', `<rect width="30" height="20" fill="#ee1c25"/>${sao(5, 5, 3)}${sao(10, 2, 1)}${sao(12, 4, 1)}${sao(12, 7, 1)}${sao(10, 9, 1)}`],
];

const daGan = new WeakMap(); // nút chữ → { goc: chữ tiếng Việt, gan: chữ mod đã ghi vào }
const chuGoc = (n) => {
  const c = daGan.get(n);
  return c && c.gan === n.nodeValue ? c.goc : n.nodeValue;
};

// Chỉ sửa nodeValue của nút chữ sẵn có, không thay nút: game (React) vẫn giữ đúng tham chiếu
function doiChu(the, ngonNgu) {
  for (const vung of the.querySelectorAll('.mota, .mod-muc-ten, .mod-tuy')) {
    const w = document.createTreeWalker(vung, 4 /* chỉ nút chữ */);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const goc = chuGoc(n);
      const moi = dichChu(goc, ngonNgu);
      if (n.nodeValue !== moi) n.nodeValue = moi;
      daGan.set(n, { goc, gan: moi });
    }
  }
}

function veThe(the, mota) {
  const ngonNgu = docNgonNgu();
  let hang = the.querySelector('.hdg-co');
  if (!hang) {
    hang = document.createElement('div');
    hang.className = 'hdg-co';
    hang.style.cssText = 'display:flex;gap:6px;margin:2px 0 8px';
    for (const [ma, ten, hinh] of CO) {
      // Dùng span thay button để không dính kiểu nút của game
      const co = document.createElement('span');
      co.setAttribute('role', 'button');
      co.setAttribute('aria-label', ten);
      co.tabIndex = 0;
      co.title = ten;
      co.dataset.ngonNgu = ma;
      co.style.cssText = 'display:inline-flex;padding:3px;border:2px solid transparent;border-radius:5px;cursor:pointer;line-height:0';
      co.innerHTML = `<svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true" style="border-radius:2px">${hinh}</svg>`;
      const chon = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        try { localStorage.setItem(KHOA_LUU, ma); } catch {}
        veThe(the, the.querySelector('.mota'));
      };
      co.addEventListener('click', chon);
      co.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') chon(ev); });
      hang.append(co);
    }
    mota.parentElement.insertBefore(hang, mota);
  }
  for (const co of hang.children) {
    const dang = co.dataset.ngonNgu === ngonNgu;
    co.style.borderColor = dang ? 'var(--chu-do, #7a1f1a)' : 'transparent';
    co.style.opacity = dang ? '1' : '.6';
    co.setAttribute('aria-pressed', String(dang));
  }
  doiChu(the, ngonNgu);
}

export function ganCoNgonNgu() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined' || !document.body) return;
  let dangHen = false;
  const quet = () => {
    dangHen = false;
    for (const mota of document.querySelectorAll('.mod-man .mod-ct > .mota')) {
      if (mota.firstChild && gon(chuGoc(mota.firstChild)).startsWith(DAU_MO_TA)) veThe(mota.parentElement, mota);
    }
  };
  new MutationObserver(() => {
    if (!dangHen) { dangHen = true; setTimeout(quet, 50); }
  }).observe(document.body, { childList: true, subtree: true });
  quet();
}
