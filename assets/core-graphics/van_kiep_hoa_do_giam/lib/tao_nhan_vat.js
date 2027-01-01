// Tạo nhân vật chính: bảng chọn tên + giới tính + tạo hình khi bắt đầu kiếp mới, bảng đổi tên / giới tính Đạo lữ trong game.
// Khôi phục từ Họa Đồ Giám 1.9 (bản v2 trước đó bỏ sót). Hành động ghi save qua mod.addAction, không khóa Tỉ thí.
import { mountHeroSelectorPanel, resolveActiveHeroId, saveActiveHeroId, injectUiPanelCss } from './ui_panels.js';

const MOD_ID = 'van_kiep_hoa_do_giam';
const K_XONG = (seed) => `mod:${MOD_ID}:done:${seed}`;

function layDsNpc(run) {
  const raw = run?.npc || run?.npcs;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  return Object.entries(raw).map(([k, v]) => (v && typeof v === 'object' ? (v.id ? v : Object.assign(v, { _key: k })) : null)).filter(Boolean);
}
const layDaoLu = (run) => layDsNpc(run).filter((n) => n.danhPhan === 'dao_lu');

// ---------- boot: hành động ghi save ----------
export function dangKyHanhDong(tt, mod) {
  const LoiNguoiChoi = tt.core?.['kernel/context']?.LoiNguoiChoi;
  const loi = (msg) => { throw LoiNguoiChoi ? new LoiNguoiChoi(msg) : new Error(msg); };

  mod.addAction('tao_nhan_vat', (ctx, args, h) => {
    if (!ctx?.run?.nhanVat) loi('Chưa có kiếp đang chơi.');
    const nv = ctx.run.nhanVat;
    if (typeof args?.ten === 'string') {
      const ten = args.ten.trim();
      if (!ten || ten.length > 24) loi('Tên nhân vật phải từ 1 đến 24 ký tự.');
      nv.ten = ten;
      if (ctx.run.tran?.ta) ctx.run.tran.ta.ten = ten;
    }
    if (args?.gioiTinh === 'nam' || args?.gioiTinh === 'nu') {
      nv.gioiTinh = args.gioiTinh;
      // Đồng bộ Đạo lữ khác giới để giữ Song tu & Cầu tự
      if (args.syncDaoLu) {
        const gioiDoi = args.gioiTinh === 'nam' ? 'nu' : 'nam';
        for (const m of layDaoLu(ctx.run)) if (m.gioiTinh !== gioiDoi) m.gioiTinh = gioiDoi;
      }
    }
    if (h && typeof h.data === 'function' && typeof h.setData === 'function') {
      const cu = h.data() || {};
      h.setData({ ...cu, da_tao: true, heroId: typeof args?.heroId === 'string' ? args.heroId : cu.heroId });
    }
    return 'khong_tick';
  });

  mod.addAction('chon_tao_hinh', (ctx, args, h) => {
    if (!ctx?.run || typeof args?.heroId !== 'string' || typeof h?.data !== 'function' || typeof h?.setData !== 'function') return 'khong_tick';
    h.setData({ ...(h.data() || {}), heroId: args.heroId });
    return 'khong_tick';
  });

  // Khóa mặt con cái đẻ ra theo bậc tuổi: args.mat = { <npcId>: { <bậc tuổi>: <mã mặt> } }; bậc nào đã khóa thì giữ nguyên
  mod.addAction('mat_con', (ctx, args, h) => {
    if (!ctx?.run || !h || typeof h.data !== 'function' || typeof h.setData !== 'function') return 'khong_tick';
    const cu = h.data() || {};
    const matCon = { ...(cu.matCon || {}) };
    for (const [nid, theoBac] of Object.entries(args?.mat || {})) {
      if (!ctx.run.npc?.[nid] || typeof theoBac !== 'object') continue;
      const dong = { ...(matCon[nid] || {}) };
      for (const [bac, ma] of Object.entries(theoBac)) {
        if (!dong[bac] && typeof ma === 'string' && ma.length < 80) dong[bac] = ma;
      }
      matCon[nid] = dong;
    }
    h.setData({ ...cu, matCon });
    return 'khong_tick';
  });

  // Khóa mặt người ngồi ghế thế lực: args.mat = { "<thế lực>|<ghế>|<tên>": <mã mặt> }; đã khóa thì giữ nguyên
  mod.addAction('mat_ghe', (ctx, args, h) => {
    if (!ctx?.run || !h || typeof h.data !== 'function' || typeof h.setData !== 'function') return 'khong_tick';
    const cu = h.data() || {};
    const matGhe = { ...(cu.matGhe || {}) };
    for (const [k, ma] of Object.entries(args?.mat || {})) {
      if (!matGhe[k] && k.length < 120 && typeof ma === 'string' && ma.length < 80) matGhe[k] = ma;
    }
    h.setData({ ...cu, matGhe });
    return 'khong_tick';
  });

  mod.addAction('doi_gioi_dao_lu', (ctx, args) => {
    if (!ctx?.run) loi('Chưa có kiếp đang chơi.');
    if (args?.gioiTinh !== 'nam' && args?.gioiTinh !== 'nu') loi('Giới tính không hợp lệ.');
    const m = layDaoLu(ctx.run).find((n) => n.id === args.npcId || n._key === args.npcId);
    if (!m) loi('Không tìm thấy Đạo lữ tương ứng.');
    m.gioiTinh = args.gioiTinh;
    return 'khong_tick';
  });
}

// ---------- ready: bảng chọn khi bắt đầu kiếp + bảng trong game ----------
export function khoiTaoTaoNhanVat(tt, mod, { asset, heroIds, onApplied }) {
  injectUiPanelCss();
  injectCss();
  const kit = tt.ui.kit;
  const run = () => { try { return tt.state?.()?.run ?? null; } catch { return null; } };
  const seedHienTai = () => (run()?.seed ? String(run().seed) : '');
  const goiAction = (args) => { try { tt.game.modAction(MOD_ID, 'tao_nhan_vat', args); } catch (e) { mod.log('tao_nhan_vat lỗi', e?.message); } };

  const daTao = (seed) => {
    if (run()?.modData?.[MOD_ID]?.da_tao) return true;
    try { return !!seed && localStorage.getItem(K_XONG(seed)) === '1'; } catch { return false; }
  };
  const danhDauXong = (seed) => { try { if (seed) localStorage.setItem(K_XONG(seed), '1'); } catch {} };

  let dangMo = false;

  window.addEventListener('ldt:first-life-created', ({ detail }) => {
    if (String(run()?.seed) === detail) moBang(true);
  });

  function moBang(firstLife = false) {
    if (dangMo) return;
    const r = run();
    if (!r?.nhanVat) { tt.ui.toast('Chưa vào kiếp nào để tạo nhân vật.'); return; }
    dangMo = true;
    const seed = seedHienTai();
    let ten = r.nhanVat.ten || '';
    let gioi = r.nhanVat.gioiTinh === 'nu' ? 'nu' : 'nam';
    let applied = false;
    const nen = document.createElement('div');
    nen.className = 'hdg-tnv-nen';
    const hop = document.createElement('div');
    hop.className = 'hdg-tnv-hop hud-khung';
    const tieuDe = document.createElement('div');
    tieuDe.className = 'hdg-tnv-tieude';
    tieuDe.textContent = 'Tạo nhân vật';
    const nhanTen = document.createElement('div');
    nhanTen.className = 'hdg-tnv-nhan';
    nhanTen.textContent = '1. Đạo danh';
    const oTen = document.createElement('input');
    oTen.className = 'hdg-tnv-o';
    oTen.maxLength = 24;
    oTen.placeholder = 'Nhập tên nhân vật…';
    oTen.value = ten;
    oTen.oninput = () => { ten = oTen.value; };
    const nhanGioi = document.createElement('div');
    nhanGioi.className = 'hdg-tnv-nhan';
    nhanGioi.textContent = '2. Giới tính';
    const hangGioi = document.createElement('div');
    hangGioi.style.cssText = 'display:flex;gap:6px';
    const nutGioi = {};
    const veNutGioi = () => { for (const k of ['nam', 'nu']) nutGioi[k].classList.toggle('is-on', gioi === k); };
    for (const [k, txt] of [['nam', 'Nam'], ['nu', 'Nữ']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hdg-tnv-nut';
      b.textContent = txt;
      b.onclick = () => { if (gioi !== k) { gioi = k; veNutGioi(); veLuoi(); } };
      nutGioi[k] = b;
      hangGioi.append(b);
    }
    const nhanHinh = document.createElement('div');
    nhanHinh.className = 'hdg-tnv-nhan';
    nhanHinh.textContent = '3. Tạo hình (bấm một mẫu rồi "Áp dụng tạo hình này")';
    const luoi = document.createElement('div');
    const veLuoi = () => {
      applied = false;
      nutOk.disabled = firstLife;
      luoi.replaceChildren();
      mountHeroSelectorPanel(luoi, tt, { asset, heroIds, gioiTinh: gioi, onApplied: (...args) => {
        applied = true;
        nutOk.disabled = false;
        onApplied?.(...args);
      } });
    };
    const chan = document.createElement('div');
    chan.className = 'hdg-tnv-chan';
    const dong = () => { dangMo = false; nen.remove(); };
    if (!firstLife) {
      const nutSau = document.createElement('button');
      nutSau.type = 'button';
      nutSau.className = 'hdg-tnv-nut';
      nutSau.textContent = 'Để sau';
      nutSau.onclick = () => { danhDauXong(seed); dong(); };
      chan.append(nutSau);
    }
    const nutOk = document.createElement('button');
    nutOk.type = 'button';
    nutOk.className = 'hdg-tnv-nut is-on';
    nutOk.textContent = firstLife ? 'Xác nhận và bắt đầu' : 'Bắt đầu tu tiên';
    nutOk.onclick = async () => {
      if (nutOk.disabled || (firstLife && !applied)) return;
      if (seedHienTai() !== seed) { dong(); return; }
      const sach = ten.trim();
      if (!sach) { tt.ui.toast('Vui lòng nhập tên nhân vật.'); return; }
      const heroId = resolveActiveHeroId(run(), heroIds);
      if (firstLife && !heroId) { tt.ui.toast('Hãy áp dụng một tạo hình trước.'); return; }
      nutOk.disabled = true;
      try {
        await tt.game.modAction(MOD_ID, 'tao_nhan_vat', { ten: sach, gioiTinh: gioi, heroId, syncDaoLu: true });
      } catch (error) {
        nutOk.disabled = false;
        mod.log('tao_nhan_vat lỗi', error?.message);
        tt.ui.toast('Chưa thể xác nhận nhân vật. Hãy thử lại.');
        return;
      }
      if (seedHienTai() !== seed) { dong(); return; }
      saveActiveHeroId(tt, run(), heroId);
      danhDauXong(seed);
      dong();
      if (firstLife) {
        try {
          const { showAwakening } = await import('../../../awakening-intro.mjs');
          if (seedHienTai() === seed) await showAwakening();
        } catch (error) { mod.log('Không mở được đoạn thức tỉnh', error?.message); }
      }
      onApplied?.();
      tt.ui.toast(`Khởi tạo thành công: ${sach} (${gioi === 'nu' ? 'Nữ' : 'Nam'})`);
    };
    chan.append(nutOk);

    const dau = document.createElement('div');
    dau.className = 'hdg-tnv-dau';
    dau.append(tieuDe, chan);
    hop.append(dau, nhanTen, oTen, nhanGioi, hangGioi, nhanHinh, luoi);
    nen.append(hop);
    document.body.appendChild(nen);
    veNutGioi();
    veLuoi();
  }

  // Tự mở khi vừa vào kiếp mới (chưa từng tạo). Save cũ đã chơi lâu thì không tự bật.
  const kiemTraTuMo = () => {
    if (dangMo || mod.options?.tu_mo_dau_game === false) return;
    const r = run();
    if (!r?.nhanVat) return;
    const seed = seedHienTai();
    if (!seed || daTao(seed)) return;
    const tuoi = Number(r.nam) - Number(r.nhanVat.namSinh);
    if (Number.isFinite(tuoi) && tuoi > 18) { danhDauXong(seed); return; }
    moBang();
  };
  let cho = 0;
  const lenLich = () => { if (cho) return; cho = setTimeout(() => { cho = 0; try { kiemTraTuMo(); } catch {} }, 600); };
  try { tt.subscribe?.(lenLich); } catch {}
  lenLich();

  // Bảng quản lý trong game: đổi tên, đổi giới tính, giới tính Đạo lữ
  mod.ui.addPanel({
    id: 'tao_nhan_vat',
    title: 'Tên & Giới tính',
    mount(el) {
      const hop = document.createElement('div');
      hop.style.cssText = 'display:flex;flex-direction:column;gap:8px;font-size:calc(12.5px * var(--co-chu, 1))';
      const dongTen = document.createElement('div');
      dongTen.style.cssText = 'display:flex;gap:6px;align-items:center';
      const o = document.createElement('input');
      o.className = 'hdg-tnv-o';
      o.maxLength = 24;
      o.value = run()?.nhanVat?.ten || '';
      const nutTen = kit.button({
        text: 'Đổi tên', kind: 'primary', size: 'sm',
        onClick: () => {
          const sach = o.value.trim();
          if (!sach) { tt.ui.toast('Tên không được để trống.'); return; }
          goiAction({ ten: sach });
          tt.ui.toast(`Đã đổi tên thành ${sach}`);
        },
      });
      dongTen.append(o, nutTen);

      const dongGioi = document.createElement('div');
      dongGioi.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap';
      const doiGioi = async (g) => {
        const ok = await tt.ui.confirm?.({ title: 'Đổi giới tính nhân vật?', text: 'Giới tính trong save đổi ngay, ảnh hưởng xưng hô, song tu, cầu tự.', ok: 'Đổi' });
        if (ok === false) return;
        goiAction({ gioiTinh: g, syncDaoLu: true });
        tt.ui.toast(`Đã đổi sang ${g === 'nu' ? 'Nữ' : 'Nam'}`);
        ve();
      };
      dongGioi.append(
        kit.button({ text: 'Đổi sang Nam', kind: 'flat', size: 'sm', onClick: () => doiGioi('nam') }),
        kit.button({ text: 'Đổi sang Nữ', kind: 'flat', size: 'sm', onClick: () => doiGioi('nu') }),
        kit.button({ text: 'Mở bảng tạo nhân vật', kind: 'flat', size: 'sm', onClick: () => moBang() }),
      );

      const hienGioi = document.createElement('div');
      const hopDaoLu = document.createElement('div');
      hopDaoLu.style.cssText = 'display:flex;flex-direction:column;gap:6px';
      const ve = () => {
        const nv = run()?.nhanVat;
        hienGioi.textContent = `Giới tính hiện tại: ${nv?.gioiTinh === 'nu' ? 'Nữ' : nv?.gioiTinh === 'nam' ? 'Nam' : 'Chưa rõ'}`;
        hopDaoLu.replaceChildren();
        const ds = layDaoLu(run());
        if (!ds.length) { const t = document.createElement('div'); t.style.opacity = '.7'; t.textContent = 'Chưa có Đạo lữ nào trong kiếp này.'; hopDaoLu.append(t); return; }
        for (const m of ds) {
          const d = document.createElement('div');
          d.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border:1px solid var(--vien-hud,#cbb994);border-radius:5px';
          const t = document.createElement('span');
          t.textContent = `${m.ten || m.id} · ${m.gioiTinh === 'nu' ? 'Nữ' : 'Nam'}${nv?.gioiTinh && m.gioiTinh === nv.gioiTinh ? ' (cùng giới)' : ''}`;
          const g = m.gioiTinh === 'nu' ? 'nam' : 'nu';
          d.append(t, kit.button({
            text: g === 'nu' ? 'Đổi sang Nữ' : 'Đổi sang Nam', kind: 'flat', size: 'sm',
            onClick: () => {
              try { tt.game.modAction(MOD_ID, 'doi_gioi_dao_lu', { npcId: m.id || m._key, gioiTinh: g }); } catch (e) { mod.log('doi_gioi_dao_lu lỗi', e?.message); }
              ve();
            },
          }));
          hopDaoLu.append(d);
        }
      };
      hop.append(dongTen, hienGioi, dongGioi, hopDaoLu);
      el.append(hop);
      ve();
    },
  });
}

function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('hdg-tnv-css')) return;
  const st = document.createElement('style');
  st.id = 'hdg-tnv-css';
  st.textContent = `
    .hdg-tnv-nen { position: fixed; inset: 0; z-index: 99999; background: rgba(20, 14, 8, .55); display: flex; align-items: center; justify-content: center; padding: 10px; }
    .hdg-tnv-hop { width: min(560px, 100%); max-height: 92vh; overflow-y: auto; padding: 14px; border-radius: 8px;
      border: 2px solid var(--vien-muc, #8c7353); background: var(--giay, #f6efe0); color: var(--muc, #2a2015); box-shadow: 0 8px 30px rgba(0,0,0,.35); }
    .hdg-tnv-dau { position: sticky; top: -14px; z-index: 6; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      margin: -14px -14px 6px; padding: 10px 14px; background: var(--giay, #f6efe0); border-bottom: 1px solid var(--vien-hud, #cbb994); }
    .hdg-tnv-hop .hdg-hero-top { position: static; }
    .hdg-tnv-tieude { font-size: calc(17px * var(--co-chu, 1)); font-weight: 700; color: var(--chu-do, #991b1b); }
    .hdg-tnv-nhan { font-size: calc(12px * var(--co-chu, 1)); font-weight: 700; margin: 10px 0 4px; }
    .hdg-tnv-o { width: 100%; box-sizing: border-box; min-height: 30px; padding: 4px 8px; border: 1px solid var(--vien-hud, #cbb994);
      background: #fffdf8; color: var(--muc, #222); border-radius: 4px; font-size: calc(13px * var(--co-chu, 1)); }
    .hdg-tnv-nut { padding: 6px 14px; border-radius: 4px; cursor: pointer; border: 1px solid var(--vien-hud, #c5b596);
      background: var(--giay, #fbf7ef); color: var(--muc, #2c2218); font-size: calc(12.5px * var(--co-chu, 1)); }
    .hdg-tnv-nut.is-on { border-color: var(--chu-do, #991b1b); background: var(--chu-do, #991b1b); color: #fff; font-weight: 600; }
    .hdg-tnv-chan { display: flex; justify-content: flex-end; gap: 8px; }
  `;
  document.head.appendChild(st);
}
