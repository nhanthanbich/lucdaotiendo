// Người chơi tự tải ảnh chân dung cho từng NPC (không phải ảnh combat). Lưu trong IndexedDB của trình duyệt, theo ID NPC.
// Khôi phục từ Họa Đồ Giám 1.9; dùng chung kho cũ nên ảnh đã up ở 1.9 (gắn theo tên) vẫn còn dùng được.
const IDB_NAME = 'mod_chan_dung_npc_custom_v1';
const IDB_STORE = 'photos';

function moKho() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no_idb')); return; }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE, { keyPath: 'key' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function docTatCa() {
  try {
    const db = await moKho();
    return await new Promise((resolve, reject) => {
      const rq = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).getAll();
      rq.onsuccess = () => resolve(rq.result || []);
      rq.onerror = () => reject(rq.error);
    });
  } catch { return []; }
}
async function ghi(rec) {
  const db = await moKho();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(rec);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function xoa(key) {
  const db = await moKho();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Cắt vuông 256x256 (ảnh dọc ưu tiên phần trên để giữ mặt), nén WebP/JPEG ngay trên máy người chơi
function xuLyAnh(file, canh = 256) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('Không đọc được ảnh.'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        const side = Math.min(w, h);
        const sx = Math.max(0, Math.round((w - side) / 2));
        const sy = h > w ? Math.max(0, Math.round((h - side) * 0.16)) : Math.max(0, Math.round((h - side) / 2));
        const cv = document.createElement('canvas');
        cv.width = canh; cv.height = canh;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#f4efe4';
        cx.fillRect(0, 0, canh, canh);
        cx.drawImage(img, sx, sy, side, side, 0, 0, canh, canh);
        let url = cv.toDataURL('image/webp', 0.85);
        if (!url.startsWith('data:image/webp')) url = cv.toDataURL('image/jpeg', 0.86);
        resolve(url);
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

const rutId = (s) => String(s || '').replace(/^npc\./, '');

export function taoKhoAnhNpc({ stripVi }) {
  const theoId = new Map();    // bí danh id -> bản ghi (ảnh gắn theo ID NPC)
  const theoTenCu = new Map(); // ảnh 1.9 gắn theo tên (npcKey), chỉ dùng cho bản ghi cũ
  const kho = {
    onDoi: null,
    async tai() {
      theoId.clear(); theoTenCu.clear();
      for (const r of await docTatCa()) {
        if (!r || r.kind !== 'npc' || !r.dataUrl) continue;
        if (Array.isArray(r.ids)) for (const a of r.ids) theoId.set(a, r);
        else if (r.npcKey) theoTenCu.set(r.npcKey, r);
      }
      kho.onDoi?.();
    },
    // Trả URL ảnh tự up cho NPC (hoặc '' nếu không có)
    layUrl(id, rec) {
      const cand = [rutId(id), id, rutId(rec?.id), rutId(rec?.faceKey), rec?.faceKey];
      for (const c of cand) if (c && theoId.has(c)) return theoId.get(c).dataUrl;
      if (rec?.ten && theoTenCu.size) { const r = theoTenCu.get(stripVi(rec.ten)); if (r) return r.dataUrl; }
      return '';
    },
    danhSach() { return [...new Set([...theoId.values(), ...theoTenCu.values()])]; },
    async them(file, npc) {
      const dataUrl = await xuLyAnh(file);
      const ids = [...new Set([npc.key, npc.rec?.id, npc.rec?.faceKey].filter(Boolean).flatMap((x) => [rutId(x), x]))];
      const rec = { key: `npcid:${rutId(npc.key)}`, kind: 'npc', ids, npcName: npc.ten, dataUrl };
      await ghi(rec);
      for (const a of ids) theoId.set(a, rec);
      kho.onDoi?.();
      return rec;
    },
    async go(rec) {
      await xoa(rec.key);
      if (Array.isArray(rec.ids)) for (const a of rec.ids) { if (theoId.get(a)?.key === rec.key) theoId.delete(a); }
      else if (rec.npcKey) theoTenCu.delete(rec.npcKey);
      kho.onDoi?.();
    },
  };
  return kho;
}

// Bảng "Ảnh NPC" trong nút Mod
export function dangKyBangAnhNpc(tt, mod, kho) {
  const kit = tt.ui.kit;
  const run = () => { try { return tt.state?.()?.run ?? null; } catch { return null; } };
  mod.ui.addPanel({
    id: 'anh_npc',
    title: 'Ảnh NPC',
    mount(el) {
      const hop = document.createElement('div');
      hop.style.cssText = 'display:flex;flex-direction:column;gap:8px;font-size:calc(12.5px * var(--co-chu, 1))';

      const huongDan = document.createElement('div');
      huongDan.style.opacity = '.8';
      huongDan.textContent = 'Chọn NPC rồi tải ảnh chân dung của bạn lên. Ảnh được cắt vuông, lưu trong trình duyệt của máy này và gắn cố định cho NPC đó (không phải ảnh chiến đấu).';

      // Danh sách NPC trong kiếp hiện tại (Đạo lữ, Sư phụ, Bằng hữu lên trước)
      const raw = run()?.npc || {};
      const ds = (Array.isArray(raw) ? raw.map((v, i) => [String(v?.id ?? i), v]) : Object.entries(raw))
        .filter(([, v]) => v && typeof v === 'object' && v.ten)
        .map(([k, v]) => ({ key: k, rec: v, ten: String(v.ten) }));
      const uuTien = (n) => (n.rec.danhPhan === 'dao_lu' ? 0 : n.rec.danhPhan === 'su_phu' ? 1 : n.rec.danhPhan === 'bang_huu' ? 2 : 3);
      ds.sort((a, b) => uuTien(a) - uuTien(b) || (b.rec.haoCam ?? 0) - (a.rec.haoCam ?? 0));
      const dsHien = ds.slice(0, 120);

      let chon = dsHien[0] || null;
      const o = document.createElement('select');
      o.style.cssText = 'width:100%;min-height:30px;padding:4px 6px;border:1px solid var(--vien-hud,#cbb994);background:#fffdf8;color:var(--muc,#222);border-radius:4px';
      for (const n of dsHien) {
        const op = document.createElement('option');
        op.value = n.key;
        op.textContent = `${n.ten}${n.rec.danhPhan === 'dao_lu' ? ' ★ Đạo lữ' : n.rec.danhPhan === 'su_phu' ? ' ★ Sư phụ' : ''}`;
        o.append(op);
      }
      o.onchange = () => { chon = dsHien.find((n) => n.key === o.value) || null; };

      const file = document.createElement('input');
      file.type = 'file';
      file.accept = 'image/*';
      file.style.display = 'none';

      const dsAnh = document.createElement('div');
      dsAnh.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
      const ve = () => {
        dsAnh.replaceChildren();
        const list = kho.danhSach();
        if (!list.length) { const t = document.createElement('div'); t.style.opacity = '.7'; t.textContent = 'Chưa có ảnh tự tải nào.'; dsAnh.append(t); return; }
        for (const rec of list) {
          const chip = document.createElement('div');
          chip.style.cssText = 'display:flex;align-items:center;gap:6px;padding:4px 7px;border:1px solid var(--vien-hud,#c8beaa);border-radius:8px;background:rgba(244,239,228,.6)';
          const im = document.createElement('img');
          im.src = rec.dataUrl;
          im.style.cssText = 'width:34px;height:34px;border-radius:50%;object-fit:cover';
          const t = document.createElement('span');
          t.textContent = rec.npcName || '(NPC)';
          chip.append(im, t, kit.button({
            text: 'Gỡ', kind: 'flat', size: 'sm',
            onClick: async () => { await kho.go(rec); ve(); tt.ui.toast(`Đã gỡ ảnh của ${rec.npcName || 'NPC'}`); },
          }));
          dsAnh.append(chip);
        }
      };

      file.onchange = async () => {
        const f = file.files?.[0];
        file.value = '';
        if (!f) return;
        if (!chon) { tt.ui.toast('Chưa có NPC nào để gắn ảnh. Hãy vào kiếp và gặp NPC trước.'); return; }
        try {
          await kho.them(f, chon);
          ve();
          tt.ui.toast(`Đã gắn ảnh cho ${chon.ten}. Mở lại màn hình NPC nếu chưa thấy đổi.`);
        } catch (e) {
          tt.ui.toast(e?.message || 'Lỗi tải ảnh lên.');
        }
      };

      const hang = document.createElement('div');
      hang.style.cssText = 'display:flex;gap:6px;align-items:center';
      hang.append(kit.button({ text: 'Tải ảnh lên', kind: 'primary', size: 'sm', onClick: () => file.click() }), file);

      hop.append(huongDan, dsHien.length ? o : Object.assign(document.createElement('div'), { textContent: 'Chưa có NPC nào trong kiếp này.', style: 'opacity:.7' }), hang, dsAnh);
      el.append(hop);
      ve();
    },
  });
}
