// Doi chan dung dang hien trong tran (cua game hay cua mod khac) thanh nhan vat pixel.
import { napAnh } from './canh.js';
import { NHAN_VAT, THU } from './nhan_vat.js';
import { HAI, maCua } from './nhan_vat_chinh.js';
import { tenQuai } from './quai.js';

const muaDich = (u) => { const k = /^enemy_body\/(.+)$/.exec(tenQuai(u))?.[1]; return k && 'q_' + k in NHAN_VAT ? 'q_' + k : ''; };
const laThu = (u) => { const m = /^(enemy|pet)_body\/(.+)$/.exec(tenQuai(u)); return m && (m[1] === 'pet' || THU.has(m[2]) || THU.has(m[2].replace(/_m\d+$/, ''))) ? 1 : 0; };

const KHO = new Map();
const giu = (k, f) => { if (!KHO.has(k)) { const p = f(); KHO.set(k, p); p.catch(() => KHO.delete(k)); if (KHO.size > 40) KHO.delete(KHO.keys().next().value); } return KHO.get(k); };
async function taiAnh(u) {
  const r = await fetch(u, { mode: 'cors' }).catch(() => fetch(u, { mode: 'cors', cache: 'reload' }));
  if (!r.ok) throw new Error(`anh ${r.status}`);
  return createImageBitmap(await r.blob());
}

export function huongChuanAnh(ten) {
  const key = String(ten ?? '');
  return /^enemy_body\//.test(key) || key in HAI ? -1 : 1;
}

function gomMau(px, n) { // gom ve n mau, giu chat pixel
  const ds = []; for (let i = 0; i < px.length; i += 4) if (px[i + 3]) ds.push(i);
  if (!ds.length) return;
  const sang = (i) => px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11, xep = [...ds].sort((a, b) => sang(a) - sang(b));
  const t = Array.from({ length: n }, (_, k) => { const i = xep[Math.floor((k + 0.5) / n * xep.length)]; return [px[i], px[i + 1], px[i + 2]]; });
  const gan = new Uint8Array(ds.length);
  for (let v = 0; v < 6; v++) {
    const s = t.map(() => [0, 0, 0, 0]);
    ds.forEach((i, j) => { let b = 1e9, q = 0; for (let k = 0; k < n; k++) { const x = px[i] - t[k][0], y = px[i + 1] - t[k][1], z = px[i + 2] - t[k][2], d = x * x + y * y + z * z; if (d < b) { b = d; q = k; } } gan[j] = q; const o = s[q]; o[0] += px[i]; o[1] += px[i + 1]; o[2] += px[i + 2]; o[3]++; });
    s.forEach((o, k) => { if (o[3]) t[k] = [o[0] / o[3], o[1] / o[3], o[2] / o[3]]; });
  }
  ds.forEach((i, j) => { const c = t[gan[j]]; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; });
}

function haPixel(im, cao) {
  // bo le trong suot
  const k0 = document.createElement('canvas'), s0 = Math.min(1, 480 / im.height); k0.width = Math.round(im.width * s0); k0.height = Math.round(im.height * s0);
  const x0 = k0.getContext('2d', { willReadFrequently: true }); x0.drawImage(im, 0, 0, k0.width, k0.height);
  const w0 = k0.width, h0 = k0.height, a = x0.getImageData(0, 0, w0, h0).data; let l = w0, r = 0, t = h0, b = 0;
  for (let y = 0; y < h0; y++) for (let x = 0; x < w0; x++) if (a[(y * w0 + x) * 4 + 3] > 70) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  if (b <= t || r <= l) throw new Error('anh rong');
  const W = r - l + 1, H = b - t + 1, s = Math.min(cao / H, cao * 1.3 / W), w = Math.max(8, Math.round(W * s)), h = Math.max(8, Math.round(H * s));
  const k = document.createElement('canvas'); k.width = w + 4; k.height = h + 4; const x = k.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high'; x.drawImage(k0, l, t, W, H, 2, 2, w, h);
  const id = x.getImageData(0, 0, w + 4, h + 4), p = id.data, n = (w + 4) * (h + 4), RW = w + 4, RH = h + 4;
  let co = 0, mo = 0; for (let i = 0; i < n; i++) { const v = p[i * 4 + 3]; if (v > 24) { co++; if (v < 205) mo++; } }
  const muc = mo / co > 0.3; // tranh thuy mac: phan trang la giay de trong, phai lot nen thi moi thanh nguoi
  if (muc) {
    let m = new Uint8Array(n); for (let i = 0; i < n; i++) m[i] = p[i * 4 + 3] > 46 ? 1 : 0;
    const no = (m, v) => { const o = m.slice(); for (let y = 1; y < RH - 1; y++) for (let x = 1; x < RW - 1; x++) { const i = y * RW + x; if (m[i] !== v && (m[i - 1] === v || m[i + 1] === v || m[i - RW] === v || m[i + RW] === v)) o[i] = v; } return o; };
    let d = no(no(m, 1), 1); const ng = new Uint8Array(n), q = [0]; ng[0] = 1;
    while (q.length) { const i = q.pop(), x = i % RW; for (const j of [x ? i - 1 : -1, x < RW - 1 ? i + 1 : -1, i - RW, i + RW]) if (j >= 0 && j < n && !ng[j] && !d[j]) { ng[j] = 1; q.push(j); } }
    d = d.map((_, i) => ng[i] ? 0 : 1); d = no(no(d, 0), 0);
    for (let i = 0; i < n; i++) { const j = i * 4, v = p[j + 3] / 255; if (!d[i] && !m[i]) { p[j + 3] = 0; continue; } if (v < 0.5 && !d[i]) { p[j + 3] = 0; continue; }
      const y = Math.floor(i / RW) / RH, nen = [226 - y * 40, 219 - y * 44, 206 - y * 36], e = Math.min(1, v * 1.12); for (let c = 0; c < 3; c++) p[j + c] = nen[c] * (1 - e) + p[j + c] * e; p[j + 3] = 255; }
    // net muc vun quanh nguoi: bo cac manh nho cho hinh gon
    const da = new Uint8Array(n); for (let i = 0; i < n; i++) if (p[i * 4 + 3] && !da[i]) { const ds = [i]; da[i] = 1; for (let k = 0; k < ds.length; k++) { const c = ds[k]; for (const j of [c - 1, c + 1, c - RW, c + RW]) if (j >= 0 && j < n && !da[j] && p[j * 4 + 3]) { da[j] = 1; ds.push(j); } } if (ds.length < 60) for (const c of ds) p[c * 4 + 3] = 0; }
  } else for (let i = 0; i < n; i++) p[i * 4 + 3] = p[i * 4 + 3] > 112 ? 255 : 0;
  for (let i = 0; i < n; i++) { const j = i * 4; if (!p[j + 3]) continue; const g = p[j] * 0.3 + p[j + 1] * 0.59 + p[j + 2] * 0.11, st = muc ? 1.4 : 1.22, ct = muc ? 1.08 : 1.15; for (let c = 0; c < 3; c++) p[j + c] = Math.max(0, Math.min(255, ((g + (p[j + c] - g) * st) - 128) * ct + 127)); }
  gomMau(p, muc ? 22 : 44);
  // tam chan: trung binh ngang cua phan duoi
  let sx = 0, dem = 0; for (let y = Math.floor(RH * 0.8); y < RH; y++) for (let x = 0; x < RW; x++) if (p[(y * RW + x) * 4 + 3]) { sx += x; dem++; }
  let sg = 0, dg = 0; for (let i = 0; i < n; i++) if (p[i * 4 + 3]) { sg += i % RW; dg++; }
  const px = Math.round((sx / (dem || 1) + sg / dg) / 2);
  return { w: RW, h: RH, p: new Uint32Array(p.buffer.slice(0)), px };
}

// tra ve mot hinh cho bo dung canh; loi thi nem ra de noi goi giu chan dung goc
export function layHinh(url, hang) {
  const nm = maCua(url) || muaDich(url);
  if (nm) return giu('nv:' + nm, async () => { const s = JSON.parse(JSON.stringify(NHAN_VAT[nm])); if (nm in HAI) s.f = huongChuanAnh(nm); for (const m of s.manh) { m.anh = await napAnh(m.u); delete m.u; } for (const z of [...Object.values(s.tranh ?? {}), ...Object.values(s.to ?? {})]) { z.anh = await napAnh(z.u); delete z.u; } if (s.mat) s.matA = await napAnh(s.mat); s.cao = s.h; s.lech = 0; return s; });
  const cao = hang === 'boss' ? 172 : hang === 'tinh_anh' ? 158 : 146;
  return giu(`${cao}|${url}`, async () => { const im = await taiAnh(url), a = haPixel(im, cao); im.close?.();
    return { manh: [{ anh: a, x: 0, y: 0 }], px: a.px, py: a.h - 2, h: a.h - 4, cao: a.h - 4, lech: 0, nguc: [6, Math.round((a.h - 4) * 0.62)], f: huongChuanAnh(tenQuai(url)), loai: 'thuong', thu: laThu(url), rongBong: Math.max(26, Math.min(64, Math.round(a.w * 0.36))) }; });
}
