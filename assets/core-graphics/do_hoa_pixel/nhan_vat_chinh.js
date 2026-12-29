// Tạo hình Pixel dùng chung khóa lựa chọn với bộ chọn của Vạn Kiếp.
import { matQuai } from './quai.js';

export const HAI = { nam_phap: 'Thanh Lam Pháp Tu', nam_the: 'Lãng Khách Thể Tu' };
const KHOA = 'mod:do_hoa_pixel:nv';
const HERO_MOD_ID = 'van_kiep_hoa_do_giam';
const HERO_KHOA = `mod:${HERO_MOD_ID}:hero`;
const URL_ = new Map(); // dia chi anh -> ma nhan vat
const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const hop = (v) => v === 'goc' || v in HAI;

export const than = (mod, id) => { const u = mod.assetUrl(`ui/than/${id}.webp`); URL_.set(u, id); return u; };
export const mat = (mod, id) => mod.assetUrl(`ui/mat/${id}.webp`);
export const maCua = (u) => URL_.get(String(u)) ?? '';
export function dangChon(run) {
  const seed = run?.seed == null ? '' : String(run.seed);
  const pixelMode = (id) => id === 'pixel_nam_phap' ? 'nam_phap' : id === 'pixel_nam_the' ? 'nam_the' : id === 'game_original' ? 'goc' : '';
  let shared = (seed && doc(`${HERO_KHOA}:${seed}`)) || run?.modData?.[HERO_MOD_ID]?.heroId || '';
  if (shared) return pixelMode(shared) || 'goc';
  const rieng = run?.seed != null ? doc(`${KHOA}:${run.seed}`) : null;
  if (hop(rieng)) return rieng;
  shared = doc(`${HERO_KHOA}_default`) || '';
  if (shared) return pixelMode(shared) || 'goc';
  const chung = doc(KHOA); if (hop(chung)) return chung;
  return 'goc';
}

export function noiAnh(tt, mod, hdgEnabled = false) {
  const run = () => { try { return tt.state()?.run ?? null; } catch { return null; } };
  for (const id in HAI) than(mod, id);
  const pixelEnabled = [...(tt.mods ?? [])].some((m) => m?.id === 'do_hoa_pixel' && m.enabled !== false);
  if (hdgEnabled) {
    window.__tuTienPixelHeroPortrait = pixelEnabled ? (id) => id in HAI ? than(mod, id) : null : null;
  } else {
    window.__tuTienPixelHeroPortrait = null;
    mod.patch('hud/art/combatArt', 'playerPortrait', (goc) => (...a) => { const id = dangChon(run()); return id in HAI ? than(mod, id) : goc(...a); });
  }
  // thanh luot: o tron nho dung anh can mat
  document.addEventListener('load', (e) => { const i = e.target; if (i?.tagName !== 'IMG' || !i.closest?.('.luot-vong')) return; const id = maCua(i.getAttribute('src')); if (id) i.src = mat(mod, id); else { const q = matQuai(i.getAttribute('src')); if (q) i.src = q; } }, true);
}
