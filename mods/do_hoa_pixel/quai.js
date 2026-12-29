// Tranh quai, tu si dich, NPC cung danh va linh thu. Tranh cua Thai Binh Duong (Van Kiep Hoa Do Giam), nam san trong goi.
import { resolveEnemyArt, evolvePetArt, detectPetTierFromObj, PET_FORM, chonMau, EXACT_ID_MAP, MAU_CO } from './hdg/enemy_engine.js';
import { RIENG_GAME, MUC_DUNG_ANH_GAME } from './hdg/rieng_game.js';
import { TEP } from './hdg/tep.js';

const CO = new Set(TEP), RIENG = new Set();
for (const t of TEP) {
  const m = /^enemy_body\/(.+)$/.exec(t)?.[1]; if (!m) continue;
  const v = /^(.+)_m(\d+)$/.exec(m);
  if (v) { (MAU_CO[v[1]] ??= { 1: v[1] })[v[2]] ??= m; } else if (m.startsWith('id_')) EXACT_ID_MAP['enemy.' + m.slice(3)] = m; else RIENG.add(m);
}

const TEN = new Map(), MAT = new Map(); // dia chi anh -> ten tep; anh toan than -> anh can mat
export const tenQuai = (u) => TEN.get(String(u)) ?? '';
export const matQuai = (u) => MAT.get(String(u)) ?? '';
const anh = (mod, t) => {
  if (!CO.has(t)) return '';
  const u = mod.assetUrl(`ui/${t}.webp`); if (!u || TEN.has(u)) return u;
  TEN.set(u, t); const a = t.replace('_body/', '_avatar/'); if (CO.has(a)) MAT.set(u, mod.assetUrl(`ui/${a}.webp`));
  return u;
};

// quai cap cao co tranh rieng cua game ma bo tranh nay khong co thi de game tu ve
const deGame = (e, ma) => RIENG_GAME.has(ma) && !EXACT_ID_MAP[ma] && !EXACT_ID_MAP[`enemy.${ma}`] && MUC_DUNG_ANH_GAME.has(String(e?.muc || ''));
function maTranh(e) {
  const ma = String(e?.id || '').replace(/^enemy\./, '');
  if (RIENG.has(ma)) return chonMau(ma, e.id, e.ten);
  if (deGame(e, ma)) return '';
  const k = resolveEnemyArt(e); return k ? chonMau(k, e.id, e.ten) : '';
}

const NU = new Set(['linh_ho', 'bach_hac', 'linh_mieu', 'ngoc_tho', 'thanh_dieu', 'cam_ly', 'ngan_giac_loc']);
function dang(run, fam, loai) { // hinh nguoi hay ban the thu: doc lai lua chon da luu tu mod cu
  try { const v = localStorage.getItem(`mod:van_kiep_hoa_do_giam:fam:${run?.seed || '0'}:${fam.id || ''}`); if (v === 'nu' || v === 'nam' || v === 'thu') return v; } catch {}
  return NU.has(loai) ? 'nu' : 'nam';
}

export function noiQuai(tt, mod) {
  const A = 'hud/art/combatArt', run = () => { try { return tt.state()?.run ?? null; } catch { return null; } };
  mod.patch(A, 'enemyPortrait', (goc) => (content, n, seed) => {
    try { const u = anh(mod, `enemy_body/${maTranh({ ...(content?.enemies?.get?.(n.id) || {}), ...n })}`); if (u) return u; } catch (e) { mod.log('Lỗi chọn tranh quái', n?.id, e?.message); }
    return goc(content, n, seed);
  });
  mod.patch(A, 'familiarPortrait', (goc) => (content, fam) => {
    try {
      const tpl = String(fam?.template || ''), pf = PET_FORM[tpl] || PET_FORM[`enemy.${tpl.replace(/^enemy\./, '')}`], bac = typeof fam?.realm === 'number' ? fam.realm : 0;
      if (pf) {
        const di = (Number(fam.aptitude) || 0) >= 5 ? 'di_' : '';
        let d = pf.d; if (d === 0) d = bac >= 3 ? 3 : bac >= 2 ? 2 : 1; else if (pf.len && d === 2 && bac >= 3) d = 3;
        const g = fam.transformed ? dang(run(), fam, pf.l) : '';
        const u = anh(mod, g && g !== 'thu' ? `hh_body/hh_${pf.l}_${di}${g}` : `pet_body/pet_${pf.l}_${di}${g ? 3 : d}`); if (u) return u;
      }
      const rec = content?.enemies?.get?.(tpl);
      if (rec) { const b = detectPetTierFromObj(fam, rec.ten), k = evolvePetArt(resolveEnemyArt(rec), Math.max(b, Math.min(5, bac))), u = k && anh(mod, `enemy_body/${chonMau(k, fam.id || tpl, rec.ten)}`); if (u) return u; }
    } catch (e) { mod.log('Lỗi chọn tranh linh thú', fam?.template, e?.message); }
    return goc(content, fam);
  });
}

// ghi vao so anh cua game de NPC mang khuon quai co ten cung ra dung tranh
export function ghiQuai(tt, mod) {
  let n = 0; const ds = tt.content?.enemies; if (!ds) return;
  for (const e of ds.values()) { try { const u = anh(mod, `enemy_body/${maTranh(e)}`); if (u) { tt.assets.set('enemy', e.id, u); n++; } } catch {} }
  mod.log(`Đã gán tranh cho ${n}/${ds.size} quái`);
}
