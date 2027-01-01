// Do Hoa Pixel: ve lai san dau bang mot canvas pixel nam duoi ten, thanh mau va so sat thuong cua game.
import { taoCanh, napPhep, napAnh } from './canh.js';
import { DL } from './du_lieu.js';
import { KHI } from './nen.js';
import { layHinh } from './hinh.js';
import { TL } from './thoi_luong.js';
import { HAI, dangChon, than, noiAnh } from './nhan_vat_chinh.js';
import { noiQuai, ghiQuai } from './quai.js';

const ID = (s) => String(s ?? '').split('#')[0];
const SAN = new WeakMap(), TAT_CA = new Set();
const CHIEU = new Map(DL.ROWS.R.map((r) => [r.id, r]));
const NEN = new Map();

const KHOA_TOC = 'mod:do_hoa_pixel:toc_tran';
// nguoi co the dap khong dang tren san (theo id); luot cua ho duoc keo dai de canh khong bi tua nhanh
// hai nhan vat dung tranh co nhip rieng cho tung chieu: [toc truoc luc trung, toc sau, he so keo dai luot, kieu bay]
let dhpRun = () => null;
const LOAI = new Map(), nhipCua = (id, ai, mod) => { const l = LOAI.get(String(ai)); return l === 't' ? TL.t[id] ?? TL.t._ : l === 'p' ? (mod.options?.dap_khong !== false && TL.b[id]) || TL.p[id] || TL.p._ : null; };
const heSo = (k, ai, mod) => (k && nhipCua(ID(k.id), ai, mod)?.[2]) || 0;
let tocTran = 1; try { const v = Number(localStorage.getItem(KHOA_TOC)); if ([1, 2, 3, 4, 5].includes(v)) tocTran = v; } catch {}

class San {
  constructor(el, mod) {
    this.el = el; this.mod = mod; this.ben = {}; this.ho = {}; this.buoc = undefined; this.cho = false;
    this.cv = document.createElement('canvas'); this.cv.className = 'cdp-canvas'; this.cv.setAttribute('aria-hidden', 'true');
    TAT_CA.add(this); el.classList.add('cdp-san'); el.append(this.cv); this.nutToc();
    this.ro = new ResizeObserver(() => this.hen()); this.ro.observe(el); this.classObserver = new MutationObserver(() => this.hen()); this.classObserver.observe(el, { attributes: true, attributeFilter: ['class'] }); this.doi = () => setTimeout(() => this.hen(), 120); addEventListener('resize', this.doi);
    this.quay = this.quay.bind(this); this.cuoi = performance.now(); this.raf = requestAnimationFrame(this.quay);
    napPhep().then(() => { this.sanSang = true; this.hen(); }).catch((e) => mod.log('Không nạp được hình phép:', e?.message));
  }
  // chon toc do ra chieu; doi giua chieu thi an tu nhip ke tiep
  nutToc() {
    const o = this.oToc = document.createElement('div'); o.className = 'cdp-toc'; o.setAttribute('role', 'group'); o.setAttribute('aria-label', 'Tốc độ ra chiêu');
    const ve = () => { for (const b of o.children) { const on = Number(b.dataset.v) === tocTran; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } };
    for (const v of [1, 2, 3, 4, 5]) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = `×${v}`; b.title = `Tốc độ ra chiêu ×${v}, tự nhớ cho trận sau`; b.setAttribute('aria-label', `Tốc độ ra chiêu ×${v}`);
      b.addEventListener('click', (e) => { e.stopPropagation(); tocTran = v; try { localStorage.setItem(KHOA_TOC, String(v)); } catch {} ve(); b.blur(); }); o.append(b);
    }
    ve(); this.el.append(o);
  }
  hen() { if (this.cho) return; this.cho = true; queueMicrotask(() => { this.cho = false; if (!this.het) try { this.xuLy(); } catch (e) { this.mod.log('Lỗi dựng cảnh:', e?.stack ?? e); } }); }
  dat(ben, el, data) { this.ben[ben] = { ...this.ben[ben], el, data }; this.hen(); }
  bo(ben) { delete this.ben[ben]; if (!this.ben.left && !this.ben.right) this.dong(); }
  dong() { this.het = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.classObserver.disconnect(); removeEventListener('resize', this.doi); this.cv.remove(); this.oToc.remove(); this.el.classList.remove('cdp-san'); SAN.delete(this.el); TAT_CA.delete(this); }

  // co diem anh: so nguyen diem man hinh, sao cho tu dat len dinh san con du cho dien
  kichThuoc() {
    const R = this.el.getBoundingClientRect(), a = (this.ben.left ?? this.ben.right)?.el?.getBoundingClientRect(); if (!a || R.width < 40 || a.height < 40) return;
    // canh hien tron 320 dong nhu trang duyet va chi nam trong phan san ma bang mau de trong. z: khung co the dang bi thu phong
    const z = this.el.offsetWidth ? R.width / this.el.offsetWidth : 1, B = (b) => { const r = this.el.querySelector(`.san-nguoi.${b} .unit-plate`)?.getBoundingClientRect(); return r?.width && r.height ? r : undefined; }, pl = B('left'), pr = B('right');
    const tren = pr && pr.bottom <= a.top + 6 ? (pr.bottom - R.top) / z + 6 : 0;
    const ke = !this.el.classList.contains('san-khau-mo') && pl && pr && pl.right <= pr.left && pl.top < a.bottom - 12 && pr.top < a.bottom - 12, x0 = ke ? (pl.right - R.left) / z + 6 : 0, x1 = ke ? (pr.left - R.left) / z - 6 : this.el.offsetWidth;
    const day = (a.bottom - R.top) / z, cao = day - tren, rong = x1 - x0; if (cao < 40 || rong < 80) return;
    let c = Math.min(cao / 320, rong / 320), W = Math.ceil(rong / c / 2) * 2;
    if (W > 760) { W = 760; c = rong / W; }
    const kho = [W, Math.round(cao), Math.round(tren), Math.round(x0), c.toFixed(4)].join(); if (kho === this.kho) return;
    this.kho = kho; const g = Math.min(W * 0.5, 290), xa = Math.round(W / 2 - g / 2), xb = Math.round(W / 2 + g / 2);
    this.dangNap = false; this.canh?.xong(); this.canh = taoCanh(this.cv, W, xa, xb, () => { this.trungLuc = performance.now(); if (this.tocSau) { this.toc = this.tocSau; this.tocSau = 0; } }, Math.max(0, Math.round(320 - cao / c))); this.canh.tieng(!!this.mod.options?.tieng);
    Object.assign(this.cv.style, { width: `${W * c}px`, height: `${this.canh.H * c}px`, left: `${x0}px`, top: `${day - this.canh.H * c}px`, clipPath: `inset(${Math.max(0, this.canh.H * c - cao)}px ${Math.max(0, W * c - rong)}px 0 0)` });
    Object.assign(this.oToc.style, { left: `${x0 + rong / 2}px`, top: `${tren + 6}px` });
    this.vt = { left: x0 + xa * c, right: x0 + xb * c };
    this.nen = undefined;
    for (const b of ['left', 'right']) if (this.ben[b]) this.ben[b].khoa = undefined;
  }
  // so sat thuong bay dung tren dau tung nguoi
  canSo() {
    const R = this.el.getBoundingClientRect(), z = this.el.offsetWidth ? R.width / this.el.offsetWidth : 1;
    for (const b of ['left', 'right']) { const e = this.ben[b]?.el; if (!e || !this.vt) continue; const r = e.getBoundingClientRect(); e.style.setProperty('--cdp-dx', `${Math.round(this.vt[b] - (r.left + r.width / 2 - R.left) / z)}px`); }
  }
  async datNen() {
    const ten = this.mod.options?.nen_vung === false ? '' : /canh\/nen\/([\w.]+)\.webp/.exec(this.el.style.backgroundImage)?.[1] ?? '', C = this.canh;
    if (ten === this.nen) return; this.nen = ten;
    if (!(ten in KHI)) { C.datNen(null, ''); return; }
    try { if (!NEN.has(ten)) NEN.set(ten, napAnh(this.mod.assetUrl(`nen/${ten}.png`))); const a = await NEN.get(ten); if (this.canh === C && this.nen === ten) C.datNen(a, KHI[ten]); }
    catch (e) { NEN.delete(ten); this.mod.log('Không nạp được nền', ten, e?.message); }
  }

  xuLy() {
    if (!this.sanSang) return; this.kichThuoc(); const C = this.canh; if (!C) return; this.datNen(); this.canSo();
    for (const b of ['left', 'right']) {
      const n = this.ben[b], o = b === 'left' ? C.A : C.B; if (!n) { o.an = true; continue; }
      const d = n.data, chon = b === 'left' && d.id === 'ta' ? dangChon(dhpRun()) : '', anh = chon in HAI ? than(this.mod, chon) : d.portrait, khoa = `${d.id}|${anh}`;
      if (n.khoa !== khoa) {
        n.khoa = khoa; o.an = true; n.nga = undefined; const moi = n;
        (anh ? layHinh(anh, d.rank, b === 'left') : Promise.reject(new Error('không có chân dung'))).then((s) => {
          if (this.het || this.canh !== C || moi.khoa !== khoa) return; const { the, ...s1 } = s; C.datHinh(o, s1); LOAI.set(String(d.id), C.coTranh(o) ? 't' : C.laPhap(o) ? 'p' : ''); o.an = false; moi.el.classList.remove('cdp-goc'); moi.co = true;
          C.boHo(o); const h = this.ho[d.id]; if (h && moi.data.shield > 0) C.ho(o, h.kieu, 1, h.m); if (moi.data.fallen) o.tan = 1; this.hen();
        }).catch((e) => { if (this.het || moi.khoa !== khoa) return; moi.co = false; moi.el.classList.add('cdp-goc'); this.mod.log('Giữ chân dung gốc:', d.name, e?.message); this.hen(); });
      }
      if (d.fallen && !n.nga) { n.nga = true; n.tanTu = C.T; } else if (!d.fallen && n.nga) { n.nga = false; o.tan = 0; }
    }
    this.nhip();
  }

  nhip() {
    const { left: l, right: r } = this.ben, C = this.canh, u = l?.data ?? r?.data, beat = u?.beat; if (!C) return;
    // cho ca hai ben cung san sang moi dien
    if ((l && l.co === undefined) || (r && r.co === undefined)) return;
    if ((beat?.step ?? '') !== this.buoc) {
      this.buoc = beat?.step ?? ''; C.xong(); this.dangThu = null;
      // canh chua dien xong da sang nhip khac: hieu ung ho than van phai len nguoi
      for (const [n, o] of [[l, C.A], [r, C.B]]) if (n) { const h = this.ho[n.data.id]; if (h && n.data.shield > 0) C.ho(o, h.kieu, 0.6, h.m); } this.toc = 1;
      if (beat) this.dienNhip(beat, l, r, C);
    }
    for (const [n, o] of [[l, C.A], [r, C.B]]) if (n && o.ho && this.dangThu !== n.data.id && !(n.data.shield > 0)) { delete this.ho[n.data.id]; C.ho(o, null); }
  }

  dienNhip(beat, l, r, C) {
    const ai = l?.data.id === beat.actor ? [C.A, l] : r?.data.id === beat.actor ? [C.B, r] : null, trung = beat.targets.map(String);
    const bi = [[l, C.A], [r, C.B]].filter(([n]) => n && trung.includes(n.data.id));
    const cs = parseFloat(getComputedStyle(this.el).getPropertyValue('--combat-time-scale')) || 1, nhanh = 1 / cs, k = beat.skill;
    if (!k || !ai) {
      for (const [n, o] of bi) if (n.co) { if (k && ai && n !== ai[1]) C.nhanh(ai[0], o, this.he(k)); else if (!ai || n !== ai[1]) C.dau(o); C.va(o); }
      return;
    }
    const [o, n] = ai, d = o === C.A ? C.B : C.A, dn = o === C.A ? r : l, id = ID(k.id), tu = k.kind === 'thu' || k.kind === 'hoi_phuc';
    if (!dn) return;
    const ch = CHIEU.get(id), the = C.coTranh(o), tb = nhipCua(id, n.data.id, this.mod), bay = ch && tb?.length > 3, t = tb ? tb[0] : ch ? TL.r[id] : TL.nho.toc; this.toc = t * nhanh; this.tocSau = tb ? tb[1] * nhanh : 0; this.batDau = performance.now(); this.no = 0; this.dangNap = false;
    const vaCham = () => { if (dn.data.shield > 0 || d.ho) C.va(d); };
    C.dien(async () => {
      if (tu) this.dangThu = n.data.id;
      if (ch) { const c = C.tao(ch), b = this.buoc; this.dangNap = true; try { await c.nap(); } finally { if (this.buoc === b) this.dangNap = false; } if (this.buoc !== b) return; await C[bay ? ['chieuBay', 'chieuTran', 'chieuPhap'][tb[3]] : 'chieu'](c, o, d); } else if (the && id === 'quyen') await C.damThuong(o, d, this.he(k)); else await C.chung(o, d, this.he(k), false, k.kind);
      if (tu && o.ho) { if (this.mod.options?.ho_than === false) C.ho(o, null); else this.ho[n.data.id] = { kieu: o.ho.kieu, m: o.ho.m }; }
      if (!tu) vaCham(); this.dangThu = null; this.hen();
    }).catch((e) => { this.dangThu = null; this.mod.log('Lỗi cảnh', id, e?.message); });
  }
  he(k) { const e = (k.elements ?? [])[0]; return ['kim', 'moc', 'thuy', 'hoa', 'tho', 'loi', 'bang', 'phong', 'am'].includes(e) ? e : 'vo_sac'; }

  // canh cua nhip nay con dang dien. Qua 4 giay ke tu luc het gio thi thoi, phong khi trinh duyet ngung ve
  dangDien(buoc) { return !this.het && this.buoc === buoc && !!this.canh?.ban; }
  chay(ms) {
    const C = this.canh, moi = ms * (this.toc || 1) * 0.06; this.no = (this.no || 0) + moi;
    if (this.dangNap) return; // chua nap xong hinh: ghi no, chay bu sau
    const n = Math.min(Math.floor(this.no), Math.ceil(moi * 1.8) + 1); if (n < 1) return;
    C.buoc(n).then((d) => { this.no -= d; }).catch((e) => this.mod.log('Lỗi vẽ:', e?.message));
  }
  quay(t) {
    if (this.het) return; this.raf = requestAnimationFrame(this.quay); const C = this.canh, ms = t - this.cuoi; if (!C) { this.cuoi = t; return; }
    if (!C.ban && ms < 30) return; this.cuoi = t; // dung yen thi ve thua cho nhe may
    for (const [b, o] of [['left', C.A], ['right', C.B]]) { const n = this.ben[b]; if (n?.nga && o.tan < 1 && !C.ban) { o.tan = Math.min(1, (o.tan || 0) + 0.035); if (!o.an) C.nga(o); } }
    if (C.ban) { this.chay(Math.min(ms, 1000)); return; }
    C.vong(ms, 1).catch((e) => this.mod.log('Lỗi vẽ:', e?.message));
  }
}

const CSS = `
.san-khau.cdp-san{background:#4b4854!important}.san-khau.cdp-san::before{display:none}
.cdp-canvas{position:absolute;left:0;z-index:0;image-rendering:pixelated;pointer-events:none;max-width:none}
.cdp-nguoi{position:relative;z-index:1;display:grid;grid-template-rows:minmax(0,1fr) auto;height:100%;min-height:0}
.cdp-goc-anh{display:none}.cdp-anh.cdp-goc .cdp-goc-anh{display:contents}
.san-khau.cdp-san .unit-plate{position:relative;z-index:2}
.san-khau.cdp-san .fx-cast-ten{color:#fff6dc;text-shadow:0 0 2px #1a1626,0 2px 0 #1a1626,0 0 12px var(--fx-he),0 0 20px var(--fx-he)}
.san-khau.cdp-san .fx-so{text-shadow:0 0 2px #1a1626,0 2px 0 #1a1626,0 0 8px #1a1626}.san-khau.cdp-san .fx-so-tru{color:#ff7a55}.san-khau.cdp-san .fx-so-hoi{color:#a6ec7c}.san-khau.cdp-san .fx-so-thuan{color:#ffe09a}
/* nhan "+n muc tieu": game neo tren, khung goc cua mod neo duoi nen tung bi keo thanh mot thanh do doc. Chi neo tren, gon trong goc */
.san-khau.cdp-san .cdp-them{top:6px;right:6px;bottom:auto;left:auto;height:auto;width:auto;white-space:nowrap;line-height:1.6;border-radius:2px;box-shadow:0 0 0 1px rgba(20,10,10,.55);z-index:4}
.san-khau.cdp-san .left .cdp-them{right:auto;left:72px}
/* nut toc do rieng cua mod, nam tren lop bam-de-bo-qua */
.cdp-toc{position:absolute;z-index:60;translate:-50% 0;display:flex;border:1px solid rgba(240,225,190,.55);border-radius:3px;overflow:hidden;background:rgba(24,18,24,.62);pointer-events:auto}
.cdp-toc button{all:unset;box-sizing:border-box;min-width:32px;min-height:32px;padding:3px 5px;text-align:center;font:600 12px/1.3 var(--font-chu,inherit);color:#f3e7cc;cursor:pointer;opacity:.8;touch-action:manipulation}
.cdp-toc button+button{border-left:1px solid rgba(240,225,190,.3)}
.cdp-toc button.on{background:#8c1c1c;opacity:1}
.cdp-toc button:focus-visible{outline:2px solid #ffd75e;outline-offset:-2px}
@media(pointer:coarse){.cdp-toc button{min-width:42px;min-height:42px;padding:7px 8px}}
/* chi an bang trang thai o man chuan bi; trong tran van hien day du */
.san-khau-mo.cdp-san .unit-plate{display:none!important}
/* ten chieu nam duoi nut toc do, khong bi che */
.san-khau.cdp-san .fx-cast-ten{translate:0 34px}
@media(pointer:coarse){.san-khau.cdp-san .fx-cast-ten{translate:0 42px}}
/* an nut toc do cua game */
.combat-automation-nut>button[aria-label*="×"],.tran-xem .xem-toc{display:none!important}
/* san dau: canh tron 3:2 nhu trang duyet, bang mau va o chieu nam duoi */
.cdp-anh .fx-so-wrap{translate:var(--cdp-dx,0) 0}
/* moi may: nen quanh canh trong suot */
.san-khau.cdp-san{background:transparent!important}
@media(min-width:901px) and (min-height:521px){
.cdp-san .san-nguoi{padding:0 10px 8px}.cdp-san .cdp-nguoi{row-gap:8px}
.hud-khung.hud-tran:not(.dang-danh):has(.cdp-san){width:min(1240px,calc(100% - 24px));max-height:calc(100dvh - 8px)}
.hud-tran:not(.dang-danh) .tran-mo-dau .san-khau-mo.cdp-san{height:clamp(400px,calc(100dvh - 310px),700px);border:0}
.hud-khung.hud-tran.dang-danh{width:min(1490px,calc(100% - 24px))!important;height:auto!important;max-height:calc(100dvh - 8px)!important}
.hud-tran.dang-danh .tran-than.tran-san-khau{grid-template-columns:minmax(0,1fr) clamp(220px,17vw,290px);grid-template-rows:auto auto auto auto auto}
.hud-tran.dang-danh .san-khau.cdp-san{height:clamp(400px,calc(100dvh - 290px),700px)}
.hud-tran.dang-danh .tran-san-khau>.nk-cot{height:0;min-height:100%;box-sizing:border-box}
}
/* may tinh bang cam doc: canh tren, hai bang mau canh nhau ben duoi */
@media(min-width:701px) and (max-width:900px) and (min-height:521px){
.san-khau.cdp-san{grid-template-rows:minmax(0,1fr)!important;min-height:0!important}
.cdp-san .san-nguoi{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);grid-row:1;padding:0 8px 8px;min-height:0}
.cdp-san .san-nguoi>.mod-screen.is-figure{grid-area:1/1;height:100%}
.cdp-san .san-nguoi.left{grid-column:1}.cdp-san .san-nguoi.right{grid-column:2}
.cdp-san .cdp-nguoi{row-gap:8px}
.cdp-san .cdp-nguoi>.san-anh{grid-row:1;grid-column:1;padding:0}
.cdp-san .cdp-nguoi>.unit-plate{grid-row:2;grid-column:1;margin:0}
.cdp-san .san-hiep{position:absolute;top:4px;left:8px;margin:0}
.hud-khung.hud-tran:has(.cdp-san){width:calc(100% - 20px)!important;height:auto!important;max-height:calc(100dvh - 16px)!important}
.hud-tran .san-khau.cdp-san{height:clamp(330px,min(calc(100dvh - 390px),calc(66vw + 126px)),720px)!important;border:0}
.hud-tran.dang-danh .tran-san-khau>.tran-chieu{max-height:calc(4 * 46px * var(--co-chu,1) + 27px)}
}
/* dien thoai cam doc: bang doi thu, canh, bang cua ta xep chong, khong de len nhau */
@media(max-width:700px) and (min-height:521px),(max-width:599px){
.cdp-san .san-nguoi .unit-plate{margin-left:0;margin-right:0}
.cdp-san .san-nguoi.right .unit-plate{margin-top:0}
.cdp-san .san-nguoi.left .unit-plate{margin:6px 0 0}
.cdp-san .san-nguoi .san-anh{padding:0}
.cdp-san .plate-an:empty{display:none}
.tran-mo-dau .san-khau-mo.cdp-san{height:min(520px,calc(100dvh - 330px));border:0}
}
/* dien thoai cam ngang: khung truoc tran dat bang mau hai ben, canh o giua */
@media(max-height:520px) and (min-width:600px){
.hud-khung.hud-tran:not(.dang-danh):has(.cdp-san){max-height:calc(100dvh - 8px);gap:4px}
.tran-mo-dau .san-khau-mo.cdp-san{flex:none;height:max(120px,calc(100dvh - 206px));border:0}
.tran-mo-dau .cdp-san .san-nguoi.left,.tran-mo-dau .cdp-san .san-nguoi.right{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);padding:0;min-height:0}
.tran-mo-dau .cdp-san .san-nguoi>.mod-screen.is-figure{grid-area:1/1;height:100%;min-height:0}
.tran-mo-dau .cdp-san .cdp-nguoi{grid-template-rows:minmax(0,1fr);column-gap:6px}
.tran-mo-dau .cdp-san .left .cdp-nguoi{grid-template-columns:minmax(0,46%) minmax(0,1fr)}
.tran-mo-dau .cdp-san .right .cdp-nguoi{grid-template-columns:minmax(0,1fr) minmax(0,46%)}
.tran-mo-dau .cdp-san .cdp-nguoi>*{grid-row:1!important}
.tran-mo-dau .cdp-san .left .san-anh,.tran-mo-dau .cdp-san .right .unit-plate{grid-column:2!important}
.tran-mo-dau .cdp-san .right .san-anh,.tran-mo-dau .cdp-san .left .unit-plate{grid-column:1!important}
.tran-mo-dau .cdp-san .unit-plate{align-self:end}
}
/* hieu ung 3D cua mod khac ve cung cho nay: chi hien mot thu */
.san-khau.cdp-san .vk-hdg-vfx3d-canvas{display:none!important}
@media(max-width:700px){.san-khau.cdp-san .mod-screen.is-figure,.cdp-nguoi{display:contents}.cdp-anh{z-index:1}}
`;

// Thay bo dem nhip cua game: het gio cua nhip ma canh chua dien xong thi cho them (toi da 4 giay)
function choCanh(tt, mod) {
  const F = 'hud/fx/CombatFx', S = tt.src?.[F]; if (!S || !['giuKhung', 'paceOf', 'frameSpeed', 'useCombatPlayback'].every((k) => typeof S[k] === 'function')) return;
  const { useState, useEffect } = tt.React, KHONG = S.NO_CAST_SPEED ?? 5;
  mod.patch(F, 'useCombatPlayback', () => (pb, toc = 1, nhanhAi = true) => {
    const fx = pb?.fx, [r, dat] = useState(() => ({ id: fx?.id ?? 0, k: (fx?.frames.length ?? 0) + 1 })), dung = !!fx && r.id === fx.id, n = fx?.frames.length ?? 0;
    const tocCua = (f) => S.frameSpeed(f, toc, nhanhAi), boQua = (f) => tocCua(f) >= KHONG;
    useEffect(() => { if (fx && fx.id !== r.id) dat({ id: fx.id, k: fx.frames.length ? 0 : 1 }); }, [fx, r.id]);
    useEffect(() => {
      if (!fx || !dung || r.k > n) return;
      const truoc = r.k >= 2 ? fx.frames[r.k - 2].hp : fx.start, f = r.k > 0 ? fx.frames[r.k - 1] : undefined, buoc = `${fx.id}-${r.k}`;
      const ms = (r.k === 0 ? 60 : S.giuKhung(f, truoc, boQua(f)) * S.paceOf(f)) / tocCua(f), han = performance.now() + ms + 4000; let h;
      const toi = () => { if (r.k > 0 && performance.now() < han && [...TAT_CA].some((x) => x.dangDien(buoc))) { h = setTimeout(toi, 50); return; } dat((y) => (y.id === fx.id ? { ...y, k: y.k + 1 } : y)); };
      h = setTimeout(toi, ms); return () => clearTimeout(h);
    }, [fx, dung, r.k, n, toc, nhanhAi]);
    const ban = !!fx && (!dung || r.k <= n) && n > 0, skip = () => fx && dat({ id: fx.id, k: n + 1 });
    if (!ban) return { busy: false, hidden: 0, step: '', k: 0, skip };
    const k = dung ? r.k : 0, frame = k > 0 ? fx.frames[k - 1] : undefined;
    return { busy: ban, hp: frame?.hp ?? fx.start, hidden: fx.frames.slice(k).filter((x) => !x.silent).length, speed: tocCua(frame), frame, prev: k >= 2 ? fx.frames[k - 2].hp : fx.start, step: `${fx.id}-${k}`, k, skip, pace: S.paceOf(frame), noCast: boQua(frame) };
  });
}

function batCanhPixel(tt, mod) {
  try { choCanh(tt, mod); } catch (e) { mod.log('Không giữ được nhịp chờ cảnh:', e?.message); }
  // nut toc do cua game (x1..x5, muc x5 bo canh chieu) bi an; mod dung nut rieng x1 x2 x3, canh va nhip tran cung nhanh theo
  try { mod.patch('hud/fx/CombatFx', 'frameSpeed', () => (f) => tocTran * (heSo(f?.skill, f?.actor, mod) || 1)); } catch (e) { mod.log('Không giữ được nhịp trận:', e?.message); }
    const R = tt.React, h = R.createElement; let st = document.getElementById('cdp-css'); if (!st) { st = document.createElement('style'); st.id = 'cdp-css'; document.head.append(st); } st.textContent = CSS;
    mod.replaceScreen('combat_figure', function NguoiPixel({ data, parts }) {
      const ref = R.useRef(null), ben = data.side;
      R.useLayoutEffect(() => { const el = ref.current?.closest('.san-khau'); if (!el) return; let s = SAN.get(el); if (!s) { s = new San(el, mod); SAN.set(el, s); } s.dat(ben, ref.current, data); });
      R.useLayoutEffect(() => { const el = ref.current?.closest('.san-khau'); return () => { if (el) SAN.get(el)?.bo(ben); }; }, [ben]);
      return h('div', { className: `cdp-nguoi is-${ben}` },
        h('div', { className: 'san-anh cdp-anh', ref }, h('span', { className: 'cdp-goc-anh' }, h(parts.Portrait)), h(parts.Numbers), data.more ? h('span', { className: 'san-them cdp-them' }, `+${data.more} mục tiêu`) : null),
        h(parts.Plate), h(parts.ModBlocks));
    }, { version: 1 });
}

const coModKia = (tt) => { try { return [...(tt.mods ?? [])].some((m) => m?.id === 'chien_dau_pixel' && m.enabled !== false); } catch { return false; } };
const coModHdg = (tt) => { try { return [...(tt.mods ?? [])].some((m) => m?.id === 'van_kiep_hoa_do_giam' && m.enabled !== false); } catch { return false; } };
let nhuong = false;
let dungAnhHdg = false;

(window.tuTienMods ??= []).push({
  id: 'do_hoa_pixel',
  apiVersion: 1,
  boot(tt, mod) {
    nhuong = coModKia(tt); if (nhuong) return;
    dungAnhHdg = coModHdg(tt);
    dhpRun = () => { try { return tt.state()?.run ?? null; } catch { return null; } };
    try { noiAnh(tt, mod, dungAnhHdg); } catch (e) { mod.log('Không đổi được ảnh nhân vật chính:', e?.message); }
    if (mod.options?.tranh_quai !== false && !dungAnhHdg) try { noiQuai(tt, mod); } catch (e) { mod.log('Không đổi được tranh quái:', e?.message); }
    batCanhPixel(tt, mod);
  },
  ready(tt, mod) {
    if (nhuong) { tt.ui.toast('Đồ Họa Pixel đang nghỉ vì Chiến Đấu Pixel còn bật. Tắt mod đó rồi tải lại game nhé.'); return; }
    if (mod.options?.tranh_quai !== false && !dungAnhHdg) try { ghiQuai(tt, mod); } catch (e) { mod.log('Không ghi được tranh quái:', e?.message); }
  },
});
