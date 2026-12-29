// Tự cứu ảnh của mod bị vỡ.
// Máy chủ gắn lưu đệm một năm cho cả lỗi 404, nên ảnh xin hụt một lần là trình duyệt nhớ lỗi mãi.
// Cách cứu: tải lại bỏ qua bộ đệm; vẫn hỏng (mất mạng, thiếu tệp) thì trả về ảnh gốc của game.

const LOP_CUA_MOD = ['hdg-stage-body', 'hdg-quay-phai', 'hdg-circle-av', 'hdg-fam-card'];

export function taoCuuAnh({ laAnhMod, anhGoc, hanThuLai = 30000, tai = (u) => fetch(u, { cache: 'reload' }), gio = () => Date.now() }) {
  const dang = new Map();  // src → { luc, duoc }: nhiều <img> cùng một ảnh chỉ tải lại một lần

  function taiLai(src) {
    const cu = dang.get(src);
    if (cu && gio() - cu.luc < hanThuLai) return cu.duoc;
    const duoc = Promise.resolve()
      .then(() => tai(src))
      .then((r) => (r && r.ok ? r.blob().then(() => true) : false))
      .catch(() => false);
    dang.set(src, { luc: gio(), duoc });
    return duoc;
  }

  function veGoc(img, src) {
    let goc = null;
    try { goc = anhGoc(src); } catch {}
    if (!goc || goc === src || laAnhMod(goc)) return;  // không đổi sang một ảnh mod khác: dễ lặp vô hạn
    // Ảnh gốc hướng và cỡ khác ảnh mod: bỏ các chỉnh riêng cho ảnh mod
    img.classList?.remove(...LOP_CUA_MOD);
    img.style?.removeProperty('--hdg-scale');
    img.src = goc;
  }

  function xuLy(img) {
    const src = img?.getAttribute?.('src');
    if (!src || !laAnhMod(src)) return null;
    if (img.hdgDaThu === src) { veGoc(img, src); return null; }  // tải lại được mà vẫn vỡ
    img.hdgDaThu = src;
    return taiLai(src).then((duoc) => {
      if (img.getAttribute('src') !== src) return;  // game đã đổi sang ảnh khác
      if (duoc) img.src = src; else veGoc(img, src);
    });
  }

  return {
    xuLy,
    // Sự kiện 'error' của <img> không nổi bọt nên phải bắt ở pha capture
    cai(doc) {
      doc?.addEventListener?.('error', (e) => { if (e.target?.tagName === 'IMG') xuLy(e.target); }, true);
    },
  };
}
