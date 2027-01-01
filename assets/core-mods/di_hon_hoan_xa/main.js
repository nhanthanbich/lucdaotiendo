/* Di Hồn Hoán Xá 1.3.6 · mod cho Vạn Kiếp Tu Tiên (apiVersion 1). Tệp được dựng từ src/ bằng build.sh, đừng sửa trực tiếp. */
(window.tuTienMods ??= []).push((() => {
  'use strict';
  const ID = 'di_hon_hoan_xa'; const PHIEN_BAN = '1.3.6';
  let TT = null, MOD = null;

// ─── src/00_core.js
// ═══════════ 00 · LÕI: hằng số, tùy chọn, dữ liệu lưu, module game ═══════════
// Mọi phép tính gọi hàm gốc của game qua tt.core['<module>'].<tên>. Thiếu hàm nào thì phần dùng nó tự tắt, không làm hỏng save.
const TEN = 'Di Hồn Hoán Xá';
const ITEM_BI_PHAP = `item.${ID}_thuat`;
const BAC_QUAN = [5]; // một loại quan, phẩm cao nhất: giữ được thân tới Hóa Thần
const itemQuan = () => `item.${ID}_quan`;
const EV_BAT = `ev.${ID}_bat`; // ra tay bắt → khám → di hồn ngay / phong quan
const EV_DI_HON = `ev.${ID}_di_hon`; // di hồn thân đang phong trong quan hoặc lô đỉnh đã dưỡng
const dichHon = (cg, tieu) => `enemy.${ID}_hon_${cg}_${tieu}`;
const CG_DICH = [1, 2, 3, 4, 5]; // khuôn "Hồn chủ thân" theo đúng cảnh giới chủ thân (trên Hóa Thần thì dùng khuôn Hóa Thần)
const TIEU_DICH = [0, 1, 2, 3];
const dichHonCua = (cg, tieu) => dichHon(Math.max(1, Math.min(5, Number(cg) || 1)), Math.max(0, Math.min(3, Number(tieu) || 0)));
const NAM_DUONG_TOI_THIEU = 10; // lô đỉnh phải dưỡng đủ số năm này mới di hồn được

// Tùy chọn (mod.yaml › options). Đổi ở Cấu hình → Mods.
const MAC_DINH = {
  cg_toi_thieu: 4, // Nguyên Anh
  hop_toi_thieu: 30,
  lan_toi_da: 0, // 0 = không giới hạn; thần thức tự chặn qua trận thức hải
  tt_moc: 40, // thần thức cần cho lần đoạt xá đầu
  tt_tang: 25, // thần thức cần thêm mỗi lần sau
  he_so_tran: 1,
  ti_le_lo: 3, // % mỗi năm lô đỉnh phát hiện hồn cấm
  ti_le_cuu: 4, // % mỗi năm người của thân trong quan tới cứu
  nghiep: 10,
};
function OPT() {
  const o = { ...MAC_DINH };
  const m = (MOD && MOD.options) || {};
  for (const k of Object.keys(MAC_DINH)) { const v = Number(m[k]); if (Number.isFinite(v)) o[k] = v; }
  return o;
}

// ── Dữ liệu lưu trong run.modData[ID] (game lưu cùng save, xóa khi sang kiếp mới)
// lan: số lần đã đoạt xá · hop / namHop: hợp thân của thân hiện tại và năm tính · peak: cảnh giới cao nhất của hồn
// quan: { npcId: { nam, bac } } · loDinh: { npcId: { nam } } · tran: trận thức hải đang chờ { npc, nguon, heSo, main: sức main lúc mở trận }
// than: thân vừa nhập { ten, gioi } (cho lựa chọn danh tính) · namXet: năm đã tính nhịp năm · lich: các lần đoạt xá
const DATA0 = () => ({ v: 1, biPhap: false, lan: 0, hop: null, namHop: null, peak: null, quan: {}, loDinh: {}, tran: null, than: null, namXet: null, lich: [] });
const saoChep = (x) => JSON.parse(JSON.stringify(x));
/** Bản sao ghi được (dùng trong hiệu ứng / hành động rồi luu). */
function docData(h) { const d = h && h.data ? h.data() : undefined; return { ...DATA0(), ...(d ? saoChep(d) : {}) }; }
/** Đọc nhanh từ run (chỉ đọc, không sao chép). */
function dataCua(run) { const d = run && run.modData ? run.modData[ID] : undefined; return d ? { ...DATA0(), ...d } : DATA0(); }
function luu(h, d) { h.setData(d); }
/** Dữ liệu theo state đã lưu (cho modifier / giao diện). */
function dataNow() { try { return dataCua(TT.state().run); } catch (e) { return DATA0(); } }

// ── Module game
const M = (p) => { try { return (TT && TT.core && TT.core[p]) || {}; } catch (e) { return {}; } };
const goiM = (p, ten, ...a) => { const f = M(p)[ten]; if (typeof f !== 'function') throw new Error(`${TEN}: game thiếu hàm ${p}.${ten}`); return f(...a); };
const loiNC = (m) => { try { const L = M('kernel/context').LoiNguoiChoi; return typeof L === 'function' ? new L(m) : new Error(m); } catch (e) { return new Error(m); } };
/** Chạy danh sách hiệu ứng của game (log, nghiep, stat, injury, tho_nguyen, remove_item…). */
function hieuUng(ctx, ds) { goiM('kernel/effects', 'applyEffects', ds, ctx); }
const ghi = (ctx, text) => { try { hieuUng(ctx, [{ log: text }]); } catch (e) { /* bỏ qua */ } };

// ── Tiện ích
const kep = (x, a, b) => Math.max(a, Math.min(b, x));
const tron = (x) => Math.round(x);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HE_TEN = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', bang: 'Băng', loi: 'Lôi', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
const tenHe = (he) => (he || []).map((x) => HE_TEN[x] || x).join(' · ');

// ─── src/10_luat.js
// ═══════════ 10 · LUẬT: khám thân, hợp thân, sức trận thức hải ═══════════
const cgTen = (cg) => { try { return M('kernel/realms').canhGioi(cg).ten; } catch (e) { return `cảnh giới ${cg}`; } };
const cgTenDu = (cg, tieu) => { try { return M('kernel/realms').tenCanhGioi(cg, tieu); } catch (e) { return cgTen(cg); } };
/** Phái tà theo lưới kinh mạch (ma / thi / quy / doc / hop_hoan), undefined nếu không có. */
function phaiCua(ctx) {
  try { return M('character/path').gridPathInfo(M('character/kinh_mach').tinhKinhMach(ctx.run.nhanVat, ctx.content)).school; } catch (e) { return undefined; }
}
const UU_DAI = ['quy', 'ma'];
const coUuDai = (ctx) => UU_DAI.includes(phaiCua(ctx));
const TEN_PHAI = { ma: 'huyết ma', thi: 'luyện thi', quy: 'luyện hồn', doc: 'độc cổ', hop_hoan: 'hợp hoan' };

const tuoiNpc = (ctx, n) => Math.max(0, (ctx.run.nam ?? 0) - (n.namSinh ?? ctx.run.nam ?? 0));
const thoNpc = (n) => { try { return M('character/npc_items').npcLifespan(n); } catch (e) { return null; } };
/** Căn cốt đã sinh của NPC { linhCan, theChat } (chỉ đọc). Chưa sinh thì undefined. */
const canCotNpc = (n) => { try { return M('combat/enemyRoot').givenRootOf(n); } catch (e) { return undefined; } };
const npcO = (ctx, n) => { try { return M('character/npc_place').npcLocation(ctx, n) ?? null; } catch (e) { return null; } };
const laNpcCot = (n) => !!(n && (n.pinned || (n.menhDo && n.menhDo.length))); // người của mạch truyện chính: không cho đoạt
function laLoDinhDuoc(ctx, id) {
  const n = ctx.run.npc[id];
  if (!n || n.song === false) return false;
  if (n.master === 'player') return true;
  try { return !!M('character/family_kin').isPlayerDescendant(ctx.run, id); } catch (e) { return false; }
}
// ── Chỉ số mang theo khi đoạt xá
// Phần gốc + kỳ ngộ giữ theo cặp thể chất: Phàm → Phàm 70%, Phàm ↔ hiếm 80%, hiếm → hiếm 90% (+5% mỗi phía là Âm Hồn / Cửu U).
// Phần do đan giữ 70%; mỗi phía (thân cũ, thân mới): Âm Hồn +10%, Cửu U +5%, Trường Sinh −15%, Bách Thảo −25%.
// Cả hai phần trừ dồn qua mỗi lần đoạt xá.
// Toàn bộ phần mang theo bị khoá, mở dần theo đại cảnh giới: cảnh giới hiện tại ÷ cảnh giới cao nhất hồn từng tới.
const CHI_SO_MANG = ['can_cot', 'than_phap', 'than_thuc', 'ngo_tinh', 'dao_tam', 'khi_van']; // tâm ma không khoá
const SAN_CHI_SO = { can_cot: 20, than_phap: 10, than_thuc: 20, ngo_tinh: 20, dao_tam: 20, khi_van: 20 }; // khoá không đẩy xuống dưới mức người mới sinh
const TEN_CHI_SO = { can_cot: 'Căn cốt', than_phap: 'Thân pháp', than_thuc: 'Thần thức', ngo_tinh: 'Ngộ tính', dao_tam: 'Đạo tâm', khi_van: 'Khí vận' };
const GIU_DAN = 0.7;
// Cộng / trừ cho mỗi phía (thể chất thân cũ ngay trước lần đoạt xá, và thân mới)
const THEM_HON = { 'the_chat.am_hon': 0.1, 'the_chat.cuu_u': 0.05, 'the_chat.truong_sinh': -0.15, 'the_chat.bach_thao': -0.25 };
const PHAM_THE = 'the_chat.pham_the';
const NHU_PHAM = [PHAM_THE, 'the_chat.benh_the']; // Bệnh thể tính như Phàm thể khi giữ phần gốc
const THEM_GOC = { 'the_chat.am_hon': 0.05, 'the_chat.cuu_u': 0.05 }; // chỉ cộng khi cả hai thân đều hiếm
/** Tỉ lệ giữ phần gốc + kỳ ngộ theo thể chất thân cũ → thân mới. Thể chất trống và Bệnh thể coi như Phàm thể. */
function tiLeGoc(tcCu, tcMoi) {
  const pCu = !tcCu || NHU_PHAM.includes(tcCu), pMoi = !tcMoi || NHU_PHAM.includes(tcMoi);
  if (pCu && pMoi) return 0.7;
  if (pCu || pMoi) return 0.8;
  return Math.min(1, 0.9 + (THEM_GOC[tcCu] || 0) + (THEM_GOC[tcMoi] || 0));
}
const tiLeDan = (tcCu, tcMoi) => Math.max(0, Math.min(1, GIU_DAN + (THEM_HON[tcCu] || 0) + (THEM_HON[tcMoi] || 0)));
/** Điểm chỉ số đan đã cho thân hiện tại: tính ngược từ số lần uống (drugUses) với hệ số kháng của thể chất thân này. */
function chiSoTuDan(ctx, nv) {
  const r = {};
  let k = 0.6;
  try { k = M('character/character').heSoDuocKhang(nv, ctx.content); } catch (e) { /* mặc định */ }
  for (const [id, lan] of Object.entries(nv.drugUses || {})) {
    const it = ctx.content.items.get(id);
    if (!it || it.bo_qua_duoc_khang || !(lan > 0)) continue;
    for (const u of it.dung || []) {
      if (!u || u.if !== undefined) continue;
      const cong = { ...(u.stat || {}) };
      for (const st of ['dao_tam', 'khi_van']) if (typeof u[st] === 'number') cong[st] = (cong[st] || 0) + u[st];
      for (const [st, b] of Object.entries(cong)) {
        if (!CHI_SO_MANG.includes(st) || !(b > 0)) continue;
        let s = 0;
        for (let j = 0; j < lan; j++) s += Math.round(b * k ** j);
        r[st] = (r[st] || 0) + s;
      }
    }
  }
  return r;
}
/** Tổng thật của hồn (đang phát huy + đang khoá). */
const chiSoThat = (nv, d, st) => (Number(nv.chiSo && nv.chiSo[st]) || 0) + (d.khoa ? Math.max(0, (d.khoa.mang[st] || 0) - (d.khoa.mo[st] || 0)) : 0);
/** Kế hoạch mang chỉ số sang thân có thể chất tcMoi: { mang, dan, tiLe (đan), tiLeGoc, that }. */
function keHoachMang(ctx, nv, d, tcMoi) {
  const t = tiLeDan(nv.theChat, tcMoi), g = tiLeGoc(nv.theChat, tcMoi);
  const danMoi = chiSoTuDan(ctx, nv);
  const mang = {}, dan = {}, that = {};
  for (const st of CHI_SO_MANG) {
    const tong = chiSoThat(nv, d, st);
    const tuDan = Math.min(tong, ((d.danMang && d.danMang[st]) || 0) + (danMoi[st] || 0));
    mang[st] = Math.round(g * (tong - tuDan) + t * tuDan);
    dan[st] = Math.round(t * tuDan);
    that[st] = tong;
  }
  return { mang, dan, tiLe: t, tiLeGoc: g, that };
}
const phanMo = (cg, dinh) => (dinh > 0 ? Math.min(1, Math.max(0, cg / dinh)) : 1);
const moTheo = (v, st, f) => (f >= 1 ? v : Math.max(Math.min(v, SAN_CHI_SO[st] ?? 0), Math.round(v * f)));
/** Áp phần mở khoá theo cảnh giới hiện tại, chỉ cộng / trừ phần chênh so với lần áp trước. Trả true nếu vừa mở thêm. */
function apKhoa(nv, d) {
  const kh = d.khoa;
  if (!kh) return false;
  const f = phanMo(nv.canhGioi, kh.dinh);
  let doi = false;
  for (const st of CHI_SO_MANG) {
    const moi = moTheo(kh.mang[st] || 0, st, f), cu = kh.mo[st] || 0;
    if (moi !== cu) { nv.chiSo[st] = (Number(nv.chiSo[st]) || 0) + (moi - cu); kh.mo[st] = moi; doi = true; }
  }
  kh.phan = f;
  if (f >= 1) d.khoa = null;
  return doi;
}
/** Thân của id: bản chụp trong quan (chủ thân đã chết ngoài đời) hoặc NPC thật. */
const thanCua = (ctx, d, id) => { const q = d && d.quan && d.quan[id]; return q && q.than ? q.than : ctx.run.npc[id]; };
const tenTheChat = (ctx, id) => { try { return ctx.content.theChat.get(id)?.ten ?? id; } catch (e) { return id; } };
const tenLinhCan = (ctx, lc) => { if (!lc) return 'không có'; let t = lc.pham; try { t = M('character/linh_can').linhCanDef(ctx.content, lc.pham)?.ten ?? lc.pham; } catch (e) { /* bỏ qua */ } return lc.he && lc.he.length ? `${t} (${tenHe(lc.he)})` : t; };

/**
 * Hợp thân 0–100 của hồn người chơi với thân `n`. nguon: 'ngay' (vừa đánh xong) | 'quan' (đang phong) | 'lo' (lô đỉnh đã dưỡng).
 * Trả { diem, phan: [[lý do, ±điểm]] } để hiện trong bảng khám.
 */
function tinhHop(ctx, n, root, nguon, soNam) {
  const nv = ctx.run.nhanVat;
  const phan = [['Gốc', 40]];
  const heThan = (root && root.linhCan && root.linhCan.he) || [];
  const heHon = (nv.linhCan && nv.linhCan.he) || [];
  const trung = heThan.filter((x) => heHon.includes(x)).length;
  phan.push(trung ? [`Linh căn trùng ${trung} hệ với hồn`, Math.min(30, 15 * trung)] : ['Linh căn không trùng hệ nào với hồn', -10]);
  const tho = thoNpc(n);
  if (tho) {
    const r = tuoiNpc(ctx, n) / tho;
    if (r <= 0.25) phan.push(['Thân còn trẻ', 15]);
    else if (r <= 0.5) phan.push(['Thân còn sung', 5]);
    else if (r > 0.75) phan.push(['Thân đã già', -15]);
  }
  if (coUuDai(ctx)) phan.push([`Tu ${TEN_PHAI[phaiCua(ctx)]}, quen việc hồn phách`, 10]);
  if (nguon === 'ngay') phan.push(['Di hồn ngay, chủ thân còn đầy oán khí', -15]);
  if (nguon === 'quan') phan.push([`Phong trong quan ${soNam} năm (oán khí lúc phong −15, mỗi năm +2,5)`, Math.round(-15 + Math.min(25, 2.5 * soNam))]);
  if (nguon === 'lo') phan.push([`Lô đỉnh dưỡng ${soNam} năm`, Math.min(30, 2 * soNam)]);
  const diem = kep(phan.reduce((s, [, v]) => s + v, 0), 0, 100);
  return { diem, phan };
}

// ── Trận thức hải: hồn chủ thân lấy sức của chính main × R
// R = 0,6 × kẹp(thần thức cần ÷ thần thức main, 0,5–2,5) × nguồn × ưu đãi phái × he_so_tran
// Thần thức cần = tt_moc + tt_tang × (lần thứ − 1). Thần thức cao thì nhẹ; đoạt xá nhiều lần thì nặng (cần cao hơn, hồn hao −2n).
const NEN_TRAN = 0.6;
const thanThucMain = (ctx) => { const nv = ctx.run.nhanVat; try { return Number(M('character/stats').effectiveStat(nv, 'than_thuc', ctx.content)) || 0; } catch (e) { return Number(nv.chiSo && nv.chiSo.than_thuc) || 0; } };
const ttCan = (lanThu) => OPT().tt_moc + OPT().tt_tang * Math.max(0, lanThu - 1);
const heSoThanThuc = (ctx, d) => kep(ttCan((d.lan || 0) + 1) / Math.max(1, thanThucMain(ctx)), 0.5, 2.5);
/** Hệ số R: sức hồn chủ thân = sức main × R (khí huyết, pháp lực, nhục thân). */
function heSoTran(ctx, n, d, nguon, soNam) {
  let h = NEN_TRAN * heSoThanThuc(ctx, d);
  if (nguon === 'ngay') h *= 1.3;
  else if (nguon === 'quan') h *= Math.max(0.7, 1.3 - 0.06 * soNam); // lúc phong bằng di hồn ngay, 10 năm còn ×0,7
  else if (nguon === 'lo') h *= Math.max(0.5, 1 - 0.025 * soNam);
  if (coUuDai(ctx)) h *= 0.8;
  return h * OPT().he_so_tran;
}
const mucKho = (h) => (h < 0.5 ? 'Dễ' : h < 0.75 ? 'Vừa' : h < 1 ? 'Khó' : 'Rất khó');
/** Nhãn độ khó theo R (hồn bằng bao nhiêu phần sức ngươi). Cảnh giới chủ thân không còn ảnh hưởng. */
const nhanKho = (ctx, n, heSo) => mucKho(heSo);

/** Thọ còn lại nếu nhập thân `n` (lần thứ lanMoi). */
function thoSauNhap(ctx, n, lanMoi) {
  const nv = ctx.run.nhanVat;
  const cg = Math.min(nv.canhGioi, n.canhGioi);
  let goc; try { goc = M('kernel/realms').canhGioi(cg).thoNguyen; } catch (e) { return null; }
  const root = canCotNpc(n);
  const tc0 = ctx.content.theChat.get(nv.theChat), tc1 = ctx.content.theChat.get((root && root.theChat) || 'the_chat.pham_the');
  const pct = (nv.lifespanBonusPct ?? 0) + ((tc1 && tc1.dac_tinh && tc1.dac_tinh.tho_nhan) || 0) - ((tc0 && tc0.dac_tinh && tc0.dac_tinh.tho_nhan) || 0);
  let ngo = 0; try { ngo = M('character/enlightenment').enlightenmentLifespanPct(nv) || 0; } catch (e) { ngo = 0; }
  const toiDa = Math.floor(goc * (1 + pct + ngo));
  const con = Math.max(0, toiDa - tuoiNpc(ctx, n));
  return { toiDa, con: Math.floor(con * Math.pow(0.5, Math.max(0, lanMoi - 1))) };
}

/**
 * Khám thân: mọi điều kiện kèm con số. nguon như tinhHop. Trả
 * { ok, okBat, dong: [{ ten, dat, chu }], hop, heSo, xem: { linhCan, theChat, tuoi, thoCon, cg } }.
 * okBat: đủ điều kiện để ra tay bắt (mọi điều kiện trừ hợp thân, vì phong quan còn nâng được hợp thân).
 */
function khamThan(ctx, id, d, nguon, soNam = 0) {
  const nv = ctx.run.nhanVat, n = thanCua(ctx, d, id), o = OPT();
  const dong = [];
  const them = (ten, dat, chu) => dong.push({ ten, dat: !!dat, chu });
  if (!n || n.song === false) return { ok: false, okBat: false, dong: [{ ten: 'Thân', dat: false, chu: 'người này không còn' }] };
  them('Cảnh giới', nv.canhGioi >= o.cg_toi_thieu, `cần từ ${cgTen(o.cg_toi_thieu)} (nguyên anh rời thân được)`);
  them('Bí pháp', d.biPhap, d.biPhap ? 'đã học Di Hồn Hoán Xá Thuật' : 'chưa học Di Hồn Hoán Xá Thuật (bán ở chợ / tông tà đạo)');
  them('Hồn hao', !(o.lan_toi_da > 0) || (d.lan || 0) < o.lan_toi_da, o.lan_toi_da > 0 ? `đã đoạt xá ${d.lan || 0}/${o.lan_toi_da} lần` : `đã đoạt xá ${d.lan || 0} lần`);
  them('Mạch truyện', !laNpcCot(n), laNpcCot(n) ? 'người này gắn với mạch truyện, thiên đạo không cho' : 'không vướng');
  const gap = nv.canhGioi - n.canhGioi;
  them('Áp chế thần thức', gap >= 1, `thân ${cgTenDu(n.canhGioi, n.tieuCanhGioi)}, phải kém ngươi ít nhất 1 đại cảnh giới`);
  them('Chứa được nguyên anh', n.canhGioi >= 1, n.canhGioi >= 1 ? 'thân đã tu luyện' : 'phàm nhân không chứa nổi nguyên anh');
  const root = canCotNpc(n);
  const coLC = !!(root && root.linhCan) && n.phamChat !== 'vo';
  them('Linh căn', coLC, !root ? 'chưa soi căn cốt (bấm Khám thân)' : coLC ? tenLinhCan(ctx, root.linhCan) : 'thân không có linh căn');
  const okBat = dong.every((x) => x.dat);
  if (!okBat && !root) return { ok: false, okBat, dong };
  const hop = tinhHop(ctx, n, root, nguon, soNam);
  them('Hợp thân', hop.diem >= o.hop_toi_thieu, `${hop.diem}/100, cần ≥ ${o.hop_toi_thieu}`);
  const tho = thoSauNhap(ctx, n, (d.lan || 0) + 1);
  const heSo = heSoTran(ctx, n, d, nguon, soNam);
  return {
    ok: dong.every((x) => x.dat), okBat, dong, hop, heSo, doKho: nhanKho(ctx, n, heSo), tt: { co: Math.round(thanThucMain(ctx)), can: ttCan((d.lan || 0) + 1) }, honCg: cgTenDu(n.canhGioi, n.tieuCanhGioi),
    xem: {
      linhCan: root && root.linhCan, theChat: root && root.theChat, tuoi: tuoiNpc(ctx, n),
      thoCon: tho && tho.con, mang: keHoachMang(ctx, nv, d, (root && root.theChat) || 'the_chat.pham_the'), dinh: Math.max(nv.canhGioi, (d.peak && d.peak.cg) || 0), cg: Math.min(nv.canhGioi, n.canhGioi), thoHienCon: (() => { try { return M('character/character').thoNguyenToiDa(nv) - nv.tuoi; } catch (e) { return null; } })(),
    },
  };
}

// ─── src/20_noidung.js
// ═══════════ 20 · NỘI DUNG: vật phẩm, kẻ địch, sự kiện (nạp bằng mod.addContent ở pha boot) ═══════════
const GIA_QUAN = { 5: 2000 };
const GIA_BI_PHAP = 4000; // trần khung Thiên phẩm // trong khung giá của phẩm (game cảnh báo nếu lệch)
const TEN_CG_QUAN = { 2: 'Trúc Cơ', 3: 'Kết Đan', 4: 'Nguyên Anh', 5: 'Hóa Thần' };
const TEN_QUAN = { 5: 'Tỏa Hồn Quan' };

function vatPham() {
  return [
    {
      id: ITEM_BI_PHAP, ten: 'Di Hồn Hoán Xá Thuật', loai: 'khac', pham_cap: 5, canh_gioi: 4, he: ['am'], gia: GIA_BI_PHAP,
      tag: ['chi_khai_bao', ID],
      mo_ta: 'Bí pháp ma đạo chép trên da người, mực pha máu đen. Dạy nguyên anh rời thân cũ, đánh thắng hồn chủ trong thức hải rồi chiếm lấy thân mới. Từ Nguyên Anh mới luyện được; người chính đạo dùng cũng không thoát ma niệm. Đọc xong thì tấm da tự cháy.',
      dung: [{ [`${ID}_hoc`]: true }],
    },
    ...BAC_QUAN.map((bac) => ({
      id: itemQuan(bac), ten: TEN_QUAN[bac], loai: 'khac', pham_cap: 5, canh_gioi: 3, he: ['am'], gia: GIA_QUAN[bac],
      tag: ['chi_khai_bao', ID],
      mo_ta: `Quan tài ngọc đen nhỏ bằng bàn tay, trong khắc trận khốn hồn. Phong được thân một người tới ${TEN_CG_QUAN[bac]}: hồn chủ yếu dần mỗi năm, còn thân thì già nhanh gấp đôi. Mỗi quan dùng một lần.`,
    })),
  ];
}

// Bảo khố tông tà: đổi bằng cống hiến (nối vào ev.bao_kho bằng mod.patchContent)
// Luật bảo khố gốc: cống hiến = giá × 0,6
const KHO_GIA = { thuat: GIA_BI_PHAP * 0.6, 5: GIA_QUAN[5] * 0.6 };
const KHO_CAP = { thuat: 3, 5: 3 }; // 3 = Chân truyền
const ANH = { thuat: '/img/vat/cong_phap/nen.ma_huyet_thu.webp', quan: '/img/vat/cong_phap/nen.ma_hop_quan.webp' };
function luaChonBaoKho() {
  const mon = (khoa, id, ten) => ({
    text: `Đổi ${ten}`, hidden: true,
    requires: { cap_bac: `>= ${KHO_CAP[khoa]}`, [`${ID}_kho_ta`]: String(khoa) },
    effects: [{ doi: { id, gia: KHO_GIA[khoa] } }, { repeat_choices: true }],
  });
  return [mon('thuat', ITEM_BI_PHAP, 'Di Hồn Hoán Xá Thuật'), ...BAC_QUAN.map((b) => mon(b, itemQuan(b), TEN_QUAN[b]))];
}

function keDich() {
  return CG_DICH.flatMap((cg) => TIEU_DICH.map((tieu) => ({
    id: dichHon(cg, tieu), ten: 'Hồn chủ thân', loai: 'yeu_thu', chung: 'quy', canh_gioi: cg, tieu_canh_gioi: tieu, he: ['am'], tag: ['noi_bo', 'doat_xa', ID],
    chieu: ['chieu.nhiep_hon', 'chieu.than_thuc_tran_ap', 'chieu.van_hon_phe'],
    than_phap: 10 + 2 * cg, ho_the: 0.1, ai: 'tinh_toan', bo_chay: 0, roi_bang: false,
    mo_ta: 'Hồn của chủ thân, dồn hết chút thần thức cuối cùng giữ lấy thức hải. Không đánh vào da thịt, chỉ ghì thần thức kẻ xâm nhập cho tới khi một bên tan.',
  })));
}

// Trận thức hải + kết cục, dùng chung cho hai sự kiện. Kết cục tính trong hiệu ứng `${ID}_ket` (đọc won / lost / fled).
const TRAN_THUC_HAI = [
  { time: 0.05 },
  // ten cố định (không chứa biến người) để game không coi là trận với chính NPC (standIn); tên người hiện ở danh hiệu
  { combat: '{hon}', ten: 'Hồn chủ thân', danh_hieu: '{nguoi}', muc: 'tinh_anh', co_luat: true, khong_gay_thu: true, bat_buoc: true }, // bat_buoc: không mang đệ / linh thú, hồn không bỏ chạy
  { [`${ID}_ket`]: true },
  { goto_scene: 'danh', if: 'won' },
];

const CHON_DANH = {
  text: 'Ngươi mở mắt trong thân mới. Tay chân còn lạ, mà thần thức đã ngồi vững giữa thức hải. Người ngoài nhìn vào chỉ thấy {nguoi}.\n',
  choices: [
    { text: 'Giữ tên cũ của ta', effects: [{ [`${ID}_danh`]: 'cu' }, { log: 'Ngươi giữ tên cũ. Thân đổi, người vẫn là người ấy.' }] },
    { text: 'Mang luôn tên và dung mạo {nguoi}', effects: [{ [`${ID}_danh`]: 'moi' }] },
  ],
};

// Biến do hành động của mod đặt sẵn (openEncounter); khai báo để game kiểm nội dung, tuy_chon để không tự rút người khác.
const BIEN = {
  nguoi: { from: 'nguoi_o', tuy_chon: true },
  hon: { from: 'enemy', tag: [ID], tuy_chon: true },
};

function suKien() {
  return [
    {
      id: EV_BAT, kind: 'su_kien', ten: 'Di hồn: ra tay bắt thân', weight: 0, vars: BIEN,
      text: '{nguoi} đang ở trong tầm thần thức của ngươi. Thân này hợp với hồn ngươi tới đâu, phải đánh gục rồi mới soi tận được.\n',
      choices: [
        { text: 'Ra tay bắt sống', effects: [
          { time: 0.01 },
          { combat: '{nguoi}', ta_gay_su: true },
          { goto_scene: 'kham', if: 'won' },
          { [`${ID}_huy`]: true, if: { not_node_flag: 'won' } },
          { log: 'Ngươi không hạ được {nguoi}. Chuyện đoạt xá đành gác lại.', if: { not_node_flag: 'won' } },
        ] },
        { text: 'Thôi', effects: [{ [`${ID}_huy`]: true }, { log: 'Ngươi thu thần thức về, coi như chưa từng để ý.' }] },
      ],
      scenes: {
        kham: {
          text: '{nguoi} nằm gục dưới chân ngươi, thần thức rối loạn, chưa còn sức chống. Ngươi đặt tay lên trán, soi thấu từng đường kinh mạch.\n',
          choices: [
            { text: 'Di hồn ngay (chủ thân còn đầy oán khí)', hien_khi: { [`${ID}_du`]: 'ngay' }, effects: TRAN_THUC_HAI },
            { text: 'Phong vào Tỏa Hồn Quan', hien_khi: { [`${ID}_co_quan`]: true }, effects: [{ [`${ID}_phong`]: true }] },
            { text: 'Kết liễu', effects: [{ [`${ID}_giet`]: true }] },
            { text: 'Tha đi', effects: [{ [`${ID}_huy`]: true }, { log: 'Ngươi buông tay. {nguoi} lảo đảo bỏ chạy, không dám ngoái lại.' }] },
          ],
        },
        danh: CHON_DANH,
      },
    },
    {
      id: EV_DI_HON, kind: 'su_kien', ten: 'Di hồn hoán xá', weight: 0, vars: BIEN,
      text: 'Ngươi ngồi xếp bằng trước {nguoi}, kết ấn Di Hồn. Một khi nguyên anh rời thân thì không còn đường lui: thắng thì sống trong thân mới, thua thì hồn tan.\n',
      choices: [
        { text: 'Nguyên anh xuất khiếu', effects: TRAN_THUC_HAI },
        { text: 'Chưa phải lúc', effects: [{ [`${ID}_huy`]: true }, { log: 'Ngươi thu ấn. Chưa phải lúc.' }] },
      ],
      scenes: { danh: CHON_DANH },
    },
  ];
}

// ─── src/30_boot.js
// ═══════════ 30 · PHA BOOT: hành động, điều kiện, hiệu ứng, nhịp năm, điểm móc ═══════════
const soTrongTui = (nv, id) => Number(nv.tuiDo && nv.tuiDo[id]) || 0;
/** Số đại cảnh giới còn thiếu để về lại cảnh giới cao nhất hồn từng tới (0 = đã về). */
const canhGioiThieu = (d, nv) => (d && d.peak && nv ? Math.max(0, d.peak.cg - nv.canhGioi) : 0);
/** Có Tỏa Hồn Quan trong túi (giữ được thân tới Hóa Thần) thì trả bậc, không thì null. */
const quanHop = (nv, cg) => { for (const b of BAC_QUAN) if (b >= cg && soTrongTui(nv, itemQuan(b)) > 0) return b; return null; };

/** Điều kiện bảo khố: đệ tử tông tà / ma, Chân truyền, từ Kết Đan; bí pháp thêm: chưa học, chưa có trong túi. */
function dieuKienKho(ctx, d, mon) {
  const nv = ctx.run.nhanVat, tm = ctx.run.tongMon;
  const ds = [
    { ten: 'Đệ tử tông tà / ma', dat: laTongTa(ctx) },
    { ten: 'Chân truyền', dat: !!(tm && (tm.capBac ?? 0) >= KHO_CAP[mon]) },
    { ten: 'Từ Kết Đan', dat: nv.canhGioi >= 3 },
  ];
  if (mon === 'thuat') ds.push({ ten: 'Chưa học, chưa có trong túi', dat: !d.biPhap && soTrongTui(nv, ITEM_BI_PHAP) === 0 });
  return ds;
}
const namNay = (ctx) => Math.floor(ctx.run.nam ?? 0);

function soNamNguon(ctx, d, id, nguon) {
  if (nguon === 'quan' && d.quan[id]) return Math.max(0, namNay(ctx) - d.quan[id].nam);
  if (nguon === 'lo' && d.loDinh[id]) return Math.max(0, namNay(ctx) - d.loDinh[id].nam);
  return 0;
}
/** Nguồn của thân `id` khi bấm Di hồn ngoài trận: 'quan' | 'lo' | null. */
const nguonCua = (d, id) => (d.quan[id] ? 'quan' : d.loDinh[id] ? 'lo' : null);

/** Save cũ: NPC còn sống bị giữ trong quan bằng reserveNpc. Bản mới: chủ thân chết lúc phong, mod giữ bản chụp. */
const trongQuan = (n) => !!(n && n.song !== false && n.modJob && n.modJob.mod === ID);

/** Quan chứa hồn: biến thể của Tỏa Hồn Quan mang tên người, nằm trong túi. Trả id biến thể hoặc null. */
function taoVatQuan(ctx, h, n, cu) {
  if (cu) { try { h.removeItemVariant(cu); } catch (e) { /* còn tham chiếu: để game dọn */ } }
  try {
    const vid = h.addItemVariant(itemQuan(), {
      ten: `${TEN_QUAN[5]} · ${n.ten}`,
      gia: 0,
      mo_ta: `Trong quan phong thân ${n.ten} (${cgTen(n.canhGioi)}). Hồn chủ yếu dần mỗi năm, thân già nhanh gấp đôi. Không bán, không vứt; di hồn hoặc phá quan ở tab Di Hồn.`,
      tag: ['chi_khai_bao', ID, 'quan_chua_hon'],
    });
    hieuUng(ctx, [{ add_item: vid }]);
    const nv = ctx.run.nhanVat;
    if (!(nv.lockedItems || []).includes(vid)) nv.lockedItems = [...(nv.lockedItems || []), vid];
    return vid;
  } catch (e) { console.warn('[di_hon_hoan_xa] tạo quan chứa hồn:', e.message); return null; }
}
/** Bỏ thân khỏi quan: xóa sổ, gỡ món quan chứa hồn khỏi túi và xóa biến thể. Không thả / giết NPC. */
function boQuan(ctx, h, d, id) {
  const q = d.quan[id];
  delete d.quan[id];
  if (!q || !q.vat) return;
  const nv = ctx.run.nhanVat;
  if (nv.lockedItems) nv.lockedItems = nv.lockedItems.filter((x) => x !== q.vat);
  if (soTrongTui(nv, q.vat) > 0) hieuUng(ctx, [{ remove_item: q.vat }]);
  try { h.removeItemVariant(q.vat); } catch (e) { /* còn ở kho khác: để game tự dọn */ }
}

function giuNguoi(ctx, h, id, label) { try { h.reserveNpc(id, { label }); } catch (e) { console.warn('[di_hon_hoan_xa] giữ người:', e.message); } }
function thaNguoi(h, id) { try { h.releaseNpc(id); } catch (e) { /* bỏ qua */ } }
const BO_KHI_CHUP = ['annals', 'bag', 'gear', 'spoils', 'familiars', 'familiarWake', 'familiarWant', 'seen', 'bonds', 'lifeEvent', 'modJob'];
/** Bản chụp thân để giữ trong quan sau khi chủ thân chết ngoài đời (game có thể dọn bản ghi người chết). */
const chupThan = (n) => { const t = saoChep(n); for (const k of BO_KHI_CHUP) delete t[k]; t.song = true; return t; };
function gietNguoi(ctx, h, id) {
  thaNguoi(h, id);
  const n = ctx.run.npc[id];
  try { goiM('character/npc_life', 'dieAt', ctx, id, 'tu_nan', ctx.run.nam); } catch (e) { if (n) { n.song = false; n.namMat = ctx.run.nam; } }
  if (n) { n.biGiet = true; n.killedBy = 'player'; }
}

/** Mở trận thức hải: lưu d.tran (modifier enemySheet đọc từ save đã lưu) rồi mở sự kiện. */
function moDiHon(ctx, h, d, id, ev, nguon) {
  const n = thanCua(ctx, d, id);
  const soNam = soNamNguon(ctx, d, id, nguon);
  const k = khamThan(ctx, id, d, nguon, soNam);
  // Chụp sức main lúc mở trận: hồn chủ thân lấy sức này × R
  let main = null;
  try { const s = goiM('combat/sheet', 'playerSheet', ctx.run.nhanVat, ctx.content); main = { maxHp: s.maxHp, spellPower: s.spellPower, bodyPower: s.bodyPower, speed: s.speed }; } catch (e) { MOD.log('chụp sức main lỗi:', e && e.message); }
  d.tran = { npc: id, nguon, heSo: k.heSo ?? 1, soNam, main };
  d.than = { id, ten: n.ten, gioi: n.gioiTinh };
  luu(h, d);
  const ok = h.openEncounter(ev, { nguoi: id, hon: dichHonCua(n.canhGioi, n.tieuCanhGioi) });
  if (!ok) throw loiNC('Không mở được trận di hồn ở đây.');
}

// ── Nhập thân (hướng A: hồn giữ, xác nhận)
function nhapThan(ctx, h, d) {
  const id = d.tran.npc, nguon = d.tran.nguon;
  const nv = ctx.run.nhanVat, n = thanCua(ctx, d, id), content = ctx.content;
  const trongQuanCu = !!(d.quan[id] && d.quan[id].than);
  const root = canCotNpc(n) || {};
  const lan = (d.lan || 0) + 1;
  const hop = tinhHop(ctx, n, root, nguon, d.tran.soNam || 0).diem;
  const cg0 = nv.canhGioi, tieu0 = nv.tieuCanhGioi;
  const cg1 = Math.min(cg0, n.canhGioi);
  const tuoi1 = tuoiNpc(ctx, n);
  const ten1 = n.ten, gioi1 = n.gioiTinh;
  const haoCam = Number(n.haoCam) || 0;
  // 1. Gỡ hết mảnh khỏi kinh mạch cũ (về túi)
  try { goiM('character/kinh_mach', 'goHetManh', ctx); } catch (e) { MOD.log('goHetManh lỗi:', e && e.message); }
  const km0 = nv.kinhMach || {};
  // 2. Thể chất + thọ theo thể chất
  const tc0 = content.theChat.get(nv.theChat);
  const tc1 = content.theChat.get(root.theChat || 'the_chat.pham_the') || content.theChat.get('the_chat.pham_the');
  nv.lifespanBonusPct = (nv.lifespanBonusPct ?? 0) + ((tc1.dac_tinh && tc1.dac_tinh.tho_nhan) || 0) - ((tc0 && tc0.dac_tinh && tc0.dac_tinh.tho_nhan) || 0);
  // Kế hoạch mang chỉ số tính trên thân cũ (thể chất + số lần uống đan của thân cũ)
  const kh = keHoachMang(ctx, nv, d, tc1.id);
  nv.theChat = tc1.id;
  // Chỉ số mang theo: gốc + kỳ ngộ theo cặp thể chất (tiLeGoc), phần do đan theo tiLeDan; toàn bộ khoá, mở dần theo đại cảnh giới
  const dinh = Math.max(cg0, (d.peak && d.peak.cg) || 0);
  for (const st of CHI_SO_MANG) nv.chiSo[st] = 0;
  d.khoa = { mang: kh.mang, mo: {}, dinh, phan: 0 };
  d.danMang = kh.dan;
  nv.canhGioi = cg1;
  apKhoa(nv, d);
  nv.linhCan = saoChep(root.linhCan);
  // 3. Cảnh giới theo thân mới (Đại viên mãn của cảnh giới thân)
  nv.canhGioi = cg1;
  nv.tieuCanhGioi = 3;
  nv.peakStage = 3;
  nv.tuVi = 0;
  nv.binhCanh = 0;
  nv.peakCleared = undefined;
  if (nv.phamChat) for (const k of Object.keys(nv.phamChat)) if (Number(k) > cg1) delete nv.phamChat[k];
  if (cg1 < 3) delete nv.kimDan;
  if (cg1 < 4) delete nv.diTuong;
  // 4. Kinh mạch sinh lại theo thể chất + linh căn mới; giữ phần đã lĩnh ngộ (hồn nhớ công pháp)
  const rng = ctx.rngFor(`${ID}:kinh_mach:${lan}`);
  const km = goiM('character/kinh_mach', 'taoKinhMach', tc1, nv.linhCan, rng, goiM('character/linh_can', 'linhCanDef', content, nv.linhCan.pham));
  if (km0.daLinhNgo) km.daLinhNgo = [...km0.daLinhNgo];
  if (km0.mastery) km.mastery = { ...km0.mastery };
  nv.kinhMach = km;
  for (let v = 1; v <= cg1; v++) goiM('character/kinh_mach', 'moVung', nv, content, v, (v >= 2 && nv.phamChat && nv.phamChat[v]) || 'trung', rng);
  try { goiM('character/kinh_mach', 'syncGridShape', nv, content); } catch (e) { /* bỏ qua */ }
  // 5. Tuổi + thọ: thân mới, đan thọ của thân cũ mất theo; lần thứ n chỉ còn 0,5^(n−1) số năm còn lại
  // Kháng dược theo thân: thân mới chưa từng uống đan nào. Trấn tâm (calmUses) theo hồn: giữ, dời mốc tuổi để vẫn phai đúng nhịp
  const tuoiCu = nv.tuoi;
  nv.drugUses = {};
  nv.drugCapUses = {};
  for (const x of Object.values(nv.calmUses || {})) if (x && typeof x.tuoi === 'number') x.tuoi = tuoi1 - Math.max(0, tuoiCu - x.tuoi);
  nv.tuoi = tuoi1;
  nv.thoNguyenThem = 0;
  nv.lifespanLost = 0;
  if (lan > 1) {
    const con = goiM('character/character', 'thoNguyenToiDa', nv) - nv.tuoi;
    nv.lifespanLost = Math.max(0, Math.floor(con * (1 - Math.pow(0.5, lan - 1))));
  }
  nv.thuongThe = Math.max(nv.thuongThe || 0, 1);
  // 6. Hồn hao + nghiệp
  const ds = [{ stat: { than_thuc: -2 * lan } }];
  let nghiep = OPT().nghiep * lan; // ma niệm (nghiệp) +10 × số lần
  if (nguon === 'lo') nghiep += haoCam >= 70 ? 6 : haoCam >= 40 ? 3 : 0;
  ds.push({ nghiep });
  hieuUng(ctx, ds);
  // 7. Chủ thân chết (thân từ quan thì đã chết lúc phong)
  if (!trongQuanCu) gietNguoi(ctx, h, id);
  // 8. Sổ
  boQuan(ctx, h, d, id);
  delete d.loDinh[id];
  const peak = d.peak && d.peak.cg > cg0 ? d.peak : { cg: cg0, tieu: tieu0 };
  d.lan = lan;
  d.hop = hop;
  d.namHop = namNay(ctx);
  d.peak = peak.cg > cg1 ? peak : null;
  d.than = { id, ten: ten1, gioi: gioi1 };
  d.lich.push({ nam: namNay(ctx), ten: ten1, cg: cg1, nguon });
  d.tran = null;
  luu(h, d);
  ghi(ctx, `Nguyên anh ngươi chiếm trọn thức hải ${ten1}. Thân mới ${Math.floor(tuoi1)} tuổi, ${cgTenDu(cg1, 3)}, ${tenLinhCan(ctx, nv.linhCan)}, ${tenTheChat(ctx, nv.theChat)}. Kinh mạch phải xếp lại từ đầu; hợp thân ${hop}/100. Lần đoạt xá thứ ${lan}.`);
  if (d.khoa) ghi(ctx, `Thân mới chưa chứa nổi hồn cũ: chỉ số mang theo mới phát huy ${Math.round(d.khoa.phan * 100)}%, lên cảnh giới mở dần.`);
}

function ketTran(ctx, h) {
  const d = docData(h);
  if (!d.tran) return;
  const f = (ctx.enc && ctx.enc.nodeFlags) || {};
  const id = d.tran.npc, n = thanCua(ctx, d, id);
  const ten = n ? n.ten : 'chủ thân';
  const tuQuan = !!(d.quan[id] && d.quan[id].than);
  if (f.won) { nhapThan(ctx, h, d); return; }
  if (f.fled) {
    // Bỏ chạy giữa chừng, hoặc hết hiệp (game tính hết hiệp là bỏ chạy): nguyên anh kịp quay về thân cũ, thân kia hỏng
    hieuUng(ctx, [{ stat: { than_thuc: -3 } }, { injury: 2 }, { tho_nguyen: -Math.round(20 * Math.max(1, ctx.run.nhanVat.canhGioi)) }]);
    boQuan(ctx, h, d, id); delete d.loDinh[id];
    d.tran = null; luu(h, d);
    if (!tuQuan) gietNguoi(ctx, h, id);
    ghi(ctx, `Nguyên anh ngươi không nuốt nổi hồn ${ten}, đành rút về thân cũ. Thức hải ${ten} nát vụn, thân ấy không còn dùng được; hồn ngươi cũng rách một mảng.`);
    return;
  }
  // Thua: bị phản đoạt xá
  d.tran = null; luu(h, d);
  ghi(ctx, `Hồn ${ten} cắn ngược lại. Nguyên anh ngươi tan giữa thức hải người khác.`);
  try { goiM('kernel/time', 'endRun', ctx, 'tu_tran', `hồn ${ten}`); } catch (e) { MOD.log('endRun lỗi:', e && e.message); }
}

function datDanhTinh(ctx, h, cach) {
  const d = docData(h);
  if (cach !== 'moi' || !d.than) return;
  const nv = ctx.run.nhanVat;
  nv.ten = d.than.ten;
  if (d.than.gioi === 'nam' || d.than.gioi === 'nu') nv.gioiTinh = d.than.gioi;
  // Mất dấu: mỗi mối thù với thế lực 50% hạ một bậc; dấu bị lộ ma khí (gắn với mặt cũ) xóa hết
  let bot = 0;
  for (const [k, v] of Object.entries(ctx.run.thuOan || {})) {
    if (!v || typeof v.muc !== 'number' || h.random() >= 0.5) continue;
    v.muc -= 1; bot++;
    if (v.muc <= 0) delete ctx.run.thuOan[k];
  }
  if (ctx.run.exposed) ctx.run.exposed = {};
  ghi(ctx, `Từ nay ngươi là ${nv.ten}.${bot ? ` ${bot} mối thù mất dấu một phần.` : ''}`);
}

// ── Nhịp năm: bài xích, thân trong quan, lô đỉnh
function nhipNam(ctx, h) {
  const nam = namNay(ctx);
  const raw = ctx.run.modData && ctx.run.modData[ID];
  if (!raw) return;
  // Năm gốc: lần tính trước; chưa có thì năm sớm nhất mod bắt đầu theo dõi (phong quan / gieo cấm / nhập thân)
  let goc = raw.namXet;
  if (goc == null) {
    const ds = [raw.namHop, ...Object.values(raw.quan || {}).map((x) => x.nam), ...Object.values(raw.loDinh || {}).map((x) => x.nam)].filter((x) => typeof x === 'number');
    if (!ds.length) return;
    goc = Math.min(...ds);
  }
  if (nam <= goc) return;
  const d = docData(h), o = OPT(), nv = ctx.run.nhanVat;
  const soNam = Math.min(200, nam - goc);
  for (let i = 0; i < soNam; i++) {
    // Bài xích: (100 − hợp thân)% × 0,3 mỗi năm bị thương nhẹ; hợp thân +3 mỗi năm
    if (d.hop != null && d.hop < 100) {
      if (h.random() < ((100 - d.hop) / 100) * 0.3) { nv.thuongThe = Math.max(nv.thuongThe || 0, 1); ghi(ctx, 'Thân mới bài xích hồn, kinh mạch co giật mấy ngày liền.'); }
      d.hop = Math.min(100, d.hop + 3);
      if (d.hop >= 100) ghi(ctx, 'Hồn và thân đã hợp làm một, không còn bài xích.');
    }
    // Thân trong quan: già nhanh gấp đôi; người nhà có thể lần tới phá quan (hồn tan, thân mất)
    for (const [id, q] of Object.entries(d.quan)) {
      if (!chuanQuan(ctx, h, d, id)) continue;
      const n = q.than;
      n.namSinh = (n.namSinh ?? nam) - 1;
      const tho = thoNpc(n);
      if (tho && tuoiNpc(ctx, n) >= tho) { boQuan(ctx, h, d, id); ghi(ctx, `Thân ${n.ten} trong Tỏa Hồn Quan cạn thọ, hóa thành xác khô.`); continue; }
      if ((n.theLuc || n.master || n.parents) && h.random() < o.ti_le_cuu / 100) {
        boQuan(ctx, h, d, id);
        ghi(ctx, `Người nhà ${n.ten} lần theo dấu hồn, phá nát Tỏa Hồn Quan. Hồn ${n.ten} tan, thân ấy cũng mất.`);
      }
    }
    // Lô đỉnh: mỗi năm có tỉ lệ phát hiện hồn cấm (gần cảnh giới ngươi thì gấp đôi)
    for (const [id] of Object.entries(d.loDinh)) {
      const n = ctx.run.npc[id];
      if (!n || n.song === false) { delete d.loDinh[id]; continue; }
      const p = (o.ti_le_lo / 100) * (n.canhGioi >= nv.canhGioi - 1 ? 2 : 1);
      if (h.random() < p) {
        delete d.loDinh[id];
        n.haoCam = Math.min(Number(n.haoCam) || 0, -60);
        if (n.master === 'player') { delete n.master; n.exPupil = true; }
        n.danhPhan = 'tu_thu';
        hieuUng(ctx, [{ tam_ma: 2 }]);
        ghi(ctx, `${n.ten} phát hiện hồn cấm ngươi gieo trong thức hải, liều mạng phá cấm rồi bỏ đi. Thầy trò, thân thích từ nay thành tử thù.`);
      }
    }
  }
  d.namXet = nam;
  apKhoa(nv, d);
  luu(h, d);
}

/** Sau mỗi lần cộng tu vi (đột phá xong thì lần cộng kế tiếp thấy cảnh giới mới): mở thêm khoá chỉ số nếu đã lên cảnh giới. */
function moKhoaSau(ctx) {
  try {
    const raw = ctx && ctx.run && ctx.run.modData && ctx.run.modData[ID];
    if (!raw || !raw.khoa || raw.khoa.phan >= phanMo(ctx.run.nhanVat.canhGioi, raw.khoa.dinh)) return;
    apKhoa(ctx.run.nhanVat, raw);
    ghi(ctx, raw.khoa ? `Thân mới chứa thêm được hồn cũ: chỉ số mang theo phát huy ${Math.round(raw.khoa.phan * 100)}%.` : 'Thân mới đã chứa trọn hồn cũ: chỉ số mang theo phát huy đủ.');
  } catch (e) { console.warn('[di_hon_hoan_xa] mở khoá chỉ số:', e && e.message); }
}
/** Chuẩn hoá một thân trong quan: save cũ (NPC còn sống) thì chụp rồi cho chết; quan mất khỏi túi (game dọn đồ mod
 *  khi thiếu mod, hoặc lỡ vứt) thì trả lại. Trả false nếu thân không còn. */
function chuanQuan(ctx, h, d, id) {
  const q = d.quan[id];
  if (!q) return false;
  if (!q.than) {
    const n0 = ctx.run.npc[id];
    if (!n0 || n0.song === false) { boQuan(ctx, h, d, id); return false; }
    q.than = chupThan(n0);
    gietNguoi(ctx, h, id);
  }
  if (!q.vat || soTrongTui(ctx.run.nhanVat, q.vat) === 0) q.vat = taoVatQuan(ctx, h, q.than, q.vat);
  return true;
}

const laTaMa = (x) => x === 'ta' || x === 'ma';
/** Thế lực ở slot (cả tông người chơi tự lập, nằm trong factionOverlay) là tà / ma. */
function theLucTa(slot, ctx) {
  try {
    const f = M('world/faction').sectInfo;
    const si = typeof f === 'function' ? f(ctx || TT.game.readCtx(), slot) : null;
    if (si) return !!si.evil || laTaMa(si.place && si.place.chinh_ma);
  } catch (e) { /* game cũ: xét địa danh */ }
  try {
    const w = TT.game.env.world, s = (w.slots || []).find((x) => x && x.id === slot);
    const dd = s && s.dia_danh ? w.diaDanh(s.dia_danh) : null;
    return !!dd && laTaMa(dd.chinh_ma);
  } catch (e) { return false; }
}
/** Tông của người chơi là tông tà / ma (kể cả tông tự lập). */
const laTongTa = (ctx) => { const tm = ctx.run.tongMon; return !!(tm && tm.slot && theLucTa(tm.slot, ctx)); };
/** Chợ vùng tà: đất tà / ma (phe của thôn trấn, thành) hoặc thế lực tà / ma. */
function laNoiTa(slot, ctx) {
  try { if (laTaMa(TT.game.env.world.info(slot).phe)) return true; } catch (e) { /* bỏ qua */ }
  return theLucTa(slot, ctx);
}

function dangKyLuat(tt, mod) {
  mod.addContent({
    [`items/${ID}.yaml`]: vatPham(),
    [`enemies/ta_vat/${ID}.yaml`]: keDich(),
    [`encounters/${ID}.yaml`]: suKien(),
  });

  // ── Hành động (nút ở thẻ người / tab Di Hồn gọi qua tt.game.modAction)
  const A = {
    // Soi căn cốt bằng luật game (cao hơn một đại cảnh giới mới soi được)
    kham(ctx, args) {
      const loi = goiM('combat/npcRoot', 'revealNpcRoot', ctx, args.id);
      if (loi) throw loiNC(loi);
    },
    bat(ctx, args, h) {
      const d = docData(h), id = args.id, n = ctx.run.npc[id];
      const k = khamThan(ctx, id, d, 'ngay');
      if (!k.okBat) throw loiNC(`Chưa đủ điều kiện: ${k.dong.filter((x) => !x.dat).map((x) => x.ten).join(', ')}.`);
      const o = npcO(ctx, n);
      if (o && o !== ctx.run.viTri) throw loiNC('Người này không ở đây.');
      moDiHon(ctx, h, d, id, EV_BAT, 'ngay');
    },
    di_hon(ctx, args, h) {
      const d = docData(h), id = args.id, n = thanCua(ctx, d, id);
      const nguon = nguonCua(d, id);
      if (!nguon) throw loiNC('Thân này chưa phong trong quan, cũng chưa gieo hồn cấm.');
      const soNam = soNamNguon(ctx, d, id, nguon);
      if (nguon === 'lo' && soNam < NAM_DUONG_TOI_THIEU) throw loiNC(`Lô đỉnh mới dưỡng ${soNam} năm, cần ${NAM_DUONG_TOI_THIEU}.`);
      if (nguon === 'lo') { const o = npcO(ctx, n); if (o && o !== ctx.run.viTri) throw loiNC('Lô đỉnh không ở đây.'); }
      const k = khamThan(ctx, id, d, nguon, soNam);
      if (!k.ok) throw loiNC(`Chưa đủ điều kiện: ${k.dong.filter((x) => !x.dat).map((x) => x.ten).join(', ')}.`);
      moDiHon(ctx, h, d, id, EV_DI_HON, nguon);
    },
    gieo(ctx, args, h) {
      const d = docData(h), id = args.id, n = ctx.run.npc[id], nv = ctx.run.nhanVat;
      if (nv.canhGioi < OPT().cg_toi_thieu || !d.biPhap) throw loiNC(`Cần từ ${cgTen(OPT().cg_toi_thieu)} và đã học Di Hồn Hoán Xá Thuật.`);
      if (!laLoDinhDuoc(ctx, id)) throw loiNC('Chỉ gieo được lên đồ đệ hoặc con cháu của ngươi.');
      if (d.loDinh[id]) throw loiNC('Đã gieo hồn cấm rồi.');
      const o = npcO(ctx, n); if (o && o !== ctx.run.viTri) throw loiNC('Người này không ở đây.');
      d.loDinh[id] = { nam: namNay(ctx) };
      luu(h, d);
      hieuUng(ctx, [{ tam_ma: 1 }]);
      ghi(ctx, `Ngươi gieo một sợi hồn cấm vào thức hải ${n.ten}. Từ nay thân ấy được dưỡng cho ngươi.`);
    },
    go_cam(ctx, args, h) {
      const d = docData(h); delete d.loDinh[args.id]; luu(h, d);
      ghi(ctx, 'Ngươi rút hồn cấm về. Người kia không hay biết gì.');
    },
    tha(ctx, args, h) {
      const d = docData(h), id = args.id, n = thanCua(ctx, d, id);
      if (!d.quan[id]) return;
      boQuan(ctx, h, d, id); luu(h, d);
      ghi(ctx, `Ngươi phá Tỏa Hồn Quan. Hồn ${n ? n.ten : 'trong quan'} tan, thân ấy hóa tro.`);
    },
  };
  for (const [ten, fn] of Object.entries(A)) mod.addAction(ten, (ctx, args, h) => { fn(ctx, args || {}, h); return 'khong_tick'; });

  // ── Điều kiện
  mod.addCondition(`${ID}_du`, (v, ctx, h) => { const d = docData(h); return !!d.tran && khamThan(ctx, d.tran.npc, d, v).ok; }, { describe: () => 'đủ điều kiện di hồn' });
  mod.addCondition(`${ID}_co_quan`, (v, ctx, h) => {
    const d = docData(h), n = d.tran && ctx.run.npc[d.tran.npc];
    return !!n && (quanHop(ctx.run.nhanVat, n.canhGioi) != null) === !!v;
  }, { describe: () => 'có Tỏa Hồn Quan đủ bậc trong túi' });

  // Bảo khố: xem dieuKienKho
  mod.addCondition(`${ID}_kho_ta`, (v, ctx, h) => {
    return theLucTa(ctx.run.viTri, ctx) && dieuKienKho(ctx, docData(h), v === 'thuat' ? 'thuat' : 5).every((x) => x.dat);
  }, { describe: () => 'ở tông tà đạo, đủ điều kiện bảo khố' });
  mod.patchContent({ 'ev.bao_kho': { choices: { $append: luaChonBaoKho() } } });
  try {
    tt.assets.set('item', ITEM_BI_PHAP, ANH.thuat);
    for (const b of BAC_QUAN) tt.assets.set('item', itemQuan(b), ANH.quan);
  } catch (e) { console.warn('[di_hon_hoan_xa] ảnh:', e.message); }

  // ── Hiệu ứng
  mod.addEffect(`${ID}_hoc`, (v, ctx, enc, h) => {
    const d = docData(h); d.biPhap = true; luu(h, d);
    ghi(ctx, 'Tấm da bốc cháy trong tay ngươi. Từng chữ Di Hồn Hoán Xá Thuật đã khắc vào nguyên thần.');
  });
  mod.addEffect(`${ID}_ket`, (v, ctx, enc, h) => ketTran(ctx, h));
  mod.addEffect(`${ID}_danh`, (v, ctx, enc, h) => datDanhTinh(ctx, h, v));
  mod.addEffect(`${ID}_huy`, (v, ctx, enc, h) => { const d = docData(h); if (d.tran) { d.tran = null; luu(h, d); } });
  mod.addEffect(`${ID}_phong`, (v, ctx, enc, h) => {
    const d = docData(h); if (!d.tran) return;
    const id = d.tran.npc, n = ctx.run.npc[id], bac = quanHop(ctx.run.nhanVat, n.canhGioi);
    if (bac == null) return;
    hieuUng(ctx, [{ remove_item: itemQuan(bac) }]);
    const than = chupThan(n);
    d.quan[id] = { nam: namNay(ctx), bac, than, vat: taoVatQuan(ctx, h, than) };
    d.tran = null; luu(h, d);
    gietNguoi(ctx, h, id); // ngoài đời người này đã chết; thân và hồn chỉ còn trong quan
    ghi(ctx, `Ngươi phong ${n.ten} vào ${TEN_QUAN[bac]}, cất vào túi. Ngoài đời ${n.ten} coi như đã chết. Hồn trong quan sẽ yếu dần, còn thân thì già nhanh gấp đôi.`);
  });
  mod.addEffect(`${ID}_giet`, (v, ctx, enc, h) => {
    const d = docData(h); if (!d.tran) return;
    const id = d.tran.npc, n = ctx.run.npc[id];
    d.tran = null; luu(h, d);
    gietNguoi(ctx, h, id);
    ghi(ctx, `Ngươi bóp nát thức hải ${n ? n.ten : 'kẻ kia'}.`);
  });

  // ── Nhịp năm
  // Game gọi tick hook mỗi nhịp (5 năm); nhipNam tự bù đủ số năm đã qua
  mod.addTickHook((ctx, _x, h) => { try { nhipNam(ctx, h); } catch (e) { console.error('[di_hon_hoan_xa] nhịp năm:', e && e.stack); throw e; } });

  // ── Điểm móc
  // Sức "Hồn chủ thân" = sức main lúc mở trận × R (d.tran.heSo). Bản lưu cũ chưa có d.tran.main thì dùng cách cũ: khuôn × R, máu ×√R.
  mod.modify('enemySheet', (a) => {
    const v = a.value;
    if (typeof a.enemy !== 'string' || !a.enemy.startsWith(`enemy.${ID}_hon_`)) return v;
    const t = dataNow().tran, k = t && t.heSo > 0 ? t.heSo : 1, m = t && t.main;
    if (m && m.maxHp > 0 && m.spellPower >= 0) {
      const out = { ...v, maxHp: Math.max(1, m.maxHp * k), spellPower: m.spellPower * k };
      if (v.bodyPower !== undefined) out.bodyPower = (m.bodyPower ?? m.spellPower) * k;
      if (m.speed > 0) out.speed = m.speed; // ngang tốc với main
      return out;
    }
    const out = { ...v, maxHp: Math.max(1, v.maxHp * Math.sqrt(k)), spellPower: v.spellPower * k };
    if (v.bodyPower !== undefined) out.bodyPower = v.bodyPower * k;
    return out;
  });
  // Bài xích: đột phá trừ (100 − hợp thân)/10 %
  mod.modify('breakthroughChance', (a) => {
    const d = dataNow();
    if (d.hop == null || d.hop >= 100) return a.value;
    return Math.max(0, a.value - (100 - d.hop) / 1000);
  });
  // Bí pháp: mọi đạo từ Kết Đan, học rồi thì thôi
  mod.modify('itemUseBlock', (a) => {
    if (a.id !== ITEM_BI_PHAP) return a.value;
    let run; try { run = TT.state().run; } catch (e) { return a.value; }
    if (!run) return a.value;
    if (dataCua(run).biPhap) return 'Đã học Di Hồn Hoán Xá Thuật rồi.';
    if (run.nhanVat.canhGioi < 3) return 'Phải từ Kết Đan mới đọc nổi bí pháp này.';
    return a.value;
  });
  // Chợ vùng tà bày bí pháp (khi chưa học) và Tỏa Hồn Quan cho mọi đạo từ Kết Đan, mỗi món chỉ ở ~5% tiệm, mỗi 10 năm đổi tiệm
  const TI_LE_TIEM = 5, CHU_KY_TIEM = 10;
  const bamTiem = (k) => { let x = 2166136261; for (let i = 0; i < k.length; i++) { x ^= k.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
  mod.modify('shopShelf', (a) => {
    const v = a.value;
    if (!laNoiTa(a.slot)) return v;
    let run; try { run = TT.state().run; } catch (e) { return v; }
    if (!run) return v;
    const cg = run.nhanVat.canhGioi, them = [], ky = Math.floor((run.nam ?? 0) / CHU_KY_TIEM);
    if (cg >= 3 && bamTiem(`${ID}|quan|${ky}|${a.slot}|${a.shop}`) * 100 < TI_LE_TIEM) them.push(itemQuan());
    if (cg >= 3 && !dataCua(run).biPhap && bamTiem(`${ID}|thuat|${ky}|${a.slot}|${a.shop}`) * 100 < TI_LE_TIEM) them.push(ITEM_BI_PHAP);
    return [...v, ...them.filter((x) => !v.includes(x))];
  });
  // Người trong quan không hiện trong danh sách "người ở đây" (vị trí giữ nguyên để luật khác của game không vỡ)
  try {
    mod.patch('core/character/place_people', 'computeAcquaintancesAt', (goc) => function () {
      const ds = goc.apply(this, arguments);
      return Array.isArray(ds) ? ds.filter((x) => !(Array.isArray(x) && trongQuan(x[1]))) : ds;
    });
  } catch (e) { mod.log('Không vá được danh sách người ở đây (người trong quan vẫn hiện):', e && e.message); }
  // Hồn nhớ đường (tới cảnh giới cao nhất hồn từng tới):
  //  · tu luyện ×(số đại cảnh giới còn thiếu + 1): thiếu 1 → ×2, thiếu 2 → ×3, thiếu 4 → ×5
  //  · tự qua bình cảnh (đột phá vẫn theo tỉ lệ thường)
  try {
    mod.patch('core/character/character', 'cultivationSpeed', (goc) => function (nv, content) {
      const x = goc.call(this, nv, content);
      try {
        const run = TT.state().run;
        const thieu = run && nv && nv.tuiDo ? canhGioiThieu(dataCua(run), nv) : 0;
        if (thieu > 0 && typeof x === 'number') return x * (thieu + 1);
      } catch (e) { /* bỏ qua */ }
      return x;
    });
  } catch (e) { mod.log('Không thay được tốc độ tu luyện (hồn nhớ đường tắt):', e && e.message); }
  try {
    mod.patch('core/character/character', 'addCultivation', (goc) => function (ctx, n) {
      try {
        const nv = ctx && ctx.run && ctx.run.nhanVat;
        if (nv && n > 0 && canhGioiThieu(dataCua(ctx.run), nv) > 0) {
          const nguong = goiM('character/character', 'binhCanhThreshold', nv);
          if (nguong !== undefined) {
            if (nv.tieuCanhGioi >= 3) nv.peakCleared = true;
            else nv.binhCanh = Math.max(Number(nv.binhCanh) || 0, nguong);
          }
        }
      } catch (e) { /* bỏ qua */ }
      const kq = goc.apply(this, arguments);
      moKhoaSau(ctx);
      return kq;
    });
  } catch (e) { mod.log('Không vá được bình cảnh (hồn nhớ đường không tự qua bình cảnh):', e && e.message); }
  // Bí pháp chỉ bán 1 bản
  try {
    mod.patch('core/world/market_rules', 'baseStock', (goc) => function (_ctx, itemId) {
      return itemId === ITEM_BI_PHAP ? 1 : goc.apply(this, arguments);
    });
  } catch (e) { mod.log('Không chỉnh được số bí pháp trên kệ:', e && e.message); }
}

// ─── src/40_ui.js
// ═══════════ 40 · GIAO DIỆN: khối trên thẻ người + tab "Di Hồn" ở bảng nhân vật ═══════════
const tao = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const MAU_DAT = '#3a7d44', MAU_THIEU = '#b3261e';
const so2 = (x) => Number(x).toFixed(2).replace('.', ',');
const nam = (x) => (x == null || !Number.isFinite(Number(x)) ? '?' : Math.floor(Number(x)));

/** Nút ⓘ: bấm để mở / đóng phần giải thích (luật text: chữ ngắn, giải thích dài để trong ⓘ). */
function oI(html) {
  const w = tao('span');
  const b = tao('span', null, ' ⓘ');
  b.style.cssText = 'cursor:pointer;opacity:.7';
  const p = tao('div', null, html);
  p.style.cssText = 'display:none;margin:4px 0;padding:6px 8px;border:1px solid rgba(0,0,0,.15);border-radius:4px;font-size:12px;line-height:1.45';
  b.addEventListener('click', (e) => { e.stopPropagation(); p.style.display = p.style.display === 'none' ? 'block' : 'none'; });
  w.append(b);
  return { nut: w, khung: p };
}
const ul = (ds) => `<ul style="margin:0;padding-left:16px">${ds.map((x) => `<li>${x}</li>`).join('')}</ul>`;

function nutGame(chu, phu, onClick, tat) {
  const b = document.createElement('button');
  b.type = 'button';
  b.append(chu);
  if (phu) { const sm = document.createElement('small'); sm.textContent = phu; b.append(sm); }
  if (tat) { b.disabled = true; b.style.opacity = '.5'; }
  b.addEventListener('click', onClick);
  return b;
}

function act(ten, args) {
  try { TT.game.modAction(ID, ten, args || {}); return true; } catch (e) { try { TT.ui.toast(String((e && e.message) || e)); } catch (x) { /* bỏ qua */ } return false; }
}
async function hoi(title, text, ok) {
  try { return await TT.ui.confirm({ title, text, ok: ok || 'Đồng ý' }); } catch (e) { return window.confirm(`${title}\n\n${text}`); }
}

/** Bảng khám thân (HTML, để trong ⓘ). */
function htmlKham(ctx, k) {
  const dong = k.dong.map((x) => `<li><b style="color:${x.dat ? MAU_DAT : MAU_THIEU}">${x.dat ? '✓' : '✗'} ${esc(x.ten)}</b>: ${esc(x.chu)}</li>`).join('');
  let s = `<b>Điều kiện</b><ul style="margin:0 0 4px;padding-left:16px">${dong}</ul>`;
  if (k.hop) s += `<b>Hợp thân ${k.hop.diem}/100</b>${ul(k.hop.phan.map(([t, v]) => `${esc(t)}: ${v > 0 ? '+' : ''}${v}`))}`;
  if (k.xem) {
    const x = k.xem;
    s += `<b>Thân mới</b>${ul([
      `Linh căn: ${esc(tenLinhCan(ctx, x.linhCan))}`,
      `Thể chất: ${esc(tenTheChat(ctx, x.theChat || 'the_chat.pham_the'))}`,
      `Chỉ số mang theo: gốc + kỳ ngộ ${Math.round(x.mang.tiLeGoc * 100)}%, phần do đan ${Math.round(x.mang.tiLe * 100)}%; khoá, ở ${esc(cgTen(x.cg))} phát huy ${Math.round(phanMo(x.cg, x.dinh) * 100)}%`,
      ...CHI_SO_MANG.filter((st) => x.mang.that[st] !== x.mang.mang[st] || x.mang.mang[st]).map((st) => `· ${TEN_CHI_SO[st]} ${x.mang.that[st]} → ${x.mang.mang[st]} (lúc đầu ${moTheo(x.mang.mang[st], st, phanMo(x.cg, x.dinh))})`),
      `Tuổi ${nam(x.tuoi)}, thọ còn ~${nam(x.thoCon)} năm (thân hiện tại còn ${nam(x.thoHienCon)})`,
      `Cảnh giới về ${esc(cgTenDu(x.cg, 3))}; kinh mạch sinh lại, công pháp về túi`,
      `Trận thức hải ${k.doKho}: hồn ×${so2(k.heSo)} sức ngươi, thần thức ${k.tt ? `${k.tt.co}/${k.tt.can}` : '?'} (thiếu thì nặng). Một mình, thua là chết.`,
    ])}`;
  }
  return s;
}
const lyDoThieu = (k) => k.dong.filter((x) => !x.dat).map((x) => x.ten).join(', ');

async function xacNhanDiHon(ctx, k, ten, nguon) {
  const x = k.xem || {};
  const text = [
    `Thua trận thức hải là chết, hết kiếp. Trận ${k.doKho}: hồn bằng ×${so2(k.heSo)} sức ngươi, thần thức ${k.tt ? `${k.tt.co}/${k.tt.can}` : '?'}. Một mình, không mang đệ.`,
    `Thân ${ten}: ${nam(x.tuoi)} tuổi, thọ còn ~${nam(x.thoCon)} năm (hiện còn ${nam(x.thoHienCon)}).`,
    `Cảnh giới về ${cgTenDu(x.cg, 3)}, kinh mạch xếp lại, hợp thân ${k.hop ? k.hop.diem : '?'}/100.`,
    x.mang ? `Chỉ số: gốc + kỳ ngộ giữ ${Math.round(x.mang.tiLeGoc * 100)}%, phần do đan giữ ${Math.round(x.mang.tiLe * 100)}%, toàn bộ khoá; lúc đầu phát huy ${Math.round(phanMo(x.cg, x.dinh) * 100)}%, lên cảnh giới mở dần.` : '',
    nguon === 'ngay' ? 'Di hồn ngay sau trận: chủ thân còn đầy oán khí, trận nặng hơn.' : '',
  ].filter(Boolean).join('\n');
  return hoi(`Di hồn vào ${ten}?`, text, 'Di hồn');
}

function dongCardPopup(el) { const n = el.closest('.ppl-card-pop'); const c = n && n.querySelector('.ppl-close'); if (c) c.click(); }

function veNpcCard(el, npcId) {
  el.replaceChildren();
  const run = TT.state().run;
  if (!run || run.ketThuc) return;
  const nv = run.nhanVat, n = run.npc && run.npc[npcId];
  if (!n || n.song === false) return;
  const o = OPT();
  if (nv.canhGioi < o.cg_toi_thieu) return;
  const ctx = TT.game.readCtx();
  const d = dataCua(run);
  const nguon = nguonCua(d, npcId) || 'ngay';
  const soNam = soNamNguon(ctx, d, npcId, nguon);
  el.append(tao('div', 'ppl-cmd-title', TEN));
  const luoi = tao('div', 'ppl-cmds');
  const root = canCotNpc(n);
  if (!root && nv.canhGioi > n.canhGioi) {
    el.append(tao('div', null, 'Chưa soi căn cốt.'));
    luoi.append(nutGame('Khám thân', 'soi căn cốt', () => { if (act('kham', { id: npcId })) veNpcCard(el, npcId); }));
    el.append(luoi);
    return;
  }
  const k = khamThan(ctx, npcId, d, nguon, soNam);
  const i = oI(htmlKham(ctx, k));
  const tom = tao('div');
  tom.style.margin = '2px 0';
  const nhan = nguon === 'quan' ? `Trong quan ${soNam} năm · ` : nguon === 'lo' ? `Lô đỉnh · dưỡng ${soNam}/${NAM_DUONG_TOI_THIEU} năm · ` : '';
  tom.append(k.hop ? `${nhan}Hợp thân ${k.hop.diem}/100 · trận ${k.doKho}` : `${nhan}Chưa đủ điều kiện`, i.nut);
  el.append(tom, i.khung);
  if (!k.ok && !(nguon === 'ngay' && k.okBat)) {
    const t = tao('div', null, `Thiếu: ${esc(lyDoThieu(k))}`);
    t.style.cssText = `color:${MAU_THIEU};font-size:12px`;
    el.append(t);
  }
  if (nguon === 'ngay') {
    luoi.append(nutGame('Bắt thân', 'đánh gục rồi khám', async () => {
      dongCardPopup(el);
      const ok = await hoi(`Ra tay bắt ${n.ten}?`, `Đánh gục rồi mới chọn: di hồn ngay, phong vào Tỏa Hồn Quan, kết liễu hoặc tha.\nRa tay trước thì kết thù như mọi lần gây sự.`, 'Ra tay');
      if (ok) act('bat', { id: npcId });
    }, !k.okBat));
    if (laLoDinhDuoc(ctx, npcId)) {
      luoi.append(nutGame('Gieo hồn cấm', 'dưỡng làm lô đỉnh', async () => {
        dongCardPopup(el);
        const ok = await hoi(`Gieo hồn cấm vào ${n.ten}?`, `Dưỡng đủ ${NAM_DUONG_TOI_THIEU} năm thì di hồn được, hợp thân +2 mỗi năm (tối đa +30), trận dễ dần.\nMỗi năm ${o.ti_le_lo}% bị phát hiện (gần cảnh giới ngươi thì gấp đôi): người ấy phản sư, thành tử thù.\nTâm ma +1.`, 'Gieo');
        if (ok) act('gieo', { id: npcId });
      }));
    }
  } else {
    const du = k.ok && (nguon !== 'lo' || soNam >= NAM_DUONG_TOI_THIEU);
    luoi.append(nutGame('Di hồn', nguon === 'lo' && soNam < NAM_DUONG_TOI_THIEU ? `còn ${NAM_DUONG_TOI_THIEU - soNam} năm` : `trận ${k.doKho}`, async () => {
      dongCardPopup(el);
      if (await xacNhanDiHon(ctx, k, n.ten, nguon)) act('di_hon', { id: npcId });
    }, !du));
    if (nguon === 'lo') luoi.append(nutGame('Gỡ hồn cấm', '', () => { if (act('go_cam', { id: npcId })) veNpcCard(el, npcId); }));
    if (nguon === 'quan') luoi.append(nutGame('Phá quan', 'hồn tan', () => { if (act('tha', { id: npcId })) veNpcCard(el, npcId); }));
  }
  el.append(luoi);
}

function veTab(el) {
  el.replaceChildren();
  const run = TT.state().run;
  if (!run) return;
  const nv = run.nhanVat, o = OPT(), d = dataCua(run);
  const ctx = TT.game.readCtx();
  const goc = tao('div');
  goc.style.cssText = 'max-width:620px';
  el.append(goc);
  const hang = (label, value, giaiThich) => {
    const r = tao('div');
    r.style.cssText = 'display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-bottom:1px solid rgba(0,0,0,.06)';
    const t = tao('span'); t.textContent = label; t.style.opacity = '.75';
    const v = tao('span'); v.textContent = value;
    r.append(t, v);
    goc.append(r);
    if (giaiThich) { const i = oI(giaiThich); v.append(i.nut); goc.append(i.khung); }
  };
  const duCg = nv.canhGioi >= o.cg_toi_thieu;
  const so = (x) => Math.round(x).toLocaleString('vi-VN');
  hang('Điều kiện', duCg ? 'Đủ' : `Cần ${cgTen(o.cg_toi_thieu)}`, ul([
    `Mọi đạo, từ ${esc(cgTen(o.cg_toi_thieu))}. Chính tu dùng cũng gánh ma niệm, tâm ma.`,
    'Thân: kém ngươi ≥ 1 đại cảnh giới, đã tu, có linh căn.',
    'Luyện hồn, huyết ma: hợp thân +10, trận ×0,8.',
  ]));
  hang('Bí pháp', d.biPhap ? 'Đã học' : 'Chưa học', d.biPhap ? null : ul([
    `Bảo khố: ${so(KHO_GIA.thuat)} cống hiến · chợ đất tà: ~${so(GIA_BI_PHAP * 1.5)} linh thạch.`,
    'Từ Kết Đan, dùng trong túi để học.',
  ]));
  hang(TEN_QUAN[5], soTrongTui(nv, itemQuan()) ? `Có ${soTrongTui(nv, itemQuan())}` : 'Chưa có', ul([
    `Bảo khố: ${so(KHO_GIA[5])} cống hiến · chợ đất tà: ~${so(GIA_QUAN[5] * 1.5)} linh thạch.`,
    'Phong thân tới Hóa Thần, mỗi quan dùng một lần.',
  ]));
  hang('Chợ đất tà', `Mọi đạo, từ Kết Đan`, ul([
    'Chợ ở thôn, trấn, thành, tông phe tà / ma.',
    'Chính tu vào đất tà dễ bị nhận ra, gây sự. Liễm tức che được.',
  ]));
  {
    const dk = dieuKienKho(ctx, d, d.biPhap ? 5 : 'thuat');
    const thieu = dk.filter((x) => !x.dat);
    hang('Bảo khố', thieu.length ? `Chưa hiện (${thieu.length} thiếu)` : 'Có hàng', ul([
      ...dk.map((x) => `<b style="color:${x.dat ? MAU_DAT : MAU_THIEU}">${x.dat ? '✓' : '✗'}</b> ${x.ten}`),
    ]));
  }
  hang('Đã đoạt xá', o.lan_toi_da > 0 ? `${d.lan}/${o.lan_toi_da} lần` : `${d.lan} lần`, ul([
    `Lần n: thần thức −2n, ma niệm +${o.nghiep}n (lô đỉnh thân thiết +3 / +6), thọ thân mới ×0,5^(n−1).`,
    `Trận: hồn = sức ngươi × R, R = 0,6 × (thần thức cần ÷ của ngươi, kẹp 0,5–2,5) × nguồn thân. Lần tới cần ${o.tt_moc + o.tt_tang * d.lan}, mỗi lần sau +${o.tt_tang}.`,
    'Gốc + kỳ ngộ giữ: Phàm → Phàm 70%, Phàm ↔ hiếm 80%, hiếm → hiếm 90% (+5% mỗi phía Âm Hồn / Cửu U).',
    'Phần do đan giữ 70%, mỗi phía: Âm Hồn +10%, Cửu U +5%, Trường Sinh −15%, Bách Thảo −25%.',
    'Trừ dồn qua mỗi lần. Kháng dược xoá.',
  ]));
  if (d.hop != null && d.hop < 100) hang('Hợp thân', `${d.hop}/100`, ul([
    `Đột phá −${((100 - d.hop) / 10).toFixed(1)}%, mỗi năm ${(((100 - d.hop) / 100) * 30).toFixed(0)}% bị thương nhẹ.`,
    '+3 mỗi năm, tới 100 hết bài xích.',
  ]));
  { const thieu = canhGioiThieu(d, nv);
    if (thieu > 0) hang('Hồn nhớ đường', `Tu ×${thieu + 1} tới ${cgTen(d.peak.cg)}`, ul([
      'Tu ×(số đại cảnh giới còn thiếu + 1).',
      'Tự qua bình cảnh tới cảnh giới cũ, đột phá như thường.',
    ])); }
  if (d.khoa) hang('Chỉ số khoá', `Phát huy ${Math.round((d.khoa.phan || 0) * 100)}%`, ul([
    ...CHI_SO_MANG.filter((st) => d.khoa.mang[st]).map((st) => `${TEN_CHI_SO[st]}: ${d.khoa.mo[st] || 0}/${d.khoa.mang[st]}`),
    `Mở theo cảnh giới hiện tại ÷ ${esc(cgTen(d.khoa.dinh))}, về lại thì trả đủ.`,
    'Chỉ số kiếm ở thân mới không khoá. Gỡ mod: phần khoá vẫn trong save.',
  ]));

  const ds = (tieuDe, ids, nguon) => {
    if (!ids.length) return;
    goc.append(tao('div', 'ppl-cmd-title', tieuDe));
    for (const id of ids) {
      const n = thanCua(ctx, d, id);
      if (!n) continue;
      const soNam = soNamNguon(ctx, d, id, nguon);
      const k = khamThan(ctx, id, d, nguon, soNam);
      const khoi = tao('div');
      khoi.style.cssText = 'margin:4px 0 8px;padding-top:6px;border-top:1px solid rgba(0,0,0,.12)';
      const i = oI(htmlKham(ctx, k));
      const dong = tao('div');
      dong.append(`${n.ten} · ${cgTenDu(n.canhGioi, n.tieuCanhGioi)} · ${nguon === 'quan' ? `trong quan ${soNam} năm` : `dưỡng ${soNam}/${NAM_DUONG_TOI_THIEU} năm`} · hợp thân ${k.hop ? k.hop.diem : '?'}`, i.nut);
      khoi.append(dong, i.khung);
      const nut = tao('div', 'ppl-cmds');
      if (!canCotNpc(n)) nut.append(nutGame('Khám thân', 'soi căn cốt', () => act('kham', { id })));
      const du = k.ok && (nguon !== 'lo' || soNam >= NAM_DUONG_TOI_THIEU);
      nut.append(nutGame('Di hồn', du ? `trận ${k.doKho}` : lyDoThieu(k) || `còn ${NAM_DUONG_TOI_THIEU - soNam} năm`, async () => {
        if (await xacNhanDiHon(ctx, k, n.ten, nguon)) act('di_hon', { id });
      }, !du));
      if (nguon === 'quan') nut.append(nutGame('Phá quan', 'hồn tan', () => act('tha', { id })));
      else nut.append(nutGame('Gỡ hồn cấm', '', () => act('go_cam', { id })));
      khoi.append(nut);
      goc.append(khoi);
    }
  };
  ds('Thân trong Tỏa Hồn Quan', Object.keys(d.quan), 'quan');
  ds('Lô đỉnh đang dưỡng', Object.keys(d.loDinh), 'lo');
  if (d.lich.length) {
    goc.append(tao('div', 'ppl-cmd-title', 'Các thân đã dùng'));
    for (const x of d.lich) goc.append(tao('div', null, `Năm ${x.nam}: ${esc(x.ten)} (${esc(cgTen(x.cg))})`));
  }
  if (!Object.keys(d.quan).length && !Object.keys(d.loDinh).length && duCg) {
    goc.append(tao('div', null, 'Khám thân, bắt, gieo hồn cấm: ở thẻ người (Nhân mạch / Người ở đây).'));
  }
}

/** Gắn vẽ lại theo state (khối còn trên trang thì vẽ lại, rời trang thì thôi theo dõi). */
function theoDoi(el, ve) {
  ve();
  let cu = null;
  try { cu = TT.state().run; } catch (e) { cu = null; }
  let huy = null;
  try {
    huy = TT.subscribe(() => {
      if (!el.isConnected) { if (typeof huy === 'function') huy(); return; }
      let r; try { r = TT.state().run; } catch (e) { return; }
      if (r === cu) return;
      cu = r;
      try { ve(); } catch (e) { MOD.log('Vẽ lại lỗi:', e && e.message); }
    });
  } catch (e) { /* game cũ không có subscribe */ }
}

function dangKyGiaoDien(tt, mod) {
  try {
    mod.ui.addSlot('npcCard', {
      id: 'di_hon', title: TEN,
      mount(el, tt2, npcId) { theoDoi(el, () => { try { veNpcCard(el, npcId); } catch (e) { mod.log('Thẻ người lỗi:', e && e.message); } }); },
    });
  } catch (e) { mod.log('Game chưa có chỗ cắm npcCard:', e && e.message); }
  try {
    mod.ui.addSlot('characterTab', {
      id: 'di_hon', title: 'Di Hồn',
      mount(el) { theoDoi(el, () => { try { veTab(el); } catch (e) { mod.log('Tab Di Hồn lỗi:', e && e.message); } }); },
    });
  } catch (e) { mod.log('Game chưa có chỗ cắm characterTab:', e && e.message); }
}

  return {
    id: ID, name: TEN, version: PHIEN_BAN, apiVersion: 1, author: 'Stmfko',
    boot(tt, mod) { TT = tt; MOD = mod; dangKyLuat(tt, mod); },
    ready(tt, mod) { TT = tt; MOD = mod; dangKyGiaoDien(tt, mod); },
  };
})());
