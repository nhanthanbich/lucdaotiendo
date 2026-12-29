// SINH TỰ ĐỘNG bởi tools/tach_fx.cjs từ mod cũ v1.9.1 + bổ sung 7 phái mới của game 0.3.3.
// Khóa phái của game (content.schools, bỏ tiền tố "school.") → khóa hiệu ứng
const SCHOOL_FX = {
  kiem: 'kiem', the: 'the', phat: 'phat', am: 'am', dan: 'dan', khi: 'khi', phu: 'phu', tran: 'tran',
  ngu_thu: 'ngu_thu', khoi_loi: 'khoi_loi', ma: 'ma', thi: 'thi', quy: 'quy', doc: 'doc', hop_hoan: 'hop_hoan',
  hoa_phap: 'hoa', loi_phap: 'loi', bang_phap: 'bang', am_sat: 'am_sat', ma_huyet: 'ma', nho: 'nho', kim_phap: 'he_kim', moc_phap: 'he_moc', tho_phap: 'he_tho', phong_phap: 'he_phong', am_phap: 'he_am',
};
// Nhóm suy từ chữ trên thẻ / tên tông (khi game không cho khóa phái) → khóa hiệu ứng
const CLS_FX = {
  doc: 'doc', ma: 'ma', quy: 'quy', kiem: 'kiem', the_tu: 'the', hoa: 'hoa', bang: 'bang', loi: 'loi',
  hop_hoan: 'hop_hoan', dan: 'dan', tran: 'tran', cam: 'am', tang: 'phat', ni: 'phat', am_sat: 'am_sat', ngu_thu: 'ngu_thu',
  phu: 'phu', khi: 'khi', khoi_loi: 'khoi_loi', phap: 'chung',
};

// c1 = màu chính, c2 = màu sáng, c3 = màu nhấn / tối (dạng "r,g,b"); dac = nét riêng ở Hóa Thần; toi = hệ tối (sương đen)
const FX_THEME = {
  ma:       { c1: '150,20,20',  c2: '220,38,38',   c3: '10,6,8',      dac: 'mau', toi: true },
  thi:      { c1: '86,99,62',   c2: '150,165,110', c3: '16,20,12',    toi: true },
  quy:      { c1: '67,56,160',  c2: '94,234,212',  c3: '12,10,30',    toi: true },
  doc:      { c1: '22,163,74',  c2: '163,230,53',  c3: '20,83,45' },
  hop_hoan: { c1: '236,72,153', c2: '251,207,232', c3: '190,24,93' },
  loi:      { c1: '124,58,237', c2: '196,181,253', c3: '255,255,255', dac: 'set' },
  hoa:      { c1: '239,68,68',  c2: '251,146,60',  c3: '253,224,71' },
  bang:     { c1: '56,189,248', c2: '224,242,254', c3: '165,243,252' },
  kiem:     { c1: '14,165,233', c2: '226,232,240', c3: '255,255,255', dac: 'kiem' },
  the:      { c1: '180,83,9',   c2: '245,158,11',  c3: '254,215,170' },
  phat:     { c1: '202,138,4',  c2: '254,240,138', c3: '255,251,235', dac: 'phat' },
  am:       { c1: '13,148,136', c2: '153,246,228', c3: '240,253,250' },
  dan:      { c1: '5,150,105',  c2: '252,211,77',  c3: '236,253,245' },
  khi:      { c1: '100,116,139', c2: '251,191,36', c3: '226,232,240' },
  phu:      { c1: '202,138,4',  c2: '253,230,138', c3: '185,28,28' },
  tran:     { c1: '16,185,129', c2: '167,243,208', c3: '253,230,138' },
  ngu_thu:  { c1: '77,124,15',  c2: '217,249,157', c3: '254,240,138' },
  khoi_loi: { c1: '146,64,14',  c2: '214,211,209', c3: '253,186,116' },
  am_sat:   { c1: '51,65,85',   c2: '148,163,184', c3: '6,8,14',      toi: true },
  yeu_toc:  { c1: '185,28,28',  c2: '110,231,183', c3: '69,10,10' },
  nho:      { c1: '37,99,235',   c2: '191,219,254', c3: '254,249,195' },
  chung:    { c1: '148,163,184', c2: '241,245,249', c3: '255,255,255' },
};

const FX_ALIAS = { the_tu: 'the', tang: 'phat', ni: 'phat', cam: 'am', hoa_phap: 'hoa', loi_phap: 'loi', bang_phap: 'bang', phap: 'chung' };
function fxKeyOf(k) {
  if (!k) return '';
  const s = String(k).replace(/^school\./, '');
  if (FX_THEME[s]) return s;
  if (FX_ALIAS[s]) return FX_ALIAS[s];
  if (SCHOOL_FX[s]) return SCHOOL_FX[s];
  if (CLS_FX[s]) return CLS_FX[s];
  return 'chung';
}

// Phái chính của tông / gia tộc theo id địa danh (vd "tong_mon:luong:dai_tong_mon:1" → "ma")
function sectSchoolOf(tt, id) {
  if (!id || typeof id !== 'string') return '';
  try {
    const roots = [tt, typeof window !== 'undefined' ? window.tuTien : null];
    for (const r of roots) {
      const m = r && r.map && r.map.diaDanhById;
      if (!m) continue;
      const d = typeof m.get === 'function' ? m.get(id) : m[id];
      if (d && typeof d.phai === 'string' && d.phai) return d.phai;
    }
  } catch (_) {}
  return '';
}

const FX_CSS = `
  .cd-path-fx { position: absolute !important; pointer-events: none; z-index: 4; overflow: visible; display: block; box-sizing: border-box; }
  .cd-path-fx * { box-sizing: border-box; }
  .cd-path-fx i { position: absolute; display: block; font-style: normal; pointer-events: none; }
  .cd-path-fx > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  @keyframes cd-quay { to { transform: rotate(360deg); } }
  @keyframes cd-quay-nguoc { to { transform: rotate(-360deg); } }
  @keyframes cd-tho { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }

  /* Viền theo hệ tu (mọi bậc từ Kết Đan) */
  .cd-vien { border: 1.5px solid rgba(var(--c1), .9); box-shadow: 0 0 5px 1px rgba(var(--c1), .8), 0 0 10px 2px rgba(var(--c2), .35); }
  .cd-toi .cd-vien { border-color: rgba(var(--c3), .9); box-shadow: 0 0 5px 1.5px rgba(var(--c3), .9), 0 0 11px 3px rgba(var(--c1), .65); }
  .cd-xoay { padding: 1.5px; overflow: hidden; opacity: .85; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
  .cd-xoay::before { content: ''; position: absolute; inset: -50%; background: var(--cd-grad); animation: cd-quay var(--cd-dur, 9s) linear infinite; }

  /* Sương lượn quanh viền: dải mềm, các cụm sương trôi chậm ngược chiều nhau */
  .cd-suong { filter: blur(var(--bl, 3px)); animation: cd-tho 7s ease-in-out infinite; }
  .cd-suong-dai { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
  .cd-suong-dai::before, .cd-suong-dai::after { content: ''; position: absolute; inset: -55%; }
  .cd-suong-dai::before { background:
      radial-gradient(ellipse 22% 14% at 28% 24%, rgba(var(--m2), .9), transparent),
      radial-gradient(ellipse 18% 24% at 76% 34%, rgba(var(--m1), .85), transparent),
      radial-gradient(ellipse 26% 16% at 66% 78%, rgba(var(--m2), .8), transparent),
      radial-gradient(ellipse 16% 22% at 22% 70%, rgba(var(--m1), .85), transparent),
      radial-gradient(ellipse 40% 40% at 50% 50%, rgba(var(--m1), .3), transparent);
    animation: cd-quay 22s linear infinite; }
  .cd-suong-dai::after { background:
      radial-gradient(ellipse 20% 13% at 52% 16%, rgba(var(--m1), .75), transparent),
      radial-gradient(ellipse 14% 22% at 84% 58%, rgba(var(--m2), .7), transparent),
      radial-gradient(ellipse 24% 14% at 36% 86%, rgba(var(--m1), .75), transparent),
      radial-gradient(ellipse 13% 20% at 14% 42%, rgba(var(--m2), .65), transparent);
    animation: cd-quay-nguoc 31s linear infinite; }

  /* Làn khói rời viền bay lên, mờ dần (không nảy) */
  .cd-lan { width: var(--w, 36%); height: var(--h, 22%); border-radius: 46% 54% 50% 50% / 60% 55% 45% 40%; filter: blur(var(--bl, 4px)); background: radial-gradient(ellipse at 50% 60%, rgba(var(--m2), .7), rgba(var(--m1), .4) 50%, transparent 72%); opacity: 0; animation: cd-lan var(--t, 9s) ease-in-out infinite; }
  @keyframes cd-lan {
    0% { transform: translate(0, 0) rotate(0deg) scale(.9); opacity: 0; }
    25% { opacity: .7; }
    60% { transform: translate(var(--dx, 0px), var(--dy, -20px)) rotate(var(--r, 12deg)) scale(1.1); opacity: .45; }
    100% { transform: translate(calc(var(--dx, 0px) * -0.6), calc(var(--dy, -20px) * 1.8)) rotate(calc(var(--r, 12deg) * -1)) scale(1.25); opacity: 0; } }

  /* Nguyên Anh: sấm sét chớp tắt quanh viền */

  /* Hóa Thần: sương khói trôi trong khung, chừa vùng mặt */
  .cd-trong { overflow: hidden; }
  .cd-may-khung { inset: 0; -webkit-mask: radial-gradient(ellipse 46% 40% at 50% 40%, transparent 35%, #000 100%); mask: radial-gradient(ellipse 46% 40% at 50% 40%, transparent 35%, #000 100%); }
  .cd-may { width: var(--s, 80%); height: calc(var(--s, 80%) * .62); border-radius: 44% 56% 52% 48% / 58% 46% 54% 42%; filter: blur(var(--bl, 6px)); background: radial-gradient(ellipse at 45% 55%, rgba(var(--m2), .8), rgba(var(--m1), .5) 48%, transparent 72%); animation: cd-may var(--t, 16s) ease-in-out infinite alternate; }
  @keyframes cd-may {
    0% { transform: translate(var(--x0, 0%), var(--y0, 0%)) rotate(0deg) scale(1); }
    50% { transform: translate(var(--x1, 10%), var(--y1, -8%)) rotate(var(--r, 25deg)) scale(1.12); }
    100% { transform: translate(var(--x2, -6%), var(--y2, 6%)) rotate(calc(var(--r, 25deg) * -0.6)) scale(.94); } }
  .cd-vig { inset: 0; border-radius: inherit; box-shadow: inset 0 0 9px 2px rgba(var(--c1), .75); animation: cd-tho 6s ease-in-out infinite; }

  /* Huyết sát: máu thấm từ mép trên, loang ra rồi rút, chậm */
  .cd-mau-tham { left: -5%; right: -5%; top: 0; height: 38%; background:
      radial-gradient(ellipse 14% 70% at 12% 0%, rgba(120,0,0,.95), transparent 100%),
      radial-gradient(ellipse 10% 95% at 33% 0%, rgba(150,10,10,.92), transparent 100%),
      radial-gradient(ellipse 16% 60% at 58% 0%, rgba(110,0,0,.9), transparent 100%),
      radial-gradient(ellipse 11% 85% at 84% 0%, rgba(140,8,8,.92), transparent 100%),
      linear-gradient(180deg, rgba(90,0,0,.9), transparent 30%);
    transform-origin: top; filter: blur(1px); animation: cd-mau-tham 7s ease-in-out infinite alternate; }
  @keyframes cd-mau-tham { 0% { transform: scaleY(.55); opacity: .75; } 100% { transform: scaleY(1.08); opacity: 1; } }

  /* Lôi tu: chớp sáng tím mềm */

  /* Kiếm tu: phi kiếm bay vòng; Phật tu: vòng hào quang thở nhẹ */
  .cd-quy-dao { animation: cd-quay 9s linear infinite; transform-origin: 50% 50%; }
  .cd-vong-phat { left: 50%; top: 30%; width: 72%; aspect-ratio: 1; border-radius: 50%; transform: translate(-50%, -50%); border: 1.5px solid rgba(var(--c2), .85); box-shadow: 0 0 8px 2px rgba(var(--c1), .75), inset 0 0 8px 1px rgba(var(--c2), .6); animation: cd-tho 5s ease-in-out infinite; }
`;

// v1.1.0: canvas sấm + mây tím của lôi tu
const FX_CSS_SAM = `
  .cd-path-fx canvas.cd-sam { position: absolute; pointer-events: none; z-index: 3; }
  /* Khung chi tiết người ở Nhân mạch cuộn được nên cắt quầng sáng quanh mặt: chừa lề trái và trên */
  .rel-detail-dau:has(> .cd-path-fx) { margin: 13px 0 0 13px; }
  .cd-may-set { position: absolute; pointer-events: none; border-radius: 50%; filter: blur(3px);
    background: radial-gradient(ellipse at 50% 40%, rgba(var(--c2), .55), rgba(var(--c1), .35) 45%, transparent 72%);
    animation: cd-may-set 7s ease-in-out infinite alternate; }
  @keyframes cd-may-set { from { opacity: .55; transform: translateX(-4%) scaleY(.9); } to { opacity: .9; transform: translateX(4%) scaleY(1.05); } }
  @media (prefers-reduced-motion: reduce) { .cd-may-set { animation: none; } }
  .hdg-hao-quang, .hdg-hq-truoc { position: absolute; display: block; pointer-events: none; overflow: visible; }
  .hdg-hao-quang canvas, .hdg-hq-truoc canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
  .hdg-vong-sau, .hdg-vong-truoc { position: absolute; display: block; pointer-events: none; overflow: visible; }
  .hdg-vong-sau canvas, .hdg-vong-truoc canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
`;
function injectFxStyle() {
  if (document.getElementById('cd-fx-style-v2')) return;
  const st = document.createElement('style');
  st.id = 'cd-fx-style-v2';
  st.textContent = FX_CSS + FX_CSS_SAM;
  (document.head || document.documentElement).appendChild(st);
}

let fxUid = 0;
const _r = (a, b) => a + Math.random() * (b - a);
const _pct = (v) => `${v.toFixed(1)}%`;

// Điểm trên chu vi khung ảnh (tọa độ px trong hộp hiệu ứng) và pháp tuyến hướng ra ngoài; t ∈ [0, 1)
function chuViDiem(g, t) {
  const { w, h, pad, isRound, rad } = g;
  t = ((t % 1) + 1) % 1;
  if (isRound) {
    const a = t * Math.PI * 2 - Math.PI / 2;
    const cx = pad + w / 2, cy = pad + h / 2;
    return { x: cx + Math.cos(a) * (w / 2 + 1), y: cy + Math.sin(a) * (h / 2 + 1), nx: Math.cos(a), ny: Math.sin(a) };
  }
  const x0 = pad - 1, y0 = pad - 1, W = w + 2, H = h + 2;
  const r = Math.max(0, Math.min(rad + 1, W / 2, H / 2));
  const sw = W - 2 * r, sh = H - 2 * r, arc = Math.PI * r / 2;
  const segs = [
    ['l', sw, x0 + r, y0, 1, 0, 0, -1], ['a', arc, x0 + W - r, y0 + r, -Math.PI / 2],
    ['l', sh, x0 + W, y0 + r, 0, 1, 1, 0], ['a', arc, x0 + W - r, y0 + H - r, 0],
    ['l', sw, x0 + W - r, y0 + H, -1, 0, 0, 1], ['a', arc, x0 + r, y0 + H - r, Math.PI / 2],
    ['l', sh, x0, y0 + H - r, 0, -1, -1, 0], ['a', arc, x0 + r, y0 + r, Math.PI],
  ];
  const total = segs.reduce((s, q) => s + q[1], 0);
  let d = t * total;
  for (const q of segs) {
    if (d <= q[1] || q === segs[segs.length - 1]) {
      if (q[0] === 'l') return { x: q[2] + q[4] * d, y: q[3] + q[5] * d, nx: q[6], ny: q[7] };
      const a = q[4] + (r > 0 ? d / r : 0);
      return { x: q[2] + Math.cos(a) * r, y: q[3] + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) };
    }
    d -= q[1];
  }
  return { x: x0, y: y0, nx: 0, ny: -1 };
}

// ===================== v1.1.0: SẤM SÉT VẼ BẰNG CANVAS =====================
// Mỗi lần đánh sinh tia mới (dịch điểm giữa đệ quy: thân gấp khúc ngẫu nhiên + 1–3 nhánh mảnh dần, nét thu nhỏ về đầu tia).
// Nhịp một lần đánh: lóe trắng → tia sáng lõi trắng viền màu hệ → chớp lại 1–2 lần → tắt dần, khung hắt sáng theo màu hệ.
// Một vòng requestAnimationFrame chung cho mọi khung; khung ngoài màn hình thì dừng; tối đa 30 khung chạy cùng lúc.
// Máy bật "giảm chuyển động" thì không chớp (chỉ còn viền sáng tĩnh).
const SamSet = (() => {
  const giam = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ds = new Set();
  const thay = new WeakMap();
  let raf = 0;
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((es) => { for (const e of es) thay.set(e.target, e.isIntersecting); }, { rootMargin: '40px' })
    : null;
  const R = (a, b) => a + Math.random() * (b - a);
  // dịch điểm giữa: chia đôi đoạn, lệch theo pháp tuyến, lặp `lvl` lần
  function chia(pts, lech, lvl) {
    for (let k = 0; k < lvl; k++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
        const o = R(-lech, lech);
        out.push([(x1 + x2) / 2 - (dy / L) * o, (y1 + y2) / 2 + (dx / L) * o], pts[i]);
      }
      pts = out;
      lech *= 0.55;
    }
    return pts;
  }
  function nhanh(than, soNhanh, dai) {
    const out = [];
    for (let i = 0; i < soNhanh; i++) {
      const j = Math.floor(R(0.2, 0.7) * (than.length - 1));
      const [x, y] = than[j];
      const [nx, ny] = than[Math.min(than.length - 1, j + 2)];
      const goc = Math.atan2(ny - y, nx - x) + R(-0.9, 0.9);
      const L = dai * R(0.35, 0.7);
      out.push(chia([[x, y], [x + Math.cos(goc) * L, y + Math.sin(goc) * L]], L * 0.25, 3));
    }
    return out;
  }
  // tia bám viền (Nguyên Anh): chạy dọc chu vi một đoạn, lệch trong / ngoài viền
  function tiaVien(st) {
    const { g } = st;
    const t0 = Math.random(), len = R(0.07, 0.15), n = 6;
    const amp = Math.max(2, Math.min(g.pad * 0.5, 6));
    const goc = [];
    for (let i = 0; i <= n; i++) {
      const p = chuViDiem(g, t0 + (len * i) / n);
      const o = (i === 0 || i === n) ? 0 : R(-amp, amp) + amp * 0.3;
      goc.push([p.x + p.nx * o + st.E, p.y + p.ny * o + st.E]);
    }
    const than = chia(goc, amp * 0.7, st.nho ? 2 : 3);
    return { than, nhanh: st.nho ? [] : nhanh(than, Math.random() < 0.6 ? 1 : 0, amp * 4), lw: st.nho ? 0.8 : Math.max(0.9, Math.min(1.6, g.w / 70)) };
  }
  // tia lớn (lôi tu Hóa Thần): từ trên đánh xuống, bên ngoài khung, không đè lên mặt
  function tiaLon(st) {
    const { g, E } = st;
    const trai = Math.random() < 0.5;
    const x0 = trai ? R(0, g.pad + E * 0.6) : R(g.w + g.pad + E * 0.4, g.w + 2 * g.pad + 2 * E);
    const x1 = trai ? R(0, g.pad * 0.8 + E * 0.5) : R(g.w + g.pad * 1.2 + E, g.w + 2 * g.pad + 2 * E);
    const y1 = R(g.h * 0.45, g.h * 0.95) + g.pad + E;
    const than = chia([[x0, 0], [x1, y1]], Math.max(8, g.w * 0.12), st.nho ? 4 : 5);
    return { than, nhanh: nhanh(than, st.nho ? 1 : Math.floor(R(1, 3.99)), y1), lw: Math.max(1.1, Math.min(2.4, g.w / 55)) };
  }
  function tiaLuaDien(st) { // tia lửa điện li ti bám viền
    const p = chuViDiem(st.g, Math.random());
    const x = p.x + st.E, y = p.y + st.E;
    const L = R(3, 6);
    return { than: chia([[x, y], [x + p.nx * L + R(-2, 2), y + p.ny * L + R(-2, 2)]], 1.5, 2), nhanh: [], lw: 0.6, ngan: true };
  }
  // độ sáng theo thời gian (ms) của một lần đánh; số lần chớp lại 1–2
  function sang(t, chop) {
    if (t < 50) return 1;
    if (t < 110) return 0.95;
    if (t < 150) return 0.25;
    if (t < 190) return 0.9;
    if (chop > 1 && t < 230) return 0.2;
    if (chop > 1 && t < 260) return 0.8;
    const t0 = chop > 1 ? 260 : 190;
    return Math.max(0, 0.85 * (1 - (t - t0) / 280));
  }
  function veDuong(ctx, pts, lw, a, th) {
    // nét thu nhỏ dần về đầu tia: vẽ từng đoạn, bề rộng giảm dần
    const n = pts.length - 1;
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass === 0 ? `rgba(${th.c1},${(a * 0.6).toFixed(3)})` : `rgba(255,255,255,${a.toFixed(3)})`;
      ctx.shadowColor = `rgba(${th.c2},${a.toFixed(3)})`;
      ctx.shadowBlur = pass === 0 ? 10 : 4;
      for (let i = 0; i < n; i++) {
        const k = 1 - (i / n) * 0.75;
        ctx.lineWidth = (pass === 0 ? lw * 3 : lw) * k;
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        ctx.stroke();
      }
    }
  }
  function veKhung(ctx, st, a) { // khung ảnh hắt sáng theo màu hệ đúng lúc đánh
    const { g, E } = st;
    ctx.strokeStyle = `rgba(${st.th.c2},${(a * 0.7).toFixed(3)})`;
    ctx.shadowColor = `rgba(${st.th.c1},${a.toFixed(3)})`;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (g.isRound) ctx.arc(g.pad + E + g.w / 2, g.pad + E + g.h / 2, g.w / 2 + 1, 0, Math.PI * 2);
    else if (ctx.roundRect) ctx.roundRect(g.pad + E - 1, g.pad + E - 1, g.w + 2, g.h + 2, g.rad + 1);
    else ctx.rect(g.pad + E - 1, g.pad + E - 1, g.w + 2, g.h + 2);
    ctx.stroke();
  }
  // ---------- v1.4.0: khói Kết Đan, bụi lấp lánh Hóa Thần (vẽ liên tục ~30 khung/giây) ----------
  const sprNho = new Map();
  function dom(rgb, kieu) { // đốm mềm vẽ sẵn 64 px (khói / quầng sáng), vẽ lại bằng drawImage cho nhẹ
    const k = rgb + '|' + kieu;
    if (sprNho.has(k)) return sprNho.get(k);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (kieu === 'khoi') { gr.addColorStop(0, `rgba(${rgb},.5)`); gr.addColorStop(0.5, `rgba(${rgb},.2)`); gr.addColorStop(1, `rgba(${rgb},0)`); }
    else { gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.22, `rgba(${rgb},.5)`); gr.addColorStop(1, `rgba(${rgb},0)`); }
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    sprNho.set(k, c);
    return c;
  }
  const viTri = (st, t, off) => { const p = chuViDiem(st.g, t); return [p.x + p.nx * off + st.E, p.y + p.ny * off + st.E]; };
  // Khói: từng làn trôi dọc viền, phình dần ra ngoài rồi tan; không vào trong khung (giữ mặt sạch)
  function lamKhoi(st, dau) {
    const g = st.g;
    const p = chonPha(st.pha, st.th);
    return { t: Math.random(), v: R(0.006, 0.016) * (Math.random() < 0.5 ? -1 : 1), off0: R(0, g.pad * 0.3), troi: R(g.pad * 0.4, g.pad * 0.95),
      r: R(g.pad * 0.9, g.pad * 1.6), song: dau ? R(0, 5) : 0, dai: R(4, 7.5), lech: R(0, 6.28), mau: Math.random() < 0.7 ? p.th.c1 : p.th.c2, nhat: p.nhat };
  }
  function veKhoi(st, ctx, dt, now) {
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < st.hat.length; i++) {
      const h = st.hat[i];
      h.song += dt;
      if (h.song >= h.dai) { st.hat[i] = lamKhoi(st, false); continue; }
      h.t += h.v * dt;
      const tu = h.song / h.dai;
      const off = h.off0 + h.troi * tu + Math.sin(now / 900 + h.lech) * st.g.pad * 0.12;
      const [x, y0] = viTri(st, h.t, off);
      const y = y0 - tu * st.g.pad * 0.5; // khói hơi bốc lên
      const r = h.r * (0.7 + tu * 0.8);
      // hai đốm lệch nhau dọc viền cho thành làn khói, không thành chấm tròn
      ctx.globalAlpha = Math.sin(Math.PI * tu) * (st.th.toi ? 0.42 : 0.32) * (h.nhat || 1);
      const spr = dom(h.mau, 'khoi');
      ctx.drawImage(spr, x - r, y - r, r * 2, r * 2);
      const [x2, y2] = viTri(st, h.t + h.v * 0.6, off * 0.85);
      ctx.drawImage(spr, x2 - r * 0.8, y2 - tu * st.g.pad * 0.5 - r * 0.8, r * 1.6, r * 1.6);
    }
    ctx.globalAlpha = 1;
  }
  // Bụi: hạt sáng vờn quanh viền, chớp so le; kiểu theo hệ (hỏa bay lên, băng rơi, lôi giật + tia nhỏ, kiếm vệt lướt, hệ tối hạt tối)
  function hatBui(st) {
    const g = st.g, k = st.key;
    const s = Math.max(0.7, Math.min(1.7, g.w / 105));
    const h = { t: Math.random(), v: R(0.012, 0.035) * st.chieu, band: R(-g.pad * 0.2, g.pad * 0.95), bien: R(1, g.pad * 0.35), ph: R(0, 6.28), f: R(1.4, 3.4),
      sz: R(0.7, 2.0) * s, mau: Math.random() < 0.6 ? st.th.c2 : st.th.c3, px: null, py: null, song: 0, dai: R(1.6, 3.2) };
    const p = chonPha(st.pha, st.th);
    if (p.th !== st.th) { h.mau = Math.random() < 0.6 ? p.th.c2 : p.th.c1; }
    h.c1 = p.th.c1; h.nhat = p.nhat;
    if (k === 'kiem') h.v *= 3;
    if (k === 'loi') h.v *= 0.6;
    if (k === 'hoa' || k === 'bang') {
      const [x, y] = viTri(st, Math.random(), R(-g.pad * 0.1, g.pad * 0.8));
      Object.assign(h, { x, y, vx: R(-4, 4) * s, vy: (k === 'hoa' ? -R(9, 20) : R(4, 9)) * s, dai: k === 'hoa' ? R(1.4, 2.8) : R(3, 5) });
    }
    return h;
  }
  function veBui(st, ctx, dt, now) {
    const k = st.key, toi = Boolean(st.th.toi);
    ctx.globalCompositeOperation = 'source-over'; // nền game là giấy sáng: cộng sáng sẽ chìm, vẽ thường cho rõ
    const tuDo = k === 'hoa' || k === 'bang';
    const diem = [];
    for (let i = 0; i < st.hat.length; i++) {
      let h = st.hat[i];
      let x, y, mo = 1;
      if (tuDo) {
        h.song += dt;
        if (h.song >= h.dai) { h = st.hat[i] = hatBui(st); }
        h.x += (h.vx + (k === 'bang' ? Math.sin(now / 600 + h.ph) * 6 : 0)) * dt;
        h.y += h.vy * dt;
        x = h.x; y = h.y;
        mo = Math.sin(Math.PI * (h.song / h.dai));
      } else {
        h.t += h.v * dt;
        [x, y] = viTri(st, h.t, h.band + Math.sin(now / 1000 * h.f * 0.5 + h.ph) * h.bien);
        if (k === 'loi') { x += R(-0.8, 0.8); y += R(-0.8, 0.8); }
      }
      const nhay = Math.max(0, Math.sin(now / 1000 * h.f + h.ph));
      const a = (st.g.khongChop ? mo * 0.8 : mo * (0.25 + 0.75 * nhay * nhay)) * (h.nhat || 1); // nhân vật chính: không chớp
      if (k === 'kiem' && h.px !== null) { // vệt sáng lướt
        ctx.strokeStyle = `rgba(${h.mau},${(a * 0.5).toFixed(3)})`;
        ctx.lineWidth = h.sz * 0.8;
        ctx.beginPath(); ctx.moveTo(h.px, h.py); ctx.lineTo(x, y); ctx.stroke();
      }
      h.px = x; h.py = y;
      const q = h.sz * 7;
      ctx.globalAlpha = a * 0.55;
      ctx.drawImage(dom(h.c1 || st.th.c1, 'sang'), x - q / 2, y - q / 2, q, q); // quầng màu hệ
      ctx.globalAlpha = a;
      ctx.fillStyle = `rgb(${toi ? st.th.c1 : h.mau})`;
      ctx.beginPath(); ctx.arc(x, y, h.sz * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = toi ? `rgb(${st.th.c3})` : '#fff';
      ctx.beginPath(); ctx.arc(x, y, h.sz * 0.35, 0, Math.PI * 2); ctx.fill();
      if (!st.g.khongChop && a > 0.88 && h.sz > 1.2) { // hạt sáng nhất lóe hình sao
        const L = h.sz * 4.5;
        ctx.strokeStyle = `rgba(${st.th.c1},${(a * 0.85).toFixed(3)})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - L); ctx.lineTo(x, y + L); ctx.stroke();
      }
      diem.push([x, y]);
    }
    ctx.globalAlpha = 1;
    // lôi tu: thỉnh thoảng nối tia điện nhỏ giữa hai hạt gần nhau
    if (k === 'loi' && diem.length > 1) {
      if (!st.zap && Math.random() < dt * 1.3) {
        const i = Math.floor(Math.random() * diem.length);
        let j = -1, best = 1e9;
        diem.forEach((d, n) => { const dd = Math.hypot(d[0] - diem[i][0], d[1] - diem[i][1]); if (n !== i && dd < best) { best = dd; j = n; } });
        if (j >= 0 && best < st.g.pad * 3) st.zap = { than: chia([diem[i], diem[j]], best * 0.25, 3), t0: now };
      }
      if (st.zap) {
        const t = now - st.zap.t0;
        if (t > 110) st.zap = null;
        else { ctx.globalCompositeOperation = 'lighter'; veDuong(ctx, st.zap.than, 0.7, 1 - t / 110, st.th); }
      }
    }
  }
  function khung(now) {
    raf = 0;
    let chay = 0;
    for (const cv of ds) {
      if (!cv.isConnected) { ds.delete(cv); if (io) io.unobserve(cv); continue; }
      if (io && thay.get(cv) === false) continue;
      if (++chay > 30) break;
      const st = cv._sam;
      if (st.kieu === 'khoi' || st.kieu === 'bui') {
        if ((st.dem++ & 1) === 1) continue; // ~30 khung / giây là đủ mượt, đỡ tốn pin
        const dt = Math.min(0.1, (now - st.tTruoc) / 1000);
        st.tTruoc = now;
        const c2 = st.ctx;
        c2.setTransform(1, 0, 0, 1, 0, 0);
        c2.clearRect(0, 0, cv.width, cv.height);
        c2.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
        if (st.kieu === 'khoi') veKhoi(st, c2, dt, now); else veBui(st, c2, dt, now);
        continue;
      }
      if (!st.dang && now >= st.next) {
        st.dang = { ...(st.kieu === 'lon' ? tiaLon(st) : tiaVien(st)), t0: now, chop: Math.random() < 0.5 ? 2 : 1 };
        st.next = now + R(1500, 4000);
      }
      if (st.kieu === 'vien' && !st.nho && !st.tia && Math.random() < 0.012) st.tia = { ...tiaLuaDien(st), t0: now };
      if (!st.dang && !st.tia) { if (st.ve) { st.ctx.clearRect(0, 0, cv.width, cv.height); st.ve = false; } continue; }
      const ctx = st.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      if (st.dang) {
        const a = sang(now - st.dang.t0, st.dang.chop);
        if (a <= 0) st.dang = null;
        else {
          veDuong(ctx, st.dang.than, st.dang.lw, a, st.th);
          for (const nh of st.dang.nhanh) veDuong(ctx, nh, st.dang.lw * 0.55, a * 0.8, st.th);
          veKhung(ctx, st, a * (st.kieu === 'lon' ? 1 : 0.7));
        }
      }
      if (st.tia) {
        const t = now - st.tia.t0;
        if (t > 120) st.tia = null;
        else veDuong(ctx, st.tia.than, st.tia.lw, 1 - t / 120, st.th);
      }
      st.ve = true;
    }
    if (ds.size) raf = requestAnimationFrame(khung);
  }
  // gắn mọi canvas sấm trong khung hiệu ứng vừa dựng
  function gan(fx, key, g) {
    if (giam || typeof requestAnimationFrame !== 'function') return;
    const th = FX_THEME[key] || FX_THEME.chung;
    for (const cv of fx.querySelectorAll('canvas.cd-sam')) {
      const kieu = ['lon', 'khoi', 'bui'].includes(cv.dataset.sam) ? cv.dataset.sam : 'vien';
      const E = kieu === 'lon' ? Math.round(g.pad * 1.2) : kieu === 'khoi' ? Math.round(g.pad * 0.8) : kieu === 'bui' ? Math.round(g.pad * 0.9) : 0;
      const W = g.w + 2 * g.pad + 2 * E, H = g.h + 2 * g.pad + 2 * E;
      const nho = Math.min(g.w, g.h) < 60; // vòng tròn danh sách: bản giản lược
      const dpr = Math.min(nho ? 1.5 : 2, window.devicePixelRatio || 1);
      cv.style.left = cv.style.top = `${-E}px`;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const ctx = cv.getContext('2d');
      if (!ctx) continue;
      cv._sam = { g, E, th, key, kieu, nho, dpr, ctx, pha: g.pha || null, next: performance.now() + R(200, 2500), dang: null, tia: null, ve: false,
        dem: 0, tTruoc: performance.now(), chieu: Math.random() < 0.5 ? 1 : -1, hat: [], zap: null };
      const chuVi = 2 * (g.w + g.h);
      if (kieu === 'khoi') {
        const n = nho ? 7 : Math.max(12, Math.min(34, Math.round(chuVi / 15)));
        for (let i = 0; i < n; i++) cv._sam.hat.push(lamKhoi(cv._sam, true));
      } else if (kieu === 'bui') {
        const tang = Number(cv.dataset.tang) || 5;
        const n = Math.round((nho ? 10 : Math.max(18, Math.min(46, Math.round(chuVi / 14)))) * (tang >= 6 ? 1.3 : 1));
        for (let i = 0; i < n; i++) { const h = hatBui(cv._sam); h.song = R(0, h.dai); cv._sam.hat.push(h); }
      }
      ds.add(cv);
      if (io) io.observe(cv);
    }
    if (ds.size && !raf) raf = requestAnimationFrame(khung);
  }
  return { gan, chia, dom, veDuong, sang };
})();

function suongVien(box, k, bl, opacity) {
  return `<i class="cd-suong" style="${box(k)};--bl:${bl}px;opacity:${opacity}"><i class="cd-suong-dai" style="padding:${k + 3}px"></i></i>`;
}

// Vài làn khói rời viền bay lên chậm (không nảy)
function buildFxHtml(key, tier, g) {
  const th = FX_THEME[key] || FX_THEME.chung;
  const { w, h, pad, isRound, rad } = g;
  const rIn = isRound ? '50%' : `${rad}px`;
  const rOut = (k) => (isRound ? '50%' : `${Math.max(0, rad + k)}px`);
  const box = (k) => `left:${pad - k}px;top:${pad - k}px;width:${w + 2 * k}px;height:${h + 2 * k}px;border-radius:${rOut(k)}`;
  let ringGrad = th.toi
    ? `conic-gradient(from 0deg, transparent 0%, rgba(${th.c3},.9) 22%, rgba(${th.c1},.9) 40%, transparent 58%, rgba(${th.c3},.85) 76%, rgba(${th.c2},.6) 88%, transparent 100%)`
    : `conic-gradient(from 0deg, transparent 0%, rgba(${th.c1},.9) 24%, rgba(${th.c2},.9) 42%, transparent 60%, rgba(${th.c1},.8) 82%, transparent 100%)`;
  let html = '';
  if (g.pha && g.pha.length > 1) { // nhân vật chính nhiều linh căn: mỗi hệ một cung, dài theo tỉ lệ ô
    const ts = g.pha.map((p) => Math.max(p.w, 0.12));
    const tong = ts.reduce((a, b) => a + b, 0);
    let goc = 0;
    const dung = [];
    g.pha.forEach((p, i) => {
      const dai = (ts[i] / tong) * 100;
      const a0 = i === 0 ? 0.95 : 0.6 + 0.3 * (p.w / g.pha[0].w);
      dung.push(`transparent ${goc.toFixed(1)}%`, `rgba(${p.th.c1},${a0.toFixed(2)}) ${(goc + dai * 0.2).toFixed(1)}%`,
        `rgba(${p.th.c2},${a0.toFixed(2)}) ${(goc + dai * 0.6).toFixed(1)}%`, `transparent ${(goc + dai).toFixed(1)}%`);
      goc += dai;
    });
    ringGrad = `conic-gradient(from 0deg, ${dung.join(', ')})`;
  }

  // Viền màu hệ tu + vòng khí xoay chậm (mọi bậc từ Kết Đan)
  html += `<i class="cd-vien" style="${box(1)}"></i>`;
  html += `<i class="cd-xoay" style="${box(3)};--cd-grad:${ringGrad};--cd-dur:${tier >= 5 ? 8 : 11}s"></i>`;

  if (tier === 3) {
    // Kết Đan (v1.4.0): khói mềm lượn lờ quanh viền theo màu hệ (canvas)
    html += `<canvas class="cd-sam" data-sam="khoi"></canvas>`;
  } else if (tier === 4) {
    // Nguyên Anh: sấm sét bám quanh viền (canvas, mỗi lần đánh một tia mới) + sương mỏng nền
    html += suongVien(box, Math.max(4, Math.round(pad * 0.55)), Math.max(2.5, pad * 0.3).toFixed(1), 0.55);
    html += `<canvas class="cd-sam" data-sam="vien"></canvas>`;
    if (g.laTa) html += `<canvas class="cd-sam" data-sam="khoi"></canvas>`; // nhân vật chính: Nguyên Anh = Kết Đan + sấm sét
  } else if (tier >= 5) {
    // Hóa Thần trở lên (v1.4.0): bụi sáng lấp lánh vờn quanh khung, kiểu hạt theo hệ (canvas)
    html += `<canvas class="cd-sam" data-sam="bui" data-tang="${tier}"></canvas>`;
  }
  return html;
}

// Chưa đóng gói: vòng hiệu ứng chồm ra ngoài ảnh (pad ~16%). Khung chứa ảnh có overflow hidden / clip-path / mask
// (vd popup người) cắt vòng thành cạnh thẳng → gắn vòng lên tổ tiên gần nhất KHÔNG cắt, tọa độ cộng dồn offset.
const _fxCuaAnh = new WeakMap(); // img → lớp vòng (có thể nằm ở tổ tiên, không phải cha trực tiếp)
function _catNoiDung(el) {
  if (!el || !window.getComputedStyle) return false;
  const cs = window.getComputedStyle(el);
  if (!cs) return false;
  const tran = (v) => v && v !== 'visible';
  if (tran(cs.overflowX) || tran(cs.overflowY) || (!cs.overflowX && tran(cs.overflow))) return true;
  if (cs.clipPath && cs.clipPath !== 'none') return true;
  const mk = cs.maskImage || cs.webkitMaskImage;
  if (mk && mk !== 'none') return true;
  return /paint|strict|content/.test(cs.contain || '');
}
// khung cuộn (auto / scroll) thì dừng: leo qua nó thì vòng không chạy theo khi cuộn → giữ cách cũ
function _laKhungCuon(el) {
  const cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
  return Boolean(cs && /auto|scroll/.test(`${cs.overflowX} ${cs.overflowY} ${cs.overflow}`));
}
function _khungKhongCat(host) {
  let el = host;
  for (let i = 0; i < 4 && el && el.parentElement; i++) {
    if (!_catNoiDung(el)) return el;
    if (_laKhungCuon(el) || el.parentElement === document.body) return host;
    el = el.parentElement;
  }
  return el && !_catNoiDung(el) ? el : host;
}
// vòng gắn ở tổ tiên: ảnh bị gỡ / ẩn thì gỡ vòng (ở cha trực tiếp thì đi theo ảnh như cũ)
let _donVongNgoai = 0;
function _henDonVongNgoai() {
  if (_donVongNgoai) return;
  _donVongNgoai = setInterval(() => {
    const ds = document.querySelectorAll('.cd-path-fx[data-cd-ngoai="1"]');
    if (!ds.length) { clearInterval(_donVongNgoai); _donVongNgoai = 0; return; }
    for (const fx of ds) {
      const a = fx._cdAnh;
      if (!a || !a.isConnected || !a.offsetWidth || !a.dataset.cdPath || _fxCuaAnh.get(a) !== fx) fx.remove();
    }
  }, 700);
}
// Khoảng trống nhỏ nhất (px) từ ảnh tới mép khung cắt gần nhất phía trên (vd thẻ người .ppl-card overflow:auto):
// vòng chồm quá khoảng này thì bị cắt thành cạnh thẳng → thu vòng lại cho vừa. Không có khung cắt thì Infinity.
function _khoangTrong(img, khung) {
  let e = khung;
  for (let i = 0; i < 8 && e && e !== document.body && e !== document.documentElement; i++, e = e.parentElement) {
    if (!_catNoiDung(e)) continue;
    const a = img.getBoundingClientRect(), b = e.getBoundingClientRect();
    if (!a.width || !b.width) return Infinity;
    const tl = e.clientLeft || 0, tt = e.clientTop || 0;
    const tiLe = img.offsetWidth ? a.width / img.offsetWidth : 1; // popup đang phóng to dần (transform)
    const trong = Math.min(a.left - b.left - tl, a.top - b.top - tt,
      b.left + tl + (e.clientWidth || b.width) - a.right, b.top + tt + (e.clientHeight || b.height) - a.bottom);
    return trong / (tiLe || 1);
  }
  return Infinity;
}
// vị trí hộp viền của img tính từ mép trong (padding) của khung
function _viTriTrong(img, khung) {
  let x = 0, y = 0, e = img;
  while (e && e !== khung) {
    x += e.offsetLeft || 0; y += e.offsetTop || 0;
    const p = e.offsetParent;
    if (!p) break;
    if (p !== khung) { x += p.clientLeft || 0; y += p.clientTop || 0; }
    e = p;
  }
  return { x, y };
}

function syncPathFx(img, fxKey, realmTier, enablePathFx) {
  const host = img.parentElement;
  const clearFx = () => {
    delete img.dataset.cdPath;
    delete img.dataset.cdRealm;
    const cuMap = _fxCuaAnh.get(img);
    if (cuMap) { cuMap.remove(); _fxCuaAnh.delete(img); }
    if (host && typeof host.querySelector === 'function') {
      const old = host.querySelector(':scope > .cd-path-fx');
      if (old) old.remove();
    }
  };
  const key = fxKeyOf(fxKey);
  if (!enablePathFx || !key || !(realmTier >= 3)) {
    clearFx();
    return;
  }
  const tier = Math.min(6, Math.floor(realmTier));
  img.dataset.cdPath = key;
  img.dataset.cdRealm = String(tier);
  if (!host || typeof host.querySelectorAll !== 'function') return;
  if (host.querySelectorAll('img:not([data-cd-fx-ignore="1"])').length !== 1) return;

  const w = img.offsetWidth || 0;
  const h = img.offsetHeight || 0;
  if (Math.min(w, h) < 24) {
    clearFx();
    img.dataset.cdPath = key;
    img.dataset.cdRealm = String(tier);
    return;
  }
  injectFxStyle();
  const khung = _khungKhongCat(host);
  const cs = window.getComputedStyle ? window.getComputedStyle(khung) : null;
  if (cs && cs.position === 'static') khung.style.position = 'relative';
  const imgCs = window.getComputedStyle ? window.getComputedStyle(img) : null;
  const rawRad = imgCs ? String(imgCs.borderTopLeftRadius || imgCs.borderRadius || '').trim() : '';
  const side = Math.min(w, h);
  const radPx = rawRad.includes('%') ? (parseFloat(rawRad) || 0) / 100 * side : (parseFloat(rawRad) || 0);
  const isRound = Math.abs(w - h) <= 2 && radPx >= side * 0.42;
  const rad = isRound ? side / 2 : Math.min(radPx, side / 2);
  let pad = Math.max(7, Math.round(side * 0.16));
  const trong = _khoangTrong(img, khung);
  if (trong < pad) pad = Math.max(3, Math.floor(trong) - 1); // vòng ôm sát ảnh, vẫn tròn

  let fx = _fxCuaAnh.get(img);
  if (fx && (!fx.isConnected || fx.parentElement !== khung)) { fx.remove(); fx = null; }
  if (!fx && khung === host) fx = host.querySelector(':scope > .cd-path-fx');
  if (khung !== host) { const cu = host.querySelector(':scope > .cd-path-fx'); if (cu && cu !== fx) cu.remove(); }
  if (!fx) {
    fx = document.createElement('span');
    fx.className = 'cd-path-fx';
    khung.appendChild(fx);
  }
  _fxCuaAnh.set(img, fx);
  fx._cdAnh = img;
  if (khung !== host) { fx.dataset.cdNgoai = '1'; _henDonVongNgoai(); } else delete fx.dataset.cdNgoai;
  const vt = khung === host ? { x: img.offsetLeft || 0, y: img.offsetTop || 0 } : _viTriTrong(img, khung);
  fx.style.left = `${vt.x - pad}px`;
  fx.style.top = `${vt.y - pad}px`;
  fx.style.width = `${w + pad * 2}px`;
  fx.style.height = `${h + pad * 2}px`;
  const th = FX_THEME[key] || FX_THEME.chung;
  fx.style.setProperty('--c1', th.c1);
  fx.style.setProperty('--c2', th.c2);
  fx.style.setProperty('--c3', th.c3);
  fx.style.setProperty('--m1', th.toi ? th.c3 : th.c1);
  fx.style.setProperty('--m2', th.toi ? th.c1 : th.c2);
  fx.classList.toggle('cd-toi', Boolean(th.toi));

  const sig = `${key}|${tier}|${isRound ? 'o' : 'v'}|${w}x${h}|${Math.round(rad)}|${pad}`;
  if (fx.dataset.cdSig !== sig) {
    fx.dataset.cdSig = sig;
    fx.dataset.cdPath = key;
    fx.dataset.cdRealm = String(tier);
    fx.dataset.cdShape = isRound ? 'round' : 'square';
    fx.innerHTML = buildFxHtml(key, tier, { w, h, pad, isRound, rad });
    SamSet.gan(fx, key, { w, h, pad, isRound, rad });
  }
}

// ===================== v1.8.0: HIỆU ỨNG CẢNH GIỚI CỦA NHÂN VẬT CHÍNH =====================
// Cảnh giới đọc từ save: run.nhanVat.canhGioi (3 Kết Đan, 4 Nguyên Anh, 5 Hóa Thần); chỉ chia theo đại cảnh giới như NPC
// (sơ kỳ hay hậu kỳ như nhau, người dùng chốt). Hệ tu: run.nhanVat.kieuTuSi (game chốt ở mốc đường tu / công pháp chính),
// pháp tu / tán tu thì theo hệ linh căn. Không đổi luật: chỉ vẽ.
const KIEU_TU_FX = { kiem: 'kiem', ma: 'ma', tang: 'phat', the_tu: 'the', ngu_thu: 'ngu_thu', khoi_loi: 'khoi_loi', thi_hon: 'thi' };
const HE_LINH_CAN_FX = { hoa: 'hoa', loi: 'loi', bang: 'bang', thuy: 'am', moc: 'tran', kim: 'khi', tho: 'the', phong: 'ngu_thu', am: 'quy' };
function heFxNhanVat(nv) {
  if (!nv) return 'chung';
  const k = String(nv.kieuTuSi || '');
  if (KIEU_TU_FX[k]) return KIEU_TU_FX[k];
  if (!k && nv.path === 'ta') return 'ma'; // save cũ thiếu kieuTuSi: game suy từ path
  const he = nv.linhCan && Array.isArray(nv.linhCan.he) ? nv.linhCan.he : [];
  for (const h of he) if (HE_LINH_CAN_FX[h]) return HE_LINH_CAN_FX[h];
  return 'chung';
}

// Màu theo linh căn (người dùng chốt): đếm hệ của ô kinh mạch đã thông trong vùng đan điền (vùng 0 của khuôn,
// core['character/kinh_mach'].khuonCua). Hệ nhiều ô nhất là màu chính; hệ ít hơn vẫn có nhưng ít hạt và nhạt hơn. Vô sắc bỏ qua.
const HE_FX_KEY = { kim: 'he_kim', moc: 'he_moc', thuy: 'he_thuy', hoa: 'hoa', tho: 'he_tho', loi: 'loi', bang: 'bang', phong: 'he_phong', am: 'he_am' };
Object.assign(FX_THEME, {
  he_kim:   { c1: '78,94,122',   c2: '203,213,225', c3: '234,179,8' }, // thép xám đậm cho nổi trên giấy, lóe vàng kim
  he_moc:   { c1: '58,135,60',   c2: '163,214,130', c3: '236,252,203' },
  he_thuy:  { c1: '37,99,175',   c2: '125,180,230', c3: '224,242,254' },
  he_tho:   { c1: '161,110,30',  c2: '222,184,100', c3: '254,243,199' },
  he_phong: { c1: '22,140,110',  c2: '153,222,196', c3: '240,253,250' },
  he_am:    { c1: '76,52,130',   c2: '150,120,200', c3: '14,10,30',   toi: true },
});
function phaMauLinhCan(nv, core, content) {
  if (nv && nv.path === 'ta') return [{ he: 'ta', n: 1, key: 'ma', th: FX_THEME.ma, w: 1 }]; // tà tu: đỏ đen như máu (người dùng chốt)
  const km = nv && nv.kinhMach;
  const dem = {};
  if (km && Array.isArray(km.mau)) {
    let vung = null;
    try {
      const k = core && core['character/kinh_mach'] && core['character/kinh_mach'].khuonCua(content, nv);
      if (k && Array.isArray(k.vung)) vung = k.vung;
    } catch (_) {}
    km.mau.forEach((h, i) => {
      if (!HE_FX_KEY[h]) return;
      if (vung && vung[i] !== 0) return;
      if (Array.isArray(km.trangThai) && km.trangThai[i] && km.trangThai[i] !== 'thong') return;
      dem[h] = (dem[h] || 0) + 1;
    });
  }
  const thuTu = nv && nv.linhCan && Array.isArray(nv.linhCan.he) ? nv.linhCan.he : [];
  if (!Object.keys(dem).length) for (const h of thuTu) if (HE_FX_KEY[h]) dem[h] = 1; // chưa đọc được ô: theo linh căn
  const viTri = (h) => { const i = thuTu.indexOf(h); return i < 0 ? 99 : i; };
  const ds = Object.entries(dem).sort((a, b) => b[1] - a[1] || viTri(a[0]) - viTri(b[0]));
  const tong = ds.reduce((t, [, n]) => t + n, 0) || 1;
  return ds.map(([he, n]) => ({ he, n, key: HE_FX_KEY[he], th: FX_THEME[HE_FX_KEY[he]], w: n / tong }));
}
// Chọn một thành phần màu theo tỉ lệ ô (hệ ít vẫn có tối thiểu ~15% hạt); nhat < 1: hệ phụ vẽ nhạt hơn
function chonPha(pha, thChinh) {
  if (!pha || pha.length < 2) return { th: thChinh, nhat: 1 };
  const ts = pha.map((p) => Math.max(p.w, 0.15));
  let r = Math.random() * ts.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < ts.length - 1 && r > ts[i]) { r -= ts[i]; i++; }
  return { th: pha[i].th, nhat: i === 0 ? 1 : 0.5 + 0.4 * (pha[i].w / pha[0].w) };
}
const kyPha = (pha) => (pha && pha.length > 1 ? pha.map((p) => p.he + p.n).join('') : '');

// Avatar tròn .luot-anh[data-ma="ta"]: .luot-vong cắt tràn (overflow:hidden) nên lớp viền nằm ở .luot-anh, đè đúng hộp .luot-vong.
function ganVienAvatarTa(host, vong, key, tier, pha) {
  const cu = host.querySelector(':scope > .cd-path-fx.hdg-fx-ta');
  const w = vong ? vong.offsetWidth || 0 : 0;
  const h = vong ? vong.offsetHeight || 0 : 0;
  if (!key || !(tier >= 3) || Math.min(w, h) < 24) { if (cu) cu.remove(); return; }
  injectFxStyle();
  const side = Math.min(w, h);
  const isRound = Math.abs(w - h) <= 2;
  const rad = side / 2;
  const pad = Math.max(7, Math.round(side * 0.16));
  const left = (vong.offsetLeft || 0) - pad;
  const top = (vong.offsetTop || 0) - pad;
  const sig = `${key}|${tier}|${kyPha(pha)}|${w}x${h}|${left},${top}`;
  if (cu && cu.dataset.cdSig === sig) return;
  const fx = cu || document.createElement('span');
  fx.className = 'cd-path-fx hdg-fx-ta';
  fx.style.left = `${left}px`;
  fx.style.top = `${top}px`;
  fx.style.width = `${w + pad * 2}px`;
  fx.style.height = `${h + pad * 2}px`;
  const th = FX_THEME[key] || FX_THEME.chung;
  fx.style.setProperty('--c1', th.c1);
  fx.style.setProperty('--c2', th.c2);
  fx.style.setProperty('--c3', th.c3);
  fx.style.setProperty('--m1', th.toi ? th.c3 : th.c1);
  fx.style.setProperty('--m2', th.toi ? th.c1 : th.c2);
  fx.classList.toggle('cd-toi', Boolean(th.toi));
  fx.dataset.cdSig = sig;
  const phaGon = pha && pha.length > 1 ? pha : null;
  fx.innerHTML = buildFxHtml(key, tier, { w, h, pad, isRound, rad, pha: phaGon, laTa: true });
  if (!cu) host.appendChild(fx);
  SamSet.gan(fx, key, { w, h, pad, isRound, rad, pha: phaGon, khongChop: true });
}

// Hào quang sau lưng nhân vật chính trên sân. Lớp riêng <span class="hdg-hao-quang"> là con ĐẦU của .san-anh,
// position:absolute, không z-index: ảnh .chan-dung có mask-image (+ lật scaleX) nên vẽ ở lớp "đã định vị" theo thứ tự cây
// → hào quang nằm sau ảnh. Không đụng z-index / position của ảnh sân, không vẽ khung viền.
// Kết Đan: khói bốc quanh thân; Nguyên Anh: sét đánh tỏa ra sau lưng + khói mỏng; Hóa Thần+: bụi sáng bốc lên / bay vòng.
const HaoQuang = (() => {
  const giam = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ds = new Set();
  const thay = new WeakMap();
  let raf = 0;
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((es) => { for (const e of es) thay.set(e.target, e.isIntersecting); }, { rootMargin: '40px' })
    : null;
  const R = (a, b) => a + Math.random() * (b - a);
  const sprQ = new Map();
  function quang(rgb) { // quầng mềm 128 px vẽ sẵn, vẽ lại bằng drawImage cho nhẹ
    if (sprQ.has(rgb)) return sprQ.get(rgb);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},.6)`);
    gr.addColorStop(0.45, `rgba(${rgb},.26)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    sprQ.set(rgb, c);
    return c;
  }
  const elip = (st, a, k) => [st.cx + Math.cos(a) * st.rx * k, st.cy + Math.sin(a) * st.ry * k];
  function lamKhoi(st, dau) { // làn khói sinh quanh thân (nửa trên + hai bên), bốc lên rồi tan; Hóa Thần: sinh dưới chân
    let a = R(-Math.PI * 1.1, Math.PI * 0.1);
    let [x, y] = elip(st, a, st.vong ? R(0.95, 1.2) : R(0.6, 1));
    let dai = R(2.6, 4.6);
    if (st.tier >= 5) {
      x = st.cx + R(-1, 1) * st.rx * 0.95;
      y = st.cy + st.ry * R(1.05, 1.3);
      a = -Math.PI / 2 + (x - st.cx) / st.rx * 0.6; // tỏa nhẹ ra hai bên khi bốc lên
      dai = R(3.2, 5.2);
    }
    const p = chonPha(st.pha, st.th);
    return { x, y, vx: Math.cos(a) * R(3, 9) * st.s, vy: -R(9, 20) * st.s, r: st.rx * R(0.38, 0.62), song: dau ? R(0, dai) : 0, dai,
      lech: R(0, 6.28), mau: Math.random() < 0.65 ? (p.th.toi ? p.th.c3 : p.th.c1) : p.th.c2, nhat: p.nhat };
  }
  function veKhoi(st, ctx, dt, now) {
    for (let i = 0; i < st.khoi.length; i++) {
      const h = st.khoi[i];
      h.song += dt;
      if (h.song >= h.dai) { st.khoi[i] = lamKhoi(st, false); continue; }
      const tu = h.song / h.dai;
      h.x += (h.vx + Math.sin(now / 800 + h.lech) * 4 * st.s) * dt;
      h.y += h.vy * dt;
      const r = h.r * (0.7 + tu * 0.9);
      ctx.globalAlpha = Math.min(1, Math.sin(Math.PI * tu) * (st.th.toi ? 0.95 : 0.8) * st.doDam * h.nhat);
      const spr = SamSet.dom(h.mau, 'khoi');
      ctx.drawImage(spr, h.x - r, h.y - r, r * 2, r * 2);
      // đốm thứ hai lệch theo hướng bay cho thành làn, không thành chấm tròn
      ctx.drawImage(spr, h.x - h.vx * 0.25 - r * 0.8, h.y - h.vy * 0.25 - r * 0.8, r * 1.6, r * 1.6);
    }
    ctx.globalAlpha = 1;
  }
  function hatBui(st, dau) { // 1/3 hạt bay vòng quanh thân, còn lại bốc lên (băng thì rơi, hỏa bốc nhanh)
    const ben = Math.random() < 0.5 ? -1 : 1; // hạt bốc lên sinh ở hai bên thân, ít bị ảnh che
    const h = { quay: Math.random() < 0.4, t: R(0, 6.28), v: R(0.35, 0.8) * (Math.random() < 0.5 ? 1 : -1), k: R(0.95, 1.35),
      x: st.cx + ben * st.rx * R(0.55, 1.4), y: st.cy + st.ry * R(-0.2, 0.95), vx: ben * R(0, 4) * st.s, vy: -R(8, 20) * st.s,
      sz: R(0.5, 1.2) * st.s, ph: R(0, 6.28), f: R(1.4, 3.4), mau: Math.random() < 0.6 ? st.th.c2 : st.th.c3,
      song: 0, dai: R(2, 4), px: null, py: null };
    const p = chonPha(st.pha, st.th);
    h.c1 = p.th.c1; h.nhat = p.nhat;
    if (p.th !== st.th) h.mau = Math.random() < 0.6 ? p.th.c2 : p.th.c3;
    if (st.key === 'hoa') h.vy *= 1.5;
    if (st.key === 'bang') { h.vy = R(3, 8) * st.s; h.y = st.cy - st.ry * R(0.6, 1.3); }
    if (st.key === 'kiem') h.v *= 2.2;
    if (dau) h.song = R(0, h.dai);
    return h;
  }
  function veBui(st, ctx, dt, now) {
    const toi = Boolean(st.th.toi);
    for (let i = 0; i < st.hat.length; i++) {
      let h = st.hat[i];
      let x, y, mo = 1;
      if (h.quay) {
        h.t += h.v * dt;
        [x, y] = elip(st, h.t, h.k + Math.sin(now / 900 + h.ph) * 0.05);
      } else {
        h.song += dt;
        if (h.song >= h.dai) { h = st.hat[i] = hatBui(st, false); }
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        x = h.x; y = h.y;
        mo = Math.sin(Math.PI * (h.song / h.dai));
      }
      const a = mo * 0.8 * Math.min(1, st.doDam) * h.nhat; // sáng đều, không chớp
      if (st.key === 'kiem' && h.quay && h.px !== null) { // kiếm tu: vệt sáng lướt
        ctx.strokeStyle = `rgba(${h.mau},${(a * 0.5).toFixed(3)})`;
        ctx.lineWidth = h.sz * 0.8;
        ctx.beginPath(); ctx.moveTo(h.px, h.py); ctx.lineTo(x, y); ctx.stroke();
      }
      h.px = x; h.py = y;
      const q = h.sz * 6;
      ctx.globalAlpha = a * 0.5;
      ctx.drawImage(SamSet.dom(h.mau, 'sang'), x - q / 2, y - q / 2, q, q); // quầng màu sáng của hệ
      ctx.globalAlpha = a;
      ctx.fillStyle = `rgb(${h.c1})`; // lõi màu chính của hệ cho nổi trên nền giấy sáng
      ctx.beginPath(); ctx.arc(x, y, h.sz * 0.75, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = toi ? `rgb(${st.th.c3})` : '#fff';
      ctx.beginPath(); ctx.arc(x, y, h.sz * 0.35, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Luồng khí xoắn quanh người: mỗi luồng chạy theo đường xoắn ốc từ chân lên đầu, trục nghiêng (chạy xéo) khác nhau.
  // Nửa vòng sau lưng vẽ ở lớp sau ảnh, nửa vòng trước người vẽ ở lớp trước ảnh (mờ hơn, tan ở vùng mặt) → đan xen quanh người.
  // Mọi bậc là dải khí mềm; Hóa Thần thì luồng khởi từ dưới chân.
  function lamDong(st, dau) {
    const p = chonPha(st.pha, st.th);
    const d = { goc: R(0, 6.28), w: R(1.5, 2.2) * (Math.random() < 0.5 ? 1 : -1), k: R(0.8, 1.1), xeo: R(-0.45, 0.45),
      y0: st.cy + st.ry * (st.tier >= 5 ? R(1.05, 1.25) : R(0.6, 1.0)), v: st.ry * R(0.3, 0.45), tg: 0, duoi: R(0.9, 1.4), th: p.th, nhat: p.nhat };
    d.dai = (d.y0 - (st.cy - st.ry * 1.25)) / d.v;
    if (st.vong) { // khung avatar: vành khí nghiêng bay quanh vòng, mỗi vành một độ nghiêng
      d.vong = true; d.k = R(1.08, 1.3); d.nghieng = R(-0.9, 0.9); d.det = R(0.25, 0.45);
      d.dai = R(3.5, 6); d.duoi = R(0.8, 1.2);
    }
    if (dau) d.tg = R(0, d.dai);
    return d;
  }
  // vị trí luồng ở thời điểm t (giây kể từ lúc sinh): [x, y, trước người?]
  function viTriDong(st, d, t) {
    if (d.vong) {
      const g = d.goc + d.w * t;
      const ex = Math.cos(g) * st.rx * d.k, ey = Math.sin(g) * st.rx * d.k * d.det;
      const c = Math.cos(d.nghieng), sn = Math.sin(d.nghieng);
      return [st.cx + ex * c - ey * sn, st.cy + ex * sn + ey * c, Math.sin(g) > 0];
    }
    const y = d.y0 - d.v * t;
    const g = d.goc + d.w * t;
    const x = st.cx + Math.cos(g) * st.rx * d.k + (y - st.cy) * d.xeo;
    return [x, y, Math.sin(g) > 0];
  }
  function veDong(st, now, dt) {
    const ctxS = st.ctx, ctxT = st.ctx2;
    const toi = Boolean(st.th.toi);
    const dauX = st.cx, dauY = st.vong ? st.cy - st.rx * 0.15 : st.cy - st.ry * 0.83, dauR = st.rx * 0.55; // vùng mặt: lớp trước tan dần ở đây
    for (let i = 0; i < st.dong.length; i++) {
      let d = st.dong[i];
      d.tg += dt;
      if (d.tg > d.dai) { d = st.dong[i] = lamDong(st, false); }
      const vao = Math.min(1, d.tg / 0.6, (d.dai - d.tg) / 0.6); // hiện dần lúc sinh, tan dần lúc hết
      if (vao <= 0) continue;
      const N = 22;
      let truoc = null;
      for (let j = 0; j <= N; j++) {
        const t = d.tg - d.duoi * (1 - j / N);
        if (t < 0) { truoc = null; continue; }
        const [x, y, mat] = viTriDong(st, d, t);
        if (truoc) {
          const k = j / N; // 0 đuôi → 1 đầu
          let a = vao * Math.pow(k, 0.7) * d.nhat;
          let ctx = ctxS;
          if (mat) {
            if (!ctxT) { truoc = [x, y]; continue; }
            ctx = ctxT;
            const kc = Math.hypot(x - dauX, (y - dauY) * 0.8) / dauR;
            a *= 0.6 * Math.max(0, Math.min(1, (kc - 0.7) / 0.6)); // không che mặt
          }
          if (a > 0.01) {
            let x0 = truoc[0], y0 = truoc[1], x1 = x, y1 = y;
            const c1 = toi ? d.th.c1 : d.th.c1, c2 = toi ? d.th.c3 : d.th.c2;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
            // dải khí mềm: nét rộng nhạt + nét giữa + chỉ sáng (mọi bậc)
            ctx.strokeStyle = `rgba(${c1},${(a * 0.3).toFixed(3)})`; ctx.lineWidth = st.rx * 0.22 * (0.5 + k * 0.5); ctx.stroke();
            ctx.strokeStyle = `rgba(${c1},${(a * 0.6).toFixed(3)})`; ctx.lineWidth = st.rx * 0.07; ctx.stroke();
            ctx.strokeStyle = `rgba(${c2},${(a * 0.6).toFixed(3)})`; ctx.lineWidth = st.rx * 0.025; ctx.stroke();
          }
        }
        truoc = [x, y];
      }
    }
  }
  function tiaSet(st) { // tia sét từ mép thân (nửa trên) tỏa ra ngoài, hơi chếch lên; gốc sát mép để không bị ảnh che hết
    const a = R(-Math.PI * 0.95, -Math.PI * 0.05);
    const [x0, y0] = elip(st, a, st.vong ? R(1, 1.1) : R(0.8, 1));
    const L = st.rx * R(0.9, 1.5);
    const g = a + R(-0.35, 0.35);
    const than = SamSet.chia([[x0, y0], [x0 + Math.cos(g) * L, y0 + Math.sin(g) * L - L * 0.2]], L * 0.22, 4);
    const nhanh = [];
    const soNhanh = Math.random() < 0.5 ? 1 : 2;
    for (let i = 0; i < soNhanh; i++) {
      const [x, y] = than[Math.floor(R(0.25, 0.7) * (than.length - 1))];
      const gn = g + R(-0.9, 0.9), Ln = L * R(0.3, 0.5);
      nhanh.push(SamSet.chia([[x, y], [x + Math.cos(gn) * Ln, y + Math.sin(gn) * Ln]], Ln * 0.25, 3));
    }
    const p = chonPha(st.pha, st.th); // tia của hệ phụ thưa hơn và mảnh hơn
    return { than, nhanh, th: p.th, lw: Math.max(1.4, Math.min(2.6, st.rx / 28)) * (p.nhat < 1 ? 0.8 : 1) };
  }
  function ve(st, cv, now, dt) {
    const ctx = st.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    if (st.ctx2) {
      st.ctx2.setTransform(1, 0, 0, 1, 0, 0);
      st.ctx2.clearRect(0, 0, st.cv2.width, st.cv2.height);
      st.ctx2.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    }
    // Nguyên Anh: tạo tia trước khi tính độ sáng để tia hiện ngay khung đầu; sét đánh thì quầng sau lưng hắt sáng theo
    if (st.tier === 4 && !giam && !st.dang && now >= st.next) {
      st.dang = { ...tiaSet(st), t0: now, chop: Math.random() < 0.5 ? 2 : 1 };
      st.next = now + R(900, 2600) / st.heSo;
    }
    const aSet = st.dang ? SamSet.sang(now - st.dang.t0, st.dang.chop) : 0;
    ctx.globalAlpha = Math.min(1, (0.62 + 0.12 * Math.sin(now / 1400)) * st.doDam + Math.max(0, aSet) * 0.3);
    // tâm quầng ở ngang vai / đầu, tỏa rộng hơn thân để phần lộ ra ngoài ảnh đủ thấy
    if (st.vong) ctx.drawImage(quang(st.th.c1), st.cx - st.rx * 1.9, st.cy - st.ry * 1.9, st.rx * 3.8, st.ry * 3.8);
    else ctx.drawImage(quang(st.th.c1), st.cx - st.rx * 1.9, st.cy - st.ry * 0.4 - st.ry * 1.45, st.rx * 3.8, st.ry * 2.9);
    if (st.pha && st.pha.length > 1) { // quầng hệ phụ nhỏ hơn, lệch hai bên vai, đậm theo tỉ lệ ô
      const qa = (0.62 + 0.12 * Math.sin(now / 1400 + 1.7)) * st.doDam;
      st.pha.slice(1, 3).forEach((p, i) => {
        const ben = i === 0 ? 1 : -1;
        ctx.globalAlpha = Math.min(1, qa * (0.25 + 0.35 * (p.w / st.pha[0].w)));
        ctx.drawImage(quang(p.th.c1), st.cx + ben * st.rx * 0.55 - st.rx * 1.2, st.cy - (st.vong ? 0 : st.ry * 0.95) - st.ry * 1.0, st.rx * 2.4, st.ry * 2.0);
      });
    }
    ctx.globalAlpha = 1;
    if (st.vong) {
      const cv = st.ctx2 || ctx;
      const ds = st.pha || [{ th: st.th, w: 1 }];
      let g0 = -Math.PI / 2 + (giam ? 0 : now / 4000);
      cv.lineCap = 'butt';
      for (const p of ds) {
        const span = Math.PI * 2 * p.w;
        cv.strokeStyle = `rgba(${p.th.c1},.35)`; cv.lineWidth = 5;
        cv.beginPath(); cv.arc(st.cx, st.cy, st.rx - 1, g0, g0 + span); cv.stroke();
        cv.strokeStyle = `rgba(${p.th.c1},.95)`; cv.lineWidth = 2.2;
        cv.beginPath(); cv.arc(st.cx, st.cy, st.rx - 1, g0, g0 + span); cv.stroke();
        g0 += span;
      }
    }
    if (giam) return; // máy bật giảm chuyển động: chỉ quầng tĩnh
    if (st.dong.length) { ctx.lineCap = 'round'; if (st.ctx2) st.ctx2.lineCap = 'round'; veDong(st, now, dt); }
    if (st.khoi.length) veKhoi(st, ctx, dt, now);
    if (st.hat.length) veBui(st, ctx, dt, now);
    if (st.tier === 4) {
      if (st.dang) {
        if (aSet <= 0) st.dang = null;
        else {
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          SamSet.veDuong(ctx, st.dang.than, st.dang.lw, aSet, st.dang.th);
          for (const nh of st.dang.nhanh) SamSet.veDuong(ctx, nh, st.dang.lw * 0.55, aSet * 0.8, st.dang.th);
          ctx.shadowBlur = 0;
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    }
  }
  function khung(now) {
    raf = 0;
    let chay = 0;
    for (const cv of ds) {
      if (!cv.isConnected) { ds.delete(cv); if (io) io.unobserve(cv); continue; }
      if (io && thay.get(cv) === false) continue;
      if (++chay > 12) break; // sân + khung avatar
      const st = cv._hq;
      if ((st.dem++ & 1) === 1) continue; // ~30 khung / giây, đỡ tốn pin điện thoại
      const dt = Math.min(0.1, (now - st.tTruoc) / 1000);
      st.tTruoc = now;
      ve(st, cv, now, dt);
    }
    if (ds.size) raf = requestAnimationFrame(khung);
  }
  // geo: W, H (cỡ lớp), cx, cy, rx, ry (elip thân người trong lớp)
  function gan(wrap, key, tier, geo, pha, truoc) {
    wrap.textContent = '';
    if (truoc) truoc.textContent = '';
    const th = FX_THEME[key] || FX_THEME.chung;
    const cv = document.createElement('canvas');
    wrap.appendChild(cv);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    cv.width = Math.round(geo.W * dpr);
    cv.height = Math.round(geo.H * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const heSo = 1; // mật độ chuẩn (không chia tiểu kỳ)
    const st = { ...geo, th, key, tier, dpr, ctx, heSo, doDam: 1, pha: pha && pha.length > 1 ? pha : null, s: Math.max(0.7, Math.min(1.8, geo.rx / 60)),
      khoi: [], hat: [], dong: [], ctx2: null, cv2: null, dang: null, next: performance.now() + R(300, 1500), dem: 0, tTruoc: performance.now() };
    cv._hq = st;
    if (truoc) { // lớp trước ảnh, cùng cỡ
      const cv2 = document.createElement('canvas');
      truoc.appendChild(cv2);
      cv2.width = cv.width;
      cv2.height = cv.height;
      st.cv2 = cv2;
      st.ctx2 = cv2.getContext('2d');
    }
    if (!giam) {
      const nDong = st.vong ? 3 : 6;
      for (let i = 0; i < nDong; i++) st.dong.push(lamDong(st, true));
      const nKhoi = Math.round((tier >= 5 ? 22 : 20) * heSo * (st.vong ? 0.5 : 1)); // Nguyên Anh = Kết Đan + sấm sét
      for (let i = 0; i < nKhoi; i++) st.khoi.push(lamKhoi(st, true));
      const nHat = tier >= 5 ? Math.round(46 * heSo * (tier >= 6 ? 1.3 : 1) * (st.vong ? 0.45 : 1)) : 0;
      for (let i = 0; i < nHat; i++) st.hat.push(hatBui(st, true));
    }
    if (giam || typeof requestAnimationFrame !== 'function') { ve(st, cv, performance.now(), 0); return; }
    ds.add(cv);
    if (io) io.observe(cv);
    if (!raf) raf = requestAnimationFrame(khung);
  }
  return { gan };
})();

function ganHaoQuangTa(img, key, tier, pha) {
  const sanAnh = img && img.parentElement;
  if (!sanAnh) return;
  const cu = sanAnh.querySelector(':scope > .hdg-hao-quang');
  const cuTruoc = sanAnh.querySelector(':scope > .hdg-hq-truoc');
  const iw = img.offsetWidth || 0;
  const ih = img.offsetHeight || 0;
  if (!key || !(tier >= 3) || Math.min(iw, ih) < 40) { if (cu) cu.remove(); if (cuTruoc) cuTruoc.remove(); return; }
  injectFxStyle();
  const W = Math.round(iw * 1.8);
  const H = Math.round(ih * 1.3);
  const left = Math.round((img.offsetLeft || 0) + iw / 2 - W / 2);
  const top = Math.round((img.offsetTop || 0) + ih - H);
  const sig = `${key}|${tier}|${kyPha(pha)}|${W}x${H}|${left},${top}`;
  const wrap = cu || document.createElement('span');
  if (sanAnh.firstChild !== wrap) sanAnh.insertBefore(wrap, sanAnh.firstChild); // phải đứng trước ảnh để nằm sau ảnh
  // lớp trước: đứng sau ảnh trong cây → vẽ đè lên ảnh (đoạn luồng khí vòng qua trước người); game thay ảnh mới thì kéo lại về cuối
  const truoc = cuTruoc || document.createElement('span');
  if (sanAnh.lastChild !== truoc) sanAnh.appendChild(truoc);
  if (cu && cuTruoc && cu.dataset.hqSig === sig) return;
  wrap.className = 'hdg-hao-quang';
  truoc.className = 'hdg-hq-truoc';
  wrap.dataset.hqSig = sig;
  for (const el of [wrap, truoc]) {
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.width = `${W}px`;
    el.style.height = `${H}px`;
  }
  HaoQuang.gan(wrap, key, tier, { W, H, cx: W / 2, cy: H - ih * 0.55, rx: iw * 0.4, ry: ih * 0.42 }, pha, truoc);
}
// Khung avatar tròn nhân vật chính kiểu mới: cùng bộ vẽ HaoQuang với sân (quầng, khói, vành khí, sét, sao li ti).
// Lớp sau là con đầu của .luot-anh (nằm sau vòng ảnh), lớp trước là con cuối (viền màu hệ + nửa vành khí đi qua trước).
function ganVongAvatarTa(host, vong, key, tier, pha) {
  if (!host) return;
  const cuVien = host.querySelector(':scope > .cd-path-fx.hdg-fx-ta');
  if (cuVien) cuVien.remove(); // bỏ viền kiểu cũ
  const cu = host.querySelector(':scope > .hdg-vong-sau');
  const cuTruoc = host.querySelector(':scope > .hdg-vong-truoc');
  const d = vong ? Math.min(vong.offsetWidth || 0, vong.offsetHeight || 0) : 0;
  if (!key || !(tier >= 3) || d < 24) { if (cu) cu.remove(); if (cuTruoc) cuTruoc.remove(); return; }
  injectFxStyle();
  const W = Math.round(d * 2.2);
  const H = Math.round(d * 2.5);
  const r = d / 2;
  const cx = W / 2, cy = H - W / 2; // chừa chỗ phía trên cho khói bốc
  const left = Math.round((vong.offsetLeft || 0) + r - cx);
  const top = Math.round((vong.offsetTop || 0) + r - cy);
  const sig = `${key}|${tier}|${kyPha(pha)}|${d}|${left},${top}`;
  const sau = cu || document.createElement('span');
  if (host.firstChild !== sau) host.insertBefore(sau, host.firstChild);
  const truoc = cuTruoc || document.createElement('span');
  if (host.lastChild !== truoc) host.appendChild(truoc);
  if (cu && cuTruoc && cu.dataset.hqSig === sig) return;
  sau.className = 'hdg-vong-sau';
  truoc.className = 'hdg-vong-truoc';
  sau.dataset.hqSig = sig;
  for (const el of [sau, truoc]) {
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.width = `${W}px`;
    el.style.height = `${H}px`;
  }
  HaoQuang.gan(sau, key, tier, { W, H, cx, cy, rx: r, ry: r, vong: true }, pha, truoc);
}
export { FX_THEME, SCHOOL_FX, CLS_FX, fxKeyOf, sectSchoolOf, injectFxStyle, syncPathFx, heFxNhanVat, phaMauLinhCan, ganVienAvatarTa, ganVongAvatarTa, ganHaoQuangTa };
