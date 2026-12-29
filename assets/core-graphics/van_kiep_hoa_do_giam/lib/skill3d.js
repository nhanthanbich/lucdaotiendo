// Skill 3D Điện Ảnh + nhân vật 2.5D + âm thanh phân vai cho Họa Đồ Giám.
// Mod của Thái Bình Dương. Phần hiệu ứng Skill 3D (động cơ WebGL, 576 chiêu, âm thanh) là của Diệt Thiên Đạo.
// Giữ nguyên mã gốc, chỉ bọc thành module: taoSkill3d({ asset }) trả về { ready(tt, mod) }.
const MOD_ID = 'van_kiep_hoa_do_giam';
const _CONG_TAC_PREFIX = `mod:${MOD_ID}:cong_tac:`;
function _gocCongTac(mod, key, macDinh) {
  const v = mod && mod.options ? mod.options[key] : undefined;
  return typeof v === 'boolean' ? v : macDinh;
}
export function docCongTac(mod, key, macDinh) {
  const goc = _gocCongTac(mod, key, macDinh);
  try {
    const raw = JSON.parse(localStorage.getItem(_CONG_TAC_PREFIX + key) || 'null');
    if (raw && typeof raw.v === 'boolean' && raw.base === goc) return raw.v;
  } catch (_) {}
  return goc;
}
export function ghiCongTac(mod, key, v, macDinh) {
  const goc = _gocCongTac(mod, key, macDinh);
  try {
    if (v === goc) localStorage.removeItem(_CONG_TAC_PREFIX + key);
    else localStorage.setItem(_CONG_TAC_PREFIX + key, JSON.stringify({ v: Boolean(v), base: goc }));
  } catch (_) {}
}

// Tiếng chiêu đi theo nút "Tiếng" của game: tắt thì im, kéo nhỏ thì nhỏ theo (mức mặc định của game = giữ nguyên độ to)
export function heSoTiengGame(amGame) {
  try {
    if (typeof amGame?.sfxLevel !== 'function') return 1;
    const macDinh = (amGame.DEFAULT_AUDIO?.sfx ?? 0.7) * (amGame.MASTER_GAIN ?? 0.35);
    const heSo = amGame.sfxLevel() / macDinh;
    return Number.isFinite(heSo) ? Math.max(0, Math.min(1, heSo)) : 1;
  } catch (_) {
    return 1;
  }
}

export function taoSkill3d(OPT = {}) {
  let _phanCon = null;
  const _registerSubMod = (_slot, def) => { _phanCon = def; };
  (function () {
    'use strict';

    const MOD_ID = 'van_kiep_hoa_do_giam';
    const PERF_STORAGE_KEY = 'mod:van_kiep_hoa_do_giam:vfx3d_perf_mode';
    const FLY_RE = /(dieu|phuong|hac|ung|long|u_hon|quy_nu|bien_buc|tien_nu|ky_lan|tam_bao|kim_o|tuyet_bang)/i;
    const BEAST_RE = /(?:^|\/)(?:pet_|yeu_)/i;

    // Private isolated module scope for embedded engine3d, sfx3d, skills_data, skills3d (ZERO global pollution!)
    const _vkScope = {
      get AudioContext() { return window.AudioContext; },
      get webkitAudioContext() { return window.webkitAudioContext; },
    };

    /**
 * Vạn Kiếp Họa Đồ Giám — v10 AAA Houdini-Flipbook, Curl-Flow & Shui-Mo Cinema 3D Engine
 * ZERO geometric circles, ZERO straight plastic rods, ZERO untextured low-poly meshes!
 *
 * Core Pillars:
 *  1. Calm, subtle 2.5D Live Character Engine (gentle breathing + soft hair/robe breeze, ZERO idle clutter)
 *  2. 71 Museum-Grade UE5 Sculpted 3D Xianxia Artifacts (with soft parchment cast-shadows, 3D extrusion depth & live vertex motion)
 *  3. AAA_FX_PROG: Smooth 16-Frame Flipbook Crossfade + Live GPU Curl-Noise Flow Distortion + Noise Alpha-Erosion Dissolve
 *     + 3-Stop Shui-Mo Elemental Color Remapping (Dark Ink Contrast -> Vivid Elemental Body -> Incandescent Core!)
 *  4. 10 Genuine Fluid-Simulated / Fractal / Calligraphic 1024px & 512px VFX Atlases:
 *     fx_flip_explosion, fx_flip_slash, fx_flip_shockwave, fx_flip_lightning, fx_flip_vortex,
 *     fx_flip_frost_shatter, fx_fluid_beam, fx_crater_fissure, fx_impact_burst, fx_silk_ribbon_seamless,
 *     fx_noise_flow, fx_particle_atlas
 *  5. 16-Sprite Rotating Organic Textured Particle System (flames, ink drops, smoke puffs, petals, feathers, ice shards, rocks, sparks)
 */
(function (global) {
  'use strict';

  // ==================== 1. FAST 3D MATRIX MATH ====================
  const M4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    perspective(out, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy * 0.5);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / Math.max(0.001, aspect);
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    lookAt(out, eye, center, up) {
      let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;
      let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    compose(out, px, py, pz, rx, ry, rz, sx, sy, sz) {
      const cx = Math.cos(rx), sxr = Math.sin(rx);
      const cy = Math.cos(ry), syr = Math.sin(ry);
      const cz = Math.cos(rz), szr = Math.sin(rz);
      const m00 = cy * cz + syr * sxr * szr;
      const m01 = cx * szr;
      const m02 = -syr * cz + cy * sxr * szr;
      const m10 = -cy * szr + syr * sxr * cz;
      const m11 = cx * cz;
      const m12 = syr * szr + cy * sxr * cz;
      const m20 = syr * cx;
      const m21 = -sxr;
      const m22 = cy * cx;
      out[0] = m00 * sx; out[1] = m01 * sx; out[2] = m02 * sx; out[3] = 0;
      out[4] = m10 * sy; out[5] = m11 * sy; out[6] = m12 * sy; out[7] = 0;
      out[8] = m20 * sz; out[9] = m21 * sz; out[10] = m22 * sz; out[11] = 0;
      out[12] = px; out[13] = py; out[14] = pz; out[15] = 1;
      return out;
    },
    aimAt(out, px, py, pz, dx, dy, dz, sx, sy, sz, roll) {
      let len = Math.hypot(dx, dy, dz) || 1;
      const yx = dx / len, yy = dy / len, yz = dz / len;
      let refX = 0, refY = 0, refZ = 1;
      if (Math.abs(yz) > 0.92) { refX = 1; refZ = 0; }
      let xx = yy * refZ - yz * refY, xy = yz * refX - yx * refZ, xz = yx * refY - yy * refX;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;
      let zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx;
      if (roll) {
        const cr = Math.cos(roll), sr = Math.sin(roll);
        const nxx = xx * cr + zx * sr, nxy = xy * cr + zy * sr, nxz = xz * cr + zz * sr;
        const nzx = -xx * sr + zx * cr, nzy = -xy * sr + zy * cr, nzz = -xz * sr + zz * cr;
        xx = nxx; xy = nxy; xz = nxz; zx = nzx; zy = nzy; zz = nzz;
      }
      out[0] = xx * sx; out[1] = xy * sx; out[2] = xz * sx; out[3] = 0;
      out[4] = yx * sy; out[5] = yy * sy; out[6] = yz * sy; out[7] = 0;
      out[8] = zx * sz; out[9] = zy * sz; out[10] = zz * sz; out[11] = 0;
      out[12] = px; out[13] = py; out[14] = pz; out[15] = 1;
      return out;
    }
  };

  // ==================== 2. SCHOOL & ELEMENT COLOR THEMES ====================
  const SCHOOL_COLORS = {
    kim:      { c1: [0.88, 0.68, 0.18], c2: [1.00, 0.96, 0.78], label: 'Hệ Kim' },
    moc:      { c1: [0.12, 0.72, 0.38], c2: [0.82, 1.00, 0.76], label: 'Hệ Mộc' },
    thuy:     { c1: [0.10, 0.54, 0.90], c2: [0.74, 0.96, 1.00], label: 'Hệ Thủy' },
    hoa:      { c1: [0.92, 0.24, 0.08], c2: [1.00, 0.86, 0.36], label: 'Hệ Hỏa' },
    tho:      { c1: [0.78, 0.56, 0.20], c2: [1.00, 0.90, 0.56], label: 'Hệ Thổ' },
    phong:    { c1: [0.12, 0.76, 0.62], c2: [0.84, 1.00, 0.94], label: 'Hệ Phong' },
    loi:      { c1: [0.54, 0.22, 0.92], c2: [0.98, 0.92, 0.64], label: 'Hệ Lôi' },
    bang:     { c1: [0.16, 0.68, 0.96], c2: [0.92, 0.99, 1.00], label: 'Hệ Băng' },
    am:       { c1: [0.76, 0.10, 0.26], c2: [0.98, 0.58, 0.72], label: 'Hệ Âm / Ám' },
    vo_sac:   { c1: [0.36, 0.48, 0.90], c2: [1.00, 0.92, 0.66], label: 'Hệ Vô Sắc' },
    kiem:     { c1: [0.18, 0.54, 0.86], c2: [0.98, 0.86, 0.42], label: 'Kiếm Tu' },
    doc:      { c1: [0.16, 0.70, 0.32], c2: [0.74, 0.30, 0.88], label: 'Độc / Mộc Tu' },
    ma:       { c1: [0.80, 0.08, 0.18], c2: [0.46, 0.08, 0.20], label: 'Ma Tu' },
    quy:      { c1: [0.12, 0.74, 0.62], c2: [0.58, 0.26, 0.86], label: 'Quỷ / Thi Tu' },
    phat:     { c1: [0.88, 0.64, 0.14], c2: [1.00, 0.94, 0.58], label: 'Phật Tu' },
    the:      { c1: [0.82, 0.54, 0.16], c2: [0.98, 0.86, 0.44], label: 'Thể / Kim Tu' },
    tran:     { c1: [0.84, 0.64, 0.18], c2: [0.22, 0.76, 0.66], label: 'Trận / Phù Sư' },
    yeu:      { c1: [0.16, 0.70, 0.50], c2: [0.94, 0.72, 0.28], label: 'Yêu Tộc / Linh Thú' },
    phap:     { c1: [0.24, 0.44, 0.88], c2: [0.80, 0.48, 0.96], label: 'Pháp / Tinh Hà' },
    dan_khi:  { c1: [0.20, 0.68, 0.48], c2: [0.94, 0.70, 0.26], label: 'Đan / Khí' },
    tan:      { c1: [0.36, 0.58, 0.80], c2: [0.94, 0.78, 0.44], label: 'Tán Tu' },
    am_sat:   { c1: [0.48, 0.18, 0.76], c2: [0.88, 0.18, 0.34], label: 'Ám Sát' },
    van_dao:  { c1: [0.88, 0.68, 0.22], c2: [0.18, 0.52, 0.84], label: 'Vạn Đạo' },
  };

  // ==================== 3. SUBTLE, GRACEFUL 2.5D ARCHETYPE RIG PROFILES ====================
  const RIG_PROFILES = {
    swordsman:      { label: 'Kiếm Khách / Võ Hiệp',  breathAmp: 0.0085, breathFreq: 1.65, windAmp: 0.017, windFreq: 2.0, hoverAmp: 0.000, hoverBase: 0.0,  wingFlap: 0.0,   coilAmp: 0.0,   relief: 0.22, lockFeet: 1.0 },
    mage_robe:      { label: 'Pháp Sư / Tiên Nhân',   breathAmp: 0.0080, breathFreq: 1.55, windAmp: 0.022, windFreq: 1.85,hoverAmp: 0.010, hoverBase: 0.01, wingFlap: 0.0,   coilAmp: 0.0,   relief: 0.24, lockFeet: 0.92 },
    fairy_ribbon:   { label: 'Tiên Tử / Dải Lụa Bay', breathAmp: 0.0085, breathFreq: 1.60, windAmp: 0.026, windFreq: 1.9, hoverAmp: 0.014, hoverBase: 0.02, wingFlap: 0.0,   coilAmp: 0.0,   relief: 0.24, lockFeet: 0.88 },
    demon_dark:     { label: 'Ma Tôn / Huyết Sát',    breathAmp: 0.0095, breathFreq: 1.75, windAmp: 0.022, windFreq: 2.2, hoverAmp: 0.008, hoverBase: 0.01, wingFlap: 0.0,   coilAmp: 0.0,   relief: 0.25, lockFeet: 0.95 },
    heavy_martial:  { label: 'Thể Tu / Phật / Giáp',  breathAmp: 0.0105, breathFreq: 1.40, windAmp: 0.010, windFreq: 1.7, hoverAmp: 0.000, hoverBase: 0.0,  wingFlap: 0.0,   coilAmp: 0.0,   relief: 0.26, lockFeet: 1.0 },
    flying_beast:   { label: 'Phi Cầm / Thần Điểu',   breathAmp: 0.0100, breathFreq: 2.10, windAmp: 0.022, windFreq: 2.6, hoverAmp: 0.045, hoverBase: 0.08, wingFlap: 0.055, coilAmp: 0.0,   relief: 0.24, lockFeet: 0.0 },
    quadruped_beast:{ label: 'Mãnh Thú / Yêu Thú',    breathAmp: 0.0110, breathFreq: 1.85, windAmp: 0.015, windFreq: 2.1, hoverAmp: 0.000, hoverBase: 0.0,  wingFlap: 0.0,   coilAmp: 0.0,   relief: 0.26, lockFeet: 1.0 },
    dragon_serpent: { label: 'Long / Giao / Xà Tộc',  breathAmp: 0.0090, breathFreq: 1.75, windAmp: 0.022, windFreq: 2.1, hoverAmp: 0.032, hoverBase: 0.05, wingFlap: 0.0,   coilAmp: 0.028, relief: 0.25, lockFeet: 0.15 },
    spectral_ghost: { label: 'U Hồn / Linh Thể',      breathAmp: 0.0100, breathFreq: 1.65, windAmp: 0.028, windFreq: 2.0, hoverAmp: 0.048, hoverBase: 0.08, wingFlap: 0.0,   coilAmp: 0.012, relief: 0.22, lockFeet: 0.0 },
  };

  // ==================== 4. GLSL SHADERS ====================
  // 4A. Subtle 2.5D Live Character Shader
  const CHAR_VS = `
    precision highp float;
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uProj, uView, uModel;
    uniform sampler2D uMaskTex;
    uniform float uTime, uRelief, uBreathAmp, uBreathFreq, uWindAmp, uWindFreq, uWingFlap, uCoilAmp, uLockFeet;
    uniform float uActionCharge, uActionCast, uActionHit, uFacing;
    varying vec2 vUv;
    varying vec4 vMask;
    varying vec3 vWorldPos;
    varying float vDepth;
    void main() {
      vUv = aUv;
      vec4 mask = texture2D(uMaskTex, aUv);
      vMask = mask;
      float depth = mask.r, flutter = mask.g, breath = mask.b;
      vDepth = depth;
      vec3 p = aPos;
      float bodyCurve = (1.0 - pow(abs(aUv.x - 0.5) * 2.0, 1.8)) * 0.09;
      p.z += (depth * 0.85 + bodyCurve * step(0.02, depth)) * uRelief;
      float footPin = mix(1.0, smoothstep(0.04, 0.24, 1.0 - aUv.y), uLockFeet);
      float bPhase = sin(uTime * uBreathFreq);
      p.y += breath * bPhase * uBreathAmp * (1.0 + uActionCharge * 0.65) * footPin;
      p.z += breath * (bPhase * 0.5 + 0.5) * uBreathAmp * 1.1;
      p.x *= 1.0 + breath * bPhase * uBreathAmp * 0.35;
      float windBoost = 1.0 + uActionCharge * 1.5 + uActionCast * 1.4;
      float w1 = sin(uTime * uWindFreq - aUv.y * 6.5 + aUv.x * 3.5);
      float w2 = cos(uTime * (uWindFreq * 1.55) + aUv.y * 9.5 - aUv.x * 5.2) * 0.38;
      float wave = (w1 + w2) * uWindAmp * windBoost * flutter * footPin;
      p.x += wave * 0.68; p.z += wave * 0.95; p.y += (w2 * 0.22) * uWindAmp * flutter * footPin;
      if (uWingFlap > 0.001) {
        float wingDist = smoothstep(0.18, 0.48, abs(aUv.x - 0.5));
        p.y += wingDist * sin(uTime * 3.6 - wingDist * 1.3) * uWingFlap;
        p.z += wingDist * cos(uTime * 3.6 - wingDist * 1.3) * uWingFlap * 0.85;
      }
      if (uCoilAmp > 0.001) {
        float coil = sin(uTime * 2.3 + aUv.y * 5.6) * uCoilAmp;
        p.x += coil * (0.3 + 0.7 * aUv.y);
        p.z += cos(uTime * 2.3 + aUv.y * 5.6) * uCoilAmp * 0.7;
      }
      float upper = smoothstep(0.10, 0.88, 1.0 - aUv.y) * footPin;
      if (uActionCast > 0.001) { p.x += uFacing * uActionCast * upper * 0.13; p.z += uActionCast * upper * 0.12; }
      if (uActionHit > 0.001) {
        float vib = sin(uTime * 72.0) * 0.028 * uActionHit;
        p.x += -uFacing * uActionHit * 0.16 * upper + vib;
        p.z -= uActionHit * 0.09 * upper;
      }
      vec4 wp = uModel * vec4(p, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = uProj * uView * wp;
    }
  `;

  const CHAR_FS = `
    precision highp float;
    uniform sampler2D uTex, uMaskTex;
    uniform vec3 uCamPos, uRimColor, uSkillLightPos, uSkillLightCol;
    uniform float uRimStrength, uParallax, uTime, uOpacity, uHitFlash, uChargeGlow, uSkillLightInt;
    varying vec2 vUv;
    varying vec4 vMask;
    varying vec3 vWorldPos;
    varying float vDepth;
    void main() {
      vec3 V = normalize(uCamPos - vWorldPos);
      vec2 pUv = clamp(vUv - V.xy * (vDepth * uParallax * 0.012), vec2(0.002), vec2(0.998));
      vec4 tex = texture2D(uTex, pUv);
      if (tex.a < 0.05) discard;
      vec2 e = vec2(1.0 / 96.0, 1.0 / 120.0);
      float dL = texture2D(uMaskTex, pUv - vec2(e.x, 0.0)).r;
      float dR = texture2D(uMaskTex, pUv + vec2(e.x, 0.0)).r;
      float dD = texture2D(uMaskTex, pUv + vec2(0.0, e.y)).r;
      float dU = texture2D(uMaskTex, pUv - vec2(0.0, e.y)).r;
      vec3 N = normalize(vec3((dL - dR) * 2.1, (dD - dU) * 2.1, 1.0));
      float ndl = dot(N, normalize(vec3(0.35, 0.65, 0.90))) * 0.5 + 0.5;
      vec3 col = tex.rgb * mix(0.93, 1.04, ndl);
      float edgeBand = smoothstep(0.38, 0.04, vDepth);
      col += uRimColor * edgeBand * (uRimStrength * 0.25 + uChargeGlow * 0.55);
      if (uSkillLightInt > 0.01) {
        float dist = length(uSkillLightPos - vWorldPos) + 1.0;
        float att = clamp(uSkillLightInt / (1.0 + 0.24 * dist * dist), 0.0, 0.78);
        col += uSkillLightCol * (edgeBand * 0.90 + 0.14) * att * 0.55;
      }
      float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + pUv.y * 6.0);
      col += tex.rgb * vMask.a * (0.07 + 0.08 * pulse);
      col = mix(col, vec3(1.0, 0.96, 0.86), uHitFlash * 0.55);
      gl_FragColor = vec4(col, tex.a * uOpacity);
    }
  `;

  // 4B. MUSEUM-GRADE UE5 SCULPTED 3D ARTIFACT SHADER (Cast-Shadow, Live Vertex Wing/Dragon/Lotus Motion, Metallic Glint)
  const VFX_VS = `
    precision highp float;
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uProj, uView, uModel;
    uniform float uTime, uDeformMode, uDeformAmp;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      vec3 p = aPos;
      if (uDeformMode > 0.5 && uDeformMode < 1.5) {
        // 1: Graceful Phoenix Wing Flap
        float wd = smoothstep(0.14, 0.48, abs(aUv.x - 0.5));
        p.y += wd * sin(uTime * 15.0 - wd * 2.0) * uDeformAmp * 0.24;
        p.z += wd * cos(uTime * 15.0 - wd * 2.0) * uDeformAmp * 0.38;
      } else if (uDeformMode >= 1.5 && uDeformMode < 2.5) {
        // 2: Sinous Coiling Celestial Dragon / Fluttering War Banner / Talisman
        float w = sin(uTime * 8.5 - aUv.y * 7.8 + aUv.x * 2.5) * uDeformAmp;
        p.x += w * 0.14;
        p.z += cos(uTime * 8.5 - aUv.y * 7.8) * uDeformAmp * 0.28;
      } else if (uDeformMode >= 2.5 && uDeformMode < 3.5) {
        // 3: Blooming 3D Sculpted Lotus
        float r = length(aUv - vec2(0.5));
        p.z += (0.25 - r * r) * 0.40;
        float tip = smoothstep(0.18, 0.48, r);
        p.y += sin(uTime * 6.5 + aUv.x * 12.0) * tip * uDeformAmp * 0.055;
        p.z += cos(uTime * 6.0 + aUv.y * 12.0) * tip * uDeformAmp * 0.10;
      } else if (uDeformMode >= 3.5) {
        // 4: Sculpted Domed 3D Relief
        float r = length(aUv - vec2(0.5));
        p.z += (0.25 - r * r) * 0.34 * uDeformAmp;
      }
      gl_Position = uProj * uView * uModel * vec4(p, 1.0);
    }
  `;

  const VFX_FS = `
    precision highp float;
    uniform sampler2D uTex;
    uniform float uOpacity, uTime, uTintMix, uSheen, uGlowBoost, uShadowMode;
    uniform vec3 uTint;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(uTex, vUv);
      if (tex.a < 0.02) discard;

      if (uShadowMode > 0.5) {
        vec2 o = vec2(0.014, 0.014);
        float aAvg = (tex.a
          + texture2D(uTex, clamp(vUv + vec2( o.x,  o.y), 0.0, 1.0)).a
          + texture2D(uTex, clamp(vUv + vec2(-o.x,  o.y), 0.0, 1.0)).a
          + texture2D(uTex, clamp(vUv + vec2( o.x, -o.y), 0.0, 1.0)).a
          + texture2D(uTex, clamp(vUv + vec2(-o.x, -o.y), 0.0, 1.0)).a) * 0.20;
        gl_FragColor = vec4(vec3(0.24, 0.20, 0.16), aAvg * uOpacity);
        return;
      }

      float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
      vec3 graded = mix(uTint * (0.42 + 1.12 * luma), vec3(1.0, 0.98, 0.90), pow(clamp(luma, 0.0, 1.0), 2.8) * 0.50);
      vec3 col = mix(tex.rgb, graded, uTintMix);

      if (uGlowBoost > 0.01) {
        col = col * (1.0 + uGlowBoost * 0.28) + uTint * uGlowBoost * 0.14;
      }
      if (uSheen > 0.01) {
        float sweep = sin((vUv.x * 1.7 - vUv.y * 1.4) * 4.2 - uTime * 6.4);
        float glint = pow(max(0.0, sweep), 10.0) * uSheen;
        col += vec3(1.0, 0.98, 0.86) * glint * 0.78;
      }
      gl_FragColor = vec4(clamp(col, 0.0, 1.25), tex.a * uOpacity);
    }
  `;

  // 4C. AAA HOUDINI FLIPBOOK + GPU CURL-FLOW DISTORTION + ALPHA-EROSION + SHUI-MO ELEMENTAL SHADER!
  // Mode 0: 4x4 Smooth-Blended Flipbook (Pyro Explosion, Shui-Mo Slash, Torn Shockwave, Fractal Lightning, Fluid Vortex, Frost Shatter)
  // Mode 1: Single Organic Fluid Texture (Magma Crater, Hit Impact Burst, Cloud Plume) with Live Flow Warp & Erosion Dissolve
  // Mode 2: Scrolling Boiling Fluid Beam / Pillar (fx_fluid_beam.webp) with Curl-Flow Warp & Soft End Feathering
  // Mode 3: Scrolling Wispy Silk-Mist Qi Ribbon (fx_silk_ribbon_seamless.webp) wrapping flying swords/dragons/spells
  // Mode 4: Soft Atmospheric Focal Glint (delicate optical sheen, ZERO hard circle!)
  const AAA_VS = `
    precision highp float;
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uProj, uView, uModel;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uProj * uView * uModel * vec4(aPos, 1.0);
    }
  `;

  const AAA_FS = `
    precision highp float;
    uniform sampler2D uMainTex, uNoiseTex;
    uniform vec3 uColorDark, uColorMid, uColorHot;
    uniform float uMode, uFrame, uTime, uOpacity, uFlowAmp, uDissolve, uNaturalMix, uScrollSpeed, uRepeatV;
    varying vec2 vUv;

    vec4 sampleTile(float idx, vec2 localUv) {
      float fi = clamp(floor(idx), 0.0, 15.0);
      float col = mod(fi, 4.0);
      float row = floor(fi / 4.0);
      // Slight inner padding prevents adjacent tile bleed under linear mipmap filtering
      vec2 padUv = mix(vec2(0.008), vec2(0.992), clamp(localUv, 0.0, 1.0));
      vec2 atlasUv = (vec2(col, row) + padUv) * 0.25;
      return texture2D(uMainTex, atlasUv);
    }

    vec3 shuiMoRamp(vec3 rawRgb, float natMix) {
      float luma = dot(rawRgb, vec3(0.30, 0.56, 0.14));
      // 3-stop high-contrast Shui-Mo ramp: dark ink/smoke -> rich saturated element -> incandescent hot core!
      vec3 cLow = mix(uColorDark, uColorMid, smoothstep(0.14, 0.56, luma));
      vec3 graded = mix(cLow, uColorHot, smoothstep(0.56, 0.94, luma));
      // Subtle extra contrast punch so dark ink curls stay crisp on bright #f4efe2 parchment
      graded = mix(graded, uColorDark * 0.85, (1.0 - smoothstep(0.08, 0.34, luma)) * 0.35);
      return mix(graded, rawRgb, natMix);
    }

    void main() {
      vec4 noise = texture2D(uNoiseTex, vUv * 1.35 + vec2(uTime * 0.22, -uTime * 0.34));
      vec2 flow = (noise.rg - 0.5) * uFlowAmp;
      float alpha = 0.0;
      vec3 col = uColorMid;

      if (uMode < 0.5) {
        // 0: 4x4 Smooth Adjacent-Frame Crossfade Flipbook + Live Curl Flow Warp!
        vec2 uvW = clamp(vUv + flow, 0.004, 0.996);
        float f0 = floor(uFrame);
        float f1 = min(15.0, f0 + 1.0);
        float frac = fract(uFrame);
        vec4 s0 = sampleTile(f0, uvW);
        vec4 s1 = sampleTile(f1, uvW);
        vec4 tex = mix(s0, s1, frac);
        if (tex.a < 0.012) discard;

        col = shuiMoRamp(tex.rgb, uNaturalMix);
        alpha = tex.a;

        if (uDissolve > 0.005) {
          float nMask = noise.b * 0.72 + noise.a * 0.28;
          float er = smoothstep(uDissolve, uDissolve + 0.24, alpha * (0.45 + 0.85 * nMask));
          float burnRim = smoothstep(uDissolve + 0.18, uDissolve + 0.02, alpha * (0.45 + 0.85 * nMask)) * er;
          col = mix(col, uColorHot * 1.15, burnRim * 0.78);
          alpha *= er;
        }
      } else if (uMode < 1.5) {
        // 1: Single High-Res Organic Texture (Magma Crater, Impact Burst, Cloud Plume) with Live Curl Shimmer
        vec2 uvW = clamp(vUv + flow, 0.002, 0.998);
        vec4 tex = texture2D(uMainTex, uvW);
        if (tex.a < 0.012) discard;
        // Animate glowing lava/qi pulse inside cracks!
        float pulse = 0.86 + 0.24 * sin(uTime * 7.5 + noise.b * 8.0);
        col = shuiMoRamp(clamp(tex.rgb * pulse, 0.0, 1.0), uNaturalMix);
        alpha = tex.a;
        if (uDissolve > 0.005) {
          float er = smoothstep(uDissolve, uDissolve + 0.25, alpha * (0.45 + 0.85 * noise.b));
          alpha *= er;
        }
      } else if (uMode < 2.5) {
        // 2: Seamless Scrolling Boiling Fluid Beam / Pillar (fx_fluid_beam.webp)
        vec2 nUv = vec2(vUv.x * 1.4, vUv.y * uRepeatV - uTime * uScrollSpeed * 0.75);
        vec4 nf = texture2D(uNoiseTex, nUv);
        vec2 bUv = vec2(clamp(vUv.x + (nf.r - 0.5) * uFlowAmp, 0.01, 0.99), fract(vUv.y * uRepeatV - uTime * uScrollSpeed));
        vec4 tex = texture2D(uMainTex, bUv);
        float endFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
        float sideFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        alpha = tex.a * endFade * sideFade * (0.72 + 0.35 * nf.b);
        if (alpha < 0.015) discard;
        col = shuiMoRamp(tex.rgb, uNaturalMix);
      } else if (uMode < 3.5) {
        // 3: Wispy Flowing Chinese Donghua Silk-Mist Qi Ribbon (fx_silk_ribbon_seamless.webp)
        vec2 nUv = vec2(vUv.y * uRepeatV - uTime * uScrollSpeed * 0.65, vUv.x * 1.5);
        vec4 nf = texture2D(uNoiseTex, nUv);
        // Note: fx_silk_ribbon_seamless runs horizontally along U, so map ribbon length (vUv.y) -> U!
        vec2 rUv = vec2(fract(vUv.y * uRepeatV - uTime * uScrollSpeed), clamp(vUv.x + (nf.g - 0.5) * uFlowAmp, 0.02, 0.98));
        vec4 tex = texture2D(uMainTex, rUv);
        float lenFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.68, vUv.y);
        float wFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        alpha = tex.a * lenFade * wFade * (0.68 + 0.42 * nf.b);
        if (alpha < 0.015) discard;
        // Silky luminous mist: mix subtle elemental outer veil into crisp sunlit white-gold core!
        float core = pow(clamp(tex.a, 0.0, 1.0), 1.5);
        col = mix(mix(uColorDark, uColorMid, 0.72), uColorHot, clamp(core * 0.85 + 0.12, 0.0, 1.0));
      } else {
        // 4: Soft Atmospheric Focal Glint & Delicate Anamorphic Starlight
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float soft = exp(-r * r * 5.8) * 0.68;
        float core = exp(-r * r * 24.0) * 0.92;
        float flareH = exp(-abs(p.y) * 20.0) * exp(-abs(p.x) * 2.6) * 0.72;
        float flareV = exp(-abs(p.x) * 20.0) * exp(-abs(p.y) * 3.0) * 0.42;
        col = mix(uColorMid, uColorHot, clamp(core + flareH * 0.55, 0.0, 1.0));
        alpha = clamp((soft + core + flareH + flareV) * smoothstep(1.0, 0.20, r), 0.0, 1.0);
      }

      if (alpha < 0.012) discard;
      gl_FragColor = vec4(clamp(col, 0.0, 1.25), clamp(alpha * uOpacity, 0.0, 1.0));
    }
  `;

  // 4D. Subtle Donghua Atmospheric Pressure, Heavenly God-Rays & Crisp Impact Flash
  const BG_VS = `
    precision highp float;
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.998, 1.0); }
  `;
  const BG_FS = `
    precision highp float;
    uniform vec3 uColor, uAccent;
    uniform float uIntensity, uFlash, uTime;
    uniform vec2 uFocus;
    varying vec2 vUv;
    void main() {
      vec2 d = vUv - uFocus;
      float r = length(d * vec2(1.08, 0.92));
      float ang = atan(d.y, d.x);

      float topDrama = smoothstep(0.36, 1.02, vUv.y) * uIntensity * 0.48;
      float edgeVign = smoothstep(0.38, 1.04, r) * uIntensity * 0.42;
      float focusGlow = exp(-r * r * 3.0) * uIntensity * 0.34;

      // Diagonal Heavenly Volumetric God-Rays
      float rayCoord = vUv.x * 8.5 - vUv.y * 4.0 + uTime * 0.36;
      float godRays = (pow(0.5 + 0.5 * sin(rayCoord * 2.0), 4.5) * 0.68 + pow(0.5 + 0.5 * cos(rayCoord * 3.5 - 1.1), 6.5) * 0.56)
        * smoothstep(0.10, 0.92, vUv.y) * uIntensity * 0.44;

      vec3 col = mix(uAccent * 1.08, uColor * 0.46, clamp(smoothstep(0.16, 0.86, r) + topDrama * 0.62, 0.0, 1.0));
      col = mix(col, uAccent * 1.24 + vec3(0.24), clamp(godRays * 1.45, 0.0, 0.86));
      float a = focusGlow + edgeVign + topDrama * 0.56 + godRays * 0.54;

      // Crisp Donghua Sakuga Impact-Frame Kinetic Speedlines + Blinding Core Flash
      if (uFlash > 0.01) {
        float spd1 = pow(0.5 + 0.5 * sin(ang * 48.0 + uTime * 16.0), 8.0);
        float spd2 = pow(0.5 + 0.5 * sin(ang * 88.0 - uTime * 24.0), 10.0) * 0.68;
        float speedLines = (spd1 + spd2) * smoothstep(0.12, 0.56, r);
        float coreBurst = exp(-r * r * 5.2) * 0.55;
        vec3 flashCol = mix(uAccent * 1.25 + vec3(0.34), vec3(1.0, 0.99, 0.92), clamp(speedLines + coreBurst, 0.0, 1.0));
        col = mix(col, flashCol, clamp((speedLines * 0.94 + coreBurst) * uFlash, 0.0, 1.0));
        a = max(a, clamp((0.20 + speedLines * 0.68 + coreBurst * 0.58) * uFlash, 0.0, 0.76));
      }
      gl_FragColor = vec4(col, clamp(a, 0.0, 0.68));
    }
  `;

  // 4E. REAL 16-SPRITE ROTATING ORGANIC TEXTURED PARTICLE SHADER (fx_particle_atlas.webp!)
  const PART_VS = `
    precision highp float;
    attribute vec3 aPos;
    attribute vec4 aCol;
    attribute float aSize;
    attribute float aTile;
    attribute float aRot;
    uniform mat4 uProj, uView;
    uniform float uPointScale;
    varying vec4 vCol;
    varying float vTile;
    varying float vRot;
    void main() {
      vCol = aCol; vTile = aTile; vRot = aRot;
      vec4 mv = uView * vec4(aPos, 1.0);
      gl_Position = uProj * mv;
      float dist = max(1.4, -mv.z);
      gl_PointSize = clamp((aSize * uPointScale) / dist, 3.0, 28.0);
    }
  `;
  const PART_FS = `
    precision highp float;
    uniform sampler2D uAtlasTex;
    varying vec4 vCol;
    varying float vTile;
    varying float vRot;
    void main() {
      vec2 p = gl_PointCoord - 0.5;
      float c = cos(vRot), s = sin(vRot);
      vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + 0.5;
      if (rp.x < 0.02 || rp.x > 0.98 || rp.y < 0.02 || rp.y > 0.98) discard;
      float fi = clamp(floor(vTile + 0.5), 0.0, 15.0);
      float col = mod(fi, 4.0);
      float row = floor(fi / 4.0);
      vec2 uv = (vec2(col, row) + mix(vec2(0.03), vec2(0.97), rp)) * 0.25;
      vec4 tex = texture2D(uAtlasTex, uv);
      if (tex.a < 0.03) discard;
      vec3 outCol = vCol.rgb * (0.45 + 0.72 * tex.rgb);
      // Hot bright spark highlight on emissive tiles (flame, ember, spark, star, rune, lightning)
      if (fi < 3.5 || fi > 11.5 && fi < 14.5) {
        outCol = mix(outCol, vec3(1.0, 0.99, 0.92), pow(tex.a, 2.4) * 0.52);
      }
      gl_FragColor = vec4(clamp(outCol, 0.0, 1.2), tex.a * vCol.a);
    }
  `;

  // ==================== 5. CLEAN MESH & TEXTURE HELPERS ====================
  function makeMesh(gl, pos, uvs, idx) {
    const posBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
    const uvBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    const idxBuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return { posBuf, uvBuf, idxBuf, count: idx.length };
  }

  function buildGridMesh(gl, cols, rows, bottomAligned) {
    const pos = [], uvs = [], idx = [];
    for (let j = 0; j <= rows; j++) {
      const v = j / rows, y = bottomAligned ? (1.0 - v) : (0.5 - v);
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        pos.push(u - 0.5, y, 0); uvs.push(u, v);
      }
    }
    const stride = cols + 1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    return makeMesh(gl, pos, uvs, idx);
  }

  function buildDiscMesh(gl) {
    return makeMesh(gl,
      [-0.5, 0, 0.5,  0.5, 0, 0.5,  0.5, 0, -0.5,  -0.5, 0, -0.5],
      [0, 1,  1, 1,  1, 0,  0, 0],
      [0, 1, 2,  0, 2, 3]
    );
  }

  function buildQuadMesh(gl) {
    return makeMesh(gl,
      [-0.5, -0.5, 0,  0.5, -0.5, 0,  0.5, 0.5, 0,  -0.5, 0.5, 0],
      [0, 1,  1, 1,  1, 0,  0, 0],
      [0, 1, 2,  0, 2, 3]
    );
  }

  function makeShadowTexture(gl) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(44,36,27,0.40)');
    g.addColorStop(0.55, 'rgba(44,36,27,0.16)');
    g.addColorStop(1, 'rgba(44,36,27,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  function makeFallbackNoiseTexture(gl) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 180, 180]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return tex;
  }

  // ==================== 6. AUTO 2.5D DEPTH & FACE/FOOT-LOCK MASK ====================
  const _maskCache = new Map();
  function generateCharMask(img, rigName) {
    const cacheKey = (img.dataset?.vkSrc || img.src) + '|' + rigName;
    if (_maskCache.has(cacheKey)) return _maskCache.get(cacheKey);
    const W = 96, H = 120;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, W, H); ctx.drawImage(img, 0, 0, W, H);
    const data = ctx.getImageData(0, 0, W, H).data;
    const alpha = new Uint8Array(W * H);
    let minX = W, maxX = 0, minY = H, maxY = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] > 24) {
        alpha[y * W + x] = 1;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxX <= minX) { minX = 10; maxX = W - 10; minY = 10; maxY = H - 10; }
    const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY), cx = (minX + maxX) * 0.5;
    const dist = new Float32Array(W * H), INF = 9999;
    for (let i = 0; i < W * H; i++) dist[i] = alpha[i] ? INF : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!alpha[i]) continue;
      let d = dist[i];
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) d = Math.min(d, dist[i - W] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - W - 1] + 1.414);
      if (x < W - 1 && y > 0) d = Math.min(d, dist[i - W + 1] + 1.414);
      dist[i] = d;
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x; if (!alpha[i]) continue;
      let d = dist[i];
      if (x < W - 1) d = Math.min(d, dist[i + 1] + 1);
      if (y < H - 1) d = Math.min(d, dist[i + W] + 1);
      if (x < W - 1 && y < H - 1) d = Math.min(d, dist[i + W + 1] + 1.414);
      if (x > 0 && y < H - 1) d = Math.min(d, dist[i + W - 1] + 1.414);
      dist[i] = d;
    }
    let maxDist = 1;
    for (let i = 0; i < W * H; i++) if (dist[i] < INF && dist[i] > maxDist) maxDist = dist[i];
    const isHumanoid = !['flying_beast', 'quadruped_beast', 'dragon_serpent'].includes(rigName);
    const out = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) {
      const ny = (y - minY) / bh;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, p4 = i * 4;
        if (!alpha[i]) { out[p4] = out[p4 + 1] = out[p4 + 2] = out[p4 + 3] = 0; continue; }
        const nx = (x - cx) / (bw * 0.5);
        const dNorm = Math.min(1, dist[i] / Math.max(6, maxDist * 0.72));
        let depth = Math.min(1, Math.pow(dNorm, 0.58) * 0.85 + Math.exp(-Math.pow((ny - 0.34) / 0.36, 2)) * Math.exp(-nx * nx * 1.4) * 0.20);
        let flutter = Math.min(1, Math.max(0, 1.0 - dist[i] / Math.max(6, maxDist * 0.48)) * 0.72 + Math.min(1, Math.pow(Math.abs(nx), 1.45)) * 0.50);
        if (isHumanoid) {
          const faceLock = Math.min(1, Math.max(0, (Math.hypot(nx / 0.34, (ny - 0.145) / 0.13) - 0.80) / 0.60));
          const footFade = rigName === 'spectral_ghost' ? 1.0 : Math.max(0, Math.min(1, (0.94 - ny) / 0.14));
          flutter = Math.min(1, flutter * faceLock * footFade);
        } else if (rigName === 'flying_beast') flutter = Math.min(1, flutter * 0.7 + Math.max(0, Math.abs(nx) - 0.28));
        else if (rigName === 'quadruped_beast') flutter = Math.min(1, flutter * Math.max(0, Math.min(1, (0.92 - ny) / 0.16)) * 0.9);
        let breath = Math.exp(-Math.pow((ny - 0.42) / 0.28, 2)) * (1.0 - Math.min(1, Math.abs(nx) * 0.45));
        if (ny > 0.85 && rigName !== 'flying_beast' && rigName !== 'spectral_ghost') breath *= Math.max(0, (0.95 - ny) / 0.10);
        const r = data[p4] / 255, g = data[p4 + 1] / 255, b = data[p4 + 2] / 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0.01 ? (mx - mn) / mx : 0, luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const emissive = (luma > 0.66 && sat > 0.40) ? Math.min(1, (luma - 0.60) * sat * 2.0) : 0;
        out[p4] = Math.round(depth * 255); out[p4 + 1] = Math.round(flutter * 255);
        out[p4 + 2] = Math.round(Math.min(1, breath) * 255); out[p4 + 3] = Math.round(emissive * 255);
      }
    }
    const smooth = new Uint8Array(out.length);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let sr = 0, sg = 0, sb = 0, cnt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= H) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx; if (xx < 0 || xx >= W) continue;
          const k = (yy * W + xx) * 4; sr += out[k]; sg += out[k + 1]; sb += out[k + 2]; cnt++;
        }
      }
      const dst = (y * W + x) * 4;
      smooth[dst] = Math.round(sr / cnt); smooth[dst + 1] = Math.round(sg / cnt); smooth[dst + 2] = Math.round(sb / cnt); smooth[dst + 3] = out[dst + 3];
    }
    const res = { width: W, height: H, pixels: smooth, footRatio: 1.0 - (maxY / H), aspect: (img.naturalWidth || 384) / Math.max(1, img.naturalHeight || 480) };
    _maskCache.set(cacheKey, res);
    return res;
  }

  function compileProgram(gl, vsSrc, fsSrc) {
    function make(type, src) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  // ==================== 7. ADAPTIVE PC + MOBILE PERF PROFILE & UNIFIED AAA 3D STAGE ====================
  function detectPerfProfile(gl) {
    let isMobile = false;
    try {
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
      const coarse = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const smallScreen = typeof window !== 'undefined' && Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 768;
      isMobile = /Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i.test(ua) || (coarse && smallScreen);
    } catch (_) {}
    const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 6;
    const mem = (typeof navigator !== 'undefined' && navigator.deviceMemory) ? navigator.deviceMemory : 8;
    let maxTex = 4096;
    try { if (gl) maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096; } catch (_) {}
    if (isMobile || maxTex < 4096 || mem <= 3) {
      return { tier: 'mobile', isMobile: true, dprCap: 1.4, particleScale: 0.58, maxParticles: 950, maxHeroTextures: 16 };
    }
    if (cores <= 4 || mem <= 4) {
      return { tier: 'mid', isMobile: false, dprCap: 1.65, particleScale: 0.80, maxParticles: 1600, maxHeroTextures: 28 };
    }
    return { tier: 'high', isMobile: false, dprCap: 2.0, particleScale: 1.0, maxParticles: 2600, maxHeroTextures: 48 };
  }

  const CORE_REPEAT_TEX = ['fx_noise_flow', 'fx_silk_ribbon_seamless', 'fx_fluid_beam'];
  const CORE_ATLAS_TEX = [
    'fx_flip_explosion', 'fx_flip_slash', 'fx_flip_shockwave',
    'fx_flip_lightning', 'fx_flip_vortex', 'fx_flip_frost_shatter',
    'fx_crater_fissure', 'fx_impact_burst', 'fx_particle_atlas',
  ];
  const CORE_TEX_SET = new Set([...CORE_REPEAT_TEX, ...CORE_ATLAS_TEX]);

  class XianxiaStage3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.opts = Object.assign({
        timeScale: 1.0,
        vfxBaseUrl: './vfx/',
        resolveVfxUrl: null,
        overlayMode: false,
        interactive: true,
        preserveDrawingBuffer: false,
      }, opts);
      this.disabled = false;
      this._contextLost = false;
      this._destroyed = false;
      this._raf = 0;
      this._texTick = 0;
      this._attribMask = 0;

      const preIsMobile = typeof window !== 'undefined' && (
        /Android|iPhone|iPad|iPod|Mobile/i.test((navigator && navigator.userAgent) || '') ||
        Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 768
      );
      const glOpts = {
        alpha: true,
        antialias: !preIsMobile,
        premultipliedAlpha: !!this.opts.overlayMode,
        preserveDrawingBuffer: !this.opts.overlayMode && !!this.opts.preserveDrawingBuffer,
        powerPreference: preIsMobile ? 'default' : 'high-performance',
      };
      let gl = null;
      try {
        gl = canvas.getContext('webgl', glOpts) || canvas.getContext('experimental-webgl', glOpts);
      } catch (_) { gl = null; }
      if (!gl) {
        this.gl = null;
        this.disabled = true;
        this.perf = detectPerfProfile(null);
        this.actors = new Map();
        this.particles = [];
        return;
      }
      this.gl = gl;
      this.perf = detectPerfProfile(gl);

      this.tuning = { relief: 1.0, wind: 1.0, breath: 1.0, rim: 0.25, speed: 1.0, parallax: 1.0 };
      this.cam = {
        yaw: 0.0, pitch: 0.11, dist: 7.4, target: [0, 1.38, 0],
        autoOrbit: false, shake: 0, shakeTime: 0, punchZ: 0, focusX: 0,
        cinYaw: 0, cinPitch: 0, cinFocusX: 0, cinPunchZ: 0,
      };
      this._hitStopTimer = 0;

      this.maxParticles = this.perf.maxParticles;
      this.particles = [];
      this._pPos  = new Float32Array(this.maxParticles * 3);
      this._pCol  = new Float32Array(this.maxParticles * 4);
      this._pSize = new Float32Array(this.maxParticles);
      this._pTile = new Float32Array(this.maxParticles);
      this._pRot  = new Float32Array(this.maxParticles);

      this.skillLight = { pos: [0, 1.5, 0.5], color: [1, 0.88, 0.45], intensity: 0 };
      this.domainTint = { active: 0, color: [0.22, 0.16, 0.08], accent: [1.0, 0.86, 0.45], flash: 0, focus: [0.68, 0.48] };
      this.actors = new Map();
      this._texCache = new Map();
      this.vfxTextures = new Map();
      this.activeSkill = null;
      this.overlayCam = null;
      this._activeMirrorX = false;

      this._idMat     = M4.create();
      this._shadowMat = M4.create();
      this._proj = M4.create(); this._view = M4.create(); this._model = M4.create();
      this._camPos = [0, 2, 7.4];
      this._time = 0; this._lastNow = performance.now();

      try {
        this._initGLResources();
      } catch (e) {
        console.warn('[VK3D] WebGL init fallback:', e);
        this.disabled = true;
        return;
      }

      if (!this.opts.overlayMode && this.opts.interactive !== false) this._wireControls();
      this._wireLifecycle();
      this.resize();
      this._loop = this._loop.bind(this);
      if (!this.opts.overlayMode) this._wakeLoop();
    }

    _initGLResources() {
      const gl = this.gl;
      this._attribMask = 0;
      this.charProg = compileProgram(gl, CHAR_VS, CHAR_FS);
      this.vfxProg  = compileProgram(gl, VFX_VS, VFX_FS);
      this.aaaProg  = compileProgram(gl, AAA_VS, AAA_FS);
      this.bgProg   = compileProgram(gl, BG_VS, BG_FS);
      this.partProg = compileProgram(gl, PART_VS, PART_FS);
      this._cacheLocations();

      const gridSegs = this.perf.isMobile ? 16 : 24;
      this.meshes = {
        charGrid: buildGridMesh(gl, this.perf.isMobile ? 22 : 32, this.perf.isMobile ? 28 : 40, true),
        vfxGrid:  buildGridMesh(gl, gridSegs, gridSegs, false),
        quad:     buildQuadMesh(gl),
        disc:     buildDiscMesh(gl),
      };
      this._bgQuadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this._bgQuadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      this._dynPosBuf = gl.createBuffer();
      this._dynUvBuf  = gl.createBuffer();
      this._dynIdxBuf = gl.createBuffer();

      this.shadowTex = makeShadowTexture(gl);
      this.fallbackNoiseTex = makeFallbackNoiseTexture(gl);
      this._pPosBuf  = gl.createBuffer(); this._pColBuf  = gl.createBuffer();
      this._pSizeBuf = gl.createBuffer(); this._pTileBuf = gl.createBuffer(); this._pRotBuf = gl.createBuffer();

      this.vfxTextures.clear();
      this._preloadCoreAtlases();
    }

    _wireLifecycle() {
      const onLost = (e) => {
        e.preventDefault();
        this._contextLost = true;
        this._stopLoop();
      };
      const onRestored = () => {
        if (this._destroyed) return;
        this._contextLost = false;
        try {
          this._initGLResources();
          this.resize();
          if (!this.opts.overlayMode || this.activeSkill) this._wakeLoop();
        } catch (err) {
          console.warn('[VK3D] Context restore failed:', err);
          this.disabled = true;
        }
      };
      const onVis = () => {
        if (this._destroyed) return;
        if (document.hidden) {
          this._stopLoop();
        } else {
          this._lastNow = performance.now();
          if (!this.opts.overlayMode || this.activeSkill || this.particles.length > 0) this._wakeLoop();
        }
      };
      this.canvas.addEventListener('webglcontextlost', onLost, false);
      this.canvas.addEventListener('webglcontextrestored', onRestored, false);
      document.addEventListener('visibilitychange', onVis, false);
      this._cleanupLifecycle = () => {
        this.canvas.removeEventListener('webglcontextlost', onLost, false);
        this.canvas.removeEventListener('webglcontextrestored', onRestored, false);
        document.removeEventListener('visibilitychange', onVis, false);
      };
    }

    _wakeLoop() {
      if (this._destroyed || this.disabled || this._contextLost || this._raf) return;
      this._lastNow = performance.now();
      this._raf = requestAnimationFrame(this._loop);
    }

    _stopLoop() {
      if (this._raf) {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
      }
    }

    _preloadCoreAtlases() {
      // ONLY preload the 12 core fluid/flipbook atlases (~1.5MB total) — hero sculpts load strictly ON-DEMAND with LRU VRAM cap!
      for (const n of CORE_REPEAT_TEX) this._loadVfxTex(n, true);
      for (const n of CORE_ATLAS_TEX) this._loadVfxTex(n, false);
    }

    _evictHeroTexturesLRU() {
      if (!this.gl) return;
      let heroEntries = [];
      for (const [k, e] of this.vfxTextures.entries()) {
        if (!CORE_TEX_SET.has(k) && e.ready && e.tex) heroEntries.push([k, e]);
      }
      const limit = this.perf.maxHeroTextures || 24;
      if (heroEntries.length <= limit) return;
      heroEntries.sort((a, b) => (a[1].lastUsed || 0) - (b[1].lastUsed || 0));
      const toDrop = heroEntries.length - limit;
      for (let i = 0; i < toDrop; i++) {
        const [k, e] = heroEntries[i];
        try { this.gl.deleteTexture(e.tex); } catch (_) {}
        e.tex = null; e.ready = false;
        this.vfxTextures.delete(k);
      }
    }

    prefetchSkill(skillDef) {
      if (!skillDef || this.disabled) return;
      if (skillDef.heroTex) this._loadVfxTex(skillDef.heroTex, false);
      if (skillDef.arrayTex) this._loadVfxTex(skillDef.arrayTex, false);
    }

    _loadVfxTex(name, repeat = false) {
      if (!name || this.disabled || !this.gl) return null;
      const existing = this.vfxTextures.get(name);
      if (existing) {
        existing.lastUsed = ++this._texTick;
        return existing;
      }
      const entry = { ready: false, tex: null, aspect: 1.0, lastUsed: ++this._texTick, failed: false };
      this.vfxTextures.set(name, entry);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        if (this._destroyed || this._contextLost || !this.gl) return;
        const gl = this.gl;
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        const isPow2 = (img.naturalWidth & (img.naturalWidth - 1)) === 0 && (img.naturalHeight & (img.naturalHeight - 1)) === 0;
        if (isPow2) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        entry.tex = tex; entry.aspect = (img.naturalWidth || 512) / Math.max(1, img.naturalHeight || 512);
        entry.ready = true;
        entry.lastUsed = ++this._texTick;
        if (!CORE_TEX_SET.has(name)) this._evictHeroTexturesLRU();
      };
      img.onerror = () => {
        entry.failed = true;
        setTimeout(() => { if (this.vfxTextures.get(name) === entry && !entry.ready) this.vfxTextures.delete(name); }, 4000);
      };
      let url = '';
      if (typeof this.opts.resolveVfxUrl === 'function') {
        try { url = this.opts.resolveVfxUrl(name) || ''; } catch (_) {}
      }
      if (!url) url = `${this.opts.vfxBaseUrl}${name}.webp?v=13`;
      img.src = url;
      return entry;
    }

    // Sync WebGL vertex attrib arrays cleanly so particle attribs never leak into next cast's draw calls
    _syncAttribs(locs) {
      const gl = this.gl;
      let want = 0;
      for (let i = 0; i < locs.length; i++) if (locs[i] >= 0) want |= (1 << locs[i]);
      const off = this._attribMask & ~want;
      for (let i = 0; i < 8; i++) if (off & (1 << i)) gl.disableVertexAttribArray(i);
      const on = want & ~this._attribMask;
      for (let i = 0; i < 8; i++) if (on & (1 << i)) gl.enableVertexAttribArray(i);
      this._attribMask = want;
    }

    _cacheLocations() {
      const gl = this.gl;
      const u = (p, names) => { const o = {}; for (const n of names) o[n] = gl.getUniformLocation(p, n); return o; };
      const a = (p, names) => { const o = {}; for (const n of names) o[n] = gl.getAttribLocation(p, n); return o; };
      this.cA = a(this.charProg, ['aPos', 'aUv']);
      this.cU = u(this.charProg, [
        'uProj', 'uView', 'uModel', 'uTex', 'uMaskTex', 'uCamPos', 'uTime',
        'uRelief', 'uBreathAmp', 'uBreathFreq', 'uWindAmp', 'uWindFreq', 'uWingFlap', 'uCoilAmp', 'uLockFeet',
        'uActionCharge', 'uActionCast', 'uActionHit', 'uFacing',
        'uRimColor', 'uRimStrength', 'uParallax', 'uOpacity', 'uHitFlash', 'uChargeGlow',
        'uSkillLightPos', 'uSkillLightCol', 'uSkillLightInt',
      ]);
      this.vA = a(this.vfxProg, ['aPos', 'aUv']);
      this.vU = u(this.vfxProg, ['uProj', 'uView', 'uModel', 'uTex', 'uOpacity', 'uTime', 'uDeformMode', 'uDeformAmp', 'uTint', 'uTintMix', 'uSheen', 'uGlowBoost', 'uShadowMode']);
      this.aA = a(this.aaaProg, ['aPos', 'aUv']);
      this.aU = u(this.aaaProg, [
        'uProj', 'uView', 'uModel', 'uMainTex', 'uNoiseTex',
        'uColorDark', 'uColorMid', 'uColorHot',
        'uMode', 'uFrame', 'uTime', 'uOpacity', 'uFlowAmp', 'uDissolve', 'uNaturalMix', 'uScrollSpeed', 'uRepeatV',
      ]);
      this.bA = a(this.bgProg, ['aPos']);
      this.bU = u(this.bgProg, ['uColor', 'uAccent', 'uIntensity', 'uFlash', 'uTime', 'uFocus']);
      this.pA = a(this.partProg, ['aPos', 'aCol', 'aSize', 'aTile', 'aRot']);
      this.pU = u(this.partProg, ['uProj', 'uView', 'uPointScale', 'uAtlasTex']);
    }

    _wireControls() {
      let dragging = false, lx = 0, ly = 0;
      const onDown = (e) => { dragging = true; lx = e.clientX; ly = e.clientY; this.cam.autoOrbit = false; };
      const onMove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
        this.cam.yaw = Math.max(-0.95, Math.min(0.95, this.cam.yaw - dx * 0.0055));
        this.cam.pitch = Math.max(-0.04, Math.min(0.75, this.cam.pitch + dy * 0.0045));
      };
      const onUp = () => { dragging = false; };
      const onWheel = (e) => { e.preventDefault(); this.cam.dist = Math.max(4.0, Math.min(12.5, this.cam.dist + e.deltaY * 0.004)); };
      this.canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      this.canvas.addEventListener('wheel', onWheel, { passive: false });
      this._cleanupListeners = () => {
        this.canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        this.canvas.removeEventListener('wheel', onWheel);
      };
    }

    resize() {
      if (this.disabled || !this.gl || this._contextLost) return;
      const dpr = Math.min(this.perf.dprCap || 1.75, window.devicePixelRatio || 1);
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const w = Math.max(2, Math.round(rect.width * dpr)), h = Math.max(2, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    destroy() {
      this._destroyed = true;
      this._stopLoop();
      if (this._cleanupListeners) this._cleanupListeners();
      if (this._cleanupLifecycle) this._cleanupLifecycle();
      if (this.gl) {
        for (const e of this.vfxTextures.values()) { if (e && e.tex) try { this.gl.deleteTexture(e.tex); } catch (_) {} }
        this.vfxTextures.clear();
      }
    }

    _loadCharAsset(src, rigName, cb) {
      const key = src + '|' + rigName;
      if (this._texCache.has(key)) { const e = this._texCache.get(key); if (e.ready) cb(e); else e.cbs.push(cb); return; }
      const entry = { ready: false, cbs: [cb], tex: null, maskTex: null, aspect: 0.8, footRatio: 0.02 };
      this._texCache.set(key, entry);
      const img = new Image(); img.crossOrigin = 'anonymous'; img.dataset.vkSrc = src;
      img.onload = () => {
        if (this._destroyed) return;
        const gl = this.gl;
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        const isPow2 = (img.naturalWidth & (img.naturalWidth - 1)) === 0 && (img.naturalHeight & (img.naturalHeight - 1)) === 0;
        if (isPow2) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const mask = generateCharMask(img, rigName);
        const maskTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, maskTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mask.width, mask.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, mask.pixels);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        entry.tex = tex; entry.maskTex = maskTex; entry.aspect = mask.aspect; entry.footRatio = mask.footRatio;
        entry.ready = true;
        for (const fn of entry.cbs) fn(entry);
        entry.cbs.length = 0;
      };
      img.src = src;
    }

    setActor(slot, charData, cfg = {}) {
      if (!charData) { this.actors.delete(slot); return; }
      const rigName = cfg.rig || charData.rig || 'mage_robe';
      const actor = {
        slot, data: charData, rigName, he: cfg.he || charData.he || 'kim',
        pos: cfg.pos ? [...cfg.pos] : [0, 0, 0], scale: cfg.scale ?? 2.5,
        wantFace: cfg.wantFace ?? 1, srcFace: charData.face === 'left' ? -1 : 1,
        action: 'idle', actionTimer: 0, actionDuration: 0,
        chargeAmt: 0, castAmt: 0, hitAmt: 0, asset: null, phaseOffset: Math.random() * 6.28,
      };
      this.actors.set(slot, actor);
      this._loadCharAsset(charData.body, rigName, (asset) => { if (this.actors.get(slot) === actor) actor.asset = asset; });
    }

    triggerActorAction(slot, action, duration = 0.45) {
      const a = this.actors.get(slot); if (!a) return;
      a.action = action; a.actionTimer = 0; a.actionDuration = duration;
    }

    addShake(amount) { this.cam.shake = Math.min(1.18, Math.max(this.cam.shake, amount)); }
    triggerHitStop(sec) { this._hitStopTimer = Math.max(this._hitStopTimer, sec); }
    triggerImpactFlash(amount = 0.65, accentCol) {
      this.domainTint.flash = Math.max(this.domainTint.flash, amount);
      if (accentCol) this.domainTint.accent = [...accentCol];
    }
    setCinemaCam(yaw, pitch, focusX, punchZ) {
      this.cam.cinYaw = yaw;
      this.cam.cinPitch = pitch;
      this.cam.cinFocusX = focusX;
      this.cam.cinPunchZ = punchZ;
    }

    spawnParticle(opts) {
      if (this.particles.length >= this.maxParticles) return;
      this.particles.push({
        x: opts.x || 0, y: opts.y || 0, z: opts.z || 0,
        vx: opts.vx || 0, vy: opts.vy || 0, vz: opts.vz || 0,
        ay: opts.gravity ?? -1.6, drag: opts.drag ?? 0.95,
        swirl: opts.swirl || 0, cx: opts.cx || 0, cz: opts.cz || 0,
        r: opts.col ? opts.col[0] : 1.0, g: opts.col ? opts.col[1] : 0.88, b: opts.col ? opts.col[2] : 0.42,
        a: opts.alpha ?? 0.95, size: opts.size ?? 14,
        tile: opts.tile ?? 3, rot: opts.rot ?? (Math.random() * 6.28), vrot: opts.vrot ?? ((Math.random() - 0.5) * 6.5),
        bounce: opts.bounce || 0,
        age: 0, life: opts.life ?? 0.65,
      });
    }

    // ==================== 8. UE5 SCULPTED ARTIFACT RENDERER ====================
    drawSculpted3D(texKey, modelMat, opts = {}) {
      const entry = this._loadVfxTex(texKey);
      if (!entry || !entry.ready) return;
      const gl = this.gl;
      gl.useProgram(this.vfxProg);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);

      const mesh = opts.flatDisc ? this.meshes.disc : this.meshes.vfxGrid;
      this._syncAttribs([this.vA.aPos, this.vA.aUv]);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.vertexAttribPointer(this.vA.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
      gl.vertexAttribPointer(this.vA.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);

      gl.uniformMatrix4fv(this.vU.uProj, false, this._proj);
      gl.uniformMatrix4fv(this.vU.uView, false, this._view);
      gl.uniform1f(this.vU.uTime, this._time);
      gl.uniform1f(this.vU.uDeformMode, opts.deformMode || 0.0);
      gl.uniform1f(this.vU.uDeformAmp, opts.deformAmp ?? 1.0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, entry.tex); gl.uniform1i(this.vU.uTex, 0);

      // 1. Soft Realistic Cast Shadow onto parchment (EXACT Frame 00:05 reference video!)
      if (opts.castShadow) {
        this._shadowMat.set(modelMat);
        this._shadowMat[12] += 0.12;
        this._shadowMat[13] -= 0.16;
        this._shadowMat[14] -= 0.22;
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniformMatrix4fv(this.vU.uModel, false, this._shadowMat);
        gl.uniform1f(this.vU.uOpacity, (opts.opacity ?? 1.0) * 0.26);
        gl.uniform1f(this.vU.uShadowMode, 1.0);
        gl.uniform1f(this.vU.uTintMix, 0.0); gl.uniform1f(this.vU.uSheen, 0.0); gl.uniform1f(this.vU.uGlowBoost, 0.0);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }

      // 1a. Optional Kinetic Afterimage Echoes ("Tàn Ảnh Uy Vũ" trailing behind high-speed weapons/fists/beasts!)
      if (opts.afterimage) {
        const ai = opts.afterimage;
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        for (let k = 2; k >= 1; k--) {
          this._shadowMat.set(modelMat);
          this._shadowMat[12] += (ai.dx || 0) * k;
          this._shadowMat[13] += (ai.dy || 0) * k;
          this._shadowMat[14] -= 0.06 * k;
          gl.uniformMatrix4fv(this.vU.uModel, false, this._shadowMat);
          gl.uniform1f(this.vU.uOpacity, (opts.opacity ?? 1.0) * (k === 1 ? 0.36 : 0.18));
          gl.uniform1f(this.vU.uShadowMode, 0.0);
          gl.uniform3fv(this.vU.uTint, ai.col || [1.0, 0.86, 0.42]);
          gl.uniform1f(this.vU.uTintMix, 0.82);
          gl.uniform1f(this.vU.uSheen, 0.0);
          gl.uniform1f(this.vU.uGlowBoost, 0.75);
          gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        }
      }

      // 1b. Optional 3D Thickness Slices for tilted weapons/shields/relics
      if (opts.thickness && opts.thickness > 0.005) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        for (let s = 2; s >= 1; s--) {
          this._shadowMat.set(modelMat);
          const dz = -s * opts.thickness * 0.5;
          this._shadowMat[12] += modelMat[8] * dz;
          this._shadowMat[13] += modelMat[9] * dz;
          this._shadowMat[14] += modelMat[10] * dz;
          gl.uniformMatrix4fv(this.vU.uModel, false, this._shadowMat);
          gl.uniform1f(this.vU.uOpacity, (opts.opacity ?? 1.0) * (0.80 - s * 0.14));
          gl.uniform1f(this.vU.uShadowMode, 0.0);
          gl.uniform3fv(this.vU.uTint, opts.tint || [0.60, 0.44, 0.20]);
          gl.uniform1f(this.vU.uTintMix, 0.42);
          gl.uniform1f(this.vU.uSheen, 0.22);
          gl.uniform1f(this.vU.uGlowBoost, 0.0);
          gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        }
      }

      // 2. Main Sculpted Artwork Pass
      gl.blendFunc(gl.SRC_ALPHA, opts.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(this.vU.uModel, false, modelMat);
      gl.uniform1f(this.vU.uOpacity, opts.opacity ?? 1.0);
      gl.uniform1f(this.vU.uShadowMode, 0.0);
      gl.uniform3fv(this.vU.uTint, opts.tint || [1, 1, 1]);
      gl.uniform1f(this.vU.uTintMix, opts.tintMix || 0.0);
      gl.uniform1f(this.vU.uSheen, opts.sheen ?? 0.52);
      gl.uniform1f(this.vU.uGlowBoost, opts.glowBoost || 0.0);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    // ==================== 9. AAA HOUDINI FLIPBOOK & CURL-FLOW ORGANIC SHADER PRIMITIVES ====================
    _bindAAA(texKey, modelMat, mode, opts = {}) {
      const gl = this.gl;
      const noiseEntry = this.vfxTextures.get('fx_noise_flow');
      let mainTex = this.fallbackNoiseTex;
      if (texKey) {
        const entry = this._loadVfxTex(texKey);
        if (!entry || !entry.ready) return false;
        mainTex = entry.tex;
      }

      gl.useProgram(this.aaaProg);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.blendFunc(gl.SRC_ALPHA, opts.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);

      const pal = opts.pal || { dark: [0.18, 0.12, 0.08], c1: [0.94, 0.62, 0.14], c2: [1.0, 0.98, 0.86] };
      gl.uniformMatrix4fv(this.aU.uProj, false, this._proj);
      gl.uniformMatrix4fv(this.aU.uView, false, this._view);
      gl.uniformMatrix4fv(this.aU.uModel, false, modelMat);
      gl.uniform3fv(this.aU.uColorDark, opts.cDark || pal.dark || [0.18, 0.13, 0.10]);
      gl.uniform3fv(this.aU.uColorMid,  opts.cMid  || pal.c1   || [0.94, 0.62, 0.14]);
      gl.uniform3fv(this.aU.uColorHot,  opts.cHot  || pal.c2   || [1.00, 0.98, 0.88]);
      gl.uniform1f(this.aU.uMode, mode);
      gl.uniform1f(this.aU.uFrame, opts.frame ?? 0.0);
      gl.uniform1f(this.aU.uTime, this._time);
      gl.uniform1f(this.aU.uOpacity, opts.opacity ?? 0.95);
      gl.uniform1f(this.aU.uFlowAmp, opts.flowAmp ?? 0.025);
      gl.uniform1f(this.aU.uDissolve, opts.dissolve ?? 0.0);
      gl.uniform1f(this.aU.uNaturalMix, opts.naturalMix ?? 0.0);
      gl.uniform1f(this.aU.uScrollSpeed, opts.scrollSpeed ?? 1.8);
      gl.uniform1f(this.aU.uRepeatV, opts.repeatV ?? 1.6);

      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mainTex); gl.uniform1i(this.aU.uMainTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (noiseEntry && noiseEntry.ready) ? noiseEntry.tex : this.fallbackNoiseTex); gl.uniform1i(this.aU.uNoiseTex, 1);
      return true;
    }

    _drawAAAMesh(mesh) {
      const gl = this.gl;
      this._syncAttribs([this.aA.aPos, this.aA.aUv]);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.vertexAttribPointer(this.aA.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
      gl.vertexAttribPointer(this.aA.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    // Play any 4x4 16-frame Houdini Flipbook smoothly in 3D space (flatDisc or billboard/tilted quad!)
    drawFlipbook3D(atlasKey, progress, modelMat, opts = {}) {
      const p = Math.max(0, Math.min(0.999, progress));
      const frame = opts.loop ? ((p * 16.0) % 15.999) : (p * 15.0);
      const mesh = opts.flatDisc ? this.meshes.disc : this.meshes.quad;
      if (!this._bindAAA(atlasKey, modelMat, 0.0, Object.assign({}, opts, { frame }))) return;
      this._drawAAAMesh(mesh);
    }

    // Draw Single High-Res Organic Fluid Texture (fx_crater_fissure, fx_impact_burst, vfx_cloud_puff)
    drawOrganicTex3D(texKey, modelMat, opts = {}) {
      const mesh = opts.flatDisc ? this.meshes.disc : this.meshes.quad;
      if (!this._bindAAA(texKey, modelMat, 1.0, opts)) return;
      this._drawAAAMesh(mesh);
    }

    // Delicate Optical Focal Glint (ZERO smooth circles!)
    drawFocalGlint(x, y, z, scale, pal, opacity = 0.85) {
      if (opacity <= 0.015) return;
      M4.compose(this._model, x, y, z, 0, 0, 0, scale, scale, 1);
      if (this._bindAAA(null, this._model, 4.0, { pal, opacity: opacity * 0.72, additive: false })) this._drawAAAMesh(this.meshes.quad);
      M4.compose(this._model, x, y, z + 0.03, 0, 0, 0, scale * 0.78, scale * 0.78, 1);
      if (this._bindAAA(null, this._model, 4.0, { pal, cMid: pal.c2, cHot: [1, 1, 0.98], opacity: opacity * 0.95, additive: true })) this._drawAAAMesh(this.meshes.quad);
    }

    // REAL Chinese Donghua Wispy Silk-Mist Qi Ribbon (Frame 00:00, 00:03, 00:05 reference video!)
    drawSilkRibbon(points, widths, pal, opacity = 0.90, opts = {}) {
      const n = points.length;
      if (n < 2 || opacity <= 0.015) return;
      const pos = [], uvs = [], idx = [];
      for (let i = 0; i < n; i++) {
        const p = points[i], prev = points[Math.max(0, i - 1)], next = points[Math.min(n - 1, i + 1)];
        const tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
        const vx = this._camPos[0] - p[0], vy = this._camPos[1] - p[1], vz = this._camPos[2] - p[2];
        let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx;
        const sl = Math.hypot(sx, sy, sz) || 1;
        sx /= sl; sy /= sl; sz /= sl;
        const w = (widths[i] ?? 0.24) * 0.5, v = i / (n - 1);
        pos.push(p[0] - sx * w, p[1] - sy * w, p[2] - sz * w,  p[0] + sx * w, p[1] + sy * w, p[2] + sz * w);
        uvs.push(0, v,  1, v);
      }
      for (let i = 0; i < n - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, d, a, d, c);
      }
      const texKey = opts.beam ? 'fx_fluid_beam' : 'fx_silk_ribbon_seamless';
      const mode = opts.beam ? 2.0 : 3.0;
      if (!this._bindAAA(texKey, this._idMat, mode, {
        pal, opacity,
        flowAmp: opts.flowAmp ?? 0.095,
        scrollSpeed: opts.scrollSpeed ?? (opts.beam ? 3.2 : 1.9),
        repeatV: opts.repeatV ?? 1.8,
        additive: !!opts.additive,
      })) return;

      const gl = this.gl;
      this._syncAttribs([this.aA.aPos, this.aA.aUv]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._dynPosBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(this.aA.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._dynUvBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(this.aA.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._dynIdxBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.DYNAMIC_DRAW);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    // REAL Boiling Organic Energy Beam / Sword-Beam / Heavenly Light Pillar (ZERO straight rod edges!)
    drawAAABeam(p0, p1, width, pal, opacity = 0.94, opts = {}) {
      if (opacity <= 0.015) return;
      const segs = 14, pts = [], ws = [];
      const wobble = opts.wobble ?? 0.0;
      const t = this._time;
      for (let i = 0; i <= segs; i++) {
        const k = i / segs, env = Math.sin(k * Math.PI);
        const wx = wobble ? Math.sin(k * 9.0 - t * 14.0) * wobble * env : 0;
        const wy = wobble ? Math.cos(k * 7.5 - t * 12.0) * wobble * env : 0;
        pts.push([p0[0] + (p1[0] - p0[0]) * k + wx, p0[1] + (p1[1] - p0[1]) * k + wy, p0[2] + (p1[2] - p0[2]) * k]);
        ws.push(width * (0.62 + 0.48 * env));
      }
      // Dual-layer Shui-Mo boiling plasma stream: dark-edged turbulent body + blazing additive core!
      this.drawSilkRibbon(pts, ws.map((w) => w * 1.45), pal, opacity * 0.88, { beam: true, flowAmp: 0.14, scrollSpeed: opts.scrollSpeed ?? 3.4, repeatV: opts.repeatV ?? 2.0, additive: false });
      this.drawSilkRibbon(pts, ws.map((w) => w * 0.72), pal, opacity * 0.92, { beam: true, flowAmp: 0.08, scrollSpeed: (opts.scrollSpeed ?? 3.4) * 1.35, repeatV: (opts.repeatV ?? 2.0) * 1.2, additive: true });
    }

    // REAL Natural Fractal Forked High-Voltage Lightning Bolt (2 crossed 3D planes cycling 16 distinct fractal frames!)
    drawAAALightning(x0, y0, z0, x1, y1, z1, width, pal, opacity = 0.96, seed = 1) {
      if (opacity <= 0.015) return;
      const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5, mz = (z0 + z1) * 0.5;
      // Rapid crisp 22fps flicker across 16 completely distinct fractal forked lightning frames!
      const frame = (Math.floor(this._time * 22.0 + seed * 3.7) % 16);
      M4.aimAt(this._model, mx, my, mz, -dx, -dy, -dz, width, len * 1.06, width, 0);
      if (this._bindAAA('fx_flip_lightning', this._model, 0.0, { pal, frame, opacity, flowAmp: 0.014, naturalMix: 0.52, additive: false })) {
        this._drawAAAMesh(this.meshes.quad);
      }
      M4.aimAt(this._model, mx, my, mz, -dx, -dy, -dz, width * 0.90, len * 1.04, width * 0.90, 0.72);
      if (this._bindAAA('fx_flip_lightning', this._model, 0.0, { pal, frame: (frame + 5) % 16, opacity: opacity * 0.88, flowAmp: 0.012, naturalMix: 0.60, additive: true })) {
        this._drawAAAMesh(this.meshes.quad);
      }
    }

    // REAL Chinese Shui-Mo Calligraphy & Flame Sword/Saber/Claw/Fan Slash (16-Frame Flipbook in 3D!)
    drawAAASlash(x, y, z, progress, scaleX, scaleY, rx, ry, rz, pal, opacity = 0.98, opts = {}) {
      if (opacity <= 0.015 || progress < 0 || progress > 1) return;
      M4.compose(this._model, x, y, z, rx, ry, rz, scaleX, scaleY, 1);
      this.drawFlipbook3D('fx_flip_slash', progress, this._model, {
        pal, opacity, flowAmp: 0.022, dissolve: Math.max(0, (progress - 0.62) / 0.38) * 0.55, additive: false,
      });
      if (!opts.noEcho) {
        M4.compose(this._model, x, y, z + 0.05, rx, ry, rz, scaleX * 1.04, scaleY * 1.04, 1);
        this.drawFlipbook3D('fx_flip_slash', Math.max(0, progress - 0.05), this._model, {
          pal, opacity: opacity * 0.58, flowAmp: 0.018, additive: true,
        });
      }
    }

    // REAL Fluid-Advected Swirling Cyclone / Spirit Storm / Ground Vortex (ZERO plastic cones!)
    drawAAAVortex(x, y, z, scaleX, scaleZ, pal, opacity = 0.92, opts = {}) {
      if (opacity <= 0.015) return;
      const t = this._time;
      const p = (t * (opts.speed || 0.85)) % 1.0;
      if (opts.tornadoHeight) {
        // Multi-tier stacked turbulent fluid tornado funnel (organic swirling layers, zero cone geometry!)
        const layers = 7;
        for (let i = 0; i < layers; i++) {
          const k = i / (layers - 1);
          const ly = y + k * opts.tornadoHeight;
          const r = scaleX * (0.48 + k * 0.92);
          const swayX = Math.sin(t * 4.5 + k * 4.2) * 0.16 * (0.3 + k);
          M4.compose(this._model, x + swayX, ly, z, 0.20 * Math.sin(t * 3 + i), t * (4.6 - k * 1.4) + i * 0.9, 0, r, 1, r * 0.92);
          this.drawFlipbook3D('fx_flip_vortex', (p + i * 0.14) % 1.0, this._model, {
            pal, opacity: opacity * (0.62 + 0.30 * Math.sin(k * Math.PI)), flowAmp: 0.036, flatDisc: true, loop: true,
          });
        }
      } else {
        M4.compose(this._model, x, y, z, opts.rx || 0, opts.flatDisc ? t * (opts.spin ?? 2.4) : 0, opts.flatDisc ? 0 : t * (opts.spin ?? 2.4), scaleX, opts.flatDisc ? 1 : scaleZ, opts.flatDisc ? scaleZ : 1);
        this.drawFlipbook3D('fx_flip_vortex', p, this._model, {
          pal, opacity, flowAmp: 0.032, flatDisc: !!opts.flatDisc, loop: true, additive: !!opts.additive,
        });
      }
    }

    // REAL Shattered Earth Crater with Glowing Magma/Qi Fissures
    drawCraterFissure(x, z, scale, pal, opacity = 0.94) {
      if (opacity <= 0.015) return;
      M4.compose(this._model, x, 0.04, z, 0, 0, 0, scale, 1, scale);
      this.drawOrganicTex3D('fx_crater_fissure', this._model, { pal, opacity, flowAmp: 0.010, flatDisc: true, additive: false });
    }

    // REAL 140ms Donghua Calligraphic Kinetic Hit-Flash + Blinding Horizontal Anamorphic Cut-Flare!
    drawImpactFlash(x, y, z, scale, rotZ, pal, opacity = 0.98) {
      if (opacity <= 0.015) return;
      M4.compose(this._model, x, y, z, 0, 0, rotZ, scale, scale, 1);
      this.drawOrganicTex3D('fx_impact_burst', this._model, { pal, opacity, flowAmp: 0.018, additive: false });
      M4.compose(this._model, x, y, z + 0.04, 0, 0, rotZ + 0.45, scale * 0.92, scale * 0.92, 1);
      this.drawOrganicTex3D('fx_impact_burst', this._model, { pal, opacity: opacity * 0.82, flowAmp: 0.014, additive: true });
      // Razor horizontal anamorphic impact light-cut across epicenter!
      M4.compose(this._model, x, y, z + 0.08, 0, 0, 0, scale * 1.75, scale * 0.24, 1);
      if (this._bindAAA(null, this._model, 4.0, { pal, cMid: pal.c2, cHot: [1, 1, 0.98], opacity: opacity * 0.96, additive: true })) {
        this._drawAAAMesh(this.meshes.quad);
      }
    }

    // REAL 10x UY VŨ BÙNG NỔ HOUDINI DETONATION (3-Tier Rising Fireball + Double Staggered Shockwaves + Blinding Hit-Cut!)
    // ZERO torus rings! ZERO plastic spheres! ZERO extra unrelated objects!
    drawAAAExplosion(x, y, z, progress, scale, pal, variant = 'pyro', seed = 1) {
      const p = Math.max(0, Math.min(1, progress));
      const fade = 1 - Math.max(0, Math.min(1, (p - 0.64) / 0.36));
      if (fade <= 0.015) return;
      const e = 1 - Math.pow(1 - p, 3);

      // 1. Blinding 220ms Double-Cross Kinetic Hit-Flash + Horizontal Anamorphic Light-Cut!
      if (p < 0.38) {
        const fp = p / 0.38;
        const sc = (2.1 + fp * 4.6) * scale;
        this.drawImpactFlash(x, y, z + 0.42, sc, seed * 0.7 + fp * 0.5, pal, (1 - fp) * 1.0);
      }

      // 2. DOUBLE Staggered Torn Supersonic Ground Shockwaves ripping across the arena floor!
      for (let sw = 0; sw < 2; sw++) {
        const sp = Math.max(0, Math.min(0.99, p * 1.24 - sw * 0.14));
        if (sp <= 0.01) continue;
        const se = 1 - Math.pow(1 - sp, 3);
        const swScale = (1.85 + se * (4.1 + sw * 0.85)) * scale;
        M4.compose(this._model, x, 0.07 + sw * 0.06, z, 0, seed * 1.1 + sw * 1.9, 0, swScale, 1, swScale * 0.85);
        this.drawFlipbook3D('fx_flip_shockwave', sp, this._model, {
          pal, opacity: (1 - sp * 0.85) * fade * (sw === 0 ? 0.96 : 0.72), flowAmp: 0.030, flatDisc: true, additive: sw === 1,
        });
      }

      // 3. Variant-Specific Hero Volumetric Climax (Character-Proportioned & Punchy!)
      if (variant === 'frost') {
        const fSc = (1.85 + e * 3.35) * scale;
        M4.compose(this._model, x, y + 0.15, z + 0.24, 0, 0, seed * 0.5, fSc, fSc, 1);
        this.drawFlipbook3D('fx_flip_frost_shatter', p, this._model, { pal, opacity: fade * 0.98, flowAmp: 0.016, naturalMix: 0.40 });
        M4.compose(this._model, x + 0.18, y + 0.38, z + 0.34, 0, 0, seed * 0.5 + 1.2, fSc * 0.85, fSc * 0.85, 1);
        this.drawFlipbook3D('fx_flip_frost_shatter', Math.max(0, p - 0.07), this._model, { pal, opacity: fade * 0.84, flowAmp: 0.014, naturalMix: 0.52, additive: true });
        M4.compose(this._model, x - 0.22, y + 0.08, z + 0.30, 0, 0, seed + 2.3, fSc * 0.70, fSc * 0.70, 1);
        this.drawFlipbook3D('fx_flip_frost_shatter', Math.max(0, p - 0.13), this._model, { pal, opacity: fade * 0.72, flowAmp: 0.014, naturalMix: 0.48 });
      } else if (variant === 'lightning') {
        if (p < 0.78) {
          const lf = 1 - p / 0.78;
          this.drawAAALightning(x, y + 3.4, z + 0.16, x, 0.05, z + 0.28, 2.35 * scale, pal, lf * 1.0, seed);
          this.drawAAALightning(x - 0.95 * scale, y + 2.9, z + 0.12, x - 0.40 * scale, 0.08, z + 0.24, 1.55 * scale, pal, lf * 0.92, seed + 13);
          this.drawAAALightning(x + 0.95 * scale, y + 3.0, z + 0.12, x + 0.40 * scale, 0.08, z + 0.24, 1.55 * scale, pal, lf * 0.92, seed + 29);
          this.drawAAALightning(x + 0.10 * scale, y + 3.2, z + 0.24, x - 0.12 * scale, 0.08, z + 0.34, 1.45 * scale, pal, lf * 0.86, seed + 47);
        }
        const exSc = (1.9 + e * 2.95) * scale;
        M4.compose(this._model, x, y + 0.16, z + 0.20, 0, 0, seed, exSc, exSc, 1);
        this.drawFlipbook3D('fx_flip_explosion', p, this._model, { pal, opacity: fade * 0.94, flowAmp: 0.034 });
      } else if (variant === 'vortex') {
        const vSc = (2.0 + e * 3.4) * scale;
        M4.compose(this._model, x, y + 0.20, z + 0.22, 0.22, 0, this._time * 2.6 + seed, vSc, vSc, 1);
        this.drawFlipbook3D('fx_flip_vortex', p, this._model, { pal, opacity: fade * 0.98, flowAmp: 0.038 });
        M4.compose(this._model, x, y + 0.48, z + 0.28, -0.18, 0, -this._time * 3.2 + seed, vSc * 0.80, vSc * 0.80, 1);
        this.drawFlipbook3D('fx_flip_vortex', Math.max(0, p - 0.08), this._model, { pal, opacity: fade * 0.84, flowAmp: 0.034, additive: true });
        M4.compose(this._model, x, y + 0.12, z + 0.32, 0, 0, -seed, vSc * 0.92, vSc * 0.92, 1);
        this.drawFlipbook3D('fx_flip_shockwave', p, this._model, { pal, opacity: fade * 0.86, flowAmp: 0.026, additive: true });
      } else {
        // 3-TIER MASSIVE HOUDINI CAULIFLOWER PYRO MUSHROOM DETONATION (Character-Proportioned!)
        const mainSc = (2.0 + e * 3.35) * scale;
        M4.compose(this._model, x, y + 0.18, z + 0.22, 0, 0, (seed % 7) * 0.45, mainSc, mainSc, 1);
        this.drawFlipbook3D('fx_flip_explosion', p, this._model, {
          pal, opacity: fade * 0.98, flowAmp: 0.032, dissolve: Math.max(0, (p - 0.58) / 0.42) * 0.62,
        });
        const secP = Math.max(0, p - 0.06);
        const secSc = (1.55 + e * 2.55) * scale;
        M4.compose(this._model, x + Math.cos(seed) * 0.32 * scale, y + 0.58 + e * 0.46, z + 0.30, 0, 0, seed + 1.8, secSc, secSc, 1);
        this.drawFlipbook3D('fx_flip_explosion', secP, this._model, {
          pal, opacity: fade * 0.86, flowAmp: 0.036, dissolve: Math.max(0, (p - 0.54) / 0.46) * 0.68,
        });
        const triP = Math.max(0, p - 0.10);
        M4.compose(this._model, x - Math.sin(seed) * 0.45 * scale, y - 0.06, z + 0.36, 0, 0, -seed, (1.45 + e * 2.25) * scale, (1.15 + e * 1.70) * scale, 1);
        this.drawFlipbook3D('fx_flip_explosion', triP, this._model, {
          pal, opacity: fade * 0.80, flowAmp: 0.034, dissolve: Math.max(0, (p - 0.50) / 0.50) * 0.72,
        });
        M4.compose(this._model, x, y + 0.16, z + 0.12, 0, 0, seed * 0.9, (1.85 + e * 3.7) * scale, (1.85 + e * 3.7) * scale, 1);
        this.drawFlipbook3D('fx_flip_shockwave', Math.min(0.99, p * 1.22), this._model, {
          pal, opacity: fade * 0.90, flowAmp: 0.026,
        });
      }
    }

    // REAL Painterly Cloud / Smoke Plume
    drawCloudPlume(x, y, z, scaleX, scaleY, rotZ, opts = {}) {
      M4.compose(this._model, x, y, z, opts.rx || 0, opts.ry || 0, rotZ || 0, scaleX, scaleY ?? scaleX, 1);
      this.drawSculpted3D('vfx_cloud_puff', this._model, {
        opacity: opts.opacity ?? 0.62,
        tint: opts.tint || [1.0, 0.96, 0.86],
        tintMix: opts.tintMix ?? 0.88,
        sheen: 0.0,
        glowBoost: opts.glowBoost ?? 0.10,
        additive: !!opts.additive,
      });
    }

    // REAL Organic Claw Rend Slash
    drawClawSlash3D(x, y, z, scale, rotZ, pal, opacity = 0.96) {
      M4.compose(this._model, x, y, z, 0, 0, rotZ, scale, scale, 1);
      this.drawSculpted3D('vfx_claw_rend', this._model, {
        opacity, tint: pal.c1, tintMix: 0.56, sheen: 0.55, glowBoost: 0.60, additive: false,
      });
      M4.compose(this._model, x, y, z + 0.04, 0, 0, rotZ, scale * 1.05, scale * 1.05, 1);
      this.drawSculpted3D('vfx_claw_rend', this._model, {
        opacity: opacity * 0.68, tint: pal.c2, tintMix: 0.88, sheen: 0.0, glowBoost: 0.80, additive: true,
      });
    }

    // REAL 16-Sprite Organic Textured Particle Burst (flames, ink splatter, smoke puffs, petals, feathers, ice shards, rocks, sparks!)
    spawnOrganicBurst(x, y, z, count, pal, theme = 'mixed') {
      const effCount = Math.max(2, Math.round(count * (this.perf ? this.perf.particleScale : 1.0)));
      const tileMap = {
        fire:            [0, 1, 2, 6, 4],
        ink_sword:       [2, 3, 4, 5, 7],
        ice:             [10, 3, 6, 13, 10],
        thunder:         [14, 2, 3, 1, 14],
        wind_leaf:       [7, 8, 15, 6, 3],
        water:           [13, 7, 6, 3, 13],
        earth_rock:      [11, 11, 6, 1, 4],
        lotus_petal:     [8, 15, 3, 7, 8],
        phoenix_feather: [9, 9, 0, 1, 2],
        nether_soul:     [4, 5, 0, 6, 12],
        holy_gold:       [3, 12, 2, 7, 1],
        mixed:           [0, 1, 2, 4, 6, 3],
      };
      const pool = tileMap[theme] || tileMap.mixed;
      for (let i = 0; i < effCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const tile = pool[i % pool.length];
        const isRock = tile === 11;
        const isInk = tile === 4 || tile === 5;
        const isSmoke = tile === 6 || tile === 7;
        const isFloat = tile === 8 || tile === 9 || tile === 15;
        const sp = isSmoke ? (1.2 + Math.random() * 2.6) : isFloat ? (1.4 + Math.random() * 3.0) : (2.2 + Math.random() * 5.2);
        const col = isInk ? (pal.dark || [0.16, 0.12, 0.10])
          : isRock ? [0.36, 0.28, 0.22]
          : isSmoke ? (i % 2 === 0 ? (pal.dark || pal.c1) : pal.c1)
          : (i % 3 === 0 ? pal.c2 : pal.c1);
        this.spawnParticle({
          x: x + (Math.random() - 0.5) * 0.75,
          y: y + (Math.random() - 0.5) * 0.65,
          z: z + (Math.random() - 0.5) * 0.55,
          vx: Math.cos(a) * sp,
          vy: (isRock ? 2.6 : isSmoke ? 1.4 : isFloat ? 1.5 : 1.8) + Math.random() * (isRock ? 3.8 : 2.8),
          vz: Math.sin(a) * sp * 0.65,
          gravity: isRock ? -9.2 : isSmoke ? 0.55 : isFloat ? -0.65 : -2.4,
          drag: isSmoke ? 0.93 : isFloat ? 0.96 : 0.95,
          swirl: isFloat ? 2.6 : isSmoke ? 1.4 : 0,
          cx: x, cz: z,
          bounce: isRock ? 0.42 : 0,
          col,
          alpha: isSmoke ? 0.56 : isInk ? 0.86 : 0.96,
          size: isSmoke ? (13 + Math.random() * 11) : isFloat ? (8 + Math.random() * 6) : isRock ? (2.8 + Math.random() * 3.4) : (5.5 + Math.random() * 6.0),
          tile,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * (isRock ? 12.0 : isFloat ? 5.0 : 8.0),
          life: isSmoke ? (0.70 + Math.random() * 0.45) : (0.55 + Math.random() * 0.50),
        });
      }
    }

    // Back-compat alias
    spawnDebrisBurst(x, y, z, count, pal, style = 'mixed') {
      const map = { rock: 'earth_rock', petal: 'lotus_petal', feather: 'phoenix_feather', rune: 'holy_gold', mixed: 'mixed' };
      this.spawnOrganicBurst(x, y, z, count, pal, map[style] || style);
    }

    playSkill(skillDef, opts = {}) {
      if (this.disabled || this._contextLost || !skillDef || typeof skillDef.create !== 'function') return;
      this.prefetchSkill(skillDef);
      const caster = this.actors.get(opts.casterSlot || 'left') || this.actors.get('solo');
      const isSelfTarget = opts.isSelfTarget !== undefined ? !!opts.isSelfTarget : (skillDef.dang === 'thu' || skillDef.dang === 'hoi_phuc');
      const target = isSelfTarget ? caster : (this.actors.get(opts.targetSlot || 'right') || caster);
      const rawFrom = opts.fromPos
        || (caster ? [caster.pos[0], caster.pos[1] + 1.32, caster.pos[2]] : (opts.casterSide === 'right' ? [1.85, 1.32, 0] : [-1.85, 1.32, 0]));
      const rawTo = opts.toPos
        || (isSelfTarget ? rawFrom.slice() : (target ? [target.pos[0], target.pos[1] + 1.32, target.pos[2]] : (opts.casterSide === 'right' ? [-1.85, 1.32, 0] : [1.85, 1.32, 0])));

      // EXACT HORIZONTAL MIRRORING FOR ENEMY (RIGHT -> LEFT) SKILLS!
      // By mapping right-side casts into canonical Left->Right space and flipping _proj[0] *= -1 during skill+particle render,
      // EVERY weapon, fist, saber, dragon, phoenix, shield, slash arc, afterimage & particle mirrors 100% accurately!
      const mirrorX = opts.casterSide === 'right' || (!isSelfTarget && rawFrom[0] > rawTo[0] + 0.05);
      const fromPos = mirrorX ? [-rawFrom[0], rawFrom[1], rawFrom[2]] : rawFrom.slice();
      const toPos   = mirrorX ? [-rawTo[0],   rawTo[1],   rawTo[2]]   : rawTo.slice();
      if (mirrorX !== this._activeMirrorX) this.particles.length = 0;
      this._activeMirrorX = mirrorX;

      const grade = opts.grade || skillDef.grade || 'thien';
      const tierMult = grade === 'nghich' ? 1.34 : grade === 'than' ? 1.24 : grade === 'tien' ? 1.12 : grade === 'thien' ? 1.02 : 0.92;

      this.domainTint.active = 0;
      this.domainTint.flash = 0;
      const focusXNorm = opts.focusXNorm !== undefined
        ? opts.focusXNorm
        : (rawTo[0] < -0.3 ? 0.25 : rawTo[0] > 0.3 ? 0.75 : 0.50);
      this.domainTint.focus = [focusXNorm, 0.48];
      this.activeSkill = {
        def: skillDef, grade, tierMult, t: 0, isSelfTarget, mirrorX,
        duration: opts.duration || skillDef.duration || 1.48,
        from: fromPos, to: toPos,
        casterSlot: opts.casterSlot || 'left',
        targetSlot: isSelfTarget ? (opts.casterSlot || 'left') : (opts.targetSlot || 'right'),
        castFired: false, hitFired: false, onComplete: opts.onComplete || null,
        state: skillDef.create({ from: fromPos, to: toPos, grade, tierMult }),
      };
      if (caster) this.triggerActorAction(caster.slot, 'charge', 0.34);
      this._wakeLoop();
    }

    // ==================== 10. UPDATE & RENDER LOOP ====================
    _updateActors(dt) {
      for (const a of this.actors.values()) {
        a.actionTimer += dt;
        let tCharge = 0, tCast = 0, tHit = 0;
        if (a.action === 'charge') {
          tCharge = Math.min(1, a.actionTimer / 0.14);
          if (a.actionDuration > 0 && a.actionTimer >= a.actionDuration) a.action = 'idle';
        } else if (a.action === 'cast') {
          const p = Math.min(1, a.actionTimer / Math.max(0.16, a.actionDuration));
          tCast = Math.sin(p * Math.PI);
          if (p >= 1) a.action = 'idle';
        } else if (a.action === 'hit') {
          const p = Math.min(1, a.actionTimer / Math.max(0.18, a.actionDuration));
          tHit = Math.pow(1 - p, 1.5);
          if (p >= 1) a.action = 'idle';
        }
        a.chargeAmt += (tCharge - a.chargeAmt) * Math.min(1, dt * 14);
        a.castAmt   += (tCast   - a.castAmt)   * Math.min(1, dt * 18);
        a.hitAmt    += (tHit    - a.hitAmt)    * Math.min(1, dt * 20);
      }
    }

    _updateParticles(dt) {
      const ps = this.particles;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.age += dt;
        if (p.age >= p.life) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
        p.vx *= p.drag; p.vy = (p.vy + p.ay * dt) * p.drag; p.vz *= p.drag;
        if (p.swirl) {
          const rx = p.x - p.cx, rz = p.z - p.cz, d = Math.hypot(rx, rz) || 1;
          p.vx += (-rz / d) * p.swirl * dt; p.vz += (rx / d) * p.swirl * dt;
        }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.rot += p.vrot * dt;
        if (p.bounce && p.y < 0.05 && p.vy < 0) {
          p.y = 0.05; p.vy = -p.vy * p.bounce; p.vx *= 0.68; p.vz *= 0.68;
        }
      }
    }

    _renderDomainBackdrop() {
      const inten = this.domainTint.active * (this.opts.overlayMode ? 0.34 : 1.0);
      const fl = this.domainTint.flash * (this.opts.overlayMode ? 0.55 : 1.0);
      if (inten <= 0.008 && fl <= 0.008) return;
      const gl = this.gl;
      gl.useProgram(this.bgProg);
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform3fv(this.bU.uColor, this.domainTint.color);
      gl.uniform3fv(this.bU.uAccent, this.domainTint.accent);
      gl.uniform1f(this.bU.uIntensity, inten);
      gl.uniform1f(this.bU.uFlash, fl);
      gl.uniform1f(this.bU.uTime, this._time);
      gl.uniform2fv(this.bU.uFocus, this.domainTint.focus);
      this._syncAttribs([this.bA.aPos]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._bgQuadBuf);
      gl.vertexAttribPointer(this.bA.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    }

    _renderShadow(x, y, z, scaleX, scaleZ, opacity = 0.85) {
      const gl = this.gl;
      gl.useProgram(this.vfxProg);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(false);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      M4.compose(this._model, x, y, z, 0, 0, 0, scaleX, 1, scaleZ);
      gl.uniformMatrix4fv(this.vU.uProj, false, this._proj);
      gl.uniformMatrix4fv(this.vU.uView, false, this._view);
      gl.uniformMatrix4fv(this.vU.uModel, false, this._model);
      gl.uniform1f(this.vU.uOpacity, opacity); gl.uniform1f(this.vU.uTime, this._time);
      gl.uniform1f(this.vU.uDeformMode, 0.0); gl.uniform1f(this.vU.uDeformAmp, 0.0);
      gl.uniform3fv(this.vU.uTint, [1, 1, 1]); gl.uniform1f(this.vU.uTintMix, 0.0);
      gl.uniform1f(this.vU.uSheen, 0.0); gl.uniform1f(this.vU.uGlowBoost, 0.0); gl.uniform1f(this.vU.uShadowMode, 0.0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex); gl.uniform1i(this.vU.uTex, 0);
      const mesh = this.meshes.disc;
      this._syncAttribs([this.vA.aPos, this.vA.aUv]);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf); gl.vertexAttribPointer(this.vA.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf); gl.vertexAttribPointer(this.vA.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf); gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    _renderActor(actor) {
      if (!actor.asset || !actor.asset.ready) return;
      const gl = this.gl;
      const rig = RIG_PROFILES[actor.rigName] || RIG_PROFILES.mage_robe;
      const th = SCHOOL_COLORS[actor.he] || SCHOOL_COLORS.kim;
      const hoverY = rig.hoverBase + Math.sin(this._time * 1.65 + actor.phaseOffset) * rig.hoverAmp;

      const shS = actor.scale * (0.58 - hoverY * 0.25);
      this._renderShadow(actor.pos[0], actor.pos[1] + 0.01, actor.pos[2], shS, shS * 0.38, 0.85);

      const flipSign = actor.wantFace * actor.srcFace;
      const wScale = actor.scale * actor.asset.aspect * flipSign, hScale = actor.scale;
      const baseFootY = actor.pos[1] - actor.asset.footRatio * hScale + hoverY;
      const lungeLimit = actor.slot === 'solo' ? 0.18 : 0.40;
      const lungeX = actor.wantFace * actor.castAmt * lungeLimit - actor.wantFace * actor.hitAmt * 0.22;
      const rotY = actor.wantFace * actor.castAmt * 0.15 - actor.wantFace * actor.hitAmt * 0.20;
      const rotZ = -actor.wantFace * actor.castAmt * 0.04 + actor.wantFace * actor.hitAmt * 0.07;

      M4.compose(this._model, actor.pos[0] + lungeX, baseFootY, actor.pos[2], 0, rotY, rotZ, wScale, hScale, 1.0);
      gl.useProgram(this.charProg);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true);

      gl.uniformMatrix4fv(this.cU.uProj, false, this._proj);
      gl.uniformMatrix4fv(this.cU.uView, false, this._view);
      gl.uniformMatrix4fv(this.cU.uModel, false, this._model);
      gl.uniform3fv(this.cU.uCamPos, this._camPos);
      gl.uniform1f(this.cU.uTime, this._time * this.tuning.speed + actor.phaseOffset);
      gl.uniform1f(this.cU.uRelief, rig.relief * this.tuning.relief);
      gl.uniform1f(this.cU.uBreathAmp, rig.breathAmp * this.tuning.breath);
      gl.uniform1f(this.cU.uBreathFreq, rig.breathFreq);
      gl.uniform1f(this.cU.uWindAmp, rig.windAmp * this.tuning.wind);
      gl.uniform1f(this.cU.uWindFreq, rig.windFreq);
      gl.uniform1f(this.cU.uWingFlap, rig.wingFlap * this.tuning.wind);
      gl.uniform1f(this.cU.uCoilAmp, rig.coilAmp * this.tuning.wind);
      gl.uniform1f(this.cU.uLockFeet, rig.lockFeet);
      gl.uniform1f(this.cU.uActionCharge, actor.chargeAmt);
      gl.uniform1f(this.cU.uActionCast, actor.castAmt);
      gl.uniform1f(this.cU.uActionHit, actor.hitAmt);
      gl.uniform1f(this.cU.uFacing, actor.wantFace * flipSign);
      gl.uniform3fv(this.cU.uRimColor, th.c1);
      gl.uniform1f(this.cU.uRimStrength, this.tuning.rim);
      gl.uniform1f(this.cU.uParallax, this.tuning.parallax);
      gl.uniform1f(this.cU.uOpacity, 1.0);
      gl.uniform1f(this.cU.uHitFlash, actor.hitAmt);
      gl.uniform1f(this.cU.uChargeGlow, actor.chargeAmt);
      gl.uniform3fv(this.cU.uSkillLightPos, this.skillLight.pos);
      gl.uniform3fv(this.cU.uSkillLightCol, this.skillLight.color);
      gl.uniform1f(this.cU.uSkillLightInt, this.skillLight.intensity);

      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, actor.asset.tex); gl.uniform1i(this.cU.uTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, actor.asset.maskTex); gl.uniform1i(this.cU.uMaskTex, 1);

      const g = this.meshes.charGrid;
      this._syncAttribs([this.cA.aPos, this.cA.aUv]);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.posBuf); gl.vertexAttribPointer(this.cA.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.uvBuf); gl.vertexAttribPointer(this.cA.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.idxBuf); gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
    }

    _renderParticles() {
      const n = this.particles.length; if (!n) return;
      const atlas = this.vfxTextures.get('fx_particle_atlas');
      if (!atlas || !atlas.ready) return;
      const gl = this.gl;

      gl.useProgram(this.partProg);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(false);
      gl.uniformMatrix4fv(this.pU.uProj, false, this._proj);
      gl.uniformMatrix4fv(this.pU.uView, false, this._view);
      gl.uniform1f(this.pU.uPointScale, this.canvas.height * 0.35);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas.tex); gl.uniform1i(this.pU.uAtlasTex, 0);

      const drawBatch = (emissivePass) => {
        let count = 0;
        for (let i = 0; i < n; i++) {
          const p = this.particles[i];
          const isEm = (p.tile <= 3 || p.tile === 12 || p.tile === 14);
          if (isEm !== emissivePass) continue;
          const k = p.age / p.life, fade = Math.sin(Math.min(1, k) * Math.PI);
          this._pPos[count * 3] = p.x; this._pPos[count * 3 + 1] = p.y; this._pPos[count * 3 + 2] = p.z;
          this._pCol[count * 4] = p.r; this._pCol[count * 4 + 1] = p.g; this._pCol[count * 4 + 2] = p.b;
          this._pCol[count * 4 + 3] = p.a * fade * (emissivePass ? 1.0 : 0.92);
          this._pSize[count] = p.size * (0.82 + 0.38 * (1 - k));
          this._pTile[count] = p.tile;
          this._pRot[count] = p.rot;
          count++;
        }
        if (!count) return;
        gl.blendFunc(gl.SRC_ALPHA, emissivePass ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        this._syncAttribs([this.pA.aPos, this.pA.aCol, this.pA.aSize, this.pA.aTile, this.pA.aRot]);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._pPosBuf); gl.bufferData(gl.ARRAY_BUFFER, this._pPos.subarray(0, count * 3), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.pA.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._pColBuf); gl.bufferData(gl.ARRAY_BUFFER, this._pCol.subarray(0, count * 4), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.pA.aCol, 4, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._pSizeBuf); gl.bufferData(gl.ARRAY_BUFFER, this._pSize.subarray(0, count), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.pA.aSize, 1, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._pTileBuf); gl.bufferData(gl.ARRAY_BUFFER, this._pTile.subarray(0, count), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.pA.aTile, 1, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._pRotBuf); gl.bufferData(gl.ARRAY_BUFFER, this._pRot.subarray(0, count), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.pA.aRot, 1, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, count);
      };

      drawBatch(false);
      drawBatch(true);
      gl.depthMask(true);
    }

    _loop(now) {
      this._raf = 0;
      if (this._destroyed || this.disabled || this._contextLost) return;
      if (this.opts.overlayMode && !this.activeSkill && this.particles.length === 0 && this.domainTint.active <= 0.008 && this.domainTint.flash <= 0.008) {
        if (this.gl) {
          this.gl.clearColor(0, 0, 0, 0);
          this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        }
        return;
      }
      this._raf = requestAnimationFrame(this._loop);

      const rawDt = Math.min(0.05, Math.max(0.001, (now - this._lastNow) / 1000));
      this._lastNow = now;
      let hitScale = 1.0;
      if (this._hitStopTimer > 0) {
        this._hitStopTimer = Math.max(0, this._hitStopTimer - rawDt);
        hitScale = 0.08;
      }
      const dt = rawDt * this.opts.timeScale * hitScale;
      this._time += dt;

      this.resize();
      const gl = this.gl;
      if (!gl || this.canvas.width < 2 || this.canvas.height < 2) return;
      const aspect = this.canvas.width / Math.max(1, this.canvas.height);

      if (this.cam.autoOrbit) this.cam.yaw = Math.sin(this._time * 0.35) * 0.38;
      if (this.cam.shake > 0.001) {
        this.cam.shake = Math.max(0, this.cam.shake - rawDt * 3.4);
        this.cam.shakeTime += rawDt * 64;
      }
      this.cam.punchZ *= Math.pow(0.05, rawDt);
      this.cam.focusX *= Math.pow(0.07, rawDt);
      if (!this.activeSkill) {
        this.cam.cinYaw    *= Math.pow(0.06, rawDt);
        this.cam.cinPitch  *= Math.pow(0.06, rawDt);
        this.cam.cinFocusX *= Math.pow(0.06, rawDt);
        this.cam.cinPunchZ *= Math.pow(0.06, rawDt);
      }
      this.domainTint.flash = Math.max(0, this.domainTint.flash - rawDt * 4.6);

      const shX = Math.sin(this.cam.shakeTime * 1.7) * this.cam.shake * 0.24;
      const shY = Math.cos(this.cam.shakeTime * 2.3) * this.cam.shake * 0.18;

      if (this.opts.overlayMode && this.overlayCam) {
        // PIXEL-LOCKED OVERLAY CAMERA: zero yaw/pitch/zoom drift so 3D VFX hits the EXACT DOM character pixels on ANY PC or Mobile screen!
        const oDist = this.overlayCam.dist || 6.8;
        const oTargetY = this.overlayCam.targetY ?? 1.38;
        this._camPos[0] = shX * 0.28;
        this._camPos[1] = oTargetY + shY * 0.28;
        this._camPos[2] = oDist;
        M4.perspective(this._proj, 0.66, aspect, 0.1, 80.0);
        M4.lookAt(this._view, this._camPos, [shX * 0.10, oTargetY + shY * 0.10, 0], [0, 1, 0]);
      } else {
        const isDuo = this.actors.size > 1;
        const aspectBoost = isDuo ? Math.max(1.0, 1.44 / Math.max(0.55, aspect)) : Math.max(1.0, 0.90 / Math.max(0.55, aspect));
        const dist = Math.max(4.4, (this.cam.dist * aspectBoost) - (this.cam.punchZ + this.cam.cinPunchZ) * 0.85);
        const effPitch = this.cam.pitch + this.cam.cinPitch;
        const effYaw   = this.cam.yaw   + this.cam.cinYaw;
        const cp = Math.cos(effPitch), sp = Math.sin(effPitch);
        const cy = Math.cos(effYaw),   sy = Math.sin(effYaw);
        const tx = this.cam.target[0] + this.cam.focusX + this.cam.cinFocusX;
        this._camPos[0] = tx + dist * cp * sy + shX;
        this._camPos[1] = this.cam.target[1] + dist * sp + shY;
        this._camPos[2] = this.cam.target[2] + dist * cp * cy;
        M4.perspective(this._proj, 0.66, aspect, 0.1, 80.0);
        M4.lookAt(this._view, this._camPos, [tx + shX * 0.25, this.cam.target[1] + shY * 0.25, this.cam.target[2]], [0, 1, 0]);
      }

      this._updateActors(dt);
      this._updateParticles(dt);
      this.skillLight.intensity *= Math.pow(0.08, dt);
      if (!this.activeSkill) this.domainTint.active = Math.max(0, this.domainTint.active - dt * 3.4);

      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      this._renderDomainBackdrop();

      const sortedActors = Array.from(this.actors.values()).sort((a, b) => a.pos[2] - b.pos[2]);
      for (const a of sortedActors) this._renderActor(a);

      // Apply exact horizontal X-mirror to projection matrix for Enemy (Right -> Left) skills & particles!
      const useMirror = this.activeSkill ? !!this.activeSkill.mirrorX : (this.particles.length > 0 && !!this._activeMirrorX);
      if (useMirror) this._proj[0] = -this._proj[0];

      if (this.activeSkill) {
        const sk = this.activeSkill;
        sk.t += dt;
        const p = Math.min(1, sk.t / sk.duration);
        if (!sk.castFired && p >= 0.08) {
          sk.castFired = true;
          this.triggerActorAction(sk.casterSlot, 'cast', 0.36);
        }
        if (!sk.hitFired && p >= (sk.def.hitAt || 0.45)) {
          sk.hitFired = true;
          if (!sk.isSelfTarget && sk.targetSlot !== sk.casterSlot) this.triggerActorAction(sk.targetSlot, 'hit', 0.44);
          const g = sk.grade;
          if (!sk.isSelfTarget) {
            this.addShake(g === 'nghich' ? 1.15 : g === 'than' ? 0.96 : g === 'tien' ? 0.74 : g === 'thien' ? 0.56 : 0.40);
          } else {
            this.addShake(0.24);
          }
          this.cam.punchZ = g === 'nghich' ? 1.38 : g === 'than' ? 1.16 : g === 'tien' ? 0.88 : g === 'thien' ? 0.64 : 0.44;
          this.cam.focusX = (sk.to[0] - sk.from[0]) * (g === 'nghich' || g === 'than' ? 0.18 : g === 'tien' ? 0.13 : 0.08);
          this.triggerHitStop(g === 'nghich' ? 0.078 : g === 'than' ? 0.064 : g === 'tien' ? 0.050 : g === 'thien' ? 0.036 : 0.024);
          this.triggerImpactFlash(g === 'nghich' ? 1.00 : g === 'than' ? 0.90 : g === 'tien' ? 0.78 : g === 'thien' ? 0.64 : 0.52);
        }
        try { sk.def.render(this, sk, p, dt); } catch (err) { console.error('[VK3D Skill Render Error]', err); }
        if (p >= 1) {
          const cb = sk.onComplete;
          this.activeSkill = null;
          if (typeof cb === 'function') cb();
        }
      }

      try { this._renderParticles(); } catch (err) { console.error('[VK3D Particle Render Error]', err); }
    }
  }

  global.VK3D = { M4, SCHOOL_COLORS, RIG_PROFILES, XianxiaStage3D };
})(_vkScope);

    /**
 * Vạn Kiếp Họa Đồ Giám — v13 ROLE-MATCHED AAA STUDIO PCM FOLEY AUDIO ENGINE (ALL 576 SKILLS)
 * 3 Distinct Sonic Personalities via Dual-Bus Studio Mastering (100% Offline, PC & Mobile Safe):
 *
 *  1. TẤN CÔNG / KHỐNG CHẾ (Attack Bus: Multiband Exciter + Tube Saturation + Brickwall Cinema Limiter):
 *     - Uy vũ · Bùng nổ · Sắc bén!
 *     - Beat 1: Razor FM forged steel unsheath / storm rumble / war charge
 *     - Beat 2: Savage L->R air-tearing slashes, dragon roar, phoenix cry, war bell, thunderbolts
 *     - Pre-Impact (-192ms): Anime reverse-suction vacuum + 24ms sidechain duck pocket
 *     - Beat 3: 0ms razor crack + Hollywood Taiko/Braaam chest sub-drop + wide stereo detonation + aftershock
 *
 *  2. PHÒNG THỦ (Calm Bus: Warm Clean Silk EQ + Transparent Limiter — ZERO distortion, ZERO harsh snap!):
 *     - Điềm tĩnh · Vững chãi · Trầm ổn!
 *     - Deep centered jade breath -> Grounded Daoist singing-bowl & warm bronze-jade barrier settle -> Calm sanctuary ripple
 *
 *  3. HỒI PHỤC / BUFF (Calm Bus: Airy Silk Reverb + Soft Attack Envelopes):
 *     - Nhẹ nhàng · Thanh thao · Dịu dàng · Thư thái!
 *     - Soft spring silk breeze -> Silky Karplus-Strong pentatonic Guqin arpeggio & morning-dew jade wind-chimes -> Warm blooming vitality pad
 */
(function (global) {
  'use strict';

  const PENTA = [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 1174.66];
  const CHIME_NOTES = [587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
  const GRADE_POWER = { dia: 0.88, thien: 0.98, tien: 1.08, than: 1.18, nghich: 1.28 };
  const GRADE_PITCH = { dia: 1.08, thien: 1.03, tien: 0.98, than: 0.93, nghich: 0.88 };

  const BUFF_HEAL_RE = /(hoi\s*(phuc|xuan|nguyen|sinh|huyet|linh)|sinh\s*co|cam\s*lo|pho\s*(do|chieu)|tinh\s*(hoa|phong|binh|tam|phuong)|tay\s*than|truong\s*sinh|tuy\s*phong|ho\s*ung|canh\s*trieu|tri\s*thuong|duong\s*sinh|chuc\s*phuc|tang\s*(cong|toc|linh|thu)|cuong\s*hoa|tro\s*chien|bo\s*nguyen|dieu\s*tuc|phung\s*xuan)/i;

  function normVi(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function classifyAudioRole(cfg) {
    if (!cfg) return 'attack';
    const dang = cfg.dang || '';
    if (dang === 'hoi_phuc' || cfg.climaxMode === 'vitality_petal_bloom' || cfg.strikeMode === 'world_tree_spring_bloom') {
      return 'heal_buff';
    }
    const nameNorm = normVi(cfg.name || cfg.skillName || '');
    if (dang === 'thu') {
      if (nameNorm && BUFF_HEAL_RE.test(nameNorm)) return 'heal_buff';
      return 'defense';
    }
    if (nameNorm && BUFF_HEAL_RE.test(nameNorm) && (cfg.scope === 'self' || cfg.scope === 'allies')) {
      return 'heal_buff';
    }
    return 'attack';
  }

  class XianxiaCinemaSFX {
    constructor() {
      this.ctx = null;
      this.master = null;
      // Dual Mastering Buses:
      //  - attackBus / attackWet: punchy Exciter + Tube Saturation + Cinema Limiter (Uy Vũ Bùng Nổ!)
      //  - calmBus   / calmWet:   clean warm silky EQ + gentle transparent limiter (Điềm Tĩnh & Nhẹ Nhàng!)
      this.attackBus = null;
      this.attackWet = null;
      this.calmBus = null;
      this.calmWet = null;
      this.samples = null;
      this.enabled = true;
      this.volume = 0.92;
      this.mucGame = () => 1;
      this._mirrorPan = false;

      try {
        const saved = localStorage.getItem('vk_hdg_sfx_enabled');
        if (saved === '0') this.enabled = false;
        const savedVol = parseFloat(localStorage.getItem('vk_hdg_sfx_vol'));
        if (!Number.isNaN(savedVol)) this.volume = Math.max(0.1, Math.min(1.0, savedVol));
      } catch (_) {}

      const autoUnlock = () => this.unlock();
      if (typeof window !== 'undefined') {
        window.addEventListener('pointerdown', autoUnlock, { passive: true });
        window.addEventListener('touchstart', autoUnlock, { passive: true });
        window.addEventListener('keydown', autoUnlock, { passive: true });
        window.addEventListener('click', autoUnlock, { passive: true });
      }
    }

    setEnabled(on) {
      this.enabled = !!on;
      try { localStorage.setItem('vk_hdg_sfx_enabled', this.enabled ? '1' : '0'); } catch (_) {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.enabled ? this.volume * this.mucGame() : 0.0, this.ctx.currentTime, 0.015);
      }
      if (this.enabled) this.unlock();
    }

    setMirrorPan(mirror) {
      this._mirrorPan = !!mirror;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      try { localStorage.setItem('vk_hdg_sfx_vol', String(this.volume)); } catch (_) {}
      if (this.master && this.ctx && this.enabled) {
        this.master.gain.setTargetAtTime(this.volume * this.mucGame(), this.ctx.currentTime, 0.015);
      }
    }

    _ensureCtx() {
      if (this.ctx) return this.ctx;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      let ctx;
      try { ctx = new AC(); } catch (_) { return null; }
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.enabled ? this.volume * this.mucGame() : 0.0;
      master.connect(ctx.destination);
      this.master = master;

      // ===== BUS A: OFFENSIVE "UY VŨ BÙNG NỔ & SẮC BÉN" MASTERING CHAIN =====
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf'; lowShelf.frequency.value = 108; lowShelf.gain.value = 4.0;

      const highShelf = ctx.createBiquadFilter();
      highShelf.type = 'highshelf'; highShelf.frequency.value = 4250; highShelf.gain.value = 4.4;

      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) {
        const x = (i * 2) / 2047 - 1;
        curve[i] = Math.tanh(x * 1.92);
      }
      shaper.curve = curve;
      shaper.oversample = '2x';

      const atkLimiter = ctx.createDynamicsCompressor();
      atkLimiter.threshold.value = -5.5;
      atkLimiter.knee.value = 6;
      atkLimiter.ratio.value = 12;
      atkLimiter.attack.value = 0.0015;
      atkLimiter.release.value = 0.095;

      const attackBus = ctx.createGain();
      attackBus.gain.value = 1.18;

      const attackWet = ctx.createGain();
      attackWet.gain.value = 0.28;
      const atkRev = ctx.createConvolver();
      atkRev.buffer = this._bakeReverbIR(ctx, 1.40, 2.5, false);
      const atkWetHp = ctx.createBiquadFilter();
      atkWetHp.type = 'highpass'; atkWetHp.frequency.value = 260;

      attackBus.connect(lowShelf);
      attackWet.connect(atkRev);
      atkRev.connect(atkWetHp);
      atkWetHp.connect(lowShelf);
      lowShelf.connect(highShelf);
      highShelf.connect(shaper);
      shaper.connect(atkLimiter);
      atkLimiter.connect(master);

      this.attackBus = attackBus;
      this.attackWet = attackWet;

      // ===== BUS B: CALM DEFENSE & GENTLE HEAL/BUFF MASTERING CHAIN (100% CLEAN & SILKY!) =====
      const calmWarm = ctx.createBiquadFilter();
      calmWarm.type = 'lowshelf'; calmWarm.frequency.value = 210; calmWarm.gain.value = 1.6;

      const calmSilk = ctx.createBiquadFilter();
      calmSilk.type = 'lowpass'; calmSilk.frequency.value = 8200; calmSilk.Q.value = 0.65;

      const calmLimiter = ctx.createDynamicsCompressor();
      calmLimiter.threshold.value = -4.0;
      calmLimiter.knee.value = 12;
      calmLimiter.ratio.value = 4;
      calmLimiter.attack.value = 0.008;
      calmLimiter.release.value = 0.16;

      const calmBus = ctx.createGain();
      calmBus.gain.value = 0.88;

      const calmWet = ctx.createGain();
      calmWet.gain.value = 0.36;
      const calmRev = ctx.createConvolver();
      calmRev.buffer = this._bakeReverbIR(ctx, 1.85, 2.1, true);
      const calmWetLp = ctx.createBiquadFilter();
      calmWetLp.type = 'lowpass'; calmWetLp.frequency.value = 4600;

      calmBus.connect(calmWarm);
      calmWet.connect(calmRev);
      calmRev.connect(calmWetLp);
      calmWetLp.connect(calmWarm);
      calmWarm.connect(calmSilk);
      calmSilk.connect(calmLimiter);
      calmLimiter.connect(master);

      this.calmBus = calmBus;
      this.calmWet = calmWet;

      this.samples = this._bakeAllStudioSamples(ctx);
      return ctx;
    }

    unlock() {
      const ctx = this._ensureCtx();
      if (!ctx) return false;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }

    // ==================== STUDIO PCM SAMPLE BAKING ENGINE (ONE-TIME ~32ms AT FIRST GESTURE) ====================
    _makeStereo(ctx, seconds, fn, targetPeak = 0.96) {
      const sr = ctx.sampleRate;
      const len = Math.max(64, Math.floor(sr * seconds));
      const buf = ctx.createBuffer(2, len, sr);
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      fn(L, R, len, sr);
      let pk = 0.0001;
      for (let i = 0; i < len; i++) {
        const a = Math.abs(L[i]), b = Math.abs(R[i]);
        if (a > pk) pk = a;
        if (b > pk) pk = b;
      }
      const g = targetPeak / pk;
      for (let i = 0; i < len; i++) { L[i] *= g; R[i] *= g; }
      return buf;
    }

    _bakeReverbIR(ctx, seconds, decay, silky) {
      const sr = ctx.sampleRate, len = Math.floor(sr * seconds);
      const buf = ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let lp = 0;
        const alpha = silky ? 0.24 : 0.62;
        for (let i = 0; i < len; i++) {
          const k = i / len;
          const n = Math.random() * 2 - 1;
          lp = lp * (1 - alpha) + n * alpha;
          const early = (!silky && i < sr * 0.055 && i % (ch ? 373 : 419) === 0) ? 0.65 : 0;
          const fadeIn = silky ? Math.min(1, i / (sr * 0.018)) : 1;
          d[i] = (lp * 0.72 + early) * fadeIn * Math.pow(1 - k, decay);
        }
      }
      return buf;
    }

    _bakeAllStudioSamples(ctx) {
      const S = {};

      // =========================================================================
      // PART A: OFFENSIVE "UY VŨ · BÙNG NỔ · SẮC BÉN" FOLEY SAMPLES
      // =========================================================================

      // 1. ANIME REVERSE-SUCTION VACUUM ("HÚT KHÍ -> 24ms IM LẶNG -> NỔ!")
      S.vacuum = this._makeStereo(ctx, 0.19, (L, R, len, sr) => {
        const cutAt = Math.floor(len * 0.87);
        let lpL = 0, lpR = 0, ph = 0;
        for (let i = 0; i < cutAt; i++) {
          const u = i / cutAt;
          const env = Math.pow(u, 2.7) * Math.min(1, (1 - u) * 18);
          const fc = 0.04 + u * u * 0.42;
          lpL += fc * ((Math.random() * 2 - 1) - lpL);
          lpR += fc * ((Math.random() * 2 - 1) - lpR);
          ph += (2 * Math.PI * (240 + u * u * 1650)) / sr;
          const tone = Math.sin(ph) * 0.35 * env;
          L[i] = (lpL * 1.1 + tone) * env;
          R[i] = (lpR * 1.1 - tone * 0.8) * env;
        }
      }, 0.90);

      // 2. ULTRA-SHARP RAZOR IMPACT CRACK & STEEL SNAP (0ms Bite + Tight Phase-Integrated Chest Punch!)
      S.razorCrack = this._makeStereo(ctx, 0.24, (L, R, len, sr) => {
        let ph1 = 0, ph2 = 0, ph3 = 0, phPunch = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const snapEnv = Math.exp(-t * 140);
          const crack = Math.tanh((Math.random() * 2 - 1) * 5.0) * snapEnv;
          const fmEnv = Math.exp(-t * 22);
          ph1 += (2 * Math.PI * 3150) / sr;
          ph2 += (2 * Math.PI * 5620) / sr;
          ph3 += (2 * Math.PI * 8480) / sr;
          const mod = Math.sin(ph2) * 2.6 * fmEnv;
          const steelL = (Math.sin(ph1 + mod) * 0.72 + Math.sin(ph3) * 0.38) * fmEnv;
          const steelR = (Math.sin(ph1 * 1.012 + mod) * 0.72 + Math.sin(ph3 * 0.985) * 0.38) * fmEnv;
          phPunch += (2 * Math.PI * (52 + 185 * Math.exp(-t * 32))) / sr;
          const punch = Math.tanh(Math.sin(phPunch) * 1.85) * Math.exp(-t * 28);
          L[i] = crack * 1.18 + steelL * 0.76 + punch * 0.92;
          R[i] = crack * 1.15 + steelR * 0.76 + punch * 0.92;
        }
      }, 0.98);

      // 3. HOLLYWOOD CHEST-RATTLING TAIKO + BRAAAM SUB-DROP!
      S.cinemaDrop = this._makeStereo(ctx, 1.05, (L, R, len, sr) => {
        let phSub = 0, phH2 = 0, phB1 = 0, phB2 = 0, lpL = 0, lpR = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const fSub = 30 + 230 * Math.exp(-t * 22);
          phSub += (2 * Math.PI * fSub) / sr;
          phH2 += (2 * Math.PI * fSub * 2.01) / sr;
          const subEnv = Math.min(1, t / 0.004) * Math.exp(-t * 3.0);
          const sub = Math.tanh((Math.sin(phSub) * 1.45 + Math.sin(phH2) * 0.55) * 1.85) * subEnv;

          const braamEnv = Math.min(1, t / 0.024) * Math.exp(-t * 2.35);
          phB1 += (2 * Math.PI * (55.0 - t * 6)) / sr;
          phB2 += (2 * Math.PI * (55.7 - t * 6)) / sr;
          const saw1 = ((phB1 / Math.PI) % 2) - 1;
          const saw2 = ((phB2 / Math.PI) % 2) - 1;
          const cut = 0.025 + 0.16 * Math.exp(-t * 4.5);
          lpL += cut * ((saw1 * 0.7 + (Math.random() * 2 - 1) * 0.45) - lpL);
          lpR += cut * ((saw2 * 0.7 + (Math.random() * 2 - 1) * 0.45) - lpR);

          const transient = Math.tanh((Math.random() * 2 - 1) * 3.5) * Math.exp(-t * 95) * 0.85;
          L[i] = sub * 0.96 + lpL * braamEnv * 0.88 + transient;
          R[i] = sub * 0.96 + lpR * braamEnv * 0.88 + transient;
        }
      }, 0.98);

      // 4. RAZOR FORGED KATANA / IMMORTAL SWORD "SHINGGG!"
      S.katanaShing = this._makeStereo(ctx, 0.78, (L, R, len, sr) => {
        const modes = [1180, 2140, 3260, 4890, 6820, 9140];
        const phsL = modes.map(() => 0), phsR = modes.map(() => 0);
        let hpPrev = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const w = Math.random() * 2 - 1;
          const hp = w - hpPrev * 0.85; hpPrev = w;
          const scrapeEnv = Math.min(1, t / 0.008) * Math.exp(-t * 26);
          let sL = hp * scrapeEnv * 0.85;
          let sR = hp * scrapeEnv * 0.85;
          for (let m = 0; m < modes.length; m++) {
            const f = modes[m] * (1 + 0.035 * Math.exp(-t * 40));
            phsL[m] += (2 * Math.PI * f) / sr;
            phsR[m] += (2 * Math.PI * (f + (m % 2 ? 3.8 : -3.2))) / sr;
            const dEnv = Math.min(1, t / 0.006) * Math.exp(-t * (2.8 + m * 1.45));
            const fm = Math.sin(phsL[m] * 2.756) * 0.9 * Math.exp(-t * 14);
            const amp = 0.42 / (1 + m * 0.55);
            sL += Math.sin(phsL[m] + fm) * dEnv * amp;
            sR += Math.sin(phsR[m] + fm) * dEnv * amp;
          }
          L[i] = Math.tanh(sL * 1.5);
          R[i] = Math.tanh(sR * 1.5);
        }
      }, 0.96);

      // 5. SAVAGE AIR-TEARING DRAGON SABER / SWORD / CLAW WHIP-SLASH
      S.bladeSlash = this._makeStereo(ctx, 0.42, (L, R, len, sr) => {
        let lpL = 0, lpR = 0, bpL = 0, bpR = 0, ph = 0, phThump = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          const env = Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI), 0.7) * Math.exp(-t * 4.5);
          const nL = Math.random() * 2 - 1, nR = Math.random() * 2 - 1;
          const cutHi = 0.06 + 0.48 * Math.pow(1 - u, 1.45);
          lpL += cutHi * (nL - lpL);
          lpR += cutHi * (nR - lpR);
          const cutLo = 0.015 + 0.09 * (1 - u);
          bpL += cutLo * (lpL - bpL);
          bpR += cutLo * (lpR - bpR);
          const edgeL = lpL - bpL, edgeR = lpR - bpR;
          const fEdge = 2550 * Math.pow(1 - u * 0.70, 1.35) + 380;
          ph += (2 * Math.PI * fEdge) / sr;
          const whistle = Math.sin(ph + Math.sin(ph * 2.4) * 0.9) * Math.exp(-Math.pow((u - 0.24) * 5.2, 2)) * 0.72;
          phThump += (2 * Math.PI * (62 + 125 * (1 - u))) / sr;
          const thump = Math.sin(phThump) * Math.exp(-Math.pow((u - 0.18) * 6, 2)) * 0.78;
          L[i] = Math.tanh((edgeL * 1.9 + bpL * 1.2 + whistle + thump) * env * 1.75);
          R[i] = Math.tanh((edgeR * 1.9 + bpR * 1.2 - whistle * 0.85 + thump) * env * 1.75);
        }
      }, 0.96);

      // 6. ROARING HOUDINI PYRO FIREBALL DETONATION!
      S.pyroBoom = this._makeStereo(ctx, 1.25, (L, R, len, sr) => {
        let lpL = 0, lpR = 0, subPh = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          subPh += (2 * Math.PI * (27 + 195 * Math.exp(-t * 16))) / sr;
          const blastEnv = Math.min(1, t / 0.006) * Math.exp(-t * 2.3);
          const cut = 0.015 + 0.36 * Math.exp(-t * 3.8);
          lpL += cut * ((Math.random() * 2 - 1) - lpL);
          lpR += cut * ((Math.random() * 2 - 1) - lpR);
          const shock = Math.tanh((Math.random() * 2 - 1) * 5.0) * Math.exp(-t * 58) * 0.95;
          const crackL = Math.random() < 0.018 * (1 - u) ? (Math.random() * 2 - 1) * 0.72 * Math.exp(-t * 2.0) : 0;
          const crackR = Math.random() < 0.018 * (1 - u) ? (Math.random() * 2 - 1) * 0.72 * Math.exp(-t * 2.0) : 0;
          const sub = Math.sin(subPh) * Math.exp(-t * 3.0) * 1.05;
          L[i] = Math.tanh((sub + lpL * 2.4 * blastEnv + shock + crackL) * 1.45);
          R[i] = Math.tanh((sub + lpR * 2.4 * blastEnv + shock + crackR) * 1.45);
        }
      }, 0.98);

      // 7. HIGH-VOLTAGE FORKED LIGHTNING CRACK + MOUNTAIN THUNDERCLAP!
      S.thunderCrack = this._makeStereo(ctx, 1.35, (L, R, len, sr) => {
        let lpL = 0, lpR = 0, subPh = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const s1 = Math.exp(-t * 110);
          const s2 = t > 0.022 ? Math.exp(-(t - 0.022) * 95) * 0.85 : 0;
          const s3 = t > 0.052 ? Math.exp(-(t - 0.052) * 75) * 0.72 : 0;
          const arcEnv = s1 + s2 + s3;
          const arcL = Math.tanh((Math.random() * 2 - 1) * 6.0) * arcEnv;
          const arcR = Math.tanh((Math.random() * 2 - 1) * 6.0) * arcEnv;
          const sizzL = (Math.random() < 0.045 ? (Math.random() * 2 - 1) : 0) * Math.exp(-t * 4.5) * 0.75;
          const sizzR = (Math.random() < 0.045 ? (Math.random() * 2 - 1) : 0) * Math.exp(-t * 4.5) * 0.75;
          const rollEnv = Math.min(1, t / 0.03) * Math.exp(-t * 1.9) * (0.72 + 0.32 * Math.sin(t * 17) + 0.25 * Math.cos(t * 9.5));
          const cut = 0.012 + 0.14 * Math.exp(-t * 2.8);
          lpL += cut * ((Math.random() * 2 - 1) - lpL);
          lpR += cut * ((Math.random() * 2 - 1) - lpR);
          subPh += (2 * Math.PI * (29 + 145 * Math.exp(-t * 14))) / sr;
          const sub = Math.sin(subPh) * Math.exp(-t * 2.8) * 0.88;
          L[i] = Math.tanh((arcL * 1.05 + sizzL + lpL * 2.8 * rollEnv + sub) * 1.4);
          R[i] = Math.tanh((arcR * 1.05 + sizzR + lpR * 2.8 * rollEnv + sub) * 1.4);
        }
      }, 0.98);

      // 8. RAZOR SHATTERING DIAMOND ICE CRYSTAL NOVA!
      S.iceShatter = this._makeStereo(ctx, 1.00, (L, R, len, sr) => {
        let subPh = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          subPh += (2 * Math.PI * (38 + 180 * Math.exp(-t * 26))) / sr;
          const crack = Math.tanh((Math.random() * 2 - 1) * 4.0) * Math.exp(-t * 90) * 0.85;
          const sub = Math.sin(subPh) * Math.exp(-t * 5.2) * 0.75;
          L[i] = crack + sub;
          R[i] = crack + sub;
        }
        for (let k = 0; k < 42; k++) {
          const start = Math.floor((k < 10 ? k * 0.008 : 0.03 + Math.random() * 0.36) * sr);
          const dLen = Math.min(len - start, Math.floor((0.12 + Math.random() * 0.34) * sr));
          if (dLen <= 16) continue;
          const f1 = 2300 + Math.random() * 6400;
          const f2 = f1 * (1.41 + Math.random() * 0.9);
          const pan = Math.random();
          const amp = (k < 12 ? 0.32 : 0.18) * (0.7 + Math.random() * 0.5);
          for (let j = 0; j < dLen; j++) {
            const tj = j / sr;
            const env = Math.min(1, tj / 0.002) * Math.exp(-tj * 11);
            const v = (Math.sin(2 * Math.PI * f1 * tj) * 0.7 + Math.sin(2 * Math.PI * f2 * tj) * 0.45) * env * amp;
            L[start + j] += v * (1 - pan * 0.75);
            R[start + j] += v * (0.25 + pan * 0.75);
          }
        }
      }, 0.96);

      // 9. TECTONIC EARTH SHATTER & TUMBLING STONE CRUNCH!
      S.earthCrush = this._makeStereo(ctx, 1.15, (L, R, len, sr) => {
        let subPh = 0, lpL = 0, lpR = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          subPh += (2 * Math.PI * (25 + 160 * Math.exp(-t * 15))) / sr;
          const sub = Math.tanh(Math.sin(subPh) * 2.2) * Math.exp(-t * 2.6);
          const cut = 0.02 + 0.18 * Math.exp(-t * 3.5);
          lpL += cut * ((Math.random() * 2 - 1) - lpL);
          lpR += cut * ((Math.random() * 2 - 1) - lpR);
          L[i] = sub * 0.95 + lpL * 1.9 * Math.exp(-t * 2.1);
          R[i] = sub * 0.95 + lpR * 1.9 * Math.exp(-t * 2.1);
        }
        for (let k = 0; k < 20; k++) {
          const st = Math.floor((0.015 + Math.pow(k / 20, 1.35) * 0.65) * sr);
          const dl = Math.min(len - st, Math.floor((0.05 + Math.random() * 0.11) * sr));
          let fL = 0;
          const cut = 0.04 + Math.random() * 0.14;
          const pan = Math.random();
          const amp = (0.65 - k * 0.022);
          for (let j = 0; j < dl; j++) {
            const e = Math.exp(-(j / sr) * 28);
            fL += cut * ((Math.random() * 2 - 1) - fL);
            const v = Math.tanh(fL * 3.2) * e * amp;
            L[st + j] += v * (1 - pan * 0.7);
            R[st + j] += v * (0.3 + pan * 0.7);
          }
        }
      }, 0.98);

      // 10. MONUMENTAL ĐÔNG HOÀNG BRONZE WAR BELL (Attack)!
      S.warBell = this._makeStereo(ctx, 1.65, (L, R, len, sr) => {
        const base = 196;
        const modes = [[0.5, 0.65, 1.6], [1.0, 1.0, 1.4], [1.19, 0.58, 1.9], [1.5, 0.52, 2.2], [2.0, 0.72, 2.5], [2.51, 0.45, 3.1], [3.01, 0.36, 3.8], [4.14, 0.25, 4.8]];
        let phRam = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          phRam += (2 * Math.PI * (42 + 115 * Math.exp(-t * 24))) / sr;
          const strike = Math.sin(phRam) * Math.exp(-t * 16) * 0.95
            + Math.tanh((Math.random() * 2 - 1) * 3.0) * Math.exp(-t * 80) * 0.55;
          let sL = strike, sR = strike;
          for (let m = 0; m < modes.length; m++) {
            const [r, amp, dec] = modes[m];
            const e = Math.min(1, t / 0.005) * Math.exp(-t * dec);
            sL += (Math.sin(2 * Math.PI * (base * r - 1.3) * t) + 0.6 * Math.sin(2 * Math.PI * (base * r + 1.5) * t)) * e * amp * 0.32;
            sR += (Math.sin(2 * Math.PI * (base * r + 1.4) * t) + 0.6 * Math.sin(2 * Math.PI * (base * r - 1.2) * t)) * e * amp * 0.32;
          }
          L[i] = Math.tanh(sL * 1.25);
          R[i] = Math.tanh(sR * 1.25);
        }
      }, 0.96);

      // 11. CELESTIAL DRAGON ROAR & PHOENIX CRY!
      S.dragonRoar = this._makeStereo(ctx, 0.90, (L, R, len, sr) => {
        let ph = 0, lpL = 0, lpR = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          const env = Math.min(1, t / 0.06) * Math.exp(-Math.max(0, t - 0.14) * 3.1);
          const f = (165 - u * 92) + Math.sin(2 * Math.PI * 36 * t) * 24;
          ph += (2 * Math.PI * Math.max(42, f)) / sr;
          const growl = Math.tanh((((ph / Math.PI) % 2) - 1) * 2.8);
          const cut = 0.04 + 0.16 * Math.sin(u * Math.PI);
          lpL += cut * ((growl * 0.8 + (Math.random() * 2 - 1) * 0.65) - lpL);
          lpR += cut * ((growl * 0.8 + (Math.random() * 2 - 1) * 0.65) - lpR);
          L[i] = lpL * env * 1.6;
          R[i] = lpR * env * 1.6;
        }
      }, 0.94);

      S.phoenixCry = this._makeStereo(ctx, 0.75, (L, R, len, sr) => {
        let ph = 0, lpL = 0, lpR = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          const env = Math.min(1, t / 0.04) * Math.exp(-Math.max(0, t - 0.16) * 4.2);
          const contour = u < 0.28 ? (1300 + (u / 0.28) * 1250) : (2550 - ((u - 0.28) / 0.72) * 1050);
          const f = contour + Math.sin(2 * Math.PI * 17 * t) * 75;
          ph += (2 * Math.PI * f) / sr;
          const cry = (Math.sin(ph) * 0.72 + Math.sin(ph * 2) * 0.35 + Math.sin(ph * 3) * 0.16) * env;
          lpL += 0.12 * ((Math.random() * 2 - 1) - lpL);
          lpR += 0.12 * ((Math.random() * 2 - 1) - lpR);
          const wing = Math.sin(u * Math.PI) * 0.55;
          L[i] = cry + lpL * wing;
          R[i] = cry * 0.94 + lpR * wing;
        }
      }, 0.90);

      // 12. ROARING WIND GALE / OCEAN WAVE SURGE (Attack)!
      S.galeSurge = this._makeStereo(ctx, 0.95, (L, R, len, sr) => {
        let lpL = 0, lpR = 0, bpL = 0, bpR = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          const env = Math.pow(Math.sin(u * Math.PI), 0.75);
          const cutHi = 0.05 + 0.26 * Math.sin(u * Math.PI);
          const cutLo = 0.015 + 0.06 * Math.sin(u * Math.PI);
          lpL += cutHi * ((Math.random() * 2 - 1) - lpL);
          lpR += cutHi * ((Math.random() * 2 - 1) - lpR);
          bpL += cutLo * (lpL - bpL);
          bpR += cutLo * (lpR - bpR);
          L[i] = ((lpL - bpL) * 1.4 + bpL * 1.1) * env;
          R[i] = ((lpR - bpR) * 1.4 + bpR * 1.1) * env;
        }
      }, 0.92);

      // =========================================================================
      // PART B: CALM & COMPOSED DEFENSE SAMPLES ("ĐIỀM TĨNH · VỮNG CHÃI · TRẦM ỔN")
      // =========================================================================

      // 13. CALM CENTERED BREATH & JADE RESONANCE (Defense Beat 1)
      S.calmBreath = this._makeStereo(ctx, 0.58, (L, R, len, sr) => {
        let lpL = 0, lpR = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          const env = Math.sin(u * Math.PI);
          // Soft airy centered qi gather (very low cutoff — warm & serene)
          const cut = 0.018 + 0.045 * Math.sin(u * Math.PI);
          lpL += cut * ((Math.random() * 2 - 1) - lpL);
          lpR += cut * ((Math.random() * 2 - 1) - lpR);
          // Warm Daoist singing bowl fundamental (D3=146.83Hz + A3=220Hz)
          const bowlL = (Math.sin(2 * Math.PI * 146.83 * t) * 0.55 + Math.sin(2 * Math.PI * 220.0 * t) * 0.30) * env;
          const bowlR = (Math.sin(2 * Math.PI * 147.4 * t) * 0.55 + Math.sin(2 * Math.PI * 219.4 * t) * 0.30) * env;
          L[i] = lpL * env * 0.65 + bowlL * 0.52;
          R[i] = lpR * env * 0.65 + bowlR * 0.52;
        }
      }, 0.72);

      // 14. COMPOSED GROUNDED AEGIS SETTLE (Defense Beat 2 — Rock-Solid, Calm, ZERO harsh crack!)
      S.calmShieldSettle = this._makeStereo(ctx, 1.05, (L, R, len, sr) => {
        let phSub = 0;
        // Tranquil grounded D-pentatonic fifths + jade overtone
        const modes = [[146.83, 0.52, 2.0], [220.00, 0.42, 2.2], [293.66, 0.38, 2.4], [440.00, 0.24, 2.9], [587.33, 0.14, 3.6]];
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          // Soft, steady stone/jade shield grounding thud (18ms soft attack -> ZERO slap/harshness!)
          phSub += (2 * Math.PI * (52 + 44 * Math.exp(-t * 14))) / sr;
          const groundEnv = Math.min(1, t / 0.018) * Math.exp(-t * 6.5);
          const ground = Math.sin(phSub) * groundEnv * 0.65;
          let hL = 0, hR = 0;
          const toneEnv = Math.min(1, t / 0.035);
          for (let m = 0; m < modes.length; m++) {
            const [f, amp, dec] = modes[m];
            const e = toneEnv * Math.exp(-t * dec);
            hL += Math.sin(2 * Math.PI * (f - 0.55) * t) * e * amp;
            hR += Math.sin(2 * Math.PI * (f + 0.55) * t) * e * amp;
          }
          L[i] = ground + hL;
          R[i] = ground + hR;
        }
      }, 0.78);

      // 15. SERENE SANCTUARY BARRIER RIPPLE (Defense Beat 3 — Steady Temple Resonance!)
      S.calmSanctuaryWave = this._makeStereo(ctx, 1.25, (L, R, len, sr) => {
        const chord = [[196.00, 0.44, 1.7], [293.66, 0.50, 1.8], [392.00, 0.34, 2.1], [440.00, 0.22, 2.5], [587.33, 0.15, 3.0]];
        let lpL = 0, lpR = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          const att = Math.min(1, t / 0.045);
          const swell = 0.88 + 0.12 * Math.sin(2 * Math.PI * 2.6 * t);
          let sL = 0, sR = 0;
          for (let c = 0; c < chord.length; c++) {
            const [f, amp, dec] = chord[c];
            const e = att * Math.exp(-t * dec) * swell;
            sL += Math.sin(2 * Math.PI * (f - c * 0.35) * t) * e * amp;
            sR += Math.sin(2 * Math.PI * (f + c * 0.35) * t) * e * amp;
          }
          // Subtle silky air shimmer
          lpL += 0.03 * ((Math.random() * 2 - 1) - lpL);
          lpR += 0.03 * ((Math.random() * 2 - 1) - lpR);
          const air = Math.sin(u * Math.PI) * 0.22;
          L[i] = sL + lpL * air;
          R[i] = sR + lpR * air;
        }
      }, 0.74);

      // =========================================================================
      // PART C: GENTLE & SOOTHING HEAL / BUFF SAMPLES ("NHẸ NHÀNG · DỊU DÀNG · THANH THAO")
      // =========================================================================

      // 16. SILKY SPRING BREEZE (Heal/Buff Beat 1)
      S.gentleBreeze = this._makeStereo(ctx, 0.68, (L, R, len, sr) => {
        let lpL = 0, lpR = 0, bpL = 0, bpR = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          const env = Math.pow(Math.sin(u * Math.PI), 1.25);
          const cutHi = 0.045 + 0.075 * Math.sin(u * Math.PI);
          const cutLo = 0.012 + 0.020 * Math.sin(u * Math.PI);
          lpL += cutHi * ((Math.random() * 2 - 1) - lpL);
          lpR += cutHi * ((Math.random() * 2 - 1) - lpR);
          bpL += cutLo * (lpL - bpL);
          bpR += cutLo * (lpR - bpR);
          L[i] = (lpL - bpL) * env;
          R[i] = (lpR - bpR) * env;
        }
      }, 0.56);

      // 17. SOFT KARPLUS-STRONG SILK GUQIN STRINGS (Smooth Soft Pluck!)
      S.guqin = PENTA.map((freq) => this._makeStereo(ctx, 1.05, (L, R, len, sr) => {
        const period = Math.max(16, Math.round(sr / freq));
        const ring = new Float32Array(period);
        // Smooth silk-string excitation (warm sine fundamental + gentle filtered noise, ZERO harsh pick click)
        let nLp = 0;
        for (let j = 0; j < period; j++) {
          nLp = nLp * 0.72 + (Math.random() * 2 - 1) * 0.28;
          ring[j] = Math.sin((j / period) * Math.PI * 2) * 0.65 + nLp * 0.45;
        }
        let ptr = 0;
        for (let i = 0; i < len; i++) {
          const nxt = (ptr + 1) % period;
          const v = (ring[ptr] + ring[nxt]) * 0.4968;
          ring[ptr] = v;
          ptr = nxt;
          const env = Math.min(1, i / (sr * 0.009)) * Math.exp(-(i / sr) * 2.25);
          L[i] = v * env;
          R[i] = ring[(ptr + Math.floor(period * 0.25)) % period] * env;
        }
      }, 0.74));

      // 18. MORNING-DEW JADE WIND-CHIMES (6 Delicate Crystalline Notes for Heal & Buff!)
      S.gentleChime = CHIME_NOTES.map((freq) => this._makeStereo(ctx, 0.95, (L, R, len, sr) => {
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const att = Math.min(1, t / 0.012);
          const e1 = att * Math.exp(-t * 3.1);
          const e2 = att * Math.exp(-t * 5.4);
          const e3 = att * Math.exp(-t * 8.5);
          const sL = Math.sin(2 * Math.PI * freq * t) * e1 * 0.68
            + Math.sin(2 * Math.PI * (freq * 2.002) * t) * e2 * 0.24
            + Math.sin(2 * Math.PI * (freq * 2.996) * t) * e3 * 0.10;
          const sR = Math.sin(2 * Math.PI * (freq + 0.9) * t) * e1 * 0.68
            + Math.sin(2 * Math.PI * (freq * 2.005) * t) * e2 * 0.24
            + Math.sin(2 * Math.PI * (freq * 3.004) * t) * e3 * 0.10;
          L[i] = sL;
          R[i] = sR;
        }
      }, 0.68));

      // 19. WARM LOTUS VITALITY BLOOM PAD (Heal/Buff Beat 3 — Soothing Ethereal Warmth + Dew Sparkle!)
      S.gentleBloomPad = this._makeStereo(ctx, 1.35, (L, R, len, sr) => {
        const padNotes = [293.66, 369.99, 440.00, 587.33, 659.25];
        for (let i = 0; i < len; i++) {
          const t = i / sr, u = i / len;
          const env = Math.pow(Math.sin(Math.min(1, u * 1.05) * Math.PI), 1.15) * Math.exp(-Math.max(0, t - 0.35) * 1.6);
          let pL = 0, pR = 0;
          for (let n = 0; n < padNotes.length; n++) {
            const f = padNotes[n];
            const amp = 0.28 / (1 + n * 0.22);
            const vib = 1 + 0.0025 * Math.sin(2 * Math.PI * (3.2 + n * 0.4) * t);
            pL += Math.sin(2 * Math.PI * (f - 0.45) * vib * t) * amp;
            pR += Math.sin(2 * Math.PI * (f + 0.45) * vib * t) * amp;
          }
          L[i] = pL * env;
          R[i] = pR * env;
        }
        // Scatter 10 gentle morning-dew crystalline sparkles softly across L <-> R
        for (let k = 0; k < 10; k++) {
          const st = Math.floor((0.06 + k * 0.085) * sr);
          const dl = Math.min(len - st, Math.floor(0.42 * sr));
          if (dl <= 32) continue;
          const f = CHIME_NOTES[k % CHIME_NOTES.length] * (k % 3 === 0 ? 1.5 : 1.0);
          const pan = 0.15 + (k / 9) * 0.70;
          for (let j = 0; j < dl; j++) {
            const tj = j / sr;
            const e = Math.min(1, tj / 0.015) * Math.exp(-tj * 6.5) * 0.14;
            const v = Math.sin(2 * Math.PI * f * tj) * e;
            L[st + j] += v * (1 - pan * 0.7);
            R[st + j] += v * (0.3 + pan * 0.7);
          }
        }
      }, 0.70);

      return S;
    }

    // Play any pre-baked stereo sample routed cleanly to either 'attack' bus or 'calm' bus!
    _playSample(buf, t, opts = {}) {
      if (!buf || !this.ctx) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = Math.max(0.45, Math.min(2.2, opts.rate ?? 1.0));

      const g = ctx.createGain();
      const gain = opts.gain ?? 0.85;
      g.gain.setValueAtTime(gain, t);
      if (opts.fadeOut) {
        g.gain.setValueAtTime(gain, t + opts.fadeOut * 0.5);
        g.gain.exponentialRampToValueAtTime(0.001, t + opts.fadeOut);
      }

      const isCalm = opts.bus === 'calm';
      const targetDry = isCalm ? this.calmBus : this.attackBus;
      const targetWet = isCalm ? this.calmWet : this.attackWet;

      src.connect(g);
      const pSign = this._mirrorPan ? -1 : 1;
      const pan = (opts.pan ?? 0) * pSign;
      const wet = opts.wet ?? (isCalm ? 0.52 : 0.35);
      if (typeof ctx.createStereoPanner === 'function') {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t);
        if (opts.panTo !== undefined) {
          p.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, opts.panTo * pSign)), t + (opts.panDur || 0.32));
        }
        g.connect(p);
        p.connect(targetDry);
        if (wet > 0.01) {
          const wg = ctx.createGain(); wg.gain.value = wet;
          p.connect(wg); wg.connect(targetWet);
        }
      } else {
        g.connect(targetDry);
        if (wet > 0.01) g.connect(targetWet);
      }

      src.start(t);
      if (opts.stopAfter) src.stop(t + opts.stopAfter);
    }

    // ==================== 4-BEAT ROLE-MATCHED ORCHESTRATION FOR ALL 576 SKILLS ====================
    playBeat1Cast(cfg) {
      if (!this.enabled) return;
      const ctx = this._ensureCtx();
      if (!ctx || !this.samples) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const t = ctx.currentTime + 0.005;
      const pw = GRADE_POWER[cfg.grade] || 0.98;
      const gp = GRADE_PITCH[cfg.grade] || 1.0;
      const pj = (0.94 + (((cfg.seed || 1) % 13) / 12) * 0.12) * gp;
      const S = this.samples;
      const role = classifyAudioRole(cfg);

      // 1) HỒI PHỤC / BUFF: Nhẹ nhàng · Thanh thao · Gió xuân & Chuông ngọc dịu êm!
      if (role === 'heal_buff') {
        this._playSample(S.gentleBreeze, t, { bus: 'calm', gain: 0.44, rate: 1.05, pan: -0.25, wet: 0.55 });
        this._playSample(S.gentleChime[0], t + 0.03, { bus: 'calm', gain: 0.34, pan: -0.30, wet: 0.68 });
        this._playSample(S.gentleChime[2], t + 0.12, { bus: 'calm', gain: 0.30, pan: -0.10, wet: 0.68 });
        return;
      }

      // 2) PHÒNG THỦ: Điềm tĩnh · Trầm ổn · Tụ khí hộ thân vững chắc!
      if (role === 'defense') {
        this._playSample(S.calmBreath, t, { bus: 'calm', gain: 0.58, rate: 0.96 * gp, pan: -0.25, wet: 0.50 });
        return;
      }

      // 3) TẤN CÔNG / KHỐNG CHẾ: Uy vũ · Sắc bén · Sát khí ngưng tụ!
      const { arch, hePrimary } = cfg;
      if (hePrimary === 'loi' || arch === 'thunder' || arch === 'hammer') {
        this._playSample(S.thunderCrack, t, { gain: 0.54 * pw, rate: 1.25 * pj, pan: -0.15, wet: 0.50, stopAfter: 0.48 });
      } else if (hePrimary === 'bang' || arch === 'ice' || arch === 'coffin') {
        this._playSample(S.iceShatter, t, { gain: 0.46 * pw, rate: 1.35 * pj, pan: -0.3, wet: 0.60, stopAfter: 0.45 });
      } else if (arch === 'sword' || arch === 'saber' || arch === 'spear' || arch === 'needle' || arch === 'chakra') {
        this._playSample(S.katanaShing, t, { gain: 0.64 * pw, rate: 1.08 * pj, pan: -0.45, panTo: -0.1, wet: 0.55 });
      } else if (arch === 'guqin' || arch === 'flute') {
        const idx = (cfg.seed || 0) % 5;
        this._playSample(S.guqin[idx], t, { gain: 0.58 * pw, pan: -0.35, wet: 0.62 });
        this._playSample(S.guqin[idx + 2], t + 0.08, { gain: 0.54 * pw, pan: -0.15, wet: 0.62 });
      } else {
        this._playSample(S.galeSurge, t, { gain: 0.46 * pw, rate: 1.2 * pj, pan: -0.35, panTo: 0.0, stopAfter: 0.45 });
        this._playSample(S.katanaShing, t + 0.02, { gain: 0.30 * pw, rate: 0.78 * pj, pan: -0.3, stopAfter: 0.35 });
      }
    }

    playBeat2Strike(cfg) {
      if (!this.enabled) return;
      const ctx = this._ensureCtx();
      if (!ctx || !this.samples) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const t = ctx.currentTime + 0.005;
      const pw = GRADE_POWER[cfg.grade] || 0.98;
      const gp = GRADE_PITCH[cfg.grade] || 1.0;
      const pj = (0.93 + (((cfg.seed || 1) % 17) / 16) * 0.14) * gp;
      const S = this.samples;
      const role = classifyAudioRole(cfg);

      // 1) HỒI PHỤC / BUFF: Nhẹ nhàng · Cổ Cầm ngũ cung ngân dịu & Chuông gió thanh thoát!
      if (role === 'heal_buff') {
        const notes = [4, 5, 6, 7, 9];
        notes.forEach((n, i) => {
          this._playSample(S.guqin[n], t + i * 0.072, { bus: 'calm', gain: 0.38, pan: -0.35 + i * 0.16, wet: 0.68 });
        });
        this._playSample(S.gentleChime[3], t + 0.14, { bus: 'calm', gain: 0.30, pan: 0.15, wet: 0.72 });
        this._playSample(S.gentleChime[5], t + 0.28, { bus: 'calm', gain: 0.28, pan: -0.10, wet: 0.72 });
        return;
      }

      // 2) PHÒNG THỦ: Điềm tĩnh · Khiên/Kết giới trầm ổn khép chặt, vững như bàn thạch!
      if (role === 'defense') {
        this._playSample(S.calmShieldSettle, t + 0.03, { bus: 'calm', gain: 0.72, rate: 0.98 * gp, pan: -0.22, wet: 0.56 });
        if (cfg.hePrimary === 'bang' || cfg.arch === 'mirror') {
          this._playSample(S.gentleChime[1], t + 0.08, { bus: 'calm', gain: 0.26, rate: 0.92, pan: -0.15, wet: 0.64 });
        }
        return;
      }

      // 3) TẤN CÔNG / KHỐNG CHẾ: Uy vũ · Xé gió sắc bén!
      const { strikeMode } = cfg;
      if (strikeMode === 'ref_sword_convergence' || strikeMode === 'seven_star_pin_volley' || strikeMode === 'rain_of_hundred_lances') {
        const cnt = strikeMode === 'ref_sword_convergence' ? 4 : 5;
        for (let i = 0; i < cnt; i++) {
          const dt = i * 0.068;
          this._playSample(S.bladeSlash, t + dt, { gain: 0.56 * pw, rate: (1.15 + i * 0.06) * pj, pan: -0.5 + (i / cnt), panTo: 0.45, wet: 0.42 });
          if (i % 2 === 0) this._playSample(S.katanaShing, t + dt, { gain: 0.38 * pw, rate: (1.1 + i * 0.08) * pj, pan: -0.2 + i * 0.15, stopAfter: 0.32 });
        }
      } else if (strikeMode === 'overhead_cleave_arc' || strikeMode === 'horizontal_reap_sweep' || strikeMode === 'fan_crescent_tempest') {
        this._playSample(S.bladeSlash, t, { gain: 0.80 * pw, rate: 0.88 * pj, pan: -0.35, panTo: 0.45, wet: 0.45 });
        this._playSample(S.katanaShing, t + 0.02, { gain: 0.50 * pw, rate: 0.92 * pj, pan: 0.0, stopAfter: 0.45 });
        this._playSample(S.bladeSlash, t + 0.13, { gain: 0.70 * pw, rate: 1.04 * pj, pan: -0.1, panTo: 0.55, wet: 0.45 });
      } else if (strikeMode === 'triple_x_cross_blitz' || strikeMode === 'claw_4talon_rip' || strikeMode === 'brush_calligraphy_seal') {
        for (let i = 0; i < 3; i++) {
          this._playSample(S.bladeSlash, t + i * 0.095, { gain: 0.68 * pw, rate: (1.18 - i * 0.08) * pj, pan: -0.35 + i * 0.35, panTo: 0.35, wet: 0.38 });
          this._playSample(S.razorCrack, t + i * 0.095 + 0.02, { gain: 0.50 * pw, rate: 1.15 * pj, pan: 0.2, stopAfter: 0.14 });
        }
      } else if (strikeMode === 'mach_pierce_thrust' || strikeMode === 'titan_fist_barrage' || strikeMode === 'bow_draw_supernova_shot' || strikeMode === 'twin_helix_drill_beam') {
        if (strikeMode === 'bow_draw_supernova_shot') this._playSample(S.guqin[0], t, { gain: 0.62 * pw, rate: 0.75 * pj, pan: -0.4 });
        this._playSample(S.bladeSlash, t + 0.02, { gain: 0.78 * pw, rate: 0.82 * pj, pan: -0.45, panTo: 0.45, wet: 0.40 });
        this._playSample(S.razorCrack, t + 0.12, { gain: 0.60 * pw, rate: 0.96 * pj, pan: 0.1, stopAfter: 0.18 });
      } else if (strikeMode === 'dragon_3d_coil_plunge' || strikeMode === 'tornado_spiral_lift') {
        this._playSample(S.dragonRoar, t, { gain: 0.78 * pw, rate: 0.98 * pj, pan: -0.1, panTo: 0.35, wet: 0.58 });
        this._playSample(S.galeSurge, t + 0.04, { gain: 0.60 * pw, rate: 1.05 * pj, pan: 0.15, wet: 0.48 });
      } else if (strikeMode === 'phoenix_high_arc_dive') {
        this._playSample(S.phoenixCry, t, { gain: 0.70 * pw, rate: 1.02 * pj, pan: -0.25, panTo: 0.40, wet: 0.65 });
        this._playSample(S.bladeSlash, t + 0.08, { gain: 0.60 * pw, rate: 0.95 * pj, pan: 0.1, wet: 0.40 });
      } else if (strikeMode === 'tribulation_5bolt_storm' || strikeMode === 'hammer_thunder_smash' || strikeMode === 'banner_plant_dominion') {
        for (let i = 0; i < 3; i++) {
          this._playSample(S.thunderCrack, t + i * 0.11, { gain: 0.66 * pw, rate: (1.18 - i * 0.08) * pj, pan: -0.2 + i * 0.25, stopAfter: 0.40, wet: 0.48 });
        }
      } else if (strikeMode === 'bell_triple_toll') {
        this._playSample(S.warBell, t, { gain: 0.84 * pw, rate: 1.0 * pj, pan: 0.2, wet: 0.68 });
      } else if (strikeMode === 'sonic_concentric_rings') {
        for (let i = 0; i < 4; i++) {
          this._playSample(S.guqin[(i * 2) % PENTA.length], t + i * 0.072, { gain: 0.60 * pw, pan: -0.35 + i * 0.25, wet: 0.62 });
        }
        this._playSample(S.bladeSlash, t + 0.08, { gain: 0.48 * pw, rate: 1.25 * pj, pan: 0.1 });
      } else if (strikeMode === 'whip_lash_figure8') {
        this._playSample(S.bladeSlash, t, { gain: 0.74 * pw, rate: 1.22 * pj, pan: -0.2, panTo: 0.4 });
        this._playSample(S.razorCrack, t + 0.16, { gain: 0.80 * pw, rate: 1.25 * pj, pan: 0.3 });
      } else if (strikeMode === 'glacier_tomb_encase') {
        this._playSample(S.iceShatter, t + 0.04, { gain: 0.70 * pw, rate: 1.08 * pj, pan: 0.25, wet: 0.58 });
      } else {
        this._playSample(S.bladeSlash, t, { gain: 0.70 * pw, rate: 0.96 * pj, pan: -0.25, panTo: 0.35, wet: 0.42 });
      }
    }

    // PRE-IMPACT VACUUM + SIDECHAIN DUCK — ONLY FOR OFFENSIVE SKILLS (NEVER FOR CALM DEFENSE OR GENTLE HEAL!)
    playPreImpactVacuum(cfg) {
      if (!this.enabled) return;
      if (classifyAudioRole(cfg) !== 'attack') return;
      const ctx = this._ensureCtx();
      if (!ctx || !this.samples) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const t = ctx.currentTime + 0.004;
      const pw = GRADE_POWER[cfg.grade] || 0.98;
      const rate = cfg.grade === 'nghich' || cfg.grade === 'than' ? 0.96 : 1.04;
      this._playSample(this.samples.vacuum, t, { gain: 0.70 * pw, rate, pan: 0.20, wet: 0.20 });
      if (this.attackBus) {
        const g = this.attackBus.gain;
        g.cancelScheduledValues(t + 0.145);
        g.setValueAtTime(1.18, t + 0.145);
        g.linearRampToValueAtTime(0.46, t + 0.165);
        g.setValueAtTime(0.46, t + 0.188);
        g.linearRampToValueAtTime(1.18, t + 0.225);
      }
    }

    playBeat3Impact(cfg) {
      if (!this.enabled) return;
      const ctx = this._ensureCtx();
      if (!ctx || !this.samples) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const t = ctx.currentTime + 0.004;
      const pw = GRADE_POWER[cfg.grade] || 0.98;
      const gp = GRADE_PITCH[cfg.grade] || 1.0;
      const pj = (0.93 + (((cfg.seed || 1) % 11) / 10) * 0.14) * gp;
      const S = this.samples;
      const role = classifyAudioRole(cfg);

      // 1) HỒI PHỤC / BUFF: Nhẹ nhàng · Hoa sen nở ấm áp & Sương mai lấp lánh dịu dàng!
      if (role === 'heal_buff') {
        this._playSample(S.gentleBloomPad, t, { bus: 'calm', gain: 0.62, rate: 1.0, pan: -0.15, wet: 0.72 });
        this._playSample(S.gentleChime[2], t + 0.05, { bus: 'calm', gain: 0.30, pan: -0.25, wet: 0.74 });
        this._playSample(S.gentleChime[4], t + 0.16, { bus: 'calm', gain: 0.28, pan: 0.18, wet: 0.74 });
        return;
      }

      // 2) PHÒNG THỦ: Điềm tĩnh · Sóng kết giới trầm ấm lan tỏa an yên!
      if (role === 'defense') {
        this._playSample(S.calmSanctuaryWave, t, { bus: 'calm', gain: 0.68, rate: 0.98 * gp, pan: -0.22, wet: 0.64 });
        return;
      }

      // 3) TẤN CÔNG / KHỐNG CHẾ: UY VŨ · BÙNG NỔ · SẮC BÉN TOÀN DẢI!
      if (this.attackBus) {
        const g = this.attackBus.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(1.36, t);
        g.exponentialRampToValueAtTime(1.18, t + 0.42);
      }

      const { climaxMode, arch, hePrimary } = cfg;
      // Layer 1 (ALWAYS): 0ms Razor Crack + Chest-Rattling Taiko/Braaam Sub-Drop + Stereo Aftershock!
      this._playSample(S.razorCrack, t, { gain: 0.98 * pw, rate: 1.04 * pj, pan: 0.24, wet: 0.34 });
      this._playSample(S.cinemaDrop, t + 0.006, { gain: 0.96 * pw, rate: gp, pan: 0.16, wet: 0.32 });
      this._playSample(S.razorCrack, t + 0.068, { gain: 0.44 * pw, rate: 1.24 * pj, pan: -0.26, wet: 0.44, stopAfter: 0.18 });

      // Layer 2: Signature Elemental / Weapon Detonation Layer (Wide Stereo!)
      if (climaxMode === 'lightning_cataclysm' || hePrimary === 'loi' || arch === 'thunder') {
        this._playSample(S.thunderCrack, t, { gain: 0.98 * pw, rate: 0.96 * pj, pan: 0.25, wet: 0.55 });
        this._playSample(S.thunderCrack, t + 0.075, { gain: 0.68 * pw, rate: 1.18 * pj, pan: -0.15, wet: 0.52 });
      } else if (climaxMode === 'frost_crystal_shatter' || hePrimary === 'bang' || arch === 'ice' || arch === 'coffin') {
        this._playSample(S.iceShatter, t, { gain: 0.98 * pw, rate: 1.0 * pj, pan: 0.25, wet: 0.62 });
        this._playSample(S.iceShatter, t + 0.06, { gain: 0.66 * pw, rate: 1.24 * pj, pan: -0.10, wet: 0.58 });
      } else if (climaxMode === 'cross_shui_mo_slash' || arch === 'sword' || arch === 'saber') {
        this._playSample(S.bladeSlash, t, { gain: 0.88 * pw, rate: 1.10 * pj, pan: 0.30, wet: 0.45 });
        this._playSample(S.katanaShing, t + 0.02, { gain: 0.78 * pw, rate: 0.94 * pj, pan: 0.22, wet: 0.62 });
        this._playSample(S.pyroBoom, t + 0.03, { gain: 0.68 * pw, rate: 1.06 * pj, pan: 0.20, wet: 0.42 });
      } else if (climaxMode === 'tectonic_shatter' || arch === 'fist' || arch === 'seal' || arch === 'hammer' || arch === 'pagoda') {
        this._playSample(S.earthCrush, t, { gain: 0.98 * pw, rate: 0.94 * pj, pan: 0.22, wet: 0.48 });
        this._playSample(S.pyroBoom, t + 0.02, { gain: 0.78 * pw, rate: 0.90 * pj, pan: 0.25, wet: 0.45 });
      } else if (climaxMode === 'gale_cyclone_burst' || climaxMode === 'tidal_vortex_crash' || hePrimary === 'phong' || hePrimary === 'thuy') {
        this._playSample(S.galeSurge, t, { gain: 0.94 * pw, rate: 0.94 * pj, pan: 0.25, wet: 0.55 });
        this._playSample(S.pyroBoom, t + 0.02, { gain: 0.70 * pw, rate: 1.15 * pj, pan: 0.20, wet: 0.45 });
      } else if (arch === 'bell') {
        this._playSample(S.warBell, t, { gain: 0.98 * pw, rate: 0.92 * pj, pan: 0.22, wet: 0.72 });
        this._playSample(S.pyroBoom, t + 0.02, { gain: 0.68 * pw, rate: 0.95 * pj, pan: 0.20, wet: 0.45 });
      } else if (climaxMode === 'nether_abyss_eruption' || hePrimary === 'am') {
        this._playSample(S.pyroBoom, t, { gain: 0.94 * pw, rate: 0.84 * pj, pan: 0.22, wet: 0.55 });
        this._playSample(S.dragonRoar, t + 0.03, { gain: 0.64 * pw, rate: 0.76 * pj, pan: 0.28, wet: 0.60 });
      } else {
        this._playSample(S.pyroBoom, t, { gain: 0.98 * pw, rate: 0.96 * pj, pan: 0.22, wet: 0.50 });
        this._playSample(S.earthCrush, t + 0.04, { gain: 0.66 * pw, rate: 1.08 * pj, pan: 0.15, wet: 0.42 });
      }
    }
  }

  XianxiaCinemaSFX.classifyAudioRole = classifyAudioRole;
  global.VK_SFX3D = new XianxiaCinemaSFX();
})(_vkScope);

    /* AUTO-GENERATED v11 STRICT SINGLE-HERO CONSISTENCY 576 REAL GAME SKILLS DATABASE */
_vkScope.VK_SKILLS_RAW = [["item.phong_quan_phu","Phong Quan Phù","Phong Quan Phù",4,"phu_luc","am","khong_che","single","talisman","vfx_talisman_crimson","rear_shadow_swirl","talisman_cage_detonate","cross_shui_mo_slash","blood_crimson","high_dive",3820,"Lá phù thợ lăng dán lên nắp quan cho xác khỏi dậy, chu sa đã ngả đen. Ném ra thì một nắp quan bóng mờ úp xuống đầu đối thủ, đè nó nằm im một lượt."],["item.phe_hon_tien","Phệ Hồn Quất","Phệ Hồn Tiên",4,"phap_khi","am","cong","single","whip","vfx_crimson_dragon","ground_swirl","whip_lash_figure8","multi_shockwave_pulse","blood_crimson","orbit_left",6593,"Roi bện từ tóc người chết đuối, ướt quanh năm không khô. Quất trúng chỗ nào thì da chỗ ấy tái đi, lạnh buốt tận xương."],["item.thuc_cot_phu","Thực Cốt Phù","Thực Cốt Phù",4,"phu_luc","am","cong","single","talisman","vfx_talisman_crimson","qi_gather_hand","talisman_cage_detonate","cross_shui_mo_slash","blood_crimson","low_uppercut",603,"Mực mài từ nanh cương thi, nét phù đen bóng rỉ mùi thi độc. Kích phát thành một luồng khí đen ngấm vào xương, giáp cứng mấy cũng mục ra như gỗ mọt."],["item.thuc_phach_trao","Thực Phách Âm Trảo","Thực Phách Trảo",4,"cong_phap","am","cong","single","claw","vfx_demon_claw","qi_gather_hand","claw_4talon_rip","multi_shockwave_pulse","nether_violet","orbit_left",5195,"Trảo pháp móc thẳng vào khí của địch, năm vết móng để lại sắc tím. Trúng một trảo, cả cánh tay tê dại như ngâm nước đá."],["item.truy_menh_an","Truy Mệnh Lạc Ấn","Truy Mệnh Ấn",4,"cong_phap","am","cong","single","seal","vfx_mountain_seal","ground_swirl","heavenly_guillotine_drop","nether_abyss_eruption","blood_crimson","orbit_left",8745,"Một chưởng in lên người địch dấu tay đen, gọi là Huyết ấn. Ấn chưa tan thì nhát dao sau biết đường tìm tới."],["item.khon_hon_phien","Âm Phong Khốn Phách","Khốn Hồn Phiên",4,"phap_khi","am","khong_che","single","banner","vfx_banner_nether","qi_gather_hand","banner_plant_dominion","multi_shockwave_pulse","nether_violet","zoom_punch",1107,"Lá cờ vải xám thêu chín vòng xoáy, phất lên thì gió âm cuộn quanh người. Kẻ bị cuốn vào chân tay rã rời, nuốt đan cũng thấy nhạt."],["item.bang_kinh_ho_than_quyet","Băng Kính Hộ Tâm","Băng Kính Hộ Thân Quyết",4,"cong_phap","bang","thu","single","mirror","vfx_bagua","silk_updraft","mirror_refraction_prism","sanctuary_wave_pulse","azure_pearl","low_uppercut",2593,"Ngưng một tấm gương băng trước ngực, đỡ đòn mà còn soi tan độc khí bám trên người. Lòng lạnh như gương thì tà khí không đậu được."],["item.cuu_tieu_bang_kiem","Cửu Tiêu Bằng Lộ","Cửu Tiêu Bằng Kiếm",4,"phap_khi","bang","cong","single","sword","vfx_sword","qi_gather_hand","triple_x_cross_blitz","multi_shockwave_pulse","azure_pearl","sweep_right",91896,"Lông bằng trong kiếm còn giữ ý chí bay lên trời. Kiếm ra khỏi vỏ thì rít như chim bằng, người Bắc Minh nghe tiếng là rút đao."],["item.huyen_bang_phu","Huyền Băng Phù","Huyền Băng Phù",4,"phu_luc","bang","cong","single","talisman","vfx_talisman_ice","halo_behind_3d","talisman_cage_detonate","multi_shockwave_pulse","azure_pearl","sweep_right",7580,"Mực pha nhựa băng liên, giấy để lâu tự đóng một lớp sương. Kích phát thì một cột băng mọc thẳng dưới chân đối thủ."],["item.dong_phuong_han_nguyet_chi","Hàn Nguyệt Xuyên Tâm","Đông Phương Hàn Nguyệt Chỉ",4,"cong_phap","bang","cong","single","finger","vfx_frost_moon","clean_flash_draw","mach_pierce_thrust","multi_shockwave_pulse","glacial_crystal","zoom_punch",888,"Băng Thành nửa năm tuyết phủ, Đông Phương gia luyện chỉ dưới trăng đêm đông. Một ngón chỉ ra, hơi lạnh chui qua kẽ giáp, giáp nứt như mặt hồ đóng băng."],["item.han_suong_toa","Hàn Sương Phong Mạch","Hàn Sương Tỏa",4,"phap_khi","bang","khong_che","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","cross_shui_mo_slash","celestial_steel","orbit_left",5545,"Xích băng mảnh như sợi chỉ, quấn vào đâu thì sương trắng bò lên đó. Hai nhịp thở sau kẻ bị trói mới cử động được ngón tay."],["item.toai_hon_dinh","Thất Đinh Toái Hồn","Toái Hồn Đinh",4,"phap_khi","bang","cong","single","needle","vfx_sword","pincer_swirls","seven_star_pin_volley","cross_shui_mo_slash","azure_pearl","zoom_punch",76863,"Bảy cây đinh quan tài rút từ mộ cổ. Đinh trúng kẻ mang Hồn ấn thì ấn vỡ, hồn kẻ đó rung như chuông nứt."],["item.ly_hoa_hoan_dao","Cửu Hoàn Liệt Diễm","Ly Hỏa Hoàn Đao",4,"phap_khi","hoa","cong","all","saber","vfx_saber_crimson","qi_gather_hand","overhead_cleave_arc","pyro_detonation","molten_flame","low_uppercut",91741,"Đao lưng gắn chín vòng đồng, linh đồn biên ải Lương Quốc rèn cho giáo úy. Vung lên chín vòng cùng reo, mỗi vòng nhả một lưỡi lửa."],["item.huyet_hon_linh","Huyết Linh Nhiếp Hồn","Huyết Hồn Linh",4,"phap_khi","hoa","khong_che","single","bell","vfx_golden_bell","halo_behind_3d","bell_triple_toll","pyro_detonation","solar_amber","sweep_right",8185,"Chiếc chuông đồng đỏ, lưỡi chuông là một đốt xương ngón tay. Lắc một tiếng, kẻ nghe thấy đứng sững như bị ai gọi tên."],["item.huyet_sat_phien","Huyết Sát Phần Thiên","Huyết Sát Phiên",4,"phap_khi","hoa","cong","all","banner","vfx_war_banner","pincer_swirls","banner_plant_dominion","heavenly_pillar_burst","molten_flame","sweep_right",4007,"Cờ vải nhuộm máu ba trăm người, ma tu dùng để luyện quân. Phất lên thì đốt sát khí trong lòng làm lửa, gió tanh cuốn lửa đỏ thẫm khắp trận."],["item.hac_anh_phan_khong","Hạc Ảnh Phần Không","Hạc Ảnh Phần Không",4,"cong_phap","hoa","cong","single","flute","vfx_rose_guqin","pincer_swirls","sonic_concentric_rings","heavenly_pillar_burst","molten_flame","orbit_left",905,"Kiếm lướt qua để lại một vệt lửa hình cánh hạc, người đã đứng sau lưng địch. Đệ tử xuống núi đủ trăm trận phần lớn nhờ thế kiếm này."],["item.doc_hat_cong","Hạt Châm Định Thân","Độc Hạt Công",4,"cong_phap","hoa","khong_che","single","needle","vfx_sword_crimson","ground_swirl","seven_star_pin_volley","tectonic_shatter","phoenix_crimson","low_uppercut",14227,"Học theo bọ cạp sa mạc, ngón tay cong như đuôi móc, điểm trúng gáy thì cả người cứng đờ. Độc chạy vào máu nóng rát như cát trưa hè, ngấm ngược cả vào người ra tay."],["item.hoa_thien_ti_ba","Hỏa Thiền Cấp Tấu","Hỏa Thiền Tì Bà",4,"phap_khi","hoa","cong","single","bow","vfx_phoenix_gold","pincer_swirls","bow_draw_supernova_shot","heavenly_pillar_burst","molten_flame","orbit_left",1607,"Trấn cung chi bảo, tì bà gỗ ngô đồng cháy sém, dây bằng tơ ve. Gảy càng gấp, lửa trên dây càng bốc, người gảy càng hăng."],["item.hoa_van_chuong","Hỏa Vân Liệu Nguyên","Hỏa Vân Chưởng",4,"cong_phap","hoa","cong","spread","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","pyro_detonation","phoenix_crimson","orbit_left",8242,"Chưởng pháp linh đồn Lương Quốc dạy để đốt cả bầy yêu trên ải. Một chưởng ra là một đám mây lửa đè xuống."],["item.xich_diem_ho_lo","Hồ Lô Thổ Diễm","Xích Diễm Hồ Lô",4,"phap_khi","hoa","cong","single","gourd","vfx_bronze_cauldron","pincer_swirls","gourd_torrent_stream","tectonic_shatter","solar_amber","zoom_punch",4055,"Quả bầu đỏ treo bên lò đan đủ trăm năm, ruột đã hóa thành lửa. Mở nút ra là một luồng lửa dẻo như mật, dính đâu cháy đó."],["item.lien_hoa_phi_hoan","Liên Hoa Toàn Phá","Liên Hoa Phi Hoàn",4,"phap_khi","hoa","cong","spread","chakra","vfx_chakra_wheel","sky_vortex_open","orbit_chakram_bloom","pyro_detonation","molten_flame","zoom_punch",5638,"Trấn môn chi bảo, tám vòng đồng xếp thành đóa sen, ném ra thì xòe cánh mà xoay. Cánh sen lướt qua mấy kẻ đứng gần, thuẫn nào cũng bị cắt ra."],["item.liet_diem_phu","Liệt Diễm Phù","Liệt Diễm Phù",4,"phu_luc","hoa","cong","single","talisman","vfx_talisman_crimson","starlight_gather","talisman_cage_detonate","tectonic_shatter","solar_amber","high_dive",2894,"Mực có bột hỏa tinh châu, giấy cầm lâu ấm như lưng lò. Kích phát thì một cột lửa phụt thẳng từ đất lên, cao ba trượng."],["item.luu_lien_doan_giap","Lưu Liên Đoán Giáp","Lưu Liên Đoán Giáp",4,"cong_phap","hoa","cong","single","xuanwu","vfx_aegis_gold","pincer_swirls","aegis_hex_fortress","heavenly_pillar_burst","molten_flame","zoom_punch",4001,"Thợ rèn Lưu Liên Môn sửa giáp cho lính ải, biết giáp nào yếu ở đâu. Một quyền nung đỏ đánh đúng mối nối, giáp địch nứt toác."],["item.han_mai_tich_han_phu","Mai Hương Hộ Thân","Hàn Mai Tích Hàn Phù",4,"phap_khi","hoa","thu","single","talisman","vfx_talisman_crimson","ground_swirl","talisman_cage_detonate","sanctuary_wave_pulse","phoenix_crimson","sanctuary_pan",4390,"Lá phù đỏ thêu một nhành mai trắng, đệ tử ra tiền tuyến ai cũng giắt một lá. Dán lên ngực, hàn khí của Tuyết Bằng không bám được vào người."],["item.hang_ma_chuong","Phật Hỏa Hàng Ma","Hàng Ma Chưởng",4,"cong_phap","hoa","cong","single","palm","vfx_buddha_palm","silk_updraft","heavenly_guillotine_drop","pyro_detonation","solar_amber","sanctuary_pan",6422,"Chưởng của tăng trừ tà nước Viêm, lòng bàn tay cháy một ngọn lửa vàng như đèn trước tượng. Tà vật trúng chưởng thì lửa bám không tắt."],["item.kim_suong_pha_thuan_chuy","Sương Chùy Liệt Thuẫn","Kim Sương Phá Thuẫn Chùy",4,"phap_khi","hoa","cong","single","hammer","vfx_mountain_seal","ground_swirl","hammer_thunder_smash","multi_shockwave_pulse","molten_flame","low_uppercut",1171,"Trấn tông chi bảo, búa rèn đầu tôi sương muối, nóng ngoài lạnh trong. Nện xuống thì thuẫn vỡ trước, giáp nứt sau."],["item.thi_du_dang","Thi Du Âm Diễm","Thi Du Đăng",4,"phap_khi","hoa","cong","spread","lantern","vfx_fire_lotus","clean_flash_draw","lantern_soul_orbit","heavenly_pillar_burst","phoenix_crimson","zoom_punch",4674,"Đèn đồng xanh đốt dầu ép từ xác, lửa màu lục không tỏa hơi ấm. Hất bấc một cái, lửa bắn ra bám vào da người mà cháy."],["item.thieu_hon_quyet","Thiêu Hồn","Thiêu Hồn Quyết",4,"cong_phap","hoa","hoi_phuc","single","nether","vfx_nether_portal","starlight_gather","world_tree_spring_bloom","vitality_petal_bloom","solar_amber","sweep_right",7142,"Châm lửa xanh vào hồn nuôi, đốt một phần âm khí của nó truyền sang thân chủ. Hồn rít lên như gió lùa khe cửa, vết thương của chủ liền lại."],["item.thai_chung_doat_tinh","Thái Chung Đoạt Tình","Thái Chung Đoạt Tình",4,"cong_phap","hoa","khong_che","single","bell","vfx_golden_bell","sky_vortex_open","bell_triple_toll","pyro_detonation","phoenix_crimson","low_uppercut",1702,"Một tiếng chuông đồng ngân trong đầu kẻ địch, người đứng ngây ra. Khí thế vừa dồn lên của hắn cũng theo tiếng chuông chảy sang người gõ."],["item.thuy_hoa_giao_kiem","Thủy Hỏa Giao Kiếm","Thủy Hỏa Giao Kiếm",4,"cong_phap","hoa,thuy","cong","spread","sword","vfx_sword_crimson","starlight_gather","twin_helix_drill_beam","heavenly_pillar_burst","phoenix_crimson","low_uppercut",8229,"Hai luồng kiếm khí một nóng một lạnh quấn nhau như sóng Vĩnh Triều Hải vỗ đá nung. Mấy kẻ đứng gần vừa bỏng vừa run."],["item.thao_tac_hich","Truyền Hịch Tứ Phương","Thảo Tặc Hịch",4,"cong_phap","hoa","cong","spread","lotus","vfx_fire_lotus","pincer_swirls","world_tree_spring_bloom","heavenly_pillar_burst","molten_flame","sweep_right",41889,"Bài hịch kể tội kẻ tà, đọc lên từng chữ bốc lửa, cháy lan sang cả mấy kẻ đứng gần. Hịch đã truyền, kẻ tà nào còn ra tay là bị luật phạt; kẻ tà trúng lời hịch còn chùn tay một nhịp."],["item.tich_long_chan_hong","Tịch Long Chấn Hống","Tịch Long Chấn Hống",4,"cong_phap","hoa","thu","single","dragon","vfx_crimson_dragon","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","phoenix_crimson","low_uppercut",4403,"Tiếng hống bắt chước con rồng đá trên cổng các, bầy thú nghe là dựng lông xông lên. Người hống cũng nhẹ chân theo."],["item.van_tinh_phu_vu","Vạn Tinh Phù Vũ","Vạn Tinh Phù Vũ",4,"cong_phap","hoa","cong","all","talisman","vfx_talisman_crimson","halo_behind_3d","talisman_cage_detonate","pyro_detonation","molten_flame","orbit_left",127225,"Trăm lá phù tung lên như sao rơi, dán lên mọi kẻ địch trước mặt. Đòn sau trúng chỗ có phù thì phù cháy bùng."],["item.xich_tuoc_phu_luc","Xích Tước Phù","Xích Tước Phù Lục",4,"cong_phap","hoa","cong","spread","talisman","vfx_talisman_crimson","sky_vortex_open","talisman_cage_detonate","pyro_detonation","solar_amber","orbit_left",63757,"Phù sư vẽ phù bằng đầu ngón tay ngay giữa không trung, nét chu sa vừa khép thì hóa chim lửa lao vào địch. Lửa bén sang cả kẻ đứng cạnh."],["item.lenh_ho_xich_huyet_dang","Xích Đăng Phần Dã","Lệnh Hồ Xích Huyết Đăng",4,"phap_khi","hoa","cong","all","lantern","vfx_fire_lotus","silk_updraft","lantern_soul_orbit","tectonic_shatter","molten_flame","low_uppercut",3812,"Đèn lồng đỏ của Liệt Dương Tông, Lệnh Hồ gia cất dưới hầm từ ngày tông ấy bị diệt. Thắp lên thì lửa lan khắp bãi, ai đứng trong ánh đèn đều bén lửa, vết bỏng uống thuốc cũng không lành."],["item.am_diem_han_thi_chuong","Âm Diễm Hàn Thi","Âm Diễm Hàn Thi Chưởng",4,"cong_phap","hoa","cong","single","palm","vfx_buddha_palm","silk_updraft","heavenly_guillotine_drop","pyro_detonation","solar_amber","low_uppercut",2900,"Lửa nhóm từ xác nằm trong hang băng trăm ngày, cháy xanh mà lạnh buốt. Chưởng in vào da, chỗ bỏng rộp lên rồi tê cứng."],["item.dan_ha_liet_diem_quyet","Đan Hà Phô Diễm","Đan Hà Liệt Diễm Quyết",4,"cong_phap","hoa","cong","all","hammer","vfx_mountain_seal","qi_gather_hand","hammer_thunder_smash","multi_shockwave_pulse","molten_flame","orbit_left",317,"Hất lửa lò ra thành một dải ráng đỏ, phủ khắp trận địch. Đệ tử Đan Hà ít đánh nhau, nhưng ai đã trúng thì cháy lâu."],["item.dan_hoa_chi","Đan Hỏa Phản Bổ","Đan Hỏa Chỉ",4,"cong_phap","hoa","cong","single","finger","vfx_solar_sun","silk_updraft","mach_pierce_thrust","tectonic_shatter","phoenix_crimson","sweep_right",4274,"Điểm ngón tay mang lửa đan lò vào người địch, hơi ấm dội ngược về nuôi kinh mạch mình. Đan sư không giỏi đánh, nên đánh thì phải vừa đánh vừa lành."],["item.bach_nguyet_toai_am","Bạch Nguyệt Toái Âm","Bạch Nguyệt Toái Âm",4,"cong_phap","kim","khong_che","spread","moon_sun","vfx_frost_moon","clean_flash_draw","mirror_refraction_prism","cross_shui_mo_slash","imperial_gold","high_dive",3138,"Dây đàn bạc gảy một nốt cao chói, kẻ đứng gần chao đảo. Hộ thuẫn trên người chúng rạn như mặt băng đầu xuân."],["item.hoang_chung_nhiep_phach","Chung Minh Nhiếp Phách","Hoàng Chung Nhiếp Phách",4,"cong_phap","kim","khong_che","spread","bell","vfx_golden_bell","halo_behind_3d","bell_triple_toll","heavenly_pillar_burst","imperial_gold","sweep_right",7185,"Khúc phổ lấy âm Hoàng Chung, nốt đầu trong mười hai luật, gõ bằng linh khí. Tiếng chuông dội vào tai thì hồn phách theo đó mà đứng lặng, kẻ đứng gần cũng chậm tay."],["item.chuyen_luan_thuan","Chuyển Luân Hộ Thể","Chuyển Luân Thuẫn",4,"phap_khi","kim,tho","thu","single","chakra","vfx_chakra_wheel","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","imperial_gold","orbit_left",1730,"Mặt thuẫn là ba vòng bánh răng lồng nhau, đỡ đòn nào là bánh răng quay một khấc. Sức đòn dồn vào trục, trả ngược thành đà cho chân người cầm."],["item.doc_co_co_hong_kiem","Cô Hồng Huyết Ảnh","Độc Cô Cô Hồng Kiếm",4,"cong_phap","kim","cong","single","sword","vfx_sword_gold","sky_vortex_open","triple_x_cross_blitz","pyro_detonation","gilded_bronze","zoom_punch",15772,"Độc Cô gia luyện kiếm một mình, không truyền cho khách. Vết kiếm cũ trên người địch chưa khô thì nhát sau xé toạc cả ra."],["item.tu_cot_doc_cham","Cốt Châm Dẫn Độc","Tử Cốt Độc Châm",4,"phap_khi","kim","cong","single","needle","vfx_sword","ground_swirl","seven_star_pin_volley","pyro_detonation","solar_amber","orbit_left",15559,"Trấn giáo chi bảo, ba cây châm mài từ xương ngón tay tổ sư. Châm cắm vào chỗ độc đang chạy, độc trong người địch bung ra một lượt."],["item.huyet_anh_dao","Huyết Ảnh Phân Quang","Huyết Ảnh Đao",4,"phap_khi","kim","cong","single","saber","vfx_saber_dragon","clean_flash_draw","overhead_cleave_arc","multi_shockwave_pulse","solar_amber","low_uppercut",4656,"Đoản đao lưỡi mỏng, chém xong không dính một giọt máu. Vết chém thì cứ rỉ mãi không chịu khép."],["item.khu_khoi_thuat","Khu Khôi Thuật","Khu Khôi Thuật",4,"cong_phap","kim","cong","single","sword","vfx_sword","qi_gather_hand","rain_of_hundred_lances","heavenly_pillar_burst","solar_amber","sanctuary_pan",2941,"Chủ ra đòn trước, mười ngón giật dây một nhịp, cả bầy khôi lỗi theo đó đánh vào cùng một chỗ. Tiếng khớp gỗ khớp đồng nghiến lên như mưa đá."],["item.hoa_duyen_kim_bat","Kim Bát Hóa Duyên","Hóa Duyên Kim Bát",4,"phap_khi","kim","cong","single","banner","vfx_banner_gold","pincer_swirls","banner_plant_dominion","heavenly_pillar_burst","gilded_bronze","orbit_left",85453,"Trấn tự chi bảo, bát vàng đi khất thực khắp kinh kỳ chưa từng về rỗng. Úp lên ai thì phúc khí của kẻ đó rơi vào bát."],["item.tu_kim_bat_vu","Kim Bát Thu Yêu","Tử Kim Bát Vu",4,"phap_khi","kim","khong_che","single","sword","vfx_sword","starlight_gather","ground_eruption_chain","pyro_detonation","gilded_bronze","zoom_punch",85559,"Bát khất thực đúc bằng tử kim, tung lên thì lớn bằng cái chum. Úp xuống, yêu thú trong bát gầm mấy cũng không lật nổi."],["item.ho_than_phu_sach","Kim Giáp Phù","Hộ Thân Phù Sách",4,"phap_khi","kim","thu","single","talisman","vfx_talisman_gold","sanctuary_mist_rise","talisman_cage_detonate","multi_shockwave_pulse","imperial_gold","zoom_punch",8064,"Cuốn sách mỏng đóng bằng chỉ đồng, mỗi trang là một tờ phù hộ thân vẽ sẵn. Xé một trang dán lên ngực, giáp vàng phủ người, uế khí đang bám cũng bị đẩy ra."],["item.kim_dao_khu_khoi_lenh","Kim Đạo Khu Khôi","Kim Đạo Khu Khôi Lệnh",4,"cong_phap","kim","thu","single","seal","vfx_mountain_seal","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","imperial_gold","high_dive",621,"Chủ giơ lệnh bài vàng, khôi lỗi nghe hiệu thì đánh mạnh hơn, tay chủ cũng nặng thêm. Môn quy dạy người điều khôi phải ra đòn cùng khôi."],["item.lien_co_no","Liên Cơ Thất Tiễn","Liên Cơ Nỗ",4,"phap_khi","kim","cong","spread","bow","vfx_phoenix_gold","sky_vortex_open","bow_draw_supernova_shot","pyro_detonation","solar_amber","high_dive",77726,"Cây nỏ đồng nhỏ bằng bàn tay, hộp tên giấu trong báng. Bóp một lần, bảy mũi tên ra liền nhau, tỏa thành hình quạt."],["item.mi_anh_toa_tam_dao","Mị Ảnh Tỏa Tâm","Mị Ảnh Tỏa Tâm Đao",4,"cong_phap","kim","khong_che","single","saber","vfx_saber_dragon","qi_gather_hand","overhead_cleave_arc","pyro_detonation","solar_amber","zoom_punch",739,"Bóng đao vẽ thành dáng người đẹp, kẻ địch nhìn theo mà quên giơ tay đỡ. Tỉnh ra thì giáp hộ thân đã bị rạch mấy đường."],["item.doan_hau_chuy","Nhất Đao Đoạn Hầu","Đoạn Hầu Chủy",4,"phap_khi","kim","cong","single","saber","vfx_saber_dragon","clean_flash_draw","overhead_cleave_arc","multi_shockwave_pulse","gilded_bronze","high_dive",16372,"Chủy thủ dài hơn gang tay, lưỡi cong như lá liễu, sống dao khoét rãnh dẫn máu. Kẻ đã mang Huyết ấn mà dính nhát này thì ấn vỡ, cổ họng mở theo."],["item.kim_cuong_hang_ma_chuong","Nộ Mục Hàng Ma","Kim Cương Hàng Ma Chưởng",4,"cong_phap","kim","cong","single","palm","vfx_buddha_palm","clean_flash_draw","heavenly_guillotine_drop","heavenly_pillar_burst","solar_amber","high_dive",5478,"Chưởng pháp võ tăng Kim Cương Tự học trước khi theo phái trừ tà đi phá miếu dâm từ. Chưởng ra thì tà khí bám trên thân cũng rũ sạch."],["item.mo_dung_pha_quan_kiem","Phá Quân Trực Chỉ","Mộ Dung Phá Quân Kiếm",4,"cong_phap","kim","cong","single","sword","vfx_sword_gold","sky_vortex_open","overhead_cleave_arc","cross_shui_mo_slash","imperial_gold","sanctuary_pan",7252,"Kiếm pháp nhà chủ chiến, Mộ Dung gia luyện để một ngày đòi món nợ năm mươi năm với Thịnh. Chém một kiếm thấy máu, kiếm sau càng hăng."],["item.luu_van_kiem_phap","Phá Vân Nhất Tuyến","Lưu Vân Kiếm Pháp",4,"cong_phap","kim","cong","single","sword","vfx_sword","starlight_gather","twin_helix_drill_beam","heavenly_pillar_burst","gilded_bronze","zoom_punch",14779,"Kiếm pháp nhập môn của nội môn Thanh Vân, mũi kiếm đi một đường mảnh như mây xé đôi. Hộ thuẫn dày mấy cũng bị rạch một vệt."],["item.kim_cang_phap_luan","Pháp Luân Hộ Thể","Kim Cang Pháp Luân",4,"phap_khi","kim","thu","single","chakra","vfx_chakra_wheel","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","sanctuary_pan",1726,"Bánh xe đồng tám nan, mỗi nan khắc một câu kinh. Xoay quanh thân thành vòng sáng vàng, đao chém vào bị cuốn lệch đi."],["item.phuong_duc_doat_khi","Phượng Dực Đoạt Khí","Phượng Dực Đoạt Khí",4,"cong_phap","kim","cong","single","phoenix","vfx_phoenix_gold","silk_updraft","phoenix_high_arc_dive","heavenly_pillar_burst","imperial_gold","high_dive",5558,"Hai cánh tay vung như cánh phượng sắt quét qua, xé giáp kẻ địch, giật luôn khí thế trên người nó. Tịch Phượng Tông ở giữa rừng và cát, thấy gì có lợi là lấy."],["item.van_dao_phuc_ma_chuong","Phục Ma Kim Chưởng","Vạn Đạo Phục Ma Chưởng",4,"cong_phap","kim","cong","single","palm","vfx_buddha_palm","clean_flash_draw","heavenly_guillotine_drop","pyro_detonation","imperial_gold","high_dive",120258,"Chưởng của sư Vạn Đạo Tự, chùa ở ngay cạnh Huyết Sát Tông nên ngày nào cũng phải luyện. Kim quang vỗ vỡ thuẫn địch, đồng thời rũ tà khí trên người mình."],["item.dong_bi_thiet_cot","Thiết Cốt Hộ Thân","Đồng Bì Thiết Cốt",4,"cong_phap","kim","thu","single","xuanwu","vfx_aegis_gold","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","sweep_right",5624,"Vận khí huyết dồn ra ngoài da, da sạm như đồng, xương cứng như sắt. Đao chém vào chỉ để lại một vệt trắng."],["item.vu_van_thiet_ky_thuong","Thiết Kỵ Xung Trận","Vũ Văn Thiết Kỵ Thương",4,"cong_phap","kim,tho","cong","spread","spear","vfx_spear_dragon","qi_gather_hand","mach_pierce_thrust","pyro_detonation","imperial_gold","orbit_left",3241,"Vũ Văn gia giữ Hạc Quan bằng kỵ binh phàm nhân, thương pháp này chỉ dạy tướng trong nhà. Một mũi thương xé ngang hàng địch, giáp hàng đầu toác như vải."],["item.huyen_thiet_quyen_sao","Thiết Sáo Liệt Cốt","Huyền Thiết Quyền Sáo",4,"phap_khi","kim","cong","single","fist","vfx_titan_fist","qi_gather_hand","titan_fist_barrage","tectonic_shatter","solar_amber","low_uppercut",6506,"Đôi bao tay huyền thiết, khớp ngón đúc gai nhọn. Đấm trúng thì thịt rách tới xương, máu chảy mãi không cầm."],["item.thu_thuy_kiem_quyet","Thu Thủy Kiếm Ảnh","Thu Thủy Kiếm Quyết",4,"cong_phap","kim,thuy","cong","single","sword","vfx_sword_gold","starlight_gather","overhead_cleave_arc","multi_shockwave_pulse","gilded_bronze","high_dive",7914,"Kiếm quyết của một kiếm tu ẩn cư bên hồ thu. Kiếm khí mỏng như mặt nước, kim sinh thủy nên càng chém càng nhuần."],["item.thai_mai_toa_lien","Thái Mai Tỏa Liên","Thái Mai Tỏa Liên",4,"phap_khi","kim","khong_che","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","multi_shockwave_pulse","gilded_bronze","zoom_punch",5673,"Xích sắt đen mỗi mắt đúc hình hoa mai, quấn vào là siết. Gai trên cánh mai cắm vào thịt, giáp hộ thân dưới xích cũng bị ép lõm từng đóa."],["item.thuong_lan_kiem","Thương Lan Kiếm Khí","Thương Lan Kiếm",4,"phap_khi","kim","cong","spread","sword","vfx_sword","sky_vortex_open","twin_helix_drill_beam","multi_shockwave_pulse","solar_amber","zoom_punch",6707,"Kiếm theo bản vẽ thời Trung Châu, sống kiếm bọc vảy giao long. Vung lên nghe tiếng sóng của một vùng biển giờ đã nuốt cả đất liền."],["item.than_ha_xung_tran_hong","Thần Hà Xung Trận","Thần Hà Xung Trận Hống",4,"cong_phap","kim","thu","single","spear","vfx_spear_dragon","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","imperial_gold","high_dive",7671,"Chủ hét một tiếng như kèn đồng trận tiền, bầy thú dựng bờm lao lên. Người hét cũng được hơi hăng đó đẩy đi nhanh hơn một bước."],["item.pha_giap_toan","Thực Kim Xuyên Tâm","Phá Giáp Toản",4,"phap_khi","kim","cong","single","xuanwu","vfx_aegis_gold","silk_updraft","aegis_hex_fortress","cross_shui_mo_slash","imperial_gold","low_uppercut",5882,"Mũi khoan ngắn khảm răng chuột yêu gặm vàng. Phóng ra thì xoáy tít, hộ thể pháp quang gặp nó như giấy gặp dùi."],["item.toai_giap_phu","Toái Giáp Phù","Toái Giáp Phù",4,"phu_luc","kim","cong","single","talisman","vfx_talisman_gold","starlight_gather","talisman_cage_detonate","pyro_detonation","gilded_bronze","high_dive",8204,"Mực có bột sừng tê ngưu, nét phù khắc như vết đục. Đánh trúng thì giáp trụ, vảy cứng đều nứt toác, đòn sau ăn sâu hơn."],["item.tu_ma_kim_toan_ban","Toán Tận Thiên Kim","Tư Mã Kim Toán Bàn",4,"phap_khi","kim","cong","single","needle","vfx_sword","qi_gather_hand","seven_star_pin_volley","multi_shockwave_pulse","gilded_bronze","sweep_right",7411,"Bàn tính vàng của gia chủ Tư Mã, hạt châu là linh thạch mài tròn. Nhà ấy dạy thứ gì trên đời cũng có giá, kể cả phúc phận đang trên người kẻ địch."],["item.trieu_am_toai_thach_quyen","Triều Âm Toái Thạch","Triều Âm Toái Thạch Quyền",4,"cong_phap","kim","cong","single","fist","vfx_titan_fist","clean_flash_draw","titan_fist_barrage","pyro_detonation","imperial_gold","sweep_right",1811,"Quyền đánh theo nhịp sóng triều, đợt sau chồng lên đợt trước. Thuẫn hay giáp, đứng trước nó cũng như đá ngầm trước sóng, mòn dần rồi vỡ."],["item.hien_vien_tran_nhac_kiem","Trấn Nhạc Nhất Kiếm","Hiên Viên Trấn Nhạc Kiếm",4,"cong_phap","kim,tho","cong","single","sword","vfx_sword","silk_updraft","seven_star_pin_volley","multi_shockwave_pulse","imperial_gold","sanctuary_pan",12503,"Hiên Viên gia giữ Mai Đài từ trước khi có nước Bắc Minh. Kiếm luyện trong đá núi, ba hiệp mới ra một lần, nặng như núi đè, hộ thuẫn nào đỡ cũng vỡ làm đôi."],["item.tuyet_lien_thien_truong","Tuyết Liên Phổ Độ","Tuyết Liên Thiền Trượng",4,"phap_khi","kim","thu","allies","staff","vfx_spear_dragon","qi_gather_hand","aegis_hex_fortress","sanctuary_wave_pulse","solar_amber","low_uppercut",8583,"Trấn tự chi bảo, đầu trượng đúc hình đóa sen tuyết. Gõ xuống đất một tiếng, cả phe như có màn tuyết che trước mặt, uế khí trên người rụng theo bông tuyết."],["item.tinh_phuong_ho_tran","Tĩnh Phượng Hộ Trận","Tĩnh Phượng Hộ Trận",4,"cong_phap","kim","thu","allies","phoenix","vfx_phoenix_gold","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","solar_amber","low_uppercut",6994,"Trận dựng cho dân các làng quanh Kim Cương sơn khi tà vật về làng. Phượng vàng xòe cánh che cả phe, khí độc khí tà trên người lặng xuống."],["item.te_huyet_chuong","Tế Huyết Chưởng","Tế Huyết Chưởng",4,"cong_phap","kim","cong","single","palm","vfx_buddha_palm","qi_gather_hand","heavenly_guillotine_drop","cross_shui_mo_slash","imperial_gold","orbit_left",5827,"Đốt huyết nguyên tích được dồn cả vào một chưởng. Huyết nguyên cạn thì đốt máu mình, chưởng vẫn nặng như cũ."],["item.tu_kim_phi_kiem","Tử Kim Kiếm Hồng","Tử Kim Phi Kiếm",4,"phap_khi","kim","cong","single","sword","vfx_sword","silk_updraft","horizontal_reap_sweep","multi_shockwave_pulse","gilded_bronze","high_dive",8133,"Phi kiếm đúc bằng tử kim, kiếm tu Trúc Cơ mơ cũng thấy. Bay ra thành một vệt cầu vồng tím."],["item.tu_mau_phi_hoan","Tử Mẫu Phân Quang","Tử Mẫu Phi Hoàn",4,"phap_khi","kim","cong","spread","chakra","vfx_chakra_wheel","ground_swirl","orbit_chakram_bloom","pyro_detonation","solar_amber","low_uppercut",4107,"Vòng mẹ ném ra thì tách thành sáu vòng con, mỗi vòng một hướng. Lưỡi vòng mài bằng đá hút linh khí, cứa qua thuẫn nào thuẫn ấy thủng."],["item.van_hai_kiem_tran","Vân Hải Tỏa Kiếm","Vân Hải Kiếm Trận",4,"cong_phap","kim","khong_che","spread","sword","vfx_sword_gold","silk_updraft","ref_sword_convergence","heavenly_pillar_burst","gilded_bronze","orbit_left",4746,"Phi kiếm tản ra thành biển mây, khóa chân mấy kẻ đứng gần. Đệ tử Thanh Vân tuần sơn hay dùng trận này bắt người lạ."],["item.vo_thuong_thu","Vô Thường Câu Hồn","Vô Thường Thủ",4,"cong_phap","kim","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","multi_shockwave_pulse","solar_amber","sweep_right",1192,"Chưởng pháp nhái tay quỷ sai câu hồn, năm ngón lạnh như móc sắt. Trúng tay là hồn bị in dấu, kẻ ra tay cũng nhuốm thêm ma niệm."],["item.van_co_no","Vạn Tiễn Tề Phát","Vạn Cơ Nỗ",4,"phap_khi","kim","cong","all","bow","vfx_phoenix_gold","silk_updraft","bow_draw_supernova_shot","cross_shui_mo_slash","gilded_bronze","sweep_right",124394,"Nỏ lớn không ai giương nổi bằng tay, phải để khôi lỗi kéo dây và nạp tên. Khôi trên sân càng đông, mưa tên trút xuống càng dày."],["item.quan_tu_kiem","Đoan Chính Kiếm","Quân Tử Kiếm",4,"phap_khi","kim","cong","single","sword","vfx_sword_gold","starlight_gather","overhead_cleave_arc","heavenly_pillar_burst","gilded_bronze","sweep_right",1884,"Kiếm nho sinh đeo bên hông cho đủ lễ, lưỡi thẳng, không khắc hoa văn. Chém người thường thì vừa phải, gặp kẻ tà thì sắc thêm mấy phần."],["item.doan_mai_te_kich","Đoạn Mai Tề Kích","Đoạn Mai Tề Kích",4,"cong_phap","kim","cong","single","spear","vfx_spear_dragon","sky_vortex_open","mach_pierce_thrust","multi_shockwave_pulse","gilded_bronze","sweep_right",6844,"Chủ chém một nhát mở vết, bầy thú ngửi mùi máu cùng xông vào chỗ đó. Cung chủ dùng nó săn hổ ở Liệt Hổ Hoang, bán da đổi linh thạch."],["item.liet_an_nhan","Ẩn Phong Liệt Nhận","Liệt Ẩn Nhận",4,"phap_khi","kim","cong","single","xuanwu","vfx_aegis_gold","qi_gather_hand","aegis_hex_fortress","heavenly_pillar_burst","imperial_gold","orbit_left",7213,"Lưỡi đao không chuôi, giấu trong tay áo cũng không ai thấy. Rút ra một lần là chém toạc cả thuẫn lẫn giáp, rồi phải mài lại mấy hiệp."],["item.lien_chau_loi_phu","Liên Châu Lôi Phù","Liên Châu Lôi Phù",4,"phu_luc","loi","cong","spread","talisman","vfx_talisman_violet","sky_vortex_open","talisman_cage_detonate","heavenly_pillar_burst","celestial_steel","high_dive",930,"Phù vẽ một chuỗi hạt sấm nối nhau, mực tẩm lôi sa hoa. Kích phát thì sét nhảy từ kẻ này sang kẻ khác, tiếng nổ liền như pháo."],["item.lien_hoan_loi_chau","Lôi Châu Liên Bạo","Liên Hoàn Lôi Châu",4,"phap_khi","loi","cong","all","orb","vfx_solar_sun","sky_vortex_open","orb_armillary_supernova","heavenly_pillar_burst","thunder_violet","sanctuary_pan",2830,"Chuỗi chín hạt châu nhốt sét, ném ra thì nổ nối nhau khắp trận. Thuẫn hộ thân dính sét thì thủng lỗ chỗ."],["item.loi_giap_quyet","Lôi Giáp Hộ Thân","Lôi Giáp Quyết",4,"cong_phap","loi","thu","single","xuanwu","vfx_xuanwu_shield","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","cosmic_amethyst","high_dive",7953,"Dệt sét thành một lớp giáp mỏng quanh thân. Kẻ nào đánh vào thì tia điện bám theo tay về, đòn sét sau cứ chỗ ấy mà nổ."],["item.loi_nguc_quyet","Lôi Lao Phong Cấm","Lôi Ngục Quyết",4,"cong_phap","loi","khong_che","single","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","lightning_cataclysm","celestial_steel","zoom_punch",441,"Cắm bốn cột sét quanh đối thủ thành cái lồng. Người bị nhốt đứng yên hai nhịp, chạm vào song là tê nửa người."],["bo.loi_am_toa_than","Lôi Ngục Khốn Long","Lôi Âm Tỏa Thân",4,"bo_tuyet_chieu","loi","khong_che","single","chain","vfx_bagua","storm_clouds_thunder","nether_chain_prison","lightning_cataclysm","cosmic_amethyst","sweep_right",5492,"Ấn sét đánh dấu, thoa điện xuyên tới, đủ ba tiếng sấm thì lưới sét chụp xuống người."],["item.dien_mau_quyet","Lôi Đình Nhất Miết","Điện Mâu Quyết",4,"cong_phap","loi","cong","single","spear","vfx_spear_dragon","sky_vortex_open","mach_pierce_thrust","lightning_cataclysm","celestial_steel","sanctuary_pan",18566,"Đốt lửa lòng dồn lên khóe mắt, liếc một cái là sét giáng theo. Người dùng thân nhẹ như gió, đánh xong đã lướt tới chỗ khác."],["item.tu_tieu_loi_phu","Tử Tiêu Lôi Phù","Tử Tiêu Lôi Phù",4,"phu_luc","loi","cong","single","talisman","vfx_talisman_violet","storm_clouds_thunder","talisman_cage_detonate","multi_shockwave_pulse","celestial_steel","orbit_left",2316,"Phù trấn tà của đại phù sư, vẽ phải chọn đêm có giông. Kích phát thì một đạo lôi tím giáng xuống, mặt đất cháy đen một vòng."],["item.tu_dien_thoa","Tử Điện Xuyên Vân","Tử Điện Thoa",4,"phap_khi","loi","cong","single","thunder","vfx_fist_thunder","ground_swirl","tribulation_5bolt_storm","heavenly_pillar_burst","thunder_violet","sweep_right",5327,"Cây trâm tím cắm tóc, ném ra thành một tia sét mảnh. Chỗ trúng lần trước còn tê, lần sau sét tự tìm về đó."],["item.bach_co_phe_than","Bách Cổ Phệ Thân","Bách Cổ Phệ Thân",4,"cong_phap","moc","cong","single","finger","vfx_buddha_palm","qi_gather_hand","mach_pierce_thrust","multi_shockwave_pulse","emerald_jade","orbit_left",124627,"Chủ vung tay chỉ một người, mọi con cổ trên sân cùng lao vào gặm. Kẻ trúng nghe tiếng rào rạo dưới da trước khi thấy đau."],["item.phuoc_tien_tac","Bách Ti Triền Thân","Phược Tiên Tác",4,"phap_khi","moc","khong_che","single","whip","vfx_jade_dragon","ground_swirl","whip_lash_figure8","gale_cyclone_burst","jade_spring","zoom_punch",122941,"Dây thừng bện từ tơ nhện mẹ, cuộn lại chỉ bằng nắm tay. Ném ra nó tự tìm cổ tay cổ chân mà quấn, tu sĩ Trúc Cơ cũng phải đứng im."],["item.cot_lao_khon_hon","Cốt Lao Khốn Hồn","Cốt Lao Khốn Hồn",4,"cong_phap","moc","khong_che","spread","chain","vfx_bagua","pincer_swirls","nether_chain_prison","gale_cyclone_burst","jade_spring","orbit_left",6170,"Xương trắng mọc lên từ đất thành lồng, chụp mấy kẻ đứng gần. Hộ thuẫn trên người trong lồng mỏng đi như giấy dầu."],["item.hu_cot_ma_trao","Hủ Cốt Thực Nhục","Hủ Cốt Ma Trảo",4,"phap_khi","moc","cong","single","claw","vfx_claw_jade","qi_gather_hand","claw_4talon_rip","gale_cyclone_burst","jade_spring","orbit_left",1999,"Bàn tay khô của một lão ma, móng tẩm thi độc. Cào trúng chỗ nào, thịt chỗ ấy thâm đen rồi mủn ra, còn ma niệm của kẻ cào thì dày thêm một lớp."],["item.kho_moc_phung_xuan_quyet","Khô Mộc Phùng Xuân","Khô Mộc Phùng Xuân Quyết",4,"cong_phap","moc","hoi_phuc","single","lotus","vfx_jade_lotus","sanctuary_mist_rise","world_tree_spring_bloom","vitality_petal_bloom","jade_spring","zoom_punch",5672,"Bí thuật chữa thương của Đan Hà Cốc. Gỗ mục còn đâm chồi, huống hồ thân người."],["item.au_duong_linh_xa_thu","Linh Xà Triền Cốt","Âu Dương Linh Xà Thủ",4,"cong_phap","moc","khong_che","single","palm","vfx_buddha_palm","qi_gather_hand","heavenly_guillotine_drop","gale_cyclone_burst","jade_spring","sanctuary_pan",6871,"Âu Dương gia ngoài mặt lễ chùa, trong nhà thờ một vị xà thần. Thế tay này nghe nói chính ngài dạy, quấn lấy xương rồi nhả nọc vào máu."],["item.me_tung_toa_co_tran","Mê Tung Tỏa Cơ","Mê Tung Tỏa Cơ Trận",4,"cong_phap","moc","khong_che","spread","chain","vfx_bagua","pincer_swirls","nether_chain_prison","gale_cyclone_burst","jade_spring","low_uppercut",3002,"Rải mấy hạt giống trận xuống đất, dây leo mọc thành mê lộ trói chân kẻ trong trận. Ai giãy ra được thì giáp hộ thân cũng đã bị gai cào nát."],["bo.nghe_thuong_tuy_huong","Mị Ảnh Tiêu Hồn","Nghê Thường Túy Hương",4,"bo_tuyet_chieu","moc,thuy","cong","single","flute","vfx_jade_guqin","clean_flash_draw","sonic_concentric_rings","gale_cyclone_burst","jade_spring","sweep_right",3252,"Áo lụa xoay, chuông hương rung, ba lần như thế thì kẻ trúng Mị Ấn tự đem hồn dâng tới."],["item.canh_trieu_ngan_chung","Ngân Chung Cảnh Triều","Cảnh Triều Ngân Chung",4,"phap_khi","moc,hoa","thu","allies","bell","vfx_golden_bell","ground_swirl","bell_triple_toll","multi_shockwave_pulse","emerald_jade","zoom_punch",2506,"Trấn cung chi bảo, chuông bạc treo trên tháp canh vòng quan Lang Lĩnh, nhỏ lại cho vừa tay. Chuông rung, cả phe dựng khí hộ thân, chân tay nhanh hẳn."],["item.ngo_cong_cau","Ngô Công Toản Cốt","Ngô Công Câu",4,"phap_khi","moc","cong","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","heavenly_pillar_burst","jade_spring","zoom_punch",5606,"Móc câu đúc từ vỏ một con rết trăm năm, lưỡi chia trăm đốt nhỏ như chân rết. Đốt ma niệm truyền vào, móc câu quằn quại như sống lại, chui sâu vào thịt kẻ trúng."],["item.phuong_vu_tran_ky","Phượng Vũ Phong Tà","Phượng Vũ Trận Kỳ",4,"phap_khi","moc","khong_che","spread","banner","vfx_war_banner","qi_gather_hand","banner_plant_dominion","heavenly_pillar_burst","emerald_jade","sweep_right",2089,"Trấn tông chi bảo, năm lá cờ lông phượng xanh cắm thành vòng. Yêu tà trong vòng đứng không vững, vết thương cũng thôi tự lành."],["item.phe_tam_doc_chi","Phệ Tâm Chỉ","Phệ Tâm Độc Chỉ",4,"cong_phap","moc","cong","single","finger","vfx_buddha_palm","clean_flash_draw","mach_pierce_thrust","gale_cyclone_burst","jade_spring","low_uppercut",14494,"Dồn độc vào đầu ngón tay, điểm trúng huyệt nào thì độc theo huyệt ấy chạy thẳng về tim. Mỗi lần ra chỉ, chút độc khí cũng ngấm ngược vào lòng kẻ ra tay."],["item.sinh_co_phu","Sinh Cơ Phù","Sinh Cơ Phù",4,"phu_luc","moc","hoi_phuc","single","talisman","vfx_talisman_jade","ground_swirl","talisman_cage_detonate","sanctuary_wave_pulse","jade_spring","zoom_punch",7191,"Mực mài từ lõi cây cổ thụ, để lâu giấy mọc rêu xanh. Đốt đi thì mầm xanh bò lên vết thương, khép miệng rồi còn dưỡng thêm vài lượt."],["item.bach_thao_duoc_su","Sừ Căn Dẫn Độc","Bách Thảo Dược Sừ",4,"phap_khi","moc","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","heavenly_pillar_burst","emerald_jade","zoom_punch",122759,"Cây cuốc thuốc cán trúc đen bóng của chủ vườn, lưỡi đồng mòn vẹt vì đào rễ trăm năm. Bổ xuống là độc trong người cầm theo lưỡi cuốc chuyển sang kẻ bị bổ."],["item.tam_hoi_chung_kiem","Tam Hồi Chung Kiếm","Tam Hồi Chung Kiếm",4,"cong_phap","moc","cong","single","sword","vfx_sword_jade","sky_vortex_open","overhead_cleave_arc","gale_cyclone_burst","jade_spring","sanctuary_pan",35082,"Kiếm học theo ba hồi chuông báo thú triều, hồi đầu đánh dấu, hồi sau mới chém thật. Kiếm sau rơi đúng chỗ kiếm trước thì vang như chuông vỡ."],["item.thanh_moc_thuan","Thanh Mộc Hộ Thân","Thanh Mộc Thuẫn",4,"phap_khi","moc","thu","single","xuanwu","vfx_xuanwu_shield","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","jade_spring","zoom_punch",1245,"Thuẫn tròn gọt từ lõi cây nghìn năm, mặt còn vân xoáy như vân tay. Để chỗ ẩm thì mép thuẫn tự mọc rễ tơ, vết chém trên mặt gỗ qua đêm là liền."],["item.thanh_nguyet_toa","Thanh Nguyệt Xuyên Toa","Thanh Nguyệt Toa",4,"phap_khi","moc","cong","single","moon_sun","vfx_frost_moon","qi_gather_hand","mirror_refraction_prism","multi_shockwave_pulse","jade_spring","zoom_punch",8995,"Thoi dệt bằng gỗ thiết mộc, đầu bịt đồng xanh. Phóng ra như thoi đưa qua khung cửi, xuyên thuẫn rồi kéo theo một dải máu."],["item.thuy_hac_kinh_khong","Thúy Hạc Kinh Không","Thúy Hạc Kinh Không",4,"cong_phap","moc","khong_che","all","flute","vfx_jade_guqin","clean_flash_draw","sonic_concentric_rings","multi_shockwave_pulse","emerald_jade","high_dive",78,"Một tiếng hạc kêu xé trời từ đầu ngón tay gảy dây. Cả bãi địch nghe thấy đều khựng lại, tay cầm kiếm quên cả vung."],["item.cuu_tiet_truc_tien","Trúc Ảnh Loạn Tiên","Cửu Tiết Trúc Tiên",4,"phap_khi","moc","cong","single","whip","vfx_jade_dragon","rear_shadow_swirl","whip_lash_figure8","heavenly_pillar_burst","venom_jade","sweep_right",92736,"Roi trúc tím chín đốt, chặt trong rừng thiêng sau một miếu thần Viêm Quốc. Quất một roi thành chín bóng roi, vết roi tím bầm vì độc trúc ngấm vào thịt."],["item.tuyet_lac_mai_kiem","Tuyết Lạc Mai Kiếm","Tuyết Lạc Mai Kiếm",4,"cong_phap","moc","cong","spread","sword","vfx_sword_jade","sky_vortex_open","rain_of_hundred_lances","gale_cyclone_burst","emerald_jade","sweep_right",1557,"Kiếm rung một cái, cánh mai lẫn hạt tuyết bay xuống mấy kẻ trước mặt. Người múa kiếm theo gió lướt sang chỗ khác trước khi tuyết chạm đất."],["item.van_thu_te_minh","Vạn Thú Tề Minh","Vạn Thú Tề Minh",4,"cong_phap","moc","cong","single","finger","vfx_buddha_palm","pincer_swirls","mach_pierce_thrust","heavenly_pillar_burst","emerald_jade","orbit_left",126917,"Chủ ra đòn trước, bầy thú nghe hiệu cùng lao vào một chỗ. Không có con nào bên mình thì chỉ là một đòn thường."],["item.doan_truong_chi_phap","Đoạn Trường Chỉ","Đoạn Trường Chỉ Pháp",4,"cong_phap","moc","cong","single","finger","vfx_buddha_palm","clean_flash_draw","mach_pierce_thrust","gale_cyclone_burst","jade_spring","sanctuary_pan",1380,"Dược sư nếm đủ cỏ độc mới dám chép phép này. Lấy tinh của cỏ đoạn trường nén ở đầu ngón tay, điểm trúng thì ruột gan kẻ địch quặn từng cơn."],["item.doan_truong_phu","Đoạn Trường Phù","Đoạn Trường Phù",4,"phu_luc","moc","cong","single","talisman","vfx_talisman_jade","halo_behind_3d","talisman_cage_detonate","gale_cyclone_burst","venom_jade","orbit_left",8580,"Mực mài với túi độc rết yêu, vẽ xong tờ phù tự cong lại như lá héo. Kích phát thành một sợi dây leo đen quất vào bụng, độc ngấm tới ruột gan."],["item.tuy_huong_phong_linh","Hương Phong Túy Cốt","Túy Hương Phong Linh",4,"phap_khi","phong","khong_che","spread","bell","vfx_golden_bell","qi_gather_hand","bell_triple_toll","multi_shockwave_pulse","celestial_steel","zoom_punch",7136,"Chuông gió đồng treo một túi hương nhỏ, lắc lên là mùi hương theo gió tràn khắp trận. Kẻ hít phải mềm cả xương, đứng còn không vững."],["item.hap_phong_ho","Hấp Phong Nhiếp Linh","Hấp Phong Hồ",4,"phap_khi","phong","cong","spread","xuanwu","vfx_xuanwu_shield","pincer_swirls","aegis_hex_fortress","multi_shockwave_pulse","emerald_jade","zoom_punch",6035,"Hồ lô mở nắp là hút gió ào ào, kéo theo hai lớp phép hộ thân của mọi kẻ đứng gần. Hút xong phải đợi gió trong bụng hồ lô lắng lại mới dùng tiếp."],["item.hoi_phong_chuong","Hồi Phong Liên Chưởng","Hồi Phong Chưởng",4,"cong_phap","phong","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","cross_shui_mo_slash","celestial_steel","sweep_right",7600,"Chưởng pháp đánh theo gió xoáy, chưởng trước chưa thu chưởng sau đã tới. Gió quẩn quanh tay, các thế khác cũng ra nhanh theo."],["item.phieu_nhu_bo","Liễu Nhứ Tùy Phong","Phiêu Nhứ Bộ",4,"cong_phap","phong","thu","single","nether","vfx_nether_portal","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","jade_spring","sweep_right",1766,"Thân pháp nhẹ như tơ liễu bay, lách người một cái là rũ sạch độc khí, lửa tàn vướng trên áo. Bước ra khỏi đó, chân còn nhanh thêm một nhịp."],["bo.hoi_phong_tu_anh","Phong Hành Vô Tích","Hồi Phong Tụ Ảnh",4,"bo_tuyet_chieu","phong","thu","single","palm","vfx_buddha_palm","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","emerald_jade","sanctuary_pan",788,"Gió cuốn quanh thân, chưởng theo gió về, cả phe theo đó mà nhanh chân."],["item.toan_phong_phu","Toàn Phong Phù","Toàn Phong Phù",4,"phu_luc","phong","cong","single","talisman","vfx_talisman_jade","starlight_gather","talisman_cage_detonate","cross_shui_mo_slash","jade_spring","high_dive",1714,"Bột phong linh châu rắc vào nét mực, giấy để trên bàn cứ xoay tròn. Kích phát thành một cột lốc, cuốn đối thủ lên rồi quật xuống."],["item.phi_diep_thu","Vạn Diệp Phi Đao","Phi Diệp Thủ",4,"cong_phap","phong,moc","cong","spread","palm","vfx_buddha_palm","qi_gather_hand","heavenly_guillotine_drop","cross_shui_mo_slash","jade_spring","low_uppercut",128677,"Mượn gió thổi lá cây sắc như dao bay khắp trận. Mỗi chiếc lá nhẹ tênh, nhưng vết cứa rỉ máu mãi không cầm."],["item.quy_phong_quyet","Âm Phong Quyển Hồn","Quỷ Phong Quyết",4,"cong_phap","phong","khong_che","spread","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","gale_cyclone_burst","jade_spring","sweep_right",8246,"Gió âm cuốn từ dưới đất lên, mang theo tiếng rên của hồn oan, kẻ đứng gần đều khựng lại. Ma niệm càng đầy, gió càng in sâu dấu hồn."],["item.da_hanh_quyet","Bách Quỷ Dạ Hành","Dạ Hành Quyết",4,"cong_phap","tho","hoi_phuc","allies","nether","vfx_nether_portal","silk_updraft","world_tree_spring_bloom","vitality_petal_bloom","amber_mountain","zoom_punch",128717,"Gõ mõ gọi âm khí dưới đất lên nâng bước cho cả phe mình, như đoàn quỷ đi đêm. Ai được nâng thì nhẹ người hẳn, còn kẻ gõ mõ thấy ma niệm dâng lên."],["item.phuc_thu_an_quyet","Bách Thú Triều Bái","Phục Thú Ấn Quyết",4,"cong_phap","tho","thu","single","seal","vfx_mountain_seal","qi_gather_hand","aegis_hex_fortress","sanctuary_wave_pulse","amber_mountain","sweep_right",127999,"Ấn quyết của người nuôi yêu thú, ấn xuống đất là mùi núi rừng lan ra. Thú dữ cụp tai trước chủ, rồi cả bầy cùng hăng lên."],["item.gia_cat_bat_tran_ban","Bát Môn Kim Tỏa","Gia Cát Bát Trận Bàn",4,"phap_khi","tho","khong_che","spread","chain","vfx_bagua","rear_shadow_swirl","nether_chain_prison","nether_abyss_eruption","imperial_gold","high_dive",86612,"Gia Cát gia dựng trận giữ Hoàng Dương Cảng ba đời, bàn này là trận đồ thu nhỏ. Tám cửa xoay một vòng, kẻ trong trận đi không ra, hộ thuẫn cũng bị cửa Thương xé rách."],["item.bich_truc_phan_chan","Bích Trúc Phản Chấn","Bích Trúc Phản Chấn",4,"cong_phap","tho","thu","single","cauldron","vfx_bronze_cauldron","qi_gather_hand","cauldron_refine_cage","multi_shockwave_pulse","amber_mountain","zoom_punch",5611,"Trúc gió quật cong sát đất rồi bật thẳng lên. Người luyện chịu đòn như trúc, đòn qua là bật dậy nhanh hơn trước."],["item.chan_dia_quyet","Chấn Địa Liệt Văn","Chấn Địa Quyết",4,"cong_phap","tho","cong","spread","seal","vfx_mountain_seal","clean_flash_draw","heavenly_guillotine_drop","multi_shockwave_pulse","imperial_gold","orbit_left",1643,"Quyết của tiêu sư giữ xe hàng, dậm chân một cái là đất quanh xe nứt thành vệt, kẻ vây quanh đứng không vững. Đứng sau lớp thuẫn mà dậm thì đất rung càng mạnh."],["item.hoang_phu_tran_quoc_dinh","Cửu Đỉnh Áp Thế","Hoàng Phủ Trấn Quốc Đỉnh",4,"phap_khi","tho","cong","all","cauldron","vfx_bronze_cauldron","qi_gather_hand","cauldron_refine_cage","pyro_detonation","imperial_gold","zoom_punch",95654,"Đỉnh đồng đúc theo mẫu đỉnh tế Ngũ Tổ, Hoàng Phủ gia chủ tế ở Liên Phủ đã chín đời. Đỉnh đè xuống, cả trận như gánh thêm một quả núi, giáp trụ rạn khắp lượt."],["item.hac_van_toa_xa_lien","Hắc Vân Tỏa Xà","Hắc Vân Tỏa Xà Liên",4,"phap_khi","tho","cong","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","nether_abyss_eruption","antique_bronze","high_dive",249,"Trấn phái chi bảo, xích đen tẩm thuốc làm rắn lạnh mình mà lả đi. Người ngoài nói phái dùng nó bắt Xà tộc trong miếu đem bán, phái không cãi."],["bo.vu_van_thiet_ky","Hổ Phù Điểm Binh","Vũ Văn Thiết Kỵ",4,"bo_tuyet_chieu","tho,kim","cong","spread","talisman","vfx_talisman_gold","qi_gather_hand","talisman_cage_detonate","multi_shockwave_pulse","imperial_gold","sweep_right",4030,"Thương trong tay, hổ phù bên hông, ba mũi thương qua thì trăm kỵ Hạc Quan xông theo."],["item.khai_son_chuy","Khai Sơn Trọng Kích","Khai Sơn Chùy",4,"phap_khi","tho","cong","single","hammer","vfx_mountain_seal","storm_clouds_thunder","hammer_thunder_smash","multi_shockwave_pulse","antique_bronze","sweep_right",3984,"Chùy sắt đen nặng ba trăm cân, cán quấn da trâu. Người không luyện thể nhấc lên đã gãy tay, thể tu vung lên thì đá núi vỡ vụn."],["item.hau_tho_kim_cang_an","Kim Cang Hộ Thể","Hậu Thổ Kim Cang Ấn",4,"phap_khi","tho,kim","thu","single","seal","vfx_mountain_seal","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","amber_mountain","low_uppercut",6011,"Ấn đá bọc vàng, đất dày nuôi kim cứng. Giơ lên thì một vòng sáng vàng đất bao quanh thân."],["item.liet_dia_quyen","Liệt Địa Nhất Quyền","Liệt Địa Quyền",4,"cong_phap","tho","cong","single","fist","vfx_titan_fist","clean_flash_draw","titan_fist_barrage","heavenly_pillar_burst","amber_mountain","high_dive",14151,"Quyền pháp thể tu Huyền Vũ Môn để lọt ra ngoài. Một quyền nện xuống, đất nứt ba trượng, khí lực còn dồn lại trong nắm tay."],["item.thien_long_duoc_dinh","Long Đỉnh Đoạn Sinh","Thiên Long Dược Đỉnh",4,"phap_khi","tho","cong","spread","cauldron","vfx_bronze_cauldron","ground_swirl","cauldron_refine_cage","heavenly_pillar_burst","amber_mountain","zoom_punch",8397,"Đỉnh đồng ba chân khắc rồng cuộn, hất ra một làn khói thuốc đắng. Ai hít phải thì đan uống vào như nước lã, vết thương không liền."],["bo.ha_hau_lac_dao","Lạc Đao Phản Trảm","Hạ Hầu Lạc Đao",4,"bo_tuyet_chieu","tho,kim","cong","single","saber","vfx_saber_dragon","ground_swirl","overhead_cleave_arc","heavenly_pillar_burst","antique_bronze","zoom_punch",4489,"Chân giữ đất, tay bổ đao; bốn nhát chém ngang qua thì một nhát dồn sức bổ thẳng, máu chảy không ngừng."],["item.bach_mai_khon_tran_ban","Mai Hoa Khốn Trận","Bạch Mai Khốn Trận Bàn",4,"phap_khi","tho","khong_che","single","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","cross_shui_mo_slash","imperial_gold","sweep_right",3687,"Trận bàn đá xanh khắc năm cánh mai, đặt xuống là đất quanh địch trồi lên năm cột đá. Kẻ bị nhốt hai hiệp, thuẫn hộ thân cũng bị cột đá nghiền mỏng."],["item.nham_bich_phu","Nham Bích Phù","Nham Bích Phù",4,"phu_luc","tho","thu","single","talisman","vfx_talisman_gold","sanctuary_mist_rise","talisman_cage_detonate","sanctuary_wave_pulse","amber_mountain","orbit_left",1644,"Vẽ trên nền bột linh văn thạch, tờ phù nặng như phiến đá mỏng. Đốt lên thì một vách đá xám dựng quanh người, đứng được hai lượt."],["item.phan_nhac_kiem_quyet","Phân Nhạc Trảm","Phân Nhạc Kiếm Quyết",4,"cong_phap","tho","cong","spread","sword","vfx_sword","clean_flash_draw","overhead_cleave_arc","multi_shockwave_pulse","imperial_gold","high_dive",7275,"Kiếm quyết của kiếm tu ẩn ở núi đá, tương truyền tổ sư một kiếm chẻ đôi ngọn đồi. Kiếm khí nặng như đá lở, kẻ đứng sát bên cũng bị cuốn vào."],["item.phuc_ma_kim_cuong_quyen","Phục Ma Kim Cương","Phục Ma Kim Cương Quyền",4,"cong_phap","tho","cong","single","fist","vfx_titan_fist","ground_swirl","titan_fist_barrage","tectonic_shatter","antique_bronze","sanctuary_pan",4229,"Quyền nặng nhất của võ tăng giữ cổng chùa, đánh ra thì da phát ánh đồng. Đứng sau quyền này, đòn chết người cũng chỉ làm sư ngã quỵ một gối."],["item.duong_thi_quan","Quan Sơn Áp Đỉnh","Dưỡng Thi Quan",4,"phap_khi","tho","cong","single","coffin","vfx_ice_crystal","ground_swirl","glacier_tomb_encase","cross_shui_mo_slash","antique_bronze","sanctuary_pan",1469,"Quan tài gỗ âm trầm thu nhỏ bằng bàn tay, ném ra hóa lớn như núi đè xuống. Xác nằm trong đó lâu ngày, khí âm thấm cả vào gỗ."],["item.hac_sat_thi_giap","Thi Giáp Hộ Thân","Hắc Sát Thi Giáp",4,"cong_phap","tho","thu","single","xuanwu","vfx_aegis_gold","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","amber_mountain","sanctuary_pan",7447,"Gọi thi khí đen kết thành giáp phủ ngoài da, đao chém vào kêu như gõ ván quan tài. Ma niệm sắp tràn thì thi khí tràn sang cả xác luyện quanh mình, vết thương chúng khép lại."],["item.thiet_khoi_thu_quan","Thiết Khôi Thủ Quan","Thiết Khôi Thủ Quan",4,"cong_phap","tho","hoi_phuc","single","coffin","vfx_ice_crystal","starlight_gather","world_tree_spring_bloom","vitality_petal_bloom","antique_bronze","high_dive",6894,"Đệ tử Bách Đạo Môn giữ cửa ải bằng khôi sắt, người đứng sau khôi đứng trước. Khôi đỡ đòn thay chủ, chủ đứng vững như tường quan."],["item.ha_hau_thu_tho_quyet","Thủ Thổ Bất Di","Hạ Hầu Thủ Thổ Quyết",4,"cong_phap","tho","thu","single","palm","vfx_buddha_palm","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","amber_mountain","high_dive",2145,"Bắc Minh hay Lương làm chủ, Hạ Hầu gia vẫn ở Lạc Đao Thành. Thế thủ này là nếp nhà ấy, đứng trên đất mình thì đánh tới gãy xương cũng chưa ngã."],["item.tien_phach_tran_hon_phu","Tiên Phách Trấn Hồn","Tiên Phách Trấn Hồn Phù",4,"cong_phap","tho","cong","single","talisman","vfx_talisman_gold","ground_swirl","talisman_cage_detonate","multi_shockwave_pulse","amber_mountain","high_dive",5269,"Phù vàng viết bằng chu sa trộn đất mộ tổ sư, dán lên người là đè hồn xuống. Dán lá thứ hai đè lên lá trước, hồn kẻ đó chấn động như bị đá đè."],["item.tran_ai_kiem_tran","Trấn Ải Kiếm Vũ","Trấn Ải Kiếm Trận",4,"cong_phap","tho","cong","all","sword","vfx_sword","ground_swirl","ref_sword_convergence","tectonic_shatter","imperial_gold","zoom_punch",5333,"Kiếm trận đệ tử Bách Long Môn luyện trên tường ải, mỗi người một mũi mà đâm xuống như mưa đá. Thú triều leo tường, lớp da đầu tiên rách ở đây."],["item.tu_cot_thuc_giap_cong","Tử Cốt Thực Giáp","Tử Cốt Thực Giáp Công",4,"cong_phap","tho,kim","cong","single","xuanwu","vfx_aegis_gold","ground_swirl","aegis_hex_fortress","tectonic_shatter","imperial_gold","zoom_punch",441,"Độc luyện từ xương tím trong mỏ cũ, ngấm vào đâu thì giáp ở đó mủn như gỗ mục. Đệ tử Tử Cốt Độc Giáo đánh nhau không né, cứ áp sát mà bôi."],["item.u_chung_khu_thi_lenh","U Chung Khu Thi","U Chung Khu Thi Lệnh",4,"cong_phap","tho","cong","single","seal","vfx_mountain_seal","ground_swirl","heavenly_guillotine_drop","heavenly_pillar_burst","imperial_gold","sweep_right",5665,"Chủ gõ chiếc chuông sắt rỉ đánh trước một đòn, đám thi nghe tiếng cùng vồ vào một người. Kẻ bị cắn thì thịt thâm đen, thuốc gì cũng không liền."],["bo.gia_cat_bat_mon","Vũ Phiến Chuyển Môn","Gia Cát Bát Môn",4,"bo_tuyet_chieu","tho,phong","khong_che","spread","fan","vfx_ice_lotus","earth_fissure_charge","fan_crescent_tempest","cross_shui_mo_slash","amber_mountain","sweep_right",85036,"Quạt lông phẩy một cái, tám cửa trận xoay theo, kẻ trong trận lại lạc đường lần nữa."],["item.quy_xa_trien_thu","Xà Triền Quy Khóa","Quy Xà Triền Thủ",4,"cong_phap","tho,thuy","khong_che","single","palm","vfx_buddha_palm","clean_flash_draw","heavenly_guillotine_drop","multi_shockwave_pulse","antique_bronze","sanctuary_pan",6971,"Cầm nã thủ theo dáng Huyền Vũ, tay như rắn quấn, thân như rùa đè. Kẻ bị khóa không cựa được, giáp cũng bị ép cho nứt."],["item.thuong_quan_xa_tac_an","Xã Tắc Hộ Dân","Thượng Quan Xã Tắc Ấn",4,"phap_khi","tho","thu","allies","seal","vfx_mountain_seal","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","amber_mountain","orbit_left",2305,"Ấn đá đóng lên khế ruộng và sớ miếu khắp Viêm Thành, Thượng Quan gia giữ đã mười đời. Giơ ấn lên, người dưới bóng ấn được che chở, tà khí vướng trên thân cũng tan."],["item.xich_huyet_thuan","Xích Huyết Thuẫn","Xích Huyết Thuẫn",4,"phap_khi","tho","thu","single","xuanwu","vfx_aegis_gold","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","imperial_gold","sanctuary_pan",7948,"Tấm khiên đồng mỏng, rót huyết nguyên vào thì máu đông lại phủ kín mặt khiên. Huyết nguyên càng nhiều, lớp máu càng dày."],["item.hau_tho_duoc_dinh","Đỉnh Hương Tịnh Uế","Hậu Thổ Dược Đỉnh",4,"phap_khi","tho","hoi_phuc","allies","cauldron","vfx_cauldron_jade","ground_swirl","cauldron_refine_cage","vitality_petal_bloom","amber_mountain","high_dive",8031,"Đỉnh thuốc ba chân bằng đất nung, đặt xuống là khói thuốc tỏa một vòng. Phe mình hít vào thì vết thương liền dần, độc cũ theo mồ hôi ra một vết."],["item.bich_ba_linh_tan","Bích Ba Tráo","Bích Ba Linh Tán",4,"phap_khi","thuy","thu","allies","fan","vfx_ice_lotus","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","glacial_crystal","orbit_left",36994,"Ô lụa xanh thợ Thịnh Quốc dệt để dâng miếu Hải thần. Bung ô ra, một màn nước xoay tròn quanh thân."],["item.bich_lien_ho_phap","Bích Liên Hộ Pháp","Bích Liên Hộ Pháp",4,"cong_phap","thuy","thu","allies","needle","vfx_sword","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","glacial_crystal","sweep_right",2781,"Một đóa sen xanh nở dưới chân, cánh sen khép lại che cả đồng hành. Nước trong lòng sen rửa trôi một thứ độc khí trên người họ."],["item.ngoc_lo_binh","Cam Lộ Sái Thân","Ngọc Lộ Bình",4,"phap_khi","thuy","hoi_phuc","single","gourd","vfx_cauldron_jade","sanctuary_mist_rise","world_tree_spring_bloom","vitality_petal_bloom","abyssal_sapphire","zoom_punch",5100,"Bình ngọc cổ dài, đêm nào đặt ngoài sân cũng tự đầy sương. Vẩy lên vết thương, sương thấm vào thì thịt liền miệng."],["item.huyet_co_bi_kinh","Cổ Nhập Huyết Mạch","Huyết Cổ Bí Kinh",4,"cong_phap","thuy","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","tidal_vortex_crash","azure_pearl","zoom_punch",2367,"Nuôi cổ trùng bằng máu chính mình, đến lúc ra đòn thì đốt ma niệm thả cổ theo vết thương chui vào. Cổ gặm mạch máu từ bên trong, máu rỉ ra mang màu tím."],["item.cuu_mai_ho_son_ky","Cửu Mai Hộ Sơn","Cửu Mai Hộ Sơn Kỳ",4,"phap_khi","thuy,tho","thu","allies","banner","vfx_war_banner","sanctuary_mist_rise","aegis_hex_fortress","sanctuary_wave_pulse","abyssal_sapphire","sanctuary_pan",95488,"Chín lá cờ thêu hoa mai cắm xuống đất, nước ngầm dâng lên thành vòng quanh đồng đội. Vòng nước giữ ba hiệp, đỡ đòn rồi lại khép."],["item.giao_huyet_doc_trao","Giao Huyết Độc Trảo","Giao Huyết Độc Trảo",4,"cong_phap","thuy","cong","single","claw","vfx_demon_claw","pincer_swirls","claw_4talon_rip","tidal_vortex_crash","abyssal_sapphire","low_uppercut",15930,"Móng tay tẩm máu giao long luyện từ yêu tộc Hàn Giao Lĩnh, cào một vệt là máu tuôn. Độc đã ngấm sẵn trong người địch theo vết cào bục ra một lượt."],["item.han_chung_trao","Hàn Chung Tráo","Hàn Chung Tráo",4,"cong_phap","thuy","thu","single","bell","vfx_golden_bell","ground_swirl","bell_triple_toll","sanctuary_wave_pulse","azure_pearl","high_dive",1046,"Khí lạnh bọc quanh thân thành một chiếc chuông úp. Tiêu sư sơn trang nhờ nó mà đỡ một đao chết người, ngã xuống rồi vẫn còn thở."],["item.bac_minh_han_thuong","Hàn Triều Thứ","Bắc Minh Hàn Thương",4,"phap_khi","thuy,bang","cong","single","spear","vfx_spear_ice","qi_gather_hand","mach_pierce_thrust","tidal_vortex_crash","glacial_crystal","zoom_punch",8911,"Mũi thương đẽo từ băng nghìn năm dưới đáy biển Bắc Minh, không bao giờ tan. Đâm trúng đâu, máu đông lại trên mũi thương."],["item.hai_ngan_tran_phu","Hải Ngạn Trấn Triều","Hải Ngạn Trấn Phù",4,"phap_khi","thuy","khong_che","single","talisman","vfx_talisman_ice","silk_updraft","talisman_cage_detonate","gale_cyclone_burst","azure_pearl","sanctuary_pan",5723,"Trấn các chi bảo, phù vẽ để dán lên đá ngầm chặn yêu thú lên bờ. Dán lên người thì đứng cứng như cọc, thuẫn hộ thân rã như sóng vỡ, hơi biển lạnh thấm vào gân."],["item.kim_dao_doat_am","Kim Đạo Đoạt Âm","Kim Đạo Đoạt Âm",4,"cong_phap","thuy","cong","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","frost_crystal_shatter","abyssal_sapphire","orbit_left",114,"Khúc của Kim Đạo Âm Tông chỉ có một luật, nghe sai một nhịp là bị phạt. Tiếng đàn lạnh cuốn mất khí thế trên người kẻ nghe, như quan dưới kinh kỳ thu thuế."],["item.thuy_kinh_tran_ban","Kính Hoa Thủy Nguyệt","Thủy Kính Trận Bàn",4,"phap_khi","thuy","khong_che","single","mirror","vfx_bagua","sky_vortex_open","mirror_refraction_prism","multi_shockwave_pulse","azure_pearl","orbit_left",1687,"Trận bàn mặt ngọc trong như nước hồ thu. Kẻ địch nhìn vào thấy bóng mình đứng ngược, ngẩn người một nhịp, thuẫn trên thân tan theo bóng."],["item.mong_ti_khoi_tuyen","Mộng Ti Triền Phách","Mộng Ti Khôi Tuyến",4,"phap_khi","thuy","khong_che","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","multi_shockwave_pulse","abyssal_sapphire","high_dive",4118,"Trấn cung chi bảo, cuộn tơ bạc mảnh như sợi tóc. Khôi giăng tơ quanh địch, kẻ trúng đứng ngẩn như người mộng du."],["item.nghe_thuong_mi_vu","Nghê Thường Vũ","Nghê Thường Mị Vũ",4,"cong_phap","thuy","khong_che","spread","guqin","vfx_jade_guqin","qi_gather_hand","sonic_concentric_rings","tidal_vortex_crash","azure_pearl","zoom_punch",325,"Vũ khúc xoay áo lụa bảy màu, cả đám người xem đứng ngây như tượng. Muốn múa trọn khúc phải đốt bớt lửa trong lòng mà đổi lấy."],["item.nghich_trieu_quyen","Nghịch Triều Nhất Kích","Nghịch Triều Quyền",4,"cong_phap","thuy","cong","single","fist","vfx_fist_thunder","earth_fissure_charge","titan_fist_barrage","multi_shockwave_pulse","abyssal_sapphire","sweep_right",17216,"Quyền luyện để đánh ngược vào thú triều, xông lên trước khi bầy thú kịp dồn. Một quyền nứt giáp, chân đã bước sang con kế."],["item.ngung_huyet_thuat","Ngưng Huyết","Ngưng Huyết Thuật",4,"cong_phap","thuy","khong_che","single","nether","vfx_blood_moon","pincer_swirls","nether_chain_prison","gale_cyclone_burst","abyssal_sapphire","low_uppercut",630,"Giữ máu trong người địch đứng lại, chân tay cứng đờ. Vết thương đang rỉ không khép được, chảy thêm một lượt nữa."],["item.thanh_ngoc_tinh_phu","Thanh Ngọc Tịnh Thân","Thanh Ngọc Tịnh Phù",4,"cong_phap","thuy","hoi_phuc","allies","talisman","vfx_talisman_ice","starlight_gather","talisman_cage_detonate","vitality_petal_bloom","azure_pearl","zoom_punch",7014,"Phù nước trong vẽ cho người bị trúng tà ở các miếu quanh Trúc Đô. Rắc ra cả phe, độc khí tan đi một lớp, vết thương mát lại."],["item.thi_vuong_hieu_lenh","Thi Vương Hiệu Lệnh","Thi Vương Hiệu Lệnh",4,"cong_phap","thuy","cong","single","seal","vfx_mountain_seal","ground_swirl","heavenly_guillotine_drop","gale_cyclone_burst","abyssal_sapphire","high_dive",6517,"Chủ ra đòn trước, cả đàn xác lao theo cùng một chỗ. Lệnh này hao thần, một trận không hô được nhiều lần."],["item.thuong_lang_phu","Thương Lãng Phù","Thương Lãng Phù",4,"phu_luc","thuy","cong","single","talisman","vfx_talisman_ice","qi_gather_hand","talisman_cage_detonate","frost_crystal_shatter","azure_pearl","orbit_left",6246,"Mực mài từ thủy linh châu, giấy cầm lên nghe óc ách như túi nước. Kích phát thì một con sóng bạc đập ngang, người trúng ngã nhào như bị đá tảng va."],["item.thien_ha_kiem","Tinh Hà Lạc Kiếm","Thiên Hà Kiếm",4,"phap_khi","thuy","cong","spread","sword","vfx_sword","halo_behind_3d","seven_star_pin_volley","multi_shockwave_pulse","azure_pearl","sweep_right",590,"Kiếm mẫu của sơn trang, khách buôn trả nghìn linh thạch cũng không mua được, chỉ đệ tử thân truyền mới đeo. Thân kiếm ánh đỏ như ráng chiều in trên mặt nước cảng."],["item.tien_dan_ho_menh_quyet","Tiên Đan Hộ Mệnh","Tiên Đan Hộ Mệnh Quyết",4,"cong_phap","thuy","hoi_phuc","single","lotus","vfx_jade_lotus","silk_updraft","world_tree_spring_bloom","sanctuary_wave_pulse","abyssal_sapphire","low_uppercut",5433,"Dẫn dược lực tích trong thân bùng ra một lượt, máu ngừng chảy, xương cứng lại. Lính Bắc cương gọi đó là viên đan nuốt từ mười năm trước."],["item.vinh_trieu_kiem","Triều Thoái Kiếm Hồi","Vĩnh Triều Kiếm",4,"phap_khi","thuy","cong","single","sword","vfx_sword","sky_vortex_open","horizontal_reap_sweep","frost_crystal_shatter","abyssal_sapphire","low_uppercut",6767,"Trấn phái chi bảo, kiếm đúc từ mỏ neo thuyền buôn đắm ngoài bờ. Kiếm đi như triều lên, rạch máu; kiếm về như triều rút, vết cũ toác cả ra."],["item.tuyet_dao_phong_son_tran","Tuyết Đạo Phong Sơn","Tuyết Đạo Phong Sơn Trận",4,"cong_phap","thuy","khong_che","all","seal","vfx_mountain_seal","ground_swirl","heavenly_guillotine_drop","frost_crystal_shatter","glacial_crystal","orbit_left",3049,"Tuyết rơi dày một lượt phủ kín cả trận, đường núi biến mất. Kẻ địch bước hụt, lạnh thấm vào khớp, giơ tay cũng chậm."],["bo.chi_thuy_xich_tuoc","Tước Hỏa Phá Ấn","Chỉ Thủy Xích Tước",4,"bo_tuyet_chieu","thuy,kim","cong","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","tidal_vortex_crash","azure_pearl","sweep_right",6861,"Lòng lặng như nước mới vẽ phù cho đều tay; ba lá phù qua đi, chim lửa bay tới đúng chỗ ấn nước còn dính."],["item.toa_long_thu","Tỏa Long Cầm Nã","Tỏa Long Thủ",4,"cong_phap","thuy","khong_che","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","tidal_vortex_crash","abyssal_sapphire","sanctuary_pan",4432,"Cầm nã thủ của người bắt giao long dưới biển, tay mềm như nước mà siết như xích. Nắm được cổ tay thì đừng mong rút ra."],["item.tu_huyen_me_tran","Tử Huyễn Mê Trận","Tử Huyễn Mê Trận",4,"cong_phap","thuy","khong_che","spread","finger","vfx_frost_moon","qi_gather_hand","mach_pierce_thrust","gale_cyclone_burst","abyssal_sapphire","sweep_right",8209,"Sương tím từ trận cuộn lên, mấy kẻ đứng gần thấy đường đi xoay vòng. Trận không giết người, chỉ cho kẻ lạc đi tới khi lạnh run mà bỏ."],["item.van_dao_thu_doat","Vạn Đạo Thú Đoạt","Vạn Đạo Thú Đoạt",4,"cong_phap","thuy","cong","single","dragon","vfx_water_dragon","silk_updraft","dragon_3d_coil_plunge","gale_cyclone_burst","abyssal_sapphire","zoom_punch",126956,"Bầy thú cùng vồ một kẻ, ngoạm đi cả phúc khí trên người nó mang về cho chủ. Người Vạn Đạo Ngự Thú Phái dạy thú tha mồi, tha luôn cả cái không phải thịt."],["item.xuan_thu_but","Xuân Thu Hộ Bút","Xuân Thu Bút",4,"phap_khi","thuy","thu","weakest","brush","vfx_talisman_crimson","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","azure_pearl","orbit_left",1043,"Cây bút lông chép sử, một chữ khen một chữ chê đều có sức nặng. Khoanh một nét quanh người yếu nhất phe mình, nét mực hóa thành thuẫn, lòng người ấy cũng vững hơn."],["item.am_binh_phu","Âm Binh Phù","Âm Binh Phù",4,"phu_luc","thuy","cong","single","talisman","vfx_talisman_ice","silk_updraft","talisman_cage_detonate","frost_crystal_shatter","glacial_crystal","zoom_punch",4518,"Cốt phù là một thẻ lệnh của đạo quân chết trận. Đốt phù thì nghe tiếng giáp sắt bước đều, một hàng giáo bóng mờ đâm tới rồi tan."],["item.tinh_ta_dan_kiem","Đan Kiếm Tịnh Tà","Tịnh Tà Đan Kiếm",4,"phap_khi","thuy","cong","single","sword","vfx_sword","qi_gather_hand","overhead_cleave_arc","frost_crystal_shatter","abyssal_sapphire","sweep_right",6181,"Trấn phái chi bảo, dao thái thuốc dài như kiếm, lưỡi ngâm nước thuốc trừ tà. Chém vào yêu tà thì vết thương không lành, tà khí dính trên tay người cầm cũng rửa sạch."],["item.huyet_trao_cong","Huyết Trảo Phá Mạch","Huyết Trảo Công",4,"cong_phap","vo_sac","cong","single","claw","vfx_demon_claw","ground_swirl","claw_4talon_rip","multi_shockwave_pulse","celestial_steel","high_dive",5021,"Trảo công ma tu viết bằng máu lên lụa trắng. Năm ngón cào qua, máu theo năm đường mà chảy không dứt, mùi máu cũng theo đó ngấm vào lòng người ra trảo."],["item.hoa_huyet_dai_phap","Hóa Huyết Phệ Nguyên","Hóa Huyết Đại Pháp",4,"cong_phap","vo_sac","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","imperial_gold","zoom_punch",127,"Đốt máu mình làm lưỡi đao, chạm vào là máu đối phương cũng tan theo. Mỗi chiêu phải đốt ma niệm làm củi. Người luyện lâu năm da tái như giấy, ít ai sống thọ."],["item.ma_ho_doat_huyet_trao","Ma Hổ Đoạt Huyết","Ma Hổ Đoạt Huyết Trảo",4,"cong_phap","vo_sac","cong","single","claw","vfx_demon_claw","pincer_swirls","claw_4talon_rip","cross_shui_mo_slash","celestial_steel","high_dive",4190,"Năm ngón co lại như vuốt hổ, cào rách da địch rồi giật luôn khí thế trên người hắn về mình. Ma Hổ Điện dạy rằng thứ gì của người cũng cướp được."],["item.thiet_huyen_ty_ba","Ngân Bình Sạ Phá","Thiết Huyền Tỳ Bà",4,"phap_khi","vo_sac","cong","spread","guqin","vfx_jade_guqin","silk_updraft","sonic_concentric_rings","heavenly_pillar_burst","cosmic_amethyst","sweep_right",884,"Đàn tỳ bà gỗ mun căng bốn dây thép mảnh. Bốn dây cùng quét, tiếng như bình bạc vỡ tung, giáp trụ quanh đó rung lên mà nứt."],["item.quy_tinh_phe_hon","Quỷ Tinh Phệ Hồn","Quỷ Tinh Phệ Hồn",4,"cong_phap","vo_sac","cong","single","cosmic","vfx_cosmic_galaxy","halo_behind_3d","orb_armillary_supernova","pyro_detonation","cosmic_amethyst","sweep_right",1210,"Đốm sáng xanh lạnh buốt như sao rơi chui vào ngực địch, ăn dần hồn phách. Địch mang càng nhiều vết thương, đốm sao càng no, càng cắn sâu."],["item.doan_sinh_huyet_dao","Đoạn Sinh Trảm","Đoạn Sinh Huyết Đao",4,"cong_phap","vo_sac","cong","single","saber","vfx_saber_dragon","sky_vortex_open","overhead_cleave_arc","multi_shockwave_pulse","imperial_gold","sweep_right",6394,"Đao pháp đệ tử Huyết Sát học khi ra ải săn đầu yêu lang lấy cống hiến. Vết chém đông máu đen, linh đan nào đắp vào cũng không liền."],["item.nhiep_hon_linh","Đoạt Phách Linh Âm","Nhiếp Hồn Linh",4,"phap_khi","vo_sac","khong_che","single","bell","vfx_golden_bell","silk_updraft","bell_triple_toll","tectonic_shatter","celestial_steel","high_dive",7848,"Chuông nhỏ đúc bằng đồng xanh đào từ mộ cổ. Lắc một tiếng, hồn kẻ nghe chậm lại nửa nhịp."],["item.kho_mach_chi","Khô Mạch Đoạn Lưu","Khô Mạch Chỉ",5,"cong_phap","am","cong","single","finger","vfx_buddha_palm","ground_swirl","mach_pierce_thrust","nether_abyss_eruption","blood_crimson","high_dive",7997,"Một chỉ điểm vào kinh mạch, khí âm theo đó ngấm dần như thuốc độc. Kẻ trúng chỉ thấy tay chân khô lạnh, mạch máu thâm đen từng đoạn."],["item.nhan_tan_hon","Lão Hồn Nhiếp Phách","Nhẫn Tàn Hồn",5,"phap_khi","am","khong_che","single","nether","vfx_nether_portal","rear_shadow_swirl","nether_chain_prison","cross_shui_mo_slash","nether_violet","high_dive",1920,"Nhẫn sắt cũ đã bong gỉ, trong có tàn hồn một lão tu Nguyên Anh làm khí linh. Lâu lâu lão lên tiếng: \"Đứng thẳng lưng lên. Ngươi là người của ta.\""],["item.minh_vu_kiem_quyet","Minh Vũ Lạc Hồn","Minh Vũ Kiếm Quyết",5,"cong_phap","am","cong","spread","sword","vfx_sword_crimson","ground_swirl","twin_helix_drill_beam","cross_shui_mo_slash","nether_violet","zoom_punch",1617,"Kiếm khí tản ra như mưa đen rơi xuống cả một vùng. Hạt mưa nào chạm da cũng xuyên một lỗ nhỏ, máu rỉ mãi không cầm."],["item.trien_hon_ti","Thiên Ti Triền Phách","Triền Hồn Ti",5,"phap_khi","am","khong_che","single","whip","vfx_crimson_dragon","rear_shadow_swirl","whip_lash_figure8","nether_abyss_eruption","nether_violet","orbit_left",768,"Cuộn tơ mảnh như tóc, nhìn thẳng thì không thấy, chỉ hiện dưới ánh trăng. Quấn lên người thì khí huyết nghẹn lại, vết thương không khép."],["item.toai_phach_thu","Toái Phách Xuyên Tâm","Toái Phách Thứ",5,"phap_khi","am","cong","single","needle","vfx_sword_violet","qi_gather_hand","seven_star_pin_volley","nether_abyss_eruption","blood_crimson","high_dive",5383,"Mũi dùi xương mài từ ống chân một tà tu, đầu nhọn đen bóng. Đâm xuyên cả giáp sắt lẫn hộ thể cương khí, để lại một lỗ lạnh ngắt."],["item.u_anh_mac","U Ảnh Già Thân","U Ảnh Mạc",5,"phap_khi","am","thu","single","hammer","vfx_mountain_seal","qi_gather_hand","aegis_hex_fortress","sanctuary_wave_pulse","blood_crimson","sweep_right",4955,"Tấm màn the đen mỏng như khói, phủ lên người thì thân hình nhòe vào bóng tối. Kẻ nào chém hụt vào màn, hồn vía như bị bóng ấy níu lại một mảnh."],["item.am_trieu_chuong","Âm Triều Quyển Độc","Âm Triều Chưởng",5,"cong_phap","am,thuy","cong","single","palm","vfx_buddha_palm","pincer_swirls","heavenly_guillotine_drop","nether_abyss_eruption","blood_crimson","low_uppercut",10826,"Chưởng lực như nước triều đen dâng lên, cuốn mọi vết độc, vết bỏng, vết thương đang rỉ máu bùng ra một lượt. Chỗ thịt nào đã mục không lành, triều xé toạc chỗ ấy trước."],["item.bach_quy_phien","Bách Quỷ Dạ Hành","Bách Quỷ Phiên",5,"phap_khi","bang","cong","single","banner","vfx_war_banner","silk_updraft","banner_plant_dominion","cross_shui_mo_slash","azure_pearl","sweep_right",121838,"Cờ đen thêu trăm mặt quỷ, càng nhiều hồn nuôi quanh chủ, mặt quỷ trên cờ càng mở mắt. Phất lên thì sương âm cuốn tới như đoàn đưa ma."],["item.quy_khoc_thuat","Bách Quỷ Tề Khốc","Quỷ Khốc Thuật",5,"cong_phap","bang","cong","single","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","frost_crystal_shatter","celestial_steel","low_uppercut",122749,"Chủ hú một tiếng, mọi hồn nuôi cùng khóc theo rồi nhào vào một chỗ. Kẻ bị nhắm nghe tiếng khóc trước khi thấy quỷ."],["item.bang_phach_than_cham","Băng Phách Xuyên Tâm","Băng Phách Thần Châm",5,"phap_khi","bang","cong","single","needle","vfx_sword","qi_gather_hand","seven_star_pin_volley","multi_shockwave_pulse","azure_pearl","low_uppercut",5995,"Bảy cây kim băng nuôi trong tủy một con giao già, ra nắng không tan. Kim tìm đúng chỗ hàn khí đọng trong thịt mà xuyên, băng vỡ tới đâu thịt nát tới đó."],["item.huyen_bang_bao_kinh","Huyền Băng Hộ Kính","Huyền Băng Bảo Kính",5,"phap_khi","bang","thu","single","mirror","vfx_bagua","ground_swirl","mirror_refraction_prism","multi_shockwave_pulse","azure_pearl","orbit_left",1158,"Gương mài từ một khối băng không tan dưới đáy hồ sâu. Giơ lên thì một bức tường băng mọc trước mặt, đứng tới hai hiệp mới nứt."],["item.binh_sa_lac_nhan","Hàn Nhạn Bi Minh","Bình Sa Lạc Nhạn",5,"cong_phap","bang","cong","all","ice","vfx_ice_crystal","clean_flash_draw","glacier_tomb_encase","multi_shockwave_pulse","glacial_crystal","high_dive",6462,"Khúc đàn tả bãi cát lạnh, nhạn rét quá mà rơi khỏi trời. Tiếng đàn lan khắp trận, kẻ địch nghe thấy rét tận xương, tay chân chậm hẳn."],["item.han_thi_chuong","Hàn Thi Tỏa Mạch","Hàn Thi Chưởng",5,"cong_phap","bang","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","frost_crystal_shatter","glacial_crystal","zoom_punch",5188,"Phép của thi tu hang băng, vùi tay trong xác đông cứng cho tới khi máu cũng lạnh. Chưởng trúng thì kinh mạch đối phương đông lại, mỗi chưởng hút thêm một ngụm hàn khí vào lòng."],["item.am_anh_thuc_hon","Hồn Ảnh Tùy Thân","Âm Ảnh Thúc Hồn",5,"cong_phap","bang","thu","single","nether","vfx_nether_portal","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","azure_pearl","orbit_left",2086,"Chủ thổi một luồng âm khí cho hồn nuôi, hồn rít lên rồi lao đi. Một con quay về bám sau lưng chủ, hóa thành cái bóng nhòe đỡ đòn."],["item.chung_tinh_cung_nguyet","Chúng Tinh Củng Nguyệt","Chúng Tinh Củng Nguyệt",5,"cong_phap","hoa","cong","all","moon_sun","vfx_blood_moon","sky_vortex_open","mirror_refraction_prism","tectonic_shatter","molten_flame","sweep_right",304,"Trấn phái khí quyết của Lễ Tinh Cung, mấy chục món phi khí bay quanh người như sao vây trăng rồi cùng trút xuống. Cung chủ đem nó ra so với Vạn Kiếm Quyết của Thanh Vân, ai hỏi cũng nói không kém."],["bo.ly_hoa_xich_diem","Cửu Hoàn Liệu Nguyên","Ly Hỏa Xích Diễm",5,"bo_tuyet_chieu","hoa,tho","cong","spread","chain","vfx_bagua","ground_swirl","nether_chain_prison","nether_abyss_eruption","solar_amber","orbit_left",90045,"Hồ lô phun lửa, chín vòng đao reo theo lửa; ba lượt như thế thì đốm lửa nhỏ cũng thành cháy đồng."],["item.hoi_lo_luyen_doc_quyet","Dẫn Hỏa Hồi Lô","Hồi Lô Luyện Độc Quyết",5,"cong_phap","hoa","cong","single","cauldron","vfx_bronze_cauldron","starlight_gather","cauldron_refine_cage","tectonic_shatter","phoenix_crimson","zoom_punch",13319,"Thu tà khí bám trên thân vào lò mà luyện hóa, rồi dẫn lửa sang địch, thương tích đang âm ỉ trên người nó nổ bùng một lượt. Cách luyện đan đem ra đánh nhau."],["item.ngung_huyet_chau","Huyết Châu Hồi Nguyên","Ngưng Huyết Châu",5,"phap_khi","hoa","hoi_phuc","single","orb","vfx_blood_moon","ground_swirl","world_tree_spring_bloom","vitality_petal_bloom","molten_flame","sanctuary_pan",2659,"Viên châu đỏ sậm kết dưới đáy ao máu trăm năm. Áp lên vết thương, máu đã chảy ra lại theo đường cũ chảy về."],["item.huyet_giap_ma_cong","Huyết Khải Hộ Thân","Huyết Giáp Ma Công",5,"cong_phap","hoa","thu","single","xuanwu","vfx_aegis_gold","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","phoenix_crimson","zoom_punch",4650,"Đốt ma niệm cho máu rỉ ra khắp da, đông lại thành giáp đỏ sẫm. Lòng đang sôi thì nguội bớt, thân lại cứng như sắt nung."],["item.huyet_tri_ky","Huyết Kỳ Chiêu Hồn","Huyết Trì Kỳ",5,"phap_khi","hoa","cong","spread","banner","vfx_war_banner","pincer_swirls","banner_plant_dominion","pyro_detonation","molten_flame","low_uppercut",3719,"Lá cờ đỏ cắm giữa hồ máu làm trận nhãn cho cả tiểu giới. Phất một cái, vết thương của đám địch trước mặt cùng rỉ máu; kẻ nào đang mang thương tích càng nhiều thì càng bị cờ hút mạnh."],["item.huyet_mang_kinh","Huyết Mang Phá Giáp","Huyết Mang Kinh",5,"cong_phap","hoa","cong","single","nether","vfx_blood_moon","pincer_swirls","nether_chain_prison","cross_shui_mo_slash","molten_flame","low_uppercut",5238,"Ép máu nơi đầu ngón thành một sợi mang đỏ, đâm qua giáp như kim qua lụa. Mỗi lần phóng ra, ma niệm lại dày thêm một tầng."],["item.thuy_hac_cuu_am_tieu","Hạc Khúc Tẩy Tâm","Thúy Hạc Cửu Âm Tiêu",5,"phap_khi","hoa","hoi_phuc","allies","flute","vfx_rose_guqin","silk_updraft","sonic_concentric_rings","sanctuary_wave_pulse","solar_amber","sanctuary_pan",92893,"Ống tiêu trúc tía chín lỗ, tổ sư Thúy Hạc thổi bên giường bệnh của đồng môn bảy ngày. Khúc ấm như lửa lò, nghe xong vết thương thôi rỉ máu, độc trong người theo hơi thở ra hết."],["item.ngan_hac_kiem","Hạc Xung Thiên Lý","Ngân Hạc Kiếm",5,"phap_khi","hoa","cong","single","sword","vfx_sword_crimson","silk_updraft","rain_of_hundred_lances","heavenly_pillar_burst","phoenix_crimson","low_uppercut",670,"Kiếm bạc chuôi khắc hạc ngẩng cổ, chỉ đệ tử thắng đủ trăm trận mới được trao. Một kiếm dốc hết sức, kiếm ý còn đọng trên tay mấy hiệp sau."],["item.xich_huy_tien","Hủy Viêm Triền Thân","Xích Hủy Tiên",5,"phap_khi","hoa","cong","single","whip","vfx_crimson_dragon","pincer_swirls","whip_lash_figure8","cross_shui_mo_slash","molten_flame","orbit_left",3602,"Roi ghép từ vảy rắn sáu chân, nóng như ngói phơi trưa hè. Quất qua đâu, cỏ hai bên vệt roi khô cháy."],["item.liet_duong_than_kich","Liệt Dương Quán Nhật","Liệt Dương Thần Kích",5,"phap_khi","hoa","cong","single","spear","vfx_spear_crimson","sky_vortex_open","mach_pierce_thrust","pyro_detonation","solar_amber","sanctuary_pan",5314,"Kích của một đại tướng Lương Quốc trấn ải ba trăm năm. Mũi kích đỏ như ngọn đèn Liệt Dương, đâm tới đâu lửa cháy tới đó."],["item.liet_lang_te_phe","Liệt Lang Tề Phệ","Liệt Lang Tề Phệ",5,"cong_phap","hoa","cong","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","nether_abyss_eruption","phoenix_crimson","high_dive",8502,"Chủ vung tay đốt một vệt lửa, bầy thú theo vệt lửa cùng vồ tới. Chỗ răng nanh cắm vào còn cháy âm ỉ một hồi."],["item.ha_tien_dan_lo","Lô Trung Luyện Ma","Hà Tiên Đan Lô",5,"phap_khi","hoa,moc","khong_che","single","cauldron","vfx_bronze_cauldron","starlight_gather","cauldron_refine_cage","heavenly_pillar_burst","solar_amber","sanctuary_pan",349,"Lò đan nhỏ bằng nắm tay, tổ sư đốt suốt ba trăm năm chưa tắt. Ném ra thì lò lớn bằng gian nhà, úp kẻ địch vào trong mà luyện."],["item.mai_hoa_bao_phu","Mai Hoa Bạo Phù","Mai Hoa Bạo Phù",5,"cong_phap","hoa","cong","spread","talisman","vfx_talisman_crimson","starlight_gather","talisman_cage_detonate","tectonic_shatter","solar_amber","low_uppercut",8879,"Trấn phái phù pháp của sơn trang, năm lá phù xếp thành hoa mai năm cánh. Lửa cũ trên người địch bùng hết một lượt, rồi lửa mới bén lên."],["item.phuong_cau_hoang_quyet","Phượng Minh Cầu Hoàng","Phượng Cầu Hoàng Quyết",5,"cong_phap","hoa","khong_che","single","phoenix","vfx_phoenix","clean_flash_draw","phoenix_high_arc_dive","tectonic_shatter","phoenix_crimson","orbit_left",2820,"Gảy một khúc cầu hoàng, lửa phượng theo tiếng đàn quấn lấy người nghe. Kẻ trúng chiêu vừa bỏng vừa say, quên cả né."],["item.tuy_hoa_doat_hon_dao","Túy Hoa Nhất Tiếu","Túy Hoa Đoạt Hồn Đao",5,"cong_phap","hoa","cong","single","saber","vfx_saber_crimson","qi_gather_hand","overhead_cleave_arc","tectonic_shatter","solar_amber","zoom_punch",13997,"Đao múa như người say, lưỡi đao phả mùi rượu hoa. Kẻ trúng đao ngẩn ra một thoáng, khí thế trên người bị lưỡi đao cuốn đi mất."],["item.tu_lien_hoa_doc_thu","Tử Liên Hóa Độc","Tử Liên Hóa Độc Thủ",5,"cong_phap","hoa","hoi_phuc","single","palm","vfx_buddha_palm","silk_updraft","world_tree_spring_bloom","sanctuary_wave_pulse","phoenix_crimson","sweep_right",11221,"Bàn tay hơ trên lửa sen tím rồi áp vào ngực, độc trong máu bốc thành khói. Đan sư Tử Liên Đan Môn theo quân ra ải đều phải thuộc."],["item.viem_vu_phu","Viêm Vũ Phù","Viêm Vũ Phù",5,"phu_luc","hoa","cong","spread","talisman","vfx_talisman_crimson","silk_updraft","talisman_cage_detonate","heavenly_pillar_burst","solar_amber","high_dive",4973,"Mực có cánh hoa nhật luân, giấy ấm như vừa phơi nắng. Tung lên thì mưa lửa rơi xuống đám đông, chỗ nào cũng khét."],["item.tu_kim_dan_lo","Đan Hỏa Phún Lô","Tử Kim Đan Lô",5,"phap_khi","hoa","cong","spread","cauldron","vfx_bronze_cauldron","halo_behind_3d","cauldron_refine_cage","pyro_detonation","molten_flame","sweep_right",7505,"Lò đan ba chân đúc bằng tử kim, mở nắp ra là lửa phụt xa mấy trượng. Hương thuốc sót trong lò theo lửa bay ra, người cầm lò hít vào thấy khỏe dần."],["item.bich_lan_quy_dang","Đăng Ảnh Dẫn Hồn","Bích Lân Quỷ Đăng",5,"phap_khi","hoa","cong","single","lantern","vfx_fire_lotus","ground_swirl","lantern_soul_orbit","tectonic_shatter","phoenix_crimson","sweep_right",2781,"Chiếc đèn lồng da người, bấc là một nhúm tóc, cháy lửa xanh lân tinh. Đèn soi tới dấu hồn nào, hồn ấy bị kéo ra mà đốt."],["item.liet_duong_kiem_dien","Đại Nhật Hoành Không","Liệt Dương Kiếm Điển",5,"cong_phap","hoa","cong","single","sword","vfx_sword_crimson","sky_vortex_open","horizontal_reap_sweep","tectonic_shatter","molten_flame","sweep_right",787,"Kiếm điển chép từ một tấm bia ở biên ải Lương Quốc, chữ khắc đỏ như đèn Liệt Dương. Kiếm ra như mặt trời ngang trời, vết thương vừa rỉ máu vừa cháy."],["item.an_khoi_dot_sat","Ẩn Khôi Đột Sát","Ẩn Khôi Đột Sát",5,"cong_phap","hoa","cong","single","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","nether_abyss_eruption","phoenix_crimson","sweep_right",5747,"Khôi lỗi nấp sẵn trong bóng, chủ búng tay là cùng lao ra một lúc. Đánh xong cả chủ lẫn khôi đã lẩn sang chỗ khác."],["item.man_hoang_cot_mau","Cốt Mâu Phá Giáp","Man Hoang Cốt Mâu",5,"phap_khi","kim","cong","single","spear","vfx_spear_dragon","sky_vortex_open","mach_pierce_thrust","pyro_detonation","imperial_gold","low_uppercut",6946,"Mũi mâu mài từ nanh một con hung thú không ai biết tên, cán là đốt sống của chính nó. Đâm vào giáp như đâm vào đất mềm."],["item.kim_giao_tien","Giao Tiễn Đoạn Mệnh","Kim Giao Tiễn",5,"phap_khi","kim","cong","single","bow","vfx_phoenix_gold","clean_flash_draw","bow_draw_supernova_shot","multi_shockwave_pulse","solar_amber","sanctuary_pan",5730,"Cây kéo vàng hai lưỡi đúc hình hai con giao quấn nhau. Mở ra là hai giao lao tới, khép lại thì đứt cả xích sắt."],["item.huyet_nguyet_liem","Huyết Nguyệt Trảm","Huyết Nguyệt Liêm",5,"phap_khi","kim","cong","single","saber","vfx_saber_dragon","ground_swirl","overhead_cleave_arc","cross_shui_mo_slash","imperial_gold","orbit_left",2931,"Lưỡi liềm cong như trăng non nhuộm máu. Một nhát cắt vào chỗ vết thương đã dày làm máu bục ra, rồi để lại hai đường rạch mới."],["item.huyet_anh_thu","Huyết Ảnh Xuyên Tâm","Huyết Ảnh Thứ",5,"phap_khi","kim","cong","single","needle","vfx_sword","pincer_swirls","seven_star_pin_volley","cross_shui_mo_slash","imperial_gold","low_uppercut",2123,"Gai xương dài một gang, rỗng ruột, trong ruột đọng một sợi máu không khô. Đâm ra thì đốt ma niệm của chủ nhân thành một vệt đỏ, xuyên qua giáp như xuyên giấy."],["item.thi_sat_trao","Hắc Trảo Phá Giáp","Thi Sát Trảo",5,"phap_khi","kim","cong","single","claw","vfx_claw_gold","rear_shadow_swirl","claw_4talon_rip","nether_abyss_eruption","gilded_bronze","orbit_left",4872,"Bàn tay khô của một xác trăm năm, móng đen cứng như sắt. Vồ một trảo là sát khí tích trong người theo đó trút ra, xác dưới trướng cùng vồ theo."],["item.hoi_am_thuan","Hồi Âm Chấn Phản","Hồi Âm Thuẫn",5,"phap_khi","kim","thu","single","xuanwu","vfx_aegis_gold","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","sweep_right",933,"Thuẫn đồng xanh đúc lẫn mảnh chuông chùa nghìn năm. Đòn đánh vào làm thuẫn ngân lên, tiếng ngân dội ngược vào tay kẻ đánh."],["item.bat_bao_kim_chung","Kim Chung Trấn Thể","Bát Bảo Kim Chung",5,"phap_khi","kim","thu","single","bell","vfx_golden_bell","qi_gather_hand","bell_triple_toll","sanctuary_wave_pulse","imperial_gold","low_uppercut",80619,"Chuông vàng khắc tám báu vật nhà Phật, một ngôi chùa cổ Viêm Quốc thờ ba trăm năm. Úp xuống thì đao kiếm chém vào chỉ nghe tiếng ngân."],["item.thai_duong_kim_luan","Kim Luân Thối Hàn","Thái Dương Kim Luân",5,"phap_khi","kim,thuy","cong","spread","chakra","vfx_chakra_wheel","ground_swirl","orbit_chakram_bloom","heavenly_pillar_burst","gilded_bronze","low_uppercut",2619,"Trấn tông chi bảo, bánh xe vàng rực như mặt trời mà lưỡi tôi bằng nước giếng âm. Luân lướt qua đâu, kẻ trúng nóng rát ngoài da, lạnh buốt trong gân."],["item.kim_than_phap_tuong","Kim Thân Hiện Tướng","Kim Thân Pháp Tướng",5,"cong_phap","kim","thu","single","staff","vfx_spear_dragon","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","solar_amber","low_uppercut",166,"Pháp tướng vàng cao ba trượng hiện sau lưng, đỡ đòn thay thân thật. Chưởng môn các tông giữ kín, không truyền cho đệ tử ngoài chân truyền."],["item.tang_kieu_quyet","Kim Ốc Tàng Kiều","Tàng Kiều Quyết",5,"cong_phap","kim","thu","allies","spear","vfx_spear_dragon","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","gilded_bronze","orbit_left",8502,"Dựng một gian nhà vàng bằng linh lực, giấu người mình quý vào trong. Muốn giữ nhà vững phải nhóm thêm lửa trong lòng, càng thương càng khó dập."],["item.kinh_loi_kiem","Kinh Lôi Thiểm","Kinh Lôi Kiếm",5,"phap_khi","kim","cong","single","sword","vfx_sword","silk_updraft","seven_star_pin_volley","heavenly_pillar_burst","solar_amber","low_uppercut",2703,"Thanh kiếm Kiếm Tôn Thẩm Kinh Lôi đeo thời còn Kim Đan, sau gửi lại tông cho đệ tử chân truyền. Kiếm ra nhanh như chớp, người cầm cũng nhanh theo."],["item.la_han_kim_chau","La Hán Phi Châu","La Hán Kim Châu",5,"phap_khi","kim","cong","spread","orb","vfx_solar_sun","clean_flash_draw","orb_armillary_supernova","heavenly_pillar_burst","gilded_bronze","high_dive",3552,"Mười tám hạt châu vàng, mỗi hạt tạc mặt một vị La Hán. Buông tay, cả chuỗi tung ra như mưa đá, hạt nào cũng tìm đúng người."],["item.lac_thien_bat_dong_than","Lạc Thiền Bất Động","Lạc Thiền Bất Động Thân",5,"cong_phap","kim","thu","single","tornado","vfx_water_dragon","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","solar_amber","sweep_right",6249,"Tổ sư ngồi thiền trên mỏm đá giữa biển suốt một mùa bão, sóng tan mà người không động. Vận công thì thân trầm như đá neo, độc khí bám vào cũng bị rũ sạch."],["item.pha_cam_tran_ban","Lục Hợp Phá Cấm","Phá Cấm Trận Bàn",5,"phap_khi","kim","cong","spread","cosmic","vfx_cosmic_galaxy","starlight_gather","orb_armillary_supernova","multi_shockwave_pulse","imperial_gold","sweep_right",60874,"Trận bàn đồng khắc sáu cửa, chuyên dùng phá trận hộ sơn của người khác. Đặt xuống xoay một vòng, hộ thuẫn của mấy kẻ địch quanh đó rạn ra từng mảng."],["item.ngan_ti_khien_hoan","Ngân Ti Phược Sát","Ngân Ti Khiên Hoàn",5,"phap_khi","kim","cong","single","chakra","vfx_chakra_wheel","pincer_swirls","orbit_chakram_bloom","multi_shockwave_pulse","imperial_gold","sanctuary_pan",5537,"Mười chiếc nhẫn bạc nối tơ thép mảnh hơn tóc, đeo đủ mười ngón. Tơ quấn lấy địch rồi siết, mỗi con khôi trên sân kéo thêm một đầu dây."],["item.pha_quan_phu","Phá Quân Phù","Phá Quân Phù",5,"phu_luc","kim","cong","single","talisman","vfx_talisman_gold","qi_gather_hand","talisman_cage_detonate","heavenly_pillar_burst","imperial_gold","high_dive",6396,"Phù quan ải Lương Quốc, mực đỏ thẫm pha nanh sói trăng máu. Kích phát hóa một bóng sói bạc lao thẳng vào ngực đối thủ."],["item.pham_am_chan_ma_cong","Phạm Âm Phá Tà","Phạm Âm Chấn Ma Công",5,"cong_phap","kim","khong_che","all","nether","vfx_nether_portal","rear_shadow_swirl","nether_chain_prison","multi_shockwave_pulse","imperial_gold","orbit_left",2560,"Một tiếng tụng kinh dồn cả chân nguyên, cả trận chấn động đứng sững. Phép hộ thân của tà tu nghe tiếng mà rạn."],["item.phe_huyet_ma_dao","Phệ Huyết Cuồng Đao","Phệ Huyết Ma Đao",5,"phap_khi","kim,hoa","cong","single","saber","vfx_saber_dragon","sky_vortex_open","overhead_cleave_arc","heavenly_pillar_burst","imperial_gold","sanctuary_pan",8104,"Đao lưỡi đỏ sẫm, uống máu xong thì nóng ran trong tay. Chém một đao, kẻ cầm đao hăng thêm một phần; ma niệm sát trần thì đao hút máu gấp đôi."],["item.thanh_thien_quan_an","Quan Ấn Trấn Tà","Thanh Thiên Quan Ấn",5,"phap_khi","kim","khong_che","single","coffin","vfx_ice_crystal","ground_swirl","glacier_tomb_encase","frost_crystal_shatter","solar_amber","sanctuary_pan",5463,"Ấn đồng của vị quan thanh liêm, đóng lên án kiện nào thì án ấy thành luật. Đóng xuống giữa trận, kẻ trúng ấn đứng sững, kẻ tà nào còn ra tay là bị luật phạt."],["item.thien_nhan_phu","Thiên Nhận Phù","Thiên Nhận Phù",5,"phu_luc","kim","cong","single","talisman","vfx_talisman_gold","qi_gather_hand","talisman_cage_detonate","pyro_detonation","imperial_gold","sanctuary_pan",316,"Mực nghiền từ tàn kiếm ý trong mộ kiếm khách, chạm vào rát tay. Kích phát thành nghìn lưỡi dao mỏng, vết cắt chảy máu mãi không cầm."],["item.thong_ty_kim_con","Thông Tý Hoành Tảo","Thông Tý Kim Côn",5,"phap_khi","kim","cong","spread","guqin","vfx_jade_guqin","silk_updraft","sonic_concentric_rings","cross_shui_mo_slash","solar_amber","sweep_right",7502,"Côn đúc lồng xương tay vượn thông tý, dài ngắn tùy ý người cầm. Quét ngang một vòng, đá tảng bên đường vỡ thành sỏi."],["item.that_bo_doc_kiem","Thất Bộ Truy Mệnh","Thất Bộ Độc Kiếm",5,"phap_khi","kim","cong","single","sword","vfx_sword_gold","starlight_gather","triple_x_cross_blitz","cross_shui_mo_slash","gilded_bronze","orbit_left",77824,"Kiếm mảnh, lưỡi tẩm độc của bảy loài trùng, người đời đồn trúng kiếm đi bảy bước là ngã. Ma niệm chủ nhân sát trần thì độc trên lưỡi đặc lại, bảy bước thành ba."],["bo.lac_thien_trieu_am","Triều Khư Phản Lãng","Lạc Thiền Triều Âm",5,"bo_tuyet_chieu","kim","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","solar_amber","orbit_left",7435,"Đứng im như đá ngầm, sóng tới hai lần thì đá đánh trả."],["item.tuyet_menh_thu","Tuyệt Mệnh Nhất Kích","Tuyệt Mệnh Thứ",5,"cong_phap","kim","cong","single","needle","vfx_sword","pincer_swirls","seven_star_pin_volley","multi_shockwave_pulse","imperial_gold","sanctuary_pan",15627,"Cả đời chỉ luyện một nhát, chờ ba hơi thở mới ra tay. Đâm trúng chỗ có Huyết ấn thì ấn nổ tung, ít ai còn đứng dậy."],["item.thua_anh_kiem","Tàn Ý Phá Không","Thừa Ảnh Kiếm",5,"phap_khi","kim","cong","single","sword","vfx_sword_gold","qi_gather_hand","triple_x_cross_blitz","multi_shockwave_pulse","gilded_bronze","high_dive",8066,"Kiếm rèn từ hai mảnh kiếm gãy còn vương kiếm ý của chủ cũ. Rút ra giữa trưa chỉ thấy bóng kiếm trên đất, không thấy thân kiếm."],["item.thich_khong_thien_truong","Tích Trượng Trừ Tà","Thích Không Thiền Trượng",5,"phap_khi","kim,tho","cong","spread","staff","vfx_spear_dragon","silk_updraft","staff_dharma_slam","multi_shockwave_pulse","solar_amber","high_dive",2918,"Tích trượng tổ sư Thích Không chống khi đi khắp phương nam, nay phương trượng giữ. Vòng đồng trên đầu trượng rung lên, kẻ càng mang nhiều thương tích càng đau."],["item.uyen_uong_song_dao","Uyên Ương Giao Cảnh","Uyên Ương Song Đao",5,"phap_khi","kim,hoa","cong","spread","saber","vfx_saber_dragon","qi_gather_hand","overhead_cleave_arc","cross_shui_mo_slash","imperial_gold","sweep_right",20541,"Trấn cung chi bảo của Thái Đao Hợp Hoan Cung, một đao trống một đao mái. Hai lưỡi bay quấn lấy nhau như chim giao cổ, đi qua đâu máu rỉ theo đó."],["bo.hop_hoan_uyen_uong","Uyên Ương Đoạt Phách","Uyên Ương Đoạt Phách",5,"bo_tuyet_chieu","kim,hoa","khong_che","single","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","nether_abyss_eruption","imperial_gold","orbit_left",2457,"Một đao say, một đao mê, người tỉnh lại đã mất hết."],["item.thien_co_hap","Vạn Châm Tề Phát","Thiên Cơ Hạp",5,"phap_khi","kim","cong","all","needle","vfx_sword","qi_gather_hand","seven_star_pin_volley","multi_shockwave_pulse","gilded_bronze","sanctuary_pan",121015,"Hộp gỗ đen vuông vức, sáu mặt khoan kín lỗ kim. Mở chốt là kim bay ra cả sáu phía, nắp hộp tự đóng lại và nạp kim mới."],["item.thanh_van_van_kiem_quyet","Vạn Kiếm Quy Tông","Thanh Vân Vạn Kiếm Quyết",5,"cong_phap","kim","cong","spread","sword","vfx_sword_gold","silk_updraft","ref_sword_convergence","cross_shui_mo_slash","gilded_bronze","low_uppercut",121182,"Trấn phái kiếm quyết của Thanh Vân Kiếm Tông. Một ý niệm sinh vạn đạo kiếm khí, đệ tử chân truyền mới được chép."],["item.thiet_ti_dinh_khoi","Vạn Ti Định Khôi","Thiết Ti Định Khôi",5,"cong_phap","kim","thu","single","xuanwu","vfx_aegis_gold","sanctuary_mist_rise","aegis_hex_fortress","sanctuary_wave_pulse","solar_amber","sanctuary_pan",121236,"Mười ngón tay xuyên tơ thép, một đầu buộc khớp khôi, một đầu quấn vào kinh mạch chủ. Khôi đánh mạnh thêm, chủ bị đánh gục cũng còn tơ giữ đứng."],["item.vong_hai_kiem_dien","Vọng Hải Triều Tông","Vọng Hải Kiếm Điển",5,"cong_phap","kim","cong","single","sword","vfx_sword","qi_gather_hand","ref_sword_convergence","cross_shui_mo_slash","solar_amber","sweep_right",5321,"Ngộ ra trong đại lễ Vọng Tổ, kiếm khí dồn như sóng biển hướng về Trung Châu chìm. Một kiếm vừa vỡ giáp vừa vỡ thuẫn, nên phải lâu mới ra được kiếm sau."],["item.doan_kim_liet_thu","Đoán Kim Liệt Thủ","Đoán Kim Liệt Thủ",5,"cong_phap","kim","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","pyro_detonation","solar_amber","zoom_punch",6052,"Bàn tay quen búa rèn đập lên người như đập lên phôi sắt, thuẫn hộ thân mỏng dần theo từng nhát. Tay càng đập càng nóng, nhát sau nặng hơn nhát trước."],["item.van_doc_kim_than","Độc Giáp Hộ Thể","Vạn Độc Kim Thân",5,"cong_phap","kim","thu","single","xuanwu","vfx_aegis_gold","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","zoom_punch",128441,"Độc ăn vào xương nhiều năm kết thành một lớp vảy ánh kim dưới da. Vận công thì vảy nổi lên, kiếm chém vào tóe lửa, còn ma niệm trong lòng lại dày thêm một lớp."],["item.chuong_tam_loi","Chưởng Tâm Lôi Bạo","Chưởng Tâm Lôi",5,"cong_phap","loi","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","multi_shockwave_pulse","cosmic_amethyst","sanctuary_pan",1194,"Nắm sét trong lòng bàn tay rồi vỗ vào người. Chỗ nào đã có dấu sét, chưởng sau nổ to gấp đôi."],["item.loi_viem_bao_chuong","Lôi Hỏa Dẫn Bạo","Lôi Viêm Bạo Chưởng",5,"cong_phap","loi,hoa","cong","single","palm","vfx_buddha_palm","ground_swirl","heavenly_guillotine_drop","lightning_cataclysm","cosmic_amethyst","orbit_left",5683,"Sét đánh vào chỗ đang cháy thì lửa nổ tung, rồi châm mồi lửa mới. Chưởng trước đốt, chưởng sau nổ."],["item.toai_cuong_loi_mau","Lôi Mâu Xuyên Cương","Toái Cương Lôi Mâu",5,"phap_khi","loi","cong","single","spear","vfx_spear_dragon","storm_clouds_thunder","mach_pierce_thrust","heavenly_pillar_burst","celestial_steel","zoom_punch",7556,"Mũi mâu đúc từ sắt thiên thạch rơi giữa cơn giông. Một mâu xuyên qua thuẫn rồi xé luôn giáp bên trong."],["item.loi_dinh_lenh","Lôi Đình Hiệu Lệnh","Lôi Đình Lệnh",5,"phap_khi","loi","cong","all","seal","vfx_mountain_seal","storm_clouds_thunder","heavenly_guillotine_drop","heavenly_pillar_burst","thunder_violet","sanctuary_pan",3988,"Lệnh bài gỗ cây bị sét đánh, khắc chữ \"Lôi\" bằng chu sa. Giơ lệnh lên, sét rải khắp trận, đánh không nặng nhưng ai trúng cũng mang dấu sét."],["item.thanh_tieu_loi_truong","Thanh Tiêu Thần Lôi","Thanh Tiêu Lôi Trượng",5,"phap_khi","loi,moc","cong","spread","staff","vfx_spear_dragon","storm_clouds_thunder","staff_dharma_slam","lightning_cataclysm","thunder_violet","sanctuary_pan",1764,"Trượng gỗ từ một cây bị sét đánh ba lần mà không chết. Giơ trượng lên trời, sấm theo đầu trượng giáng xuống."],["item.thien_la_loi_tran","Thiên La Lôi Cấm","Thiên La Lôi Trận",5,"cong_phap","loi","cong","all","thunder","vfx_thunder_dragon","sky_vortex_open","tribulation_5bolt_storm","lightning_cataclysm","thunder_violet","orbit_left",1598,"Trận quyết bày lưới sét giữa không trung, cắm năm điểm trận nhãn bằng linh khí. Sét đánh chưa nặng, nhưng ai đã vào lưới thì mang dấu sét, chiêu lôi sau theo dấu ấy mà nổ."],["item.thien_loi_phu","Thiên Lôi Phù","Thiên Lôi Phù",5,"phu_luc","loi","cong","single","talisman","vfx_talisman_violet","ground_swirl","talisman_cage_detonate","heavenly_pillar_burst","cosmic_amethyst","sanctuary_pan",8031,"Mực có hai hạt lôi linh châu tán mịn, giấy để gần sắt là sắt rung. Kích phát thì mây tụ trên đầu đối thủ, sét đánh xuống ba lần liền."],["item.chan_hon_loi_phap","Âm Lôi Chấn Hồn","Chấn Hồn Lôi Pháp",5,"cong_phap","loi","cong","spread","thunder","vfx_thunder_dragon","sky_vortex_open","tribulation_5bolt_storm","multi_shockwave_pulse","celestial_steel","low_uppercut",1546,"Sấm âm không tiếng, đánh xuống thì thân không sao mà hồn rung như chuông. Ma niệm sắp tràn thì kẻ nào bị sấm quét qua cũng mang dấu hồn."],["item.tan_an_tran_ky","Bát Kỳ Phá Thuẫn","Tàn Ẩn Trận Kỳ",5,"phap_khi","moc","cong","all","banner","vfx_war_banner","clean_flash_draw","banner_plant_dominion","gale_cyclone_burst","jade_spring","sanctuary_pan",86240,"Tám lá cờ trúc xanh, tổ sư Tàn Ẩn nhặt từ một trận cổ vỡ nát dưới đáy biển. Cắm quanh địch, mọi tầng thuẫn trong vòng cờ rách như giấy dầu gặp lửa."],["item.chuong_vu_phu","Chướng Vụ Phù","Chướng Vụ Phù",5,"phu_luc","moc","cong","spread","talisman","vfx_talisman_jade","qi_gather_hand","talisman_cage_detonate","gale_cyclone_burst","emerald_jade","orbit_left",2751,"Mực hòa chướng độc tinh, giấy cất trong hộp vẫn rỉ ra mùi lá mục. Tung lên thì một đám sương xanh vàng loang khắp bãi, kẻ nào hít phải cũng ho ra máu đen."],["item.co_minh_chan_quyet","Cổ Minh Hồi Huyết","Cổ Minh Chân Quyết",5,"cong_phap","moc","thu","single","nether","vfx_blood_moon","sanctuary_mist_rise","aegis_hex_fortress","sanctuary_wave_pulse","jade_spring","high_dive",7312,"Chủ gõ móng tay vào hũ, cả đàn cổ cùng rỉ rả một nhịp. Cổ trên sân hung lên, mấy con nằm trong kinh mạch chủ thì nhả nhựa vá chỗ rách."],["item.huyet_thu_ma_cong","Huyết Thụ Thôn Căn","Huyết Thụ Ma Công",5,"cong_phap","moc","cong","spread","nether","vfx_blood_moon","rear_shadow_swirl","nether_chain_prison","gale_cyclone_burst","emerald_jade","high_dive",2592,"Gieo một hạt ma chủng vào huyết mạch, lấy máu mình nuôi thành cây. Đốt ma niệm thì rễ đỏ đâm khỏi đất, xuyên chân mọi kẻ đứng gần mà hút."],["item.huyet_dang_toa_cot","Huyết Đằng Tỏa Cốt","Huyết Đằng Tỏa Cốt",5,"cong_phap","moc","khong_che","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","gale_cyclone_burst","jade_spring","sanctuary_pan",1101,"Đốt ma niệm cho dây leo đỏ trồi lên từ đất, gai đâm qua giáp vào tận xương. Kẻ bị trói càng giãy, máu chảy theo dây càng nhanh."],["item.ha_tien_te_the_kinh","Hà Tiên Tế Thế","Hà Tiên Tế Thế Kinh",5,"cong_phap","moc","hoi_phuc","allies","spear","vfx_spear_dragon","ground_swirl","world_tree_spring_bloom","sanctuary_wave_pulse","emerald_jade","high_dive",5679,"Phép Hà Tiên Cô từng dùng chữa thương cho cả liên quân Đoạn Thiên. Mộc khí lan khắp phe mình, vá thương và rửa độc cùng lúc."],["item.khu_yeu_tien","Khu Yêu Tiên Ảnh","Khu Yêu Tiên",5,"phap_khi","moc","cong","single","whip","vfx_jade_dragon","ground_swirl","whip_lash_figure8","gale_cyclone_burst","jade_spring","high_dive",1629,"Roi bện gân yêu thú, quất một tiếng nổ như sấm. Bầy thú càng đông, roi càng hăng."],["item.lien_hoan_moc_phu","Liên Hoàn Phù Ấn","Liên Hoàn Mộc Phù",5,"cong_phap","moc","cong","spread","talisman","vfx_talisman_jade","starlight_gather","talisman_cage_detonate","gale_cyclone_burst","emerald_jade","sweep_right",1134,"Phóng ra một xâu phù lá xanh, lá nào dính người là bám rễ vào áo. Xâu sau bay tới, phù cũ trên người nổ trước rồi phù mới mọc thay."],["item.man_da_hoa_kinh","Mạn Đà Hoa Vũ","Mạn Đà Hoa Kinh",5,"cong_phap","moc","cong","spread","lotus","vfx_jade_lotus","clean_flash_draw","world_tree_spring_bloom","multi_shockwave_pulse","emerald_jade","zoom_punch",1950,"Phất tay áo, cả vạt hoa mạn đà la trắng bay ra như tuyết. Cánh hoa đậu lên ai thì mùi ngọt ngấm vào máu, kẻ đứng gần cũng chẳng thoát."],["item.nhan_nghia_quyet","Nhân Phong Hóa Vũ","Nhân Nghĩa Quyết",5,"cong_phap","moc","hoi_phuc","allies","flute","vfx_jade_guqin","starlight_gather","sonic_concentric_rings","vitality_petal_bloom","emerald_jade","sweep_right",6874,"Lấy lòng thương người làm khí, rưới xuống cả phe như mưa đầu mùa. Giới ngôn của mình còn treo trên đầu địch thì mưa ấy càng thấm."],["item.phu_tang_than_moc","Phù Tang Hồi Xuân","Phù Tang Thần Mộc",5,"phap_khi","moc,hoa","hoi_phuc","allies","talisman","vfx_talisman_jade","ground_swirl","talisman_cage_detonate","sanctuary_wave_pulse","jade_spring","high_dive",8251,"Nhánh cây phù tang, tương truyền mặt trời mọc lên từ gốc cây ấy. Lá xanh mà ấm, áp vào vết thương thì thịt da tự liền."],["item.phuong_linh_kiem","Phượng Tường Cửu Thiên","Phượng Linh Kiếm",5,"phap_khi","moc","cong","single","sword","vfx_sword_jade","qi_gather_hand","overhead_cleave_arc","heavenly_pillar_burst","jade_spring","sweep_right",91181,"Kiếm gỗ ngô đồng ngàn năm, sống kiếm có vân như lông phượng. Chém xong một nhát, kiếm kéo người cầm lướt theo, nhanh hơn kẻ địch kịp quay đầu."],["item.phuong_vu_thien_phuong","Phượng Vũ Thiên Phương","Phượng Vũ Thiên Phương",5,"cong_phap","moc","cong","all","phoenix","vfx_phoenix","silk_updraft","phoenix_high_arc_dive","heavenly_pillar_burst","jade_spring","orbit_left",1382,"Trấn phái kiếm quyết của Lợi Phượng Môn, một kiếm xòe ra như đuôi phượng. Tổ sư dùng nó chặn một bầy yêu lang ở cửa ải, sáng ra cỏ quanh ải đỏ một vòng."],["item.thien_la_khoi_vong","Thiên La Tỏa","Thiên La Khôi Võng",5,"phap_khi","moc","cong","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","gale_cyclone_burst","emerald_jade","sweep_right",3369,"Lưới tơ tằm núi tẩm dầu đồng, bốn góc buộc vào bốn con khôi. Khôi chạy vây một vòng là lưới chụp xuống, mắt lưới cứa rách cả giáp hộ thân."],["item.thien_dang_toa_long_quyet","Thiên Đằng Tỏa Long","Thiên Đằng Tỏa Long Quyết",5,"cong_phap","moc","khong_che","single","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","emerald_jade","sanctuary_pan",559,"Mộc khí rót xuống đất, ngàn sợi dây leo vọt lên quấn chân, quấn tay, siết cổ. Tương truyền tổ sư từng dùng nó trói một con giao long suốt ba ngày."],["item.thiet_thu_than","Thiết Thụ Nghênh Phong","Thiết Thụ Thân",5,"cong_phap","moc","thu","single","tornado","vfx_jade_dragon","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","jade_spring","sweep_right",5291,"Đứng như cây sắt giữa bão, cành gãy thì gốc vẫn đâm chồi. Lính quan ải gọi đây là thế của người giữ cửa cuối cùng."],["item.kim_dao_thien_truong","Thiền Trượng Tẩy Trần","Kim Đạo Thiền Trượng",5,"phap_khi","moc","hoi_phuc","single","staff","vfx_spear_dragon","sanctuary_mist_rise","world_tree_spring_bloom","sanctuary_wave_pulse","venom_jade","low_uppercut",3208,"Trượng gỗ đàn sáu vòng khoen, trụ trì đời đầu chống nó đi bộ từ Lạc Đao Thành về chùa. Rung trượng một cái, độc khí và hàn khí trên người rụng như bụi."],["item.tu_huyet_ho_lo","Tụ Huyết Phân Lưu","Tụ Huyết Hồ Lô",5,"phap_khi","moc","hoi_phuc","allies","gourd","vfx_cauldron_jade","silk_updraft","world_tree_spring_bloom","vitality_petal_bloom","emerald_jade","high_dive",2369,"Hồ lô gỗ đỏ đựng huyết nguyên của chủ. Mở nút là máu chia ra từng dòng, chảy vào vết thương của người phe mình."],["item.thu_vuong_tu_uy","Tụ Uy Trường Hống","Thú Vương Tụ Uy",5,"cong_phap","moc","thu","single","guqin","vfx_jade_guqin","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","jade_spring","orbit_left",5417,"Chủ nén hơi trong ngực rồi hống một tiếng dài như đầu đàn gọi bầy. Thú trên sân cắn hăng hơn, còn chủ thì dồn sức cho đòn kế."],["item.van_co_phien","Vạn Cổ Lâm Thân","Vạn Cổ Phiên",5,"phap_khi","moc","cong","single","banner","vfx_war_banner","sky_vortex_open","banner_plant_dominion","multi_shockwave_pulse","jade_spring","high_dive",127456,"Cờ đen dệt từ tơ của vạn con tằm độc, phất một cái là mây trùng ụp xuống. Có đàn cổ đi kèm thì mây dày gấp mấy lần."],["item.van_trung_qua_canh","Vạn Trùng Quá Cảnh","Vạn Trùng Quá Cảnh",5,"cong_phap","moc","cong","all","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","heavenly_pillar_burst","venom_jade","orbit_left",121339,"Thổi một tiếng còi xương, đốt ma niệm làm mồi, trùng độc trong vòng mười dặm bò ra như nước vỡ bờ. Bầy trùng đi qua chỗ nào, cỏ chỗ ấy trụi đến gốc."],["item.van_doc_phien","Vạn Độc Chướng Khí","Vạn Độc Phiên",5,"phap_khi","moc","cong","all","banner","vfx_war_banner","qi_gather_hand","banner_plant_dominion","gale_cyclone_burst","venom_jade","sweep_right",127321,"Cờ đen thêu trăm loài độc trùng, cán là xương sống một con rết yêu. Phất một lượt, khói xanh lan khắp, cỏ dưới chân héo vàng."],["item.xa_cot_huyet_truong","Xà Cốt Phệ Sinh","Xà Cốt Huyết Trượng",5,"phap_khi","moc,tho","cong","single","staff","vfx_spear_dragon","pincer_swirls","staff_dharma_slam","heavenly_pillar_burst","emerald_jade","high_dive",3467,"Trấn điện chi bảo, xương sống một con xà tu từng được dân thờ làm thần, ngâm đầm máu ba trăm năm. Trượng chạm vào ai, vết thương kẻ đó thôi lành."],["item.quy_than_phu_the","Ác Quỷ Phụ Thân","Quỷ Thần Phụ Thể",5,"cong_phap","moc","cong","single","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","gale_cyclone_burst","emerald_jade","high_dive",4705,"Đốt ma niệm mời ác quỷ nhập vào tay mình trong một chiêu, cú đánh xé toạc hộ thể của kẻ trúng. Quỷ đi rồi, lòng người thi pháp nhẹ hẳn như vừa trút gánh."],["item.van_thu_trieu_phong","Bách Thú Khiếu Phong","Vạn Thú Triều Phong",5,"cong_phap","phong","hoi_phuc","allies","spear","vfx_spear_dragon","silk_updraft","world_tree_spring_bloom","vitality_petal_bloom","emerald_jade","high_dive",123913,"Tiếng hú của người ngự thú gọi gió về, gió mang hơi người tới từng con thú trong bầy. Vết thương bầy thú khép lại, chân cẳng cả phe theo gió mà nhanh lên."],["item.cuong_phong_phu","Cuồng Phong Phù","Cuồng Phong Phù",5,"phu_luc","phong","cong","all","talisman","vfx_talisman_jade","sky_vortex_open","talisman_cage_detonate","cross_shui_mo_slash","jade_spring","high_dive",212,"Nét phù vẽ bằng lông thanh điểu, phải chặn đá mới nằm yên. Kích phát thì gió lốc quét cả bãi, không kẻ địch nào đứng vững."],["item.cuu_tieu_phong_phu","Cửu Tiêu Phong Phù","Cửu Tiêu Phong Phù",5,"phu_luc","phong","cong","single","talisman","vfx_talisman_jade","qi_gather_hand","talisman_cage_detonate","cross_shui_mo_slash","celestial_steel","sweep_right",94181,"Nét phù vẽ bằng ngòi xương hạc tiên, giấy cầm lên tự bay. Kích phát thì gió từ chín tầng trời giáng xuống thành một lưỡi đao xanh."],["item.long_quyen_quyet","Long Quyển Bạt Địa","Long Quyển Quyết",5,"cong_phap","phong","khong_che","spread","tornado","vfx_jade_dragon","sky_vortex_open","tornado_spiral_lift","gale_cyclone_burst","jade_spring","sanctuary_pan",532,"Xoay hai tay gọi một cột gió xoáy, nhấc bổng mấy người khỏi mặt đất. Kẻ bị cuốn chới với giữa không trung, không ra tay được."],["item.luu_van_phi_kiem","Lưu Vân Truy Ảnh","Lưu Vân Phi Kiếm",5,"phap_khi","phong","cong","single","sword","vfx_sword_jade","sky_vortex_open","triple_x_cross_blitz","cross_shui_mo_slash","jade_spring","low_uppercut",5797,"Phi kiếm mỏng như lá lúa, thân kiếm có vân mây trôi. Kiếm bay ra kéo theo gió, người điều kiếm cũng theo gió mà nhanh hơn một nhịp."],["item.phong_luan_phi_hoan","Phong Luân Liên Hoàn","Phong Luân Phi Hoàn",5,"phap_khi","phong","cong","spread","chakra","vfx_chakra_jade","ground_swirl","orbit_chakram_bloom","multi_shockwave_pulse","emerald_jade","high_dive",2409,"Vòng thép rìa sắc, khắc phong văn kín hai mặt. Ném ra nó lượn một vòng cắt qua mọi cổ trên đường rồi mới về tay."],["item.phi_lan_tieu","Trào Phong Hồi Toàn","Phi Lân Tiêu",5,"phap_khi","phong","cong","spread","flute","vfx_rose_guqin","pincer_swirls","sonic_concentric_rings","gale_cyclone_burst","jade_spring","sweep_right",3623,"Bảy phi tiêu mỏng mài từ vảy long tử ngồi mái điện. Ném ra không rơi mà lượn, qua hết đám địch mới quay về tay."],["item.vo_anh_ngoa","Vô Ảnh Thích Sát","Vô Ảnh Ngoa",5,"phap_khi","phong","cong","single","flute","vfx_rose_guqin","sky_vortex_open","sonic_concentric_rings","gale_cyclone_burst","celestial_steel","orbit_left",3556,"Đôi giày vải đen đế lót lông cú, bước lên mái ngói không một tiếng động. Người mang giày lướt qua sau lưng địch, để lại một vết cắt rồi đã đứng chỗ khác."],["item.van_hu_kiem","Vạn Pháp Quy Nhất","Vân Hư Kiếm",5,"phap_khi","phong","cong","single","sword","vfx_sword_jade","sky_vortex_open","overhead_cleave_arc","gale_cyclone_burst","celestial_steel","sweep_right",126847,"Bội kiếm của Vân Hư Tử, người học trăm nhà mà chết ở Kết Đan. Mỗi lần xuất kiếm, tạp khí bám trên người chủ bị gạt sạch, chỉ còn một đường kiếm."],["item.ban_son_an","Bàn Sơn Trấn Áp","Bàn Sơn Ấn",5,"phap_khi","tho","khong_che","all","seal","vfx_mountain_seal","ground_swirl","heavenly_guillotine_drop","heavenly_pillar_burst","antique_bronze","orbit_left",5813,"Ấn đá đẽo từ chân núi Trung Châu trước ngày chìm. Ném ra thì nặng như cả quả núi đè xuống."],["item.bat_dong_minh_vuong_kinh","Bất Động Minh Vương","Bất Động Minh Vương Kinh",5,"cong_phap","tho","thu","allies","saber","vfx_saber_dragon","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","amber_mountain","low_uppercut",6654,"Kinh hộ pháp của nhà chùa. Người tụng hiện pháp tướng Minh Vương ngồi xếp bằng, đè cả một vùng xuống đất, đao kiếm chém vào như chém núi."],["item.ngu_chuong_huyen_cong","Chướng Vụ Phong Lâm","Ngũ Chướng Huyền Công",5,"cong_phap","tho","cong","spread","needle","vfx_sword","ground_swirl","seven_star_pin_volley","tectonic_shatter","antique_bronze","sweep_right",51925,"Gom năm thứ chướng khí của đầm lầy, núi đá, hang sâu, rừng già, bãi tha ma vào lòng bàn tay rồi vung ra thành màn sương vàng. Khí độc dội ngược làm ma niệm người vung dày thêm."],["item.giao_boi_ngoc_tran","Giao Bôi Cộng Ẩm","Giao Bôi Ngọc Trản",5,"phap_khi","tho","hoi_phuc","allies","dragon","vfx_jade_dragon","sanctuary_mist_rise","world_tree_spring_bloom","vitality_petal_bloom","imperial_gold","zoom_punch",4364,"Đôi chén ngọc dùng trong lễ uống rượu giao bôi, rót một lần là đầy cả hai. Người cùng uống thấy vết thương ấm lên mà lành, rượu ấy lấy từ đâu thì đừng hỏi."],["item.huyet_thi_phan_chu","Huyết Thi Phản Phệ","Huyết Thi Phản Chú",5,"cong_phap","tho","thu","single","talisman","vfx_talisman_gold","qi_gather_hand","talisman_cage_detonate","sanctuary_wave_pulse","antique_bronze","high_dive",3911,"Chủ vẽ chú bằng máu mình lên trán đàn xác, máu chung một mạch. Xác cắn dữ hơn, kẻ nào chém vào chủ thì vết thương dội ngược về tay kẻ ấy."],["item.khu_thi_linh","Khu Thi Nhiếp Hồn","Khu Thi Linh",5,"phap_khi","tho","khong_che","single","bell","vfx_golden_bell","qi_gather_hand","bell_triple_toll","pyro_detonation","imperial_gold","low_uppercut",3278,"Chuông đồng đen treo lá phù luyện thi, trong lòng chuông là một cục thi khí đông cứng. Ma tu lắc nó để lùa xác; người sống nghe thì chân tay cứng đờ."],["item.khon_long_phu","Khốn Long Phù","Khốn Long Phù",5,"phu_luc","tho","khong_che","single","talisman","vfx_talisman_gold","qi_gather_hand","talisman_cage_detonate","heavenly_pillar_burst","amber_mountain","zoom_punch",6194,"Mực trộn hạch sơn tinh, nét phù cuộn thành một vòng xích. Ném trúng thì đất dưới chân đối thủ dựng lên khóa chặt, giãy một lượt mới ra."],["item.tu_kim_lien_dinh","Liên Đỉnh Hộ Thân","Tử Kim Liên Đỉnh",5,"phap_khi","tho","thu","single","cauldron","vfx_bronze_cauldron","sanctuary_mist_rise","cauldron_refine_cage","multi_shockwave_pulse","imperial_gold","low_uppercut",7520,"Trấn môn chi bảo, đỉnh đồng tím đúc hình đài sen, khói thuốc trăm năm còn bám thành. Úp đỉnh lên đầu thì khói đặc như vách, khí độc trên người cũng bị hút vào."],["item.long_boi_trong_kiem","Long Bối Khai Sơn","Long Bối Trọng Kiếm",5,"cong_phap","tho","cong","single","sword","vfx_sword_gold","qi_gather_hand","overhead_cleave_arc","heavenly_pillar_burst","imperial_gold","low_uppercut",5978,"Kiếm nặng như sống lưng rồng, không chém mà nện xuống. Hộ thuẫn nào đỡ đòn này cũng vỡ làm đôi."],["item.van_tam_nghien","Nghiên Mặc Cấm Thuẫn","Văn Tâm Nghiên",5,"phap_khi","tho","cong","single","xuanwu","vfx_aegis_gold","clean_flash_draw","aegis_hex_fortress","heavenly_pillar_burst","amber_mountain","sweep_right",4035,"Nghiên mực mài từ đá đáy suối, mực trong nghiên không bao giờ khô. Hất một vệt mực vào kẻ địch, thuẫn hộ thân rạn ra, cả phe địch tạm thời khó dựng thuẫn mới."],["item.kim_lu_ngoc_y","Ngọc Y Hộ Thi","Kim Lũ Ngọc Y",5,"phap_khi","tho","thu","self","nether","vfx_nether_portal","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","imperial_gold","high_dive",95,"Áo liệm kết từ hai nghìn mảnh ngọc bằng chỉ vàng, đào từ mộ một vị vương. Thi tu khoác vào, đòn chết đánh tới cũng còn giữ được một hơi."],["item.phe_than_huyet_chuong","Phệ Thần Huyết Chưởng","Phệ Thần Huyết Chưởng",5,"cong_phap","tho","cong","single","palm","vfx_buddha_palm","ground_swirl","heavenly_guillotine_drop","pyro_detonation","antique_bronze","low_uppercut",4321,"Chưởng luyện trên xác \"thần\" miếu làng bị phá, móc lấy chút hương hỏa còn sót. Vết thương trên người địch toác cả ra, phúc khí của nó thì sang tay người ra chưởng."],["item.thi_hoang_an","Thi Hoàng Giáng Ấn","Thi Hoàng Ấn",5,"phap_khi","tho","cong","single","seal","vfx_mountain_seal","qi_gather_hand","heavenly_guillotine_drop","multi_shockwave_pulse","antique_bronze","sanctuary_pan",6,"Ấn đá đen khắc đầu Thi Vương, đè xuống là đốt sạch ma niệm dồn thành một đòn. Đánh xong lòng bàn tay còn bốc khói lạnh."],["item.thi_vuong_quyen","Thi Vương Băng Nhạc","Thi Vương Quyền",5,"cong_phap","tho","cong","single","fist","vfx_titan_fist","earth_fissure_charge","titan_fist_barrage","pyro_detonation","amber_mountain","low_uppercut",3308,"Quyền của thi vương trong cổ mộ, đấm một cái nát cả bia đá. Đánh hăng thì thi khí cuộn ngược vào lòng, ma niệm lên nhanh."],["item.thich_khong_thien_dinh","Thiền Tâm Bất Động","Thích Không Thiền Định",5,"cong_phap","tho","thu","single","seal","vfx_mountain_seal","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","antique_bronze","sweep_right",8147,"Pháp nhập định của tổ sư Thích Không, tương truyền ngồi giữa vòng vây bộ lạc phương nam ba ngày không ngã. Thân như núi, tâm như nước lặng, độc hay tà đều trôi đi."],["item.toai_thach_chau","Thạch Vũ Phân Phi","Toái Thạch Châu",5,"phap_khi","tho","cong","spread","orb","vfx_solar_sun","clean_flash_draw","orb_armillary_supernova","pyro_detonation","amber_mountain","sanctuary_pan",4899,"Hạt châu đá xám ruột rỗng, ném xuống là vỡ thành mưa đá bắn khắp bốn phía. Đá vụn bay về bám lên người chủ thành một lớp vỏ."],["item.bi_hi_tran_bi","Trấn Bi Hộ Thể","Bí Hí Trấn Bi",5,"phap_khi","tho","thu","single","seal","vfx_mountain_seal","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","amber_mountain","zoom_punch",3085,"Tấm bia đá nhỏ bằng bàn tay, mặt sau ghép mai long tử, chữ khắc ngược. Dựng xuống trước mặt thì nặng như cối xay, đòn đánh vào chỉ làm bia rung."],["item.tran_nhac_quyen","Trấn Nhạc Nhất Quyền","Trấn Nhạc Quyền",5,"cong_phap","tho","cong","single","fist","vfx_titan_fist","ground_swirl","titan_fist_barrage","multi_shockwave_pulse","antique_bronze","zoom_punch",11221,"Quyền pháp chân truyền Huyền Vũ Môn. Mỗi quyền đánh ra, khí huyết còn đọng lại trong cánh tay, quyền sau nặng hơn quyền trước."],["item.tan_duong_kiem","Tàn Dương Tái Khởi","Tàn Dương Kiếm",5,"phap_khi","tho,hoa","cong","single","sword","vfx_sword","ground_swirl","overhead_cleave_arc","pyro_detonation","antique_bronze","orbit_left",3169,"Trấn môn kiếm của Bách Long Môn, chuôi bọc da cũ sờn. Vung lên thì lưỡi kiếm đỏ như đèn lồng giữa đêm, người Tây Quan nhìn thấy mà không ai dám nói."],["item.tuc_nhuong","Tức Nhưỡng Sinh Cơ","Tức Nhưỡng",5,"phap_khi","tho","hoi_phuc","single","spear","vfx_spear_dragon","sanctuary_mist_rise","world_tree_spring_bloom","sanctuary_wave_pulse","imperial_gold","sweep_right",1812,"Một nắm đất tự lớn, bốc ra bao nhiêu thì đêm sau lại đầy bấy nhiêu. Đắp lên vết thương, đất mọc thành thịt."],["item.dai_bi_chu","Từ Âm Phổ Tế","Đại Bi Chú",5,"cong_phap","tho","hoi_phuc","allies","seal","vfx_mountain_seal","silk_updraft","world_tree_spring_bloom","vitality_petal_bloom","antique_bronze","sanctuary_pan",6493,"Chú tụng bên giường người bệnh trong chùa. Tiếng tụng trầm như đất, vết thương của người nghe khép lại theo từng câu."],["item.van_khoi_trieu_tong","Vạn Khôi Triều Tông","Vạn Khôi Triều Tông",5,"cong_phap","tho","cong","single","flute","vfx_jade_guqin","qi_gather_hand","sonic_concentric_rings","tectonic_shatter","amber_mountain","high_dive",128210,"Trấn phái lệnh pháp của Tiên Đạo Môn. Chủ đánh trước một chưởng làm rạn giáp địch, rồi mọi khôi lỗi trên sân cùng dồn vào chỗ rạn, như sông về biển."],["item.huyen_vu_doi_son_quyen","Đội Sơn Phá Nhạc","Huyền Vũ Đội Sơn Quyền",5,"cong_phap","tho","cong","single","xuanwu","vfx_xuanwu_shield","clean_flash_draw","aegis_hex_fortress","tectonic_shatter","imperial_gold","high_dive",7951,"Quyền pháp đệ tử Huyền Vũ luyện khi giữ dãy núi chặn yêu tộc, lưng đội cả sức núi mà đánh ra. Ra quyền xong thân vẫn đứng vững như mai rùa."],["item.bich_ngoc_phu_but","Bút Hạ Thành Phù","Bích Ngọc Phù Bút",5,"phap_khi","thuy","cong","spread","brush","vfx_talisman_crimson","ground_swirl","brush_calligraphy_seal","frost_crystal_shatter","abyssal_sapphire","orbit_left",2187,"Trấn cung chi bảo, cán ngọc bích, ngòi lông cáo trắng. Bút vạch trong không, phù in lên mấy kẻ đứng gần, nét sau rơi trúng phù cũ thì nổ."],["item.phan_quan_but","Câu Danh Đoạt Mệnh","Phán Quan Bút",5,"phap_khi","thuy","cong","single","brush","vfx_talisman_crimson","sky_vortex_open","brush_calligraphy_seal","tidal_vortex_crash","glacial_crystal","low_uppercut",8536,"Cây bút lông đen chấm mực pha máu, tương truyền chép từ bút của phán quan dưới âm ty. Gạch một nét lên dấu hồn của ai, hồn ấy rách toạc."],["item.co_huyet_phan_bo","Cổ Huyết Phản Bộ","Cổ Huyết Phản Bộ",5,"cong_phap","thuy","hoi_phuc","single","nether","vfx_nether_portal","ground_swirl","world_tree_spring_bloom","vitality_petal_bloom","abyssal_sapphire","sweep_right",8755,"Cổ ăn máu chủ mà lớn, lúc chủ nguy thì nhả máu trả lại. Con khỏe nhất trong đàn héo đi một vòng, vết thương của chủ liền da."],["item.ngu_co_dich","Cổ Địch Khiên Hồn","Ngự Cổ Địch",5,"phap_khi","thuy","khong_che","single","flute","vfx_jade_guqin","sky_vortex_open","sonic_concentric_rings","frost_crystal_shatter","glacial_crystal","orbit_left",6094,"Sáo xương trắng, thổi lên không thành tiếng mà cổ trùng trong người khác nghe được. Đốt ma niệm thổi một khúc, cổ đã lén gieo trong máu kẻ địch cựa mình, kẻ đó đứng sững tại chỗ."],["item.cuu_cot_cau_hon","Cửu Cốt Câu Hồn","Cửu Cốt Câu Hồn",5,"cong_phap","thuy","cong","spread","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","gale_cyclone_burst","azure_pearl","sanctuary_pan",94797,"Chín móc xương bay ra, móc vào ai thì để lại một dấu hồn. Đệ tử Cửu Cốt Động thích đánh nhau, nên câu xong một lượt là lao vào nện tiếp."],["bo.cuu_cot_khoa_hon","Cửu U Tỏa Phách","Cửu Cốt Khóa Hồn",5,"bo_tuyet_chieu","thuy,moc","khong_che","all","chain","vfx_bagua","pincer_swirls","nether_chain_prison","frost_crystal_shatter","glacial_crystal","sweep_right",98718,"Chín đốt xương thành lồng, hồn nào cũng có chỗ nhốt."],["item.huyet_phuoc_chu","Huyết Ti Phược Thân","Huyết Phược Chú",5,"cong_phap","thuy","khong_che","single","talisman","vfx_talisman_ice","sky_vortex_open","talisman_cage_detonate","frost_crystal_shatter","azure_pearl","sweep_right",7627,"Niệm chú thì máu trong người kẻ địch kết thành tơ, tự trói lấy gân cốt. Kẻ trúng đứng cứng, mạch máu nổi lằn đỏ dưới da."],["item.huyen_vu_thuan","Huyền Vũ Trấn Ba","Huyền Vũ Thuẫn",5,"phap_khi","thuy","thu","single","xuanwu","vfx_xuanwu_shield","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","azure_pearl","orbit_left",34693,"Khiên tròn ghép từ mai rùa mang huyết mạch Huyền Vũ, vân nứt viền bạc. Người Bắc Minh thấy khiên này thì cúi đầu trước, hỏi chuyện sau."],["bo.thien_ngoc_han_doc","Hàn Ngọc Tán Độc","Thiên Ngọc Hàn Độc",5,"bo_tuyet_chieu","thuy","cong","spread","fan","vfx_ice_lotus","ground_swirl","fan_crescent_tempest","frost_crystal_shatter","glacial_crystal","sanctuary_pan",16513,"Ngọc vỡ thì độc tan, bụi ngọc lạnh rơi xuống lại thành độc mới."],["item.thien_ngoc_doc_ho","Hàn Ngọc Độc Vụ","Thiên Ngọc Độc Hồ",5,"phap_khi","thuy","cong","spread","ice","vfx_ice_crystal","clean_flash_draw","glacier_tomb_encase","cross_shui_mo_slash","glacial_crystal","low_uppercut",17164,"Bầu ngọc xanh cốc chủ đời đầu khoét từ khối ngọc lạnh dưới đáy hồ. Mở nút, sương độc lan ra ăn mòn cả hộ thuẫn lẫn da thịt."],["item.ngao_duong_han_trieu_chuong","Hàn Triều Phách Ngạn","Ngao Dương Hàn Triều Chưởng",5,"cong_phap","thuy","cong","spread","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","gale_cyclone_burst","glacial_crystal","high_dive",394,"Chưởng pháp luyện giữa băng trôi eo Ngao Dương, chưởng lực như sóng lạnh đập bờ. Kẻ trúng tê cóng, giáp giòn như băng mỏng."],["item.hoi_trieu_hoan","Hồi Triều Đoạt Linh","Hồi Triều Hoàn",5,"phap_khi","thuy","cong","single","chakra","vfx_chakra_ice","silk_updraft","orbit_chakram_bloom","frost_crystal_shatter","abyssal_sapphire","sweep_right",8960,"Vòng ngọc xanh giấu trong chuông của khôi lỗi tuần điện, ném ra thì quay về như con nước rút. Nước rút đi mang theo cả linh khí bám trên người đối thủ, để lại hơi lạnh."],["item.cuu_cot_hon_co","Hồn Cổ Phệ Phách","Cửu Cốt Hồn Cổ",5,"phap_khi","thuy,moc","cong","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","gale_cyclone_burst","azure_pearl","orbit_left",96786,"Trấn động chi bảo, trống bịt da người, dùi là hai khúc xương ống chân. Gõ một tiếng, kẻ trên người càng mang nhiều vết thương thì hồn càng bị cắn đau."],["item.me_tinh_kinh","Kính Hoa Mê Tình","Mê Tình Kính",5,"phap_khi","thuy","khong_che","spread","mirror","vfx_bagua","silk_updraft","mirror_refraction_prism","tidal_vortex_crash","glacial_crystal","zoom_punch",5883,"Gương đồng mặt mờ hơi nước, ai soi vào cũng thấy mình đẹp hơn. Giơ lên giữa trận, cả đám địch quên mất mình đến để làm gì."],["item.ngan_ha_dao_quyen","Ngân Hà Đảo Quyển","Ngân Hà Đảo Quyển",5,"cong_phap","thuy","cong","all","sword","vfx_sword","halo_behind_3d","triple_x_cross_blitz","tidal_vortex_crash","abyssal_sapphire","zoom_punch",8896,"Vạn đạo kiếm khí cuộn thành một dòng sông bạc trút xuống cả trận. Nước kiếm rút đi, kẻ trúng còn run vì lạnh mấy hiệp."],["item.ngoc_phu_phong_cam","Ngọc Phù Phong Cấm","Ngọc Phù Phong Cấm",5,"cong_phap","thuy","khong_che","single","talisman","vfx_talisman_ice","silk_updraft","talisman_cage_detonate","frost_crystal_shatter","abyssal_sapphire","high_dive",658,"Một lá phù ngọc dán lên người, kẻ trúng đứng cứng như tượng. Phù còn rút cạn thuẫn hộ thân, gỡ ra rồi dựng lại cũng chỉ được nửa."],["item.ngoc_toai_doc_bao","Ngọc Toái Độc Bạo","Ngọc Toái Độc Bạo",5,"cong_phap","thuy","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","gale_cyclone_burst","abyssal_sapphire","zoom_punch",15703,"Trấn phái độc công của Thiên Ngọc Cốc. Một chưởng đánh vào, mọi vảy ngọc độc đã gieo trong người địch vỡ cùng lúc, mảnh vỡ lạnh như băng."],["item.vinh_trieu_chuong","Nộ Đào Bài Không","Vĩnh Triều Chưởng",5,"cong_phap","thuy","cong","spread","palm","vfx_buddha_palm","ground_swirl","heavenly_guillotine_drop","frost_crystal_shatter","abyssal_sapphire","low_uppercut",8115,"Chép từ Trung Châu, người soạn tận mắt thấy biển Vĩnh Triều nuốt đất. Chưởng ra từng lớp như sóng, lớp sau nặng hơn lớp trước."],["item.thanh_lien_phu","Thanh Liên Phù","Thanh Liên Phù",5,"phu_luc","thuy","hoi_phuc","single","talisman","vfx_talisman_ice","ground_swirl","talisman_cage_detonate","vitality_petal_bloom","azure_pearl","zoom_punch",8211,"Vẽ quanh một cánh giao châu liên ép khô. Đốt lên thì một đóa sen xanh nở dưới chân, hương sen theo hơi thở hàn gắn kinh mạch."],["item.khon_yeu_tac","Triền Cân Tỏa Lực","Khốn Yêu Tác",5,"phap_khi","thuy","cong","single","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","glacial_crystal","orbit_left",4355,"Dây gân giao long ngâm nước đầm trăm năm, quấn vào đâu thì vết thương chỗ ấy thôi liền. Con thú bị trói không gượng lại được, đợi nó gục hẳn thì vòng dây thành vòng khế."],["item.huyet_than_tai_tao","Tích Huyết Trùng Sinh","Huyết Thần Tái Tạo",5,"cong_phap","thuy","hoi_phuc","single","nether","vfx_blood_moon","starlight_gather","world_tree_spring_bloom","sanctuary_wave_pulse","abyssal_sapphire","high_dive",8590,"Ma công giữ mạng, đốt ma niệm gom máu đã đổ quanh mình mà đắp lại thân. Vết chém vừa há đã khép, chỉ còn mùi tanh đọng trên áo."],["item.tinh_ue_phu_but","Tịnh Thủy Hóa Uế","Tịnh Uế Phù Bút",5,"phap_khi","thuy","hoi_phuc","allies","brush","vfx_talisman_crimson","ground_swirl","world_tree_spring_bloom","vitality_petal_bloom","abyssal_sapphire","high_dive",2527,"Bút lông đuôi bạch lộc, ngòi ngâm nước suối đầu nguồn. Vẽ một nét giữa không, nước trong rưới xuống phe mình, độc, lửa, hàn khí trên người trôi theo."],["item.dao_hai_chuy","Đảo Hải Phiên Ba","Đảo Hải Chùy",5,"phap_khi","thuy","cong","spread","hammer","vfx_mountain_seal","storm_clouds_thunder","hammer_thunder_smash","heavenly_pillar_burst","azure_pearl","zoom_punch",30848,"Chùy đôi Huyền Vũ Môn rèn bằng sắt vớt dưới đáy biển Bắc Minh. Nện xuống đất, sóng khí dội ra bốn phía như biển lật."],["item.hong_phan_kho_lau","Bạch Cốt Hồng Nhan","Hồng Phấn Khô Lâu",5,"cong_phap","vo_sac","khong_che","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","cross_shui_mo_slash","cosmic_amethyst","sanctuary_pan",3978,"Trong mắt kẻ trúng chiêu là giai nhân tuyệt sắc, trong mắt người dùng chỉ là bộ xương phủ phấn. Luyện lâu, nhìn ai cũng thấy xương."],["item.huyet_nguc_cot_dao","Huyết Chiến Bất Hưu","Huyết Ngục Cốt Đao",5,"phap_khi","vo_sac","cong","single","saber","vfx_saber_dragon","sky_vortex_open","overhead_cleave_arc","heavenly_pillar_burst","imperial_gold","high_dive",460,"Đao mài từ xương sống yêu lang vương Lang Lĩnh, ban cho kẻ đứng đầu bảng cống hiến. Cầm đao thì máu chảy cạn vẫn chưa chịu ngã."],["item.huyet_tran_phong_quan","Huyết Trận Phong Quan","Huyết Trận Phong Quan",5,"cong_phap","vo_sac","khong_che","all","talisman","vfx_talisman_gold","silk_updraft","talisman_cage_detonate","heavenly_pillar_burst","cosmic_amethyst","sweep_right",5708,"Huyết trận năm Huyết Lương chi biến từng chặn thú triều trước Uy Vân Kinh, nay thu nhỏ vào một người. Đốt ma niệm vẽ trận, cả bầy địch đứng chôn chân trong màn máu."],["item.long_tuong_ba_the","Long Tượng Hộ Thể","Long Tượng Bá Thể",5,"cong_phap","vo_sac","thu","single","xuanwu","vfx_aegis_gold","qi_gather_hand","aegis_hex_fortress","sanctuary_wave_pulse","cosmic_amethyst","sweep_right",3399,"Luyện đủ sức mười rồng mười voi thì thân như tường thành. Người luyện đứng yên giữa trận, mặc cho pháp thuật dội vào."],["item.nhiep_hon_dai_phap","Nhiếp Hồn Đoạt Phách","Nhiếp Hồn Đại Pháp",5,"cong_phap","vo_sac","khong_che","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","celestial_steel","low_uppercut",891,"Ma công nhìn thẳng vào mắt mà rút hồn. Kẻ trúng đứng như tượng gỗ, trong mắt còn in bóng người thi pháp. Ma niệm sắp tràn thì cái nhìn ấy để lại dấu hồn khó gột."],["item.phuong_minh_khong_hau","Phượng Minh Đoạt Vận","Phượng Minh Không Hầu",5,"phap_khi","vo_sac","khong_che","spread","phoenix","vfx_phoenix_gold","sky_vortex_open","phoenix_high_arc_dive","pyro_detonation","celestial_steel","sanctuary_pan",4846,"Đàn không hầu hai mươi ba dây, khung uốn như cổ phượng. Tiếng đàn rót vào tai làm mấy kẻ địch ngẩn ra, linh khí đang hộ thân họ trôi theo tiếng đàn về tay người gảy."],["item.tieu_vi_cam","Quảng Lăng Tán","Tiêu Vĩ Cầm",5,"phap_khi","vo_sac","cong","all","guqin","vfx_jade_guqin","ground_swirl","sonic_concentric_rings","pyro_detonation","celestial_steel","high_dive",2229,"Cổ cầm bảy dây, đuôi đàn còn vết cháy sém vì được cứu ra từ bếp lửa. Tấu trọn một khúc, mọi kẻ địch nghe đều thấy tim đập lạc nhịp."],["item.thau_thien_huyet_thu","Thâu Thiên Đoạt Mạch","Thâu Thiên Huyết Thủ",5,"cong_phap","vo_sac","cong","single","palm","vfx_buddha_palm","silk_updraft","heavenly_guillotine_drop","multi_shockwave_pulse","imperial_gold","sanctuary_pan",1958,"Bàn tay máu thò vào kinh mạch kẻ địch, giật phép hộ thân của nó về mình. Các phong chủ Huyết Sát dùng nó trong nội đấu nhiều hơn với người ngoài."],["item.van_yeu_phien","Vạn Yêu Phệ Hồn","Vạn Yêu Phiên",5,"phap_khi","vo_sac","cong","single","banner","vfx_banner_gold","ground_swirl","banner_plant_dominion","multi_shockwave_pulse","cosmic_amethyst","orbit_left",125175,"Cờ đen luyện quanh nội đan một yêu vương. Phất cờ, bóng trăm yêu thú gầm thét lao ra. Yêu tộc thấy cờ này thì không hỏi han gì nữa."],["item.dan_hon_dang","Dẫn Hồn Quy Minh","Dẫn Hồn Đăng",6,"phap_khi","am","cong","spread","lantern","vfx_fire_lotus","qi_gather_hand","lantern_soul_orbit","nether_abyss_eruption","nether_violet","low_uppercut",8587,"Ngọn đèn lửa xanh treo trên cán xương, soi tới đâu bóng người ở đó run lên như bị gọi tên. Hồn ai đã nhìn vào lửa thì in dấu, thương thế khó lành."],["item.kho_hon_chuong","Khô Hồn Ấn Thân","Khô Hồn Chưởng",6,"cong_phap","am","cong","single","palm","vfx_buddha_palm","ground_swirl","heavenly_guillotine_drop","cross_shui_mo_slash","blood_crimson","sanctuary_pan",5417,"Chưởng ấn in lên thân địch một dấu tay xám như tro, rút sinh cơ ở chỗ ấy đi. Dấu chưa phai thì thương thế khó lành."],["item.tich_minh_phien","Tịch Minh Già Thiên","Tịch Minh Phiên",6,"phap_khi","am","khong_che","single","banner","vfx_banner_nether","ground_swirl","banner_plant_dominion","nether_abyss_eruption","nether_violet","low_uppercut",6517,"Cờ lớn bằng lụa đen, mở ra thì một vùng trời tối sầm như chạng vạng. Người đứng trong bóng cờ hít phải âm khí, môi tím tái, độc ngấm dần vào tạng phủ."],["item.doan_hon_dao","Đoạn Hồn Nhất Trảm","Đoạn Hồn Đao",6,"phap_khi","am","cong","single","saber","vfx_saber_crimson","rear_shadow_swirl","overhead_cleave_arc","cross_shui_mo_slash","nether_violet","sanctuary_pan",15084,"Đao bản rộng rèn từ sắt chém đầu ở pháp trường, lưỡi luôn đọng một lớp sương xám. Chém xuống không có tiếng gió, chỉ có hơi lạnh chạy dọc sống lưng."],["item.doan_sinh_phu","Đoạn Sinh Phù","Đoạn Sinh Phù",6,"phu_luc","am","cong","single","talisman","vfx_talisman_crimson","qi_gather_hand","talisman_cage_detonate","multi_shockwave_pulse","nether_violet","low_uppercut",6323,"Vẽ bằng tủy Phi Cương đen đặc như nhựa, tờ phù để trong hũ vẫn tự bò ra. Kích phát thì bóng đen trùm lấy đối thủ, sinh cơ trong người như bị rút cạn."],["bo.mac_uyen_doan_hon","Đoạt Phách Quy Uyên","Mặc Uyên Đoạn Hồn",6,"bo_tuyet_chieu","am","cong","single","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","cross_shui_mo_slash","blood_crimson","orbit_left",586,"Vực mực chìm hồn, đao chém hồn, ba lần qua tay thì phép hộ thân của địch cũng về tay mình."],["item.han_nguc_bang_quan","Băng Quan Phong Thân","Hàn Ngục Băng Quan",6,"phap_khi","bang","khong_che","single","coffin","vfx_ice_crystal","silk_updraft","glacier_tomb_encase","cross_shui_mo_slash","glacial_crystal","sweep_right",1244,"Cỗ quan tài băng nhỏ bằng bàn tay, ném ra thì lớn bằng người mà úp xuống đầu đối thủ. Kẻ bị nhốt đứng im hai nhịp, ra khỏi quan rồi vẫn lạnh run."],["item.han_hon_kinh","Hàn Kính Phong Hồn","Hàn Hồn Kính",6,"phap_khi","bang","khong_che","single","mirror","vfx_bagua","sky_vortex_open","mirror_refraction_prism","cross_shui_mo_slash","glacial_crystal","orbit_left",2582,"Gương đồng mặt phủ sương giá, soi vào thấy bóng mình đông cứng trong đó. Kẻ bị soi lạnh tới tận hồn, cử động không nổi."],["item.bac_phong_quyen_tuyet","Phong Tuyết Mạn Thiên","Bắc Phong Quyển Tuyết",6,"cong_phap","bang,phong","cong","spread","ice","vfx_ice_crystal","ground_swirl","glacier_tomb_encase","frost_crystal_shatter","azure_pearl","orbit_left",723,"Gió bấc cuốn tuyết quét qua mấy người một lượt, ai dính cũng run cầm cập. Người thi pháp lướt theo gió mà ra tay trước."],["item.thai_am_bang_luan","Thái Âm Hàn Nguyệt","Thái Âm Băng Luân",6,"phap_khi","bang","cong","all","chakra","vfx_chakra_ice","clean_flash_draw","orbit_chakram_bloom","frost_crystal_shatter","azure_pearl","zoom_punch",5232,"Vòng băng trắng như trăng rằm, đêm không trăng thì tự sáng. Tung lên, cả bãi đất dưới nó đóng một lớp sương dày ba tấc."],["item.tuyet_vuc_phu","Tuyết Vực Phù","Tuyết Vực Phù",6,"phu_luc","bang","cong","all","talisman","vfx_talisman_ice","halo_behind_3d","talisman_cage_detonate","multi_shockwave_pulse","azure_pearl","low_uppercut",1935,"Vẽ bằng nhựa băng tủy chi, nghiên mực đóng băng sau mỗi nét. Đốt lên thì bão tuyết trùm cả trận, băng nhọn rơi lên mọi kẻ địch."],["bo.huyen_minh_bang_quan","Vạn Lý Băng Phong","Huyền Minh Băng Quan",6,"bo_tuyet_chieu","bang","khong_che","spread","coffin","vfx_ice_crystal","silk_updraft","glacier_tomb_encase","frost_crystal_shatter","azure_pearl","high_dive",122132,"Trăng lạnh chiếu xuống, quan tài băng khép lại, đủ ba lần thì cả hàng địch đông cứng."],["item.xich_diem_than_cham","Châm Hỏa Thấu Cốt","Xích Diễm Thần Châm",6,"phap_khi","hoa","cong","single","needle","vfx_sword_crimson","ground_swirl","seven_star_pin_volley","pyro_detonation","phoenix_crimson","zoom_punch",5931,"Bó kim đỏ mảnh như sợi tóc, đầu kim ngậm một đốm lửa. Kim cắm vào thịt thì lửa cháy từ trong xương ra, dập ngoài da cũng vô ích."],["item.cuu_long_hoa_trao","Cửu Long Thổ Diễm","Cửu Long Hỏa Tráo",6,"phap_khi","hoa","cong","single","dragon","vfx_crimson_dragon","clean_flash_draw","dragon_3d_coil_plunge","tectonic_shatter","solar_amber","low_uppercut",92958,"Lồng đồng chạm chín con rồng, chụp xuống thì chín miệng rồng cùng nhả lửa. Đúc ở Trung Châu, cả lò đúc giờ nằm dưới đáy biển."],["item.huyet_ha_phien","Huyết Hà Đảo Quyển","Huyết Hà Phiên",6,"phap_khi","hoa","cong","all","banner","vfx_war_banner","sky_vortex_open","banner_plant_dominion","heavenly_pillar_burst","molten_flame","sweep_right",8782,"Cờ lụa nhuộm bằng tinh huyết Huyết Ảnh, phất lên như một dòng sông máu đổ xuống. Ma đạo giữ làm của gia truyền, chính đạo thấy là đốt."],["item.thon_huyet_ma_chuong","Huyết Ma Thôn Thiên","Thôn Huyết Ma Chưởng",6,"cong_phap","hoa","cong","single","palm","vfx_buddha_palm","clean_flash_draw","heavenly_guillotine_drop","tectonic_shatter","molten_flame","sanctuary_pan",66,"Lòng bàn tay mở một miệng máu, chưởng trúng là nuốt huyết khí kẻ địch vào thân. Ma niệm càng sát trần, miệng càng há rộng."],["item.huyet_te_phien","Huyết Tế Chiêu Hồn","Huyết Tế Phiên",6,"phap_khi","hoa","cong","all","banner","vfx_war_banner","ground_swirl","banner_plant_dominion","tectonic_shatter","molten_flame","zoom_punch",2667,"Lá phiến dệt bằng tóc người chết, phất lên là rút máu cả người phe mình về cho chủ. Giết người bằng nó thì huyết nguyên đầy."],["item.liet_diem_ho_than_quyet","Hỏa Giáp Hộ Thân","Liệt Diễm Hộ Thân Quyết",6,"cong_phap","hoa","thu","single","xuanwu","vfx_aegis_gold","qi_gather_hand","aegis_hex_fortress","sanctuary_wave_pulse","molten_flame","sanctuary_pan",8691,"Vận chân hỏa phủ quanh thân thành một lớp giáp lửa. Kẻ nào đánh vào khi giáp còn thì tay cũng bén lửa theo."],["item.van_phu_te_phat","Hỏa Phù Như Vũ","Vạn Phù Tề Phát",6,"cong_phap","hoa","cong","all","talisman","vfx_talisman_crimson","sky_vortex_open","talisman_cage_detonate","heavenly_pillar_burst","phoenix_crimson","zoom_punch",123062,"Phù sư đã vẽ hỏa phù tới mức không cần giấy, phất tay áo là trăm tờ bay ra. Mỗi tờ chỉ cháy một đốm, nhưng đốm nào cũng trúng."],["item.lieu_nguyen_phien","Liệu Nguyên Phần Dã","Liệu Nguyên Phiến",6,"phap_khi","hoa,phong","cong","all","fan","vfx_ice_lotus","ground_swirl","fan_crescent_tempest","multi_shockwave_pulse","solar_amber","orbit_left",729,"Quạt kết lông hạc lửa một chân, đầu lông bén lửa mỗi khi gió qua. Phẩy một cái, gió đưa lửa đi khắp bãi, chỗ nào có cỏ chỗ đó cháy."],["item.ly_hoa_tien_kiem","Ly Hỏa Phần Tâm","Ly Hỏa Tiên Kiếm",6,"phap_khi","hoa","cong","single","sword","vfx_sword_crimson","sky_vortex_open","seven_star_pin_volley","tectonic_shatter","solar_amber","high_dive",6842,"Thân kiếm trong suốt như thủy tinh, bên trong một ngọn lửa trắng chạy dọc sống kiếm. Rút khỏi vỏ thì mặt đất quanh chân nứt nẻ."],["item.luu_ly_tien_dang","Lưu Ly Tịnh Hỏa","Lưu Ly Tiên Đăng",6,"phap_khi","hoa","hoi_phuc","single","lantern","vfx_fire_lotus","starlight_gather","lantern_soul_orbit","vitality_petal_bloom","phoenix_crimson","sanctuary_pan",3590,"Đèn lưu ly của tiên nhân, lửa trong đèn đốt tà khí mà không đốt người."],["item.tam_muoi_hoa_phu","Tam Muội Hỏa Phù","Tam Muội Hỏa Phù",6,"phu_luc","hoa","cong","single","talisman","vfx_talisman_crimson","halo_behind_3d","talisman_cage_detonate","pyro_detonation","solar_amber","sanctuary_pan",38820,"Mực hơ qua lửa đốt cành ngô đồng, giấy đỏ ửng như than. Ngọn lửa phù bám vào đâu cháy tới đó, nước dội không tắt."],["item.thi_huyet_ma_thuong","Thị Huyết Đột Thứ","Thị Huyết Ma Thương",6,"phap_khi","hoa","cong","single","spear","vfx_spear_crimson","ground_swirl","mach_pierce_thrust","pyro_detonation","molten_flame","sanctuary_pan",1521,"Thương sắt đen, mũi thương có rãnh dẫn máu chảy ngược vào cán. Mỗi lần đâm trúng, sát khí theo máu dội vào lòng người cầm, đâm càng nhiều càng khó buông."],["item.tran_quy_phu","Trấn Quỷ Phù","Trấn Quỷ Phù",6,"phu_luc","hoa","cong","single","talisman","vfx_talisman_crimson","halo_behind_3d","talisman_cage_detonate","heavenly_pillar_burst","molten_flame","sanctuary_pan",5200,"Thắp Cửu U Âm Hỏa làm đèn mà vẽ, nét phù xanh lét, cầm vào lạnh tay. Kích phát thì lửa xanh trùm lên đối thủ, đốt cả thịt lẫn hồn."],["item.viem_nguc_toa","Viêm Ngục Phược Thân","Viêm Ngục Tỏa",6,"phap_khi","hoa","khong_che","single","chain","vfx_bagua","ground_swirl","nether_chain_prison","multi_shockwave_pulse","solar_amber","orbit_left",7141,"Xích sắt đỏ của hình đường, chuyên trói phản đồ trước khi xử. Kẻ nào đang bị lửa đốt thì càng khó giằng ra."],["item.tu_viem_dinh","Vạn Hỏa Quy Đỉnh","Tụ Viêm Đỉnh",6,"phap_khi","hoa","cong","all","cauldron","vfx_bronze_cauldron","qi_gather_hand","cauldron_refine_cage","pyro_detonation","molten_flame","orbit_left",126531,"Đỉnh đồng ba chân, miệng đỉnh hút lửa như hút nước. Lật đỉnh lên, bao nhiêu lửa đang cháy trên người địch đều bị gom về một mối."],["item.xich_luyen_ma_dao","Xích Luyện Đoạn Hồn","Xích Luyện Ma Đao",6,"cong_phap","hoa","cong","single","saber","vfx_saber_crimson","qi_gather_hand","overhead_cleave_arc","pyro_detonation","solar_amber","orbit_left",5065,"Đao pháp luyện bằng máu của trăm kẻ bại trận, lưỡi đao khí đỏ như sắt mới ra lò. Chém một nhát, máu kẻ trúng và ma niệm người cầm đao cùng trào lên."],["item.xich_viem_dao","Xích Viêm Liệt Trảm","Xích Viêm Đao",6,"phap_khi","hoa","cong","single","saber","vfx_saber_crimson","silk_updraft","overhead_cleave_arc","pyro_detonation","solar_amber","high_dive",488,"Đao nung trong lò dung nham bảy bảy bốn chín ngày, lưỡi đỏ không bao giờ nguội. Chém vào chỗ đang cháy thì lửa bén thêm, vết thương toác sâu hơn."],["item.phan_thi_quyet","Âm Hỏa Thiêu Cốt","Phần Thi Quyết",6,"cong_phap","hoa","cong","spread","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","nether_abyss_eruption","solar_amber","sweep_right",2490,"Luyện lửa từ mỡ xác trong lò kín, lửa đen không khói, chỉ cháy thịt người. Phải đốt ma niệm làm bấc mới thả được một trận lửa."],["item.thien_cong_ngu_khi","Bách Binh Liệt Giáp","Thiên Công Ngự Khí",6,"cong_phap","kim","cong","spread","xuanwu","vfx_aegis_gold","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","orbit_left",126961,"Luyện khí sư điều một lúc mười mấy phôi binh khí còn đỏ lửa. Chúng bay ra cắm vào mấy kẻ địch, rút ra thì giáp rạn, hộ thuẫn thủng theo."],["item.than_chung_mo_co","Bách Bát Chung Thanh","Thần Chung Mộ Cổ",6,"cong_phap","kim","cong","single","bell","vfx_golden_bell","halo_behind_3d","bell_triple_toll","pyro_detonation","imperial_gold","sanctuary_pan",122870,"Một trăm lẻ tám tiếng chuông sớm gõ liền một hơi. Kẻ nghe như vừa tỉnh mộng, linh khí đang hộ thân bỏ chủ mà theo tiếng chuông về, vết thương cũng thôi lành."],["item.ban_long_thuan","Khí Linh Hộ Chủ","Bàn Long Thuẫn",6,"phap_khi","kim","thu","single","xuanwu","vfx_aegis_gold","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","sanctuary_pan",5914,"Mặt thuẫn khắc con rồng cuộn, khí linh trong đó đã biết nhận chủ. Gặp nguy nó tự dựng thuẫn, rồi gầm lên một tiếng thúc chủ ra tay."],["bo.hang_ma_la_han","Kim Cương Bất Hoại","Hàng Ma La Hán",6,"bo_tuyet_chieu","kim,tho","thu","single","xuanwu","vfx_aegis_gold","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","solar_amber","low_uppercut",7841,"Châu đánh, chày giáng, chú niệm, ba lần qua tay thì kim thân tự hiện."],["item.phe_bao_kim_hap","Kim Trùng Thực Bảo","Phệ Bảo Kim Hạp",6,"phap_khi","kim","cong","single","needle","vfx_sword","ground_swirl","seven_star_pin_volley","heavenly_pillar_burst","solar_amber","low_uppercut",6561,"Hộp đồng thau đục lỗ chân kim, trong nuôi một ổ kim trùng chỉ ăn pháp bảo. Mở nắp, cả ổ bâu lên hộ thuẫn của địch mà gặm, đàn trên sân càng đông thuẫn càng mau thủng."],["bo.kim_toa_tran_son","Kim Tỏa Phong Sơn","Kim Tỏa Trấn Sơn",6,"bo_tuyet_chieu","kim,tho","khong_che","spread","chain","vfx_bagua","pincer_swirls","nether_chain_prison","cross_shui_mo_slash","imperial_gold","sanctuary_pan",6550,"Xích vàng khóa đất, trận bàn đè núi; ba lần dựng trận thì cửa trận tự khép, kẻ bên trong khó lòng nhúc nhích."],["item.hang_ma_kim_xu","Kim Xử Hàng Ma","Hàng Ma Kim Xử",6,"phap_khi","kim","cong","single","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","nether_abyss_eruption","solar_amber","sweep_right",1661,"Chày kim cương thủ tọa Kim Đạo Tự cầm giữ cổng chùa. Ma tu trúng một chày, ma khí trong người tan như sương gặp nắng."],["item.kinh_hong_tien_kiem","Kinh Hồng Nhất Kiếm","Kinh Hồng Tiên Kiếm",6,"phap_khi","kim","cong","single","sword","vfx_sword_gold","silk_updraft","ground_eruption_chain","pyro_detonation","imperial_gold","sweep_right",18118,"Phi kiếm một tiên nhân Linh giới đánh rơi lúc Thiên Môn khép. Bay ra nhanh như chim hồng giật mình, người trúng kiếm chưa kịp nghe tiếng gió."],["item.liet_ho_dao","Liệt Hổ Phân Thi","Liệt Hổ Đao",6,"phap_khi","kim","cong","single","saber","vfx_saber_dragon","pincer_swirls","overhead_cleave_arc","pyro_detonation","gilded_bronze","zoom_punch",6065,"Lưỡi đao rèn từ thép trời rơi, sống đao lồng vuốt hổ tướng. Chém xuống nghe tiếng hổ gầm, vết thương ba đường song song không chịu khép."],["item.thanh_van_to_kiem","Nhất Kiếm Khai Vân","Thanh Vân Tổ Kiếm",6,"phap_khi","kim","cong","single","sword","vfx_sword","starlight_gather","overhead_cleave_arc","multi_shockwave_pulse","solar_amber","zoom_punch",18499,"Bội kiếm của tổ sư Thanh Vân Tử, mang từ Trung Châu sang, xưa nay chỉ trưởng lão được rút. Kẻ trúng càng mang nhiều thương tích, kiếm càng chém sâu."],["item.phi_cuong_trao","Phi Cương Khô Huyết","Phi Cương Trảo",6,"phap_khi","kim","cong","single","claw","vfx_claw_gold","rear_shadow_swirl","claw_4talon_rip","cross_shui_mo_slash","solar_amber","zoom_punch",4652,"Móng vuốt sắt đen, khớp nối bằng tủy Phi Cương còn tự co duỗi. Cào trúng ai, máu quanh vết thương khô lại thành vảy đen."],["item.pha_nhac_chuy","Phá Nhạc Toái Giáp","Phá Nhạc Chùy",6,"phap_khi","kim,tho","cong","single","hammer","vfx_mountain_seal","sky_vortex_open","hammer_thunder_smash","multi_shockwave_pulse","gilded_bronze","high_dive",7710,"Đầu chùy đúc từ sắt lõi núi, cán chôn dưới đất ba năm cho hút địa khí. Một chùy nện xuống, thuẫn vỡ trước, giáp nứt sau."],["item.thanh_van_doan_phong","Phá Thiên Nhất Thứ","Thanh Vân Đoạn Phong",6,"phap_khi","kim,thuy","cong","single","needle","vfx_sword","ground_swirl","seven_star_pin_volley","pyro_detonation","solar_amber","sanctuary_pan",15643,"Mũi kiếm gãy của Thanh Vân Tử, vớt lên từ hốc đá ngoài Vọng Hải, rèn lại thành đoản kiếm. Đâm trúng ai, thế đang lên của kẻ ấy bị khoét mất, chảy về tay người cầm kiếm."],["bo.kim_cuong_phuc_ma","Phật Quang Phổ Chiếu","Kim Cương Phục Ma",6,"bo_tuyet_chieu","kim,tho","hoi_phuc","allies","nether","vfx_nether_portal","starlight_gather","world_tree_spring_bloom","vitality_petal_bloom","imperial_gold","orbit_left",5090,"Thân là chùa, tiếng là chuông, tay là trượng, tà không bám được."],["item.thu_yeu_vong","Thiên La Thu Yêu","Thu Yêu Võng",6,"phap_khi","kim","cong","spread","chain","vfx_bagua","pincer_swirls","nether_chain_prison","nether_abyss_eruption","imperial_gold","low_uppercut",5926,"Lưới tơ vàng quăng một lần trùm cả bầy, mắt lưới siết làm giáp thú lỏng ra. Bầy của chủ cắn qua mắt lưới, con nào gục trước thì lưới cuốn con ấy về."],["item.thien_thu_phat_chuong","Thiên Thủ Trấn Ma","Thiên Thủ Phật Chưởng",6,"cong_phap","kim","cong","spread","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","heavenly_pillar_burst","gilded_bronze","low_uppercut",3976,"Sau lưng người thi pháp hiện nghìn cánh tay vàng, mỗi tay một chưởng. Chưởng phong rơi như mưa, cả một vùng không chỗ tránh."],["item.thap_phuong_kim_toa","Thập Phương Tỏa Địa","Thập Phương Kim Tỏa",6,"cong_phap","kim","khong_che","spread","chain","vfx_bagua","ground_swirl","nether_chain_prison","cross_shui_mo_slash","gilded_bronze","high_dive",797,"Mười sợi xích vàng mọc lên từ mười phương, quấn chặt mấy kẻ địch gần nhau. Xích siết tới đâu, thuẫn hộ thân vỡ tới đó."],["item.chinh_khi_truong_hong","Trường Hồng Quán Nhật","Chính Khí Trường Hồng",6,"cong_phap","kim","cong","single","moon_sun","vfx_solar_sun","clean_flash_draw","mirror_refraction_prism","heavenly_pillar_burst","imperial_gold","orbit_left",6372,"Gom chính khí của cả phe thành một luồng sáng trắng vắt ngang trời như cầu vồng. Chính khí gom được càng nhiều đòn càng nặng, rơi trúng kẻ tà thì nặng gấp rưỡi."],["item.tang_hon_chung","Táng Hồn Cửu Hưởng","Táng Hồn Chung",6,"phap_khi","kim","cong","single","bell","vfx_golden_bell","halo_behind_3d","bell_triple_toll","tectonic_shatter","imperial_gold","sweep_right",96485,"Chuông đồng treo trong miếu thổ địa một làng bị đồ sát, dây chuông bện bằng tóc người chết. Gõ chín tiếng, Hồn ấn trên người kẻ địch vỡ theo từng tiếng một."],["item.tam_kiem_quyet","Tâm Kiếm Vô Hình","Tâm Kiếm Quyết",6,"cong_phap","kim","cong","single","sword","vfx_sword_gold","silk_updraft","overhead_cleave_arc","pyro_detonation","imperial_gold","zoom_punch",6888,"Kiếm không ở tay mà ở lòng, mắt nhắm vẫn chém trúng. Kiếm tu mù cả đời chỉ ghi lại được mười hai câu."],["item.toa_tien_phu","Tỏa Tiên Phù","Tỏa Tiên Phù",6,"phu_luc","kim","khong_che","single","talisman","vfx_talisman_gold","starlight_gather","talisman_cage_detonate","multi_shockwave_pulse","solar_amber","low_uppercut",3929,"Mực có bột đồng chuông cổ, lắc tờ phù nghe leng keng. Ném ra hóa chín vòng xích vàng siết lấy đối thủ, hai lượt không cựa nổi."],["bo.thanh_van_van_kiem","Vạn Kiếm Quy Nhất","Thanh Vân Vạn Kiếm",6,"bo_tuyet_chieu","kim","cong","single","sword","vfx_sword_gold","halo_behind_3d","ref_sword_convergence","pyro_detonation","solar_amber","orbit_left",121656,"Năm kiếm một lòng, hai chiêu qua tay thì vạn kiếm về một mũi."],["bo.thien_co_kim_giao","Vạn Nhận Phá Giáp","Thiên Cơ Kim Giao",6,"bo_tuyet_chieu","kim","cong","spread","dragon","vfx_jade_dragon","pincer_swirls","dragon_3d_coil_plunge","pyro_detonation","gilded_bronze","low_uppercut",121769,"Hộp cơ quan rải kim, kéo vàng cắt đứt; ba lần qua tay thì muôn mũi sắt cùng bay, giáp nào cũng rách, da nào cũng rỉ máu."],["item.tram_hai_doan_kiem","Đoạn Kiếm Lưu Ngân","Trầm Hải Đoạn Kiếm",6,"phap_khi","kim,thuy","cong","single","sword","vfx_sword","halo_behind_3d","overhead_cleave_arc","cross_shui_mo_slash","solar_amber","high_dive",4545,"Nửa thanh kiếm gãy của một kiếm tu Trung Châu, nằm dưới biển ba nghìn năm mà không gỉ. Vết nó chém rỉ máu mãi, máu loang thành vệt cho nhát sau tìm tới."],["item.cuu_tieu_ngu_loi_quyet","Cửu Tiêu Thần Lôi","Cửu Tiêu Ngự Lôi Quyết",6,"cong_phap","loi","cong","single","flute","vfx_jade_guqin","ground_swirl","sonic_concentric_rings","heavenly_pillar_burst","celestial_steel","sanctuary_pan",98459,"Pháp quyết lôi tu Linh giới, rơi xuống Nhân giới cùng trận sét cuối cùng trước ngày Thiên Môn khép. Ngón tay chỉ lên trời, chín tầng mây trả sấm xuống."],["item.cuu_thien_lien_loi","Liên Lôi Xuyên Vân","Cửu Thiên Liên Lôi",6,"cong_phap","loi","cong","spread","thunder","vfx_fist_thunder","ground_swirl","tribulation_5bolt_storm","lightning_cataclysm","cosmic_amethyst","sanctuary_pan",97935,"Sét nhảy từ người này sang người kia như chuỗi hạt đứt dây, xé thuẫn hộ thân trên đường đi. Gặp ai mang dấu sét thì nổ to hơn."],["item.loi_quang_ngoa","Lôi Quang Độn","Lôi Quang Ngoa",6,"phap_khi","loi","thu","single","thunder","vfx_thunder_dragon","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","celestial_steel","orbit_left",8760,"Đôi giày đế khắc vân sét, bước một bước là hóa thành tia chớp. Đòn đánh tới chỉ trúng vệt sáng còn sót lại."],["item.tu_dien_loi_vong","Lôi Võng Phược Quần","Tử Điện Lôi Võng",6,"phap_khi","loi","khong_che","spread","chain","vfx_bagua","ground_swirl","nether_chain_prison","heavenly_pillar_burst","cosmic_amethyst","high_dive",8663,"Lưới dệt bằng tơ sét tím, tung ra trùm mấy người một lúc. Kẻ trong lưới co giật, giáp trên người cháy sém từng mảng."],["bo.cuu_tieu_lien_loi","Lôi Đình Quán Trận","Cửu Tiêu Liên Lôi",6,"bo_tuyet_chieu","loi","cong","all","thunder","vfx_thunder_dragon","storm_clouds_thunder","tribulation_5bolt_storm","multi_shockwave_pulse","celestial_steel","orbit_left",90308,"Sét xé thuẫn, chùy nện giáp, sấm nối sấm lan khắp trận."],["item.oanh_thien_loi_chuy","Oanh Thiên Lôi Kích","Oanh Thiên Lôi Chùy",6,"phap_khi","loi","cong","single","hammer","vfx_fist_thunder","storm_clouds_thunder","hammer_thunder_smash","lightning_cataclysm","thunder_violet","low_uppercut",624,"Đôi chùy đồng đúc theo hình trống sấm Linh giới. Đập hai chùy vào nhau, mây kéo đến trong một nhịp thở."],["item.quy_loi_co","Quỳ Cổ Lôi Minh","Quỳ Lôi Cổ",6,"phap_khi","loi","cong","all","thunder","vfx_thunder_dragon","storm_clouds_thunder","tribulation_5bolt_storm","heavenly_pillar_burst","thunder_violet","orbit_left",6288,"Trống bịt da trâu một chân, gõ một tiếng thì sấm rền năm dặm. Tiếng trống lan tới đâu, sét đánh xuống tới đó."],["bo.dan_ha_cuu_chuyen","Cửu Chuyển Đan Hỏa","Đan Hà Cửu Chuyển",6,"bo_tuyet_chieu","moc,hoa","cong","all","flute","vfx_jade_guqin","silk_updraft","sonic_concentric_rings","gale_cyclone_burst","emerald_jade","sweep_right",93776,"Lấy thân làm lò, lấy địch làm củi."],["item.hoan_sinh_phu","Hoàn Sinh Phù","Hoàn Sinh Phù",6,"phu_luc","moc","hoi_phuc","allies","talisman","vfx_talisman_jade","sanctuary_mist_rise","talisman_cage_detonate","vitality_petal_bloom","emerald_jade","sweep_right",444,"Mực ngâm linh thảo nghìn năm, giấy thơm mùi cỏ sau mưa. Đốt lên thì mưa bụi xanh rơi xuống cả bên mình, ai đứng trong mưa cũng lành dần."],["item.hong_loan_thien_ti","Hồng Loan Khiên Tuyến","Hồng Loan Thiên Ti",6,"phap_khi","moc","khong_che","single","whip","vfx_jade_dragon","qi_gather_hand","whip_lash_figure8","multi_shockwave_pulse","jade_spring","zoom_punch",6887,"Cuộn chỉ đỏ se từ tóc của trăm cặp tình nhân. Buộc vào cổ tay kẻ địch là kéo nó theo như kéo con rối."],["item.khon_tien_thang","Khốn Tiên Tỏa","Khốn Tiên Thằng",6,"phap_khi","moc","khong_che","single","whip","vfx_jade_dragon","pincer_swirls","whip_lash_figure8","heavenly_pillar_burst","jade_spring","low_uppercut",6766,"Dây bện từ rễ một gốc tiên đằng Linh giới, Ngũ Tổ dùng để trói tiên nhân tràn qua Thiên Môn. Quăng ra thì tự tìm người mà quấn."],["item.kim_lan_doc_phu","Kim Lân Độc Phù","Kim Lân Độc Phù",6,"phu_luc","moc","cong","single","talisman","vfx_talisman_jade","qi_gather_hand","talisman_cage_detonate","multi_shockwave_pulse","emerald_jade","sanctuary_pan",17171,"Mực pha mật mãng xà vảy vàng, giấy để lâu tự ngả xanh. Kích phát thì một đạo khí lục quấn lấy đối thủ, chỗ nào chạm vào là da thịt thâm đen."],["item.kien_moc_chi","Kiến Mộc Hồi Sinh","Kiến Mộc Chi",6,"phap_khi","moc","hoi_phuc","allies","guqin","vfx_jade_guqin","starlight_gather","sonic_concentric_rings","sanctuary_wave_pulse","emerald_jade","zoom_punch",3174,"Cành gãy từ cây Kiến Mộc, cây nối trời đất thời trước Thiên Môn. Cành chết đã nghìn năm, cầm vào vẫn thấy nhựa chảy."],["item.sinh_sinh_bat_tuc","Sinh Sinh Bất Tức","Sinh Sinh Bất Tức",6,"cong_phap","moc","hoi_phuc","allies","lotus","vfx_jade_lotus","starlight_gather","world_tree_spring_bloom","sanctuary_wave_pulse","jade_spring","zoom_punch",5934,"Cuốn kinh của đạo sĩ đến bắt hồ ly rồi không về, giấy còn mùi phấn. Thi pháp thì cỏ mọc lên quanh chân, vết thương theo đó mà lành."],["bo.truong_xuan_ngoc_dich","Thanh Đế Hóa Vũ","Trường Xuân Ngọc Dịch",6,"bo_tuyet_chieu","moc,thuy","hoi_phuc","allies","needle","vfx_sword","starlight_gather","world_tree_spring_bloom","sanctuary_wave_pulse","emerald_jade","low_uppercut",1598,"Gỗ xanh, nước ngọc, đèn lưu ly, ba thứ nuôi nhau thành mưa xuân rưới khắp người phe mình."],["item.van_thi_doc_vu","Thi Vụ Phong Thành","Vạn Thi Độc Vụ",6,"cong_phap","moc","cong","spread","nether","vfx_nether_portal","pincer_swirls","nether_chain_prison","multi_shockwave_pulse","venom_jade","sanctuary_pan",120330,"Đốt vạn xác trong bãi tha ma lấy khói làm độc, sương xanh tràn tới đâu cỏ úa tới đó. Ma niệm dày thì xác luyện đứng trong sương lại hồi sức."],["item.tu_truc_kiem_kinh","Tử Trúc Phi Diệp","Tử Trúc Kiếm Kinh",6,"cong_phap","moc","cong","single","sword","vfx_sword_jade","sky_vortex_open","twin_helix_drill_beam","gale_cyclone_burst","jade_spring","low_uppercut",4867,"Kiếm tu ẩn trong rừng trúc tím trăm năm, lấy lá trúc làm kiếm. Lá bay ra mỏng như lưỡi dao, mép lá rỉ nhựa tím, vết cắt lâu ngày không liền."],["item.dai_bi_thien_truong","Đại Bi Cam Lộ","Đại Bi Thiền Trượng",6,"phap_khi","moc","hoi_phuc","allies","staff","vfx_spear_dragon","sanctuary_mist_rise","world_tree_spring_bloom","vitality_petal_bloom","emerald_jade","high_dive",572,"Thiền trượng gỗ đàn hương của một vị phương trượng đắc đạo, cầm lâu tay còn thơm. Gõ xuống đất, mưa phùn rơi quanh, ai dính mưa thì vết thương khép miệng."],["item.doc_long_tho_tuc","Độc Long Thổ Tức","Độc Long Thổ Tức",6,"cong_phap","moc","cong","spread","dragon","vfx_jade_dragon","pincer_swirls","dragon_3d_coil_plunge","heavenly_pillar_burst","venom_jade","orbit_left",11661,"Bí truyền của Cổ Long Huyết Tông, nói tổ sư từng nuốt túi độc của một con giao long. Đốt ma niệm trong lồng ngực rồi phun ra một làn khói xanh, cỏ cây nơi khói qua héo rũ trong chớp mắt."],["item.bach_doc_ho_lo","Độc Vụ Dẫn Bạo","Bách Độc Hồ Lô",6,"phap_khi","moc","cong","spread","gourd","vfx_cauldron_jade","pincer_swirls","gourd_torrent_stream","multi_shockwave_pulse","emerald_jade","sanctuary_pan",124493,"Hồ lô đựng cặn của trăm mẻ độc đan luyện hỏng. Mở nút ra, khói xanh trùm lên mấy người, độc cũ trong máu họ gặp khói là sôi lên, độc mới lại ngấm vào."],["item.ba_tieu_phien","Ba Tiêu Đảo Phong","Ba Tiêu Phiến",6,"phap_khi","phong","khong_che","all","fan","vfx_jade_lotus","sky_vortex_open","fan_crescent_tempest","multi_shockwave_pulse","celestial_steel","orbit_left",33454,"Quạt lá chuối tiên, xếp lại nhỏ bằng bàn tay. Quạt một cái gió cuốn người bay ba dặm, chưa đáp đất đã quên đường về."],["item.huyet_anh_bo","Huyết Ảnh Tập Bối","Huyết Ảnh Bộ",6,"cong_phap","phong","cong","single","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","gale_cyclone_burst","jade_spring","zoom_punch",1297,"Bộ pháp để lại sau lưng một vệt bóng đỏ, thân người đã vòng ra sau địch. Mỗi lần lướt qua đều đóng xuống một Huyết ấn."],["item.liet_ung_cung","Liệt Ưng Xuyên Vân","Liệt Ưng Cung",6,"phap_khi","phong","cong","single","bow","vfx_sword_gold","silk_updraft","bow_draw_supernova_shot","cross_shui_mo_slash","jade_spring","orbit_left",5714,"Cung sừng, mỗi mũi tên cắm một lông cánh ưng tôn làm đuôi. Tên bay không nghe tiếng gió, tới nơi mới nghe tiếng ưng rít."],["item.phong_bich_quyet","Phong Bích Hồi Toàn","Phong Bích Quyết",6,"cong_phap","phong","thu","single","tornado","vfx_jade_dragon","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","celestial_steel","sanctuary_pan",8176,"Gió xoáy quanh người thành một bức vách, đòn đánh vào bị cuốn lệch đi. Kẻ đánh hụt bị gió quấn chân, còn ngươi đã nhanh thêm một nhịp."],["item.quyen_linh_quyet","Quyển Linh Phong Bạo","Quyển Linh Quyết",6,"cong_phap","phong","cong","spread","bell","vfx_golden_bell","halo_behind_3d","bell_triple_toll","gale_cyclone_burst","celestial_steel","sweep_right",4710,"Cơn gió lốc quét qua hàng địch, cuốn theo cả linh quang hộ thân của chúng. Phép người khác vừa thi lên mình, gió mang về tay ngươi."],["item.thi_vuong_cot_truong","Cốt Trượng Hám Địa","Thi Vương Cốt Trượng",6,"phap_khi","tho","cong","spread","staff","vfx_spear_dragon","clean_flash_draw","staff_dharma_slam","tectonic_shatter","imperial_gold","sweep_right",3951,"Gậy chống làm từ xương sống một đời Thi Vương, đầu gậy là cái sọ còn nguyên răng. Nện xuống đất, đất nứt lan ra, xác dưới trướng đồng loạt ngẩng đầu."],["item.tran_son_tran_ban","Cửu Cung Trấn Sơn","Trấn Sơn Trận Bàn",6,"phap_khi","tho","thu","allies","cosmic","vfx_cosmic_galaxy","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","imperial_gold","zoom_punch",91389,"Trận bàn đá xanh chia chín cung, mỗi cung khảm một viên đá lấy từ chân một ngọn núi. Đặt xuống thì chín ngọn núi như đứng quanh người phe mình, đòn đánh vào phải xuyên qua núi."],["item.huyet_hai_ma_dinh","Huyết Hải Hồi Lưu","Huyết Hải Ma Đỉnh",6,"phap_khi","tho","hoi_phuc","single","cauldron","vfx_cauldron_jade","sanctuary_mist_rise","cauldron_refine_cage","sanctuary_wave_pulse","imperial_gold","sweep_right",1172,"Đỉnh đồng ba chân, lòng đỉnh không bao giờ khô máu. Mở nắp phải đốt ma niệm làm lửa, máu đổ khắp trận theo khói đỏ chảy về thân người cầm."],["item.bat_tu_huyet_than","Huyết Nhục Bất Hoại","Bất Tử Huyết Thân",6,"cong_phap","tho","thu","single","xuanwu","vfx_aegis_gold","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","antique_bronze","zoom_punch",5388,"Đốt ma niệm đổ vào huyết nhục, thịt vừa rách đã tự liền. Đao kiếm chém vào như chém vào bùn đỏ."],["item.huyen_hoang_chuong","Huyền Hoàng Trấn Địa","Huyền Hoàng Chưởng",6,"cong_phap","tho","khong_che","spread","palm","vfx_buddha_palm","qi_gather_hand","heavenly_guillotine_drop","heavenly_pillar_burst","antique_bronze","sweep_right",2518,"Chưởng nặng như trời đè xuống đất, ba trăm năm chưa ai đỡ nổi mà đứng thẳng. Trúng một chưởng, hai chân lún vào đá tới gối."],["bo.huyen_vu_tran_hai","Huyền Vũ Hộ Hải","Huyền Vũ Trấn Hải",6,"bo_tuyet_chieu","tho,thuy","thu","allies","xuanwu","vfx_xuanwu_shield","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","imperial_gold","zoom_punch",5119,"Núi đè lên biển, mai rùa che cả bờ. Thổ khắc Thủy, rùa với rắn vốn không chung đường; Huyền Vũ Môn lấy chính cái nghịch ấy luyện thân, chịu được sóng mới thành núi."],["item.linh_lung_tran_nhac_thap","Linh Lung Trấn Thể","Linh Lung Trấn Nhạc Tháp",6,"phap_khi","tho","thu","weakest","pagoda","vfx_immortal_pagoda","sanctuary_mist_rise","heavenly_guillotine_drop","multi_shockwave_pulse","amber_mountain","high_dive",4388,"Tháp đá bảy tầng tiên nhân dựng để trấn một ngọn núi biết đi. Mở tháp ra, bảy tầng hào quang úp xuống che kín người đang nguy nhất bên mình."],["item.luu_tinh_phu","Lưu Tinh Phù","Lưu Tinh Phù",6,"phu_luc","tho","cong","spread","talisman","vfx_talisman_gold","earth_fissure_charge","talisman_cage_detonate","multi_shockwave_pulse","imperial_gold","low_uppercut",3760,"Mực nghiền từ thiên ngoại vẫn thiết, tờ phù nặng trĩu tay. Kích phát thì mấy khối sao băng rực lửa rơi xuống, nện thành hố giữa đám địch."],["item.huyen_vu_thoai_giap","Quy Xà Hộ Thế","Huyền Vũ Thoái Giáp",6,"phap_khi","tho,thuy","thu","single","xuanwu","vfx_xuanwu_shield","qi_gather_hand","aegis_hex_fortress","sanctuary_wave_pulse","imperial_gold","low_uppercut",159,"Mảnh mai con linh quy hộ sơn tự lột sau ngàn năm, tổ sư Huyền Minh Tử nhặt về luyện thành giáp. Người Bắc Minh không giết Quy, nên cả thiên hạ chỉ có một tấm. Nửa mai là đá núi, nửa còn hơi lạnh của biển, hai khí giằng nhau không dứt. Mặc vào thì kinh mạch nghịch, nhưng giáp cứng chính nhờ thế."],["item.thai_son_ap_dinh","Thái Sơn Áp Đỉnh","Thái Sơn Áp Đỉnh",6,"cong_phap","tho","khong_che","single","cauldron","vfx_bronze_cauldron","clean_flash_draw","cauldron_refine_cage","pyro_detonation","imperial_gold","zoom_punch",4855,"Nhảy lên rồi rơi xuống với cả sức nặng khí huyết dồn vào hai vai. Kẻ bị đè trúng như có ngọn núi úp lên lưng, không nhấc nổi tay."],["item.thien_ho_mi_anh","Cửu Vĩ Mị Ảnh","Thiên Hồ Mị Ảnh",6,"cong_phap","thuy","khong_che","spread","dragon","vfx_water_dragon","qi_gather_hand","dragon_3d_coil_plunge","gale_cyclone_burst","glacial_crystal","high_dive",91747,"Chép lại từ thuật của một con thiên hồ chín đuôi. Chín bóng người hiện quanh trận, kẻ nào nhìn vào bóng nào cũng thấy người mình nhớ nhất."],["item.huyet_lao_ma_cong","Huyết Lao Khốn Thiên","Huyết Lao Ma Công",6,"cong_phap","thuy","khong_che","spread","chain","vfx_bagua","pincer_swirls","nether_chain_prison","frost_crystal_shatter","azure_pearl","sanctuary_pan",7902,"Vung tay là màn máu đổ xuống thành lồng, chụp cả mấy kẻ đứng gần. Song lồng mềm như thịt, càng giãy càng siết."],["item.huyen_vu_phu","Huyền Vũ Phù","Huyền Vũ Phù",6,"phu_luc","thuy","thu","single","xuanwu","vfx_xuanwu_shield","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","glacial_crystal","orbit_left",8565,"Phù hộ thân của người Bắc Minh, vẽ trên mảnh giáp cá sấu đen. Đốt lên thì bóng rùa rắn khổng lồ cuộn quanh người, giữ được hai lượt."],["item.huyen_vu_phu_giap","Huyền Vũ Trấn Thủ","Huyền Vũ Phù Giáp",6,"phap_khi","thuy","thu","allies","xuanwu","vfx_xuanwu_shield","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","abyssal_sapphire","high_dive",161,"Bảy mươi hai tờ phù xếp thành mai rùa đen, phù sư Bắc Minh mang theo khi ra trận. Mai rùa úp xuống cả phe, tà khí bám trên người bị nước đen rửa sạch."],["item.hoi_lan_phien","Hồi Lan Đảo Quyển","Hồi Lan Phiên",6,"phap_khi","thuy","cong","spread","banner","vfx_war_banner","ground_swirl","banner_plant_dominion","tidal_vortex_crash","azure_pearl","low_uppercut",6471,"Lá phướn xanh thẫm quấn quanh trận nhãn Triều Tịch, cung chủ dùng để gọi triều. Phất một lần, sóng đánh dạt kẻ trước mặt rồi cuộn ngược về dồn sức cho người cầm."],["item.ngoc_dich_quyet","Ngọc Dịch Tẩy Thân","Ngọc Dịch Quyết",6,"cong_phap","thuy","hoi_phuc","single","spear","vfx_spear_ice","sanctuary_mist_rise","world_tree_spring_bloom","vitality_petal_bloom","azure_pearl","low_uppercut",3800,"Đan sư luyện thân mình như luyện một mẻ đan, ngưng linh lực thành dịch ngọc chạy khắp kinh mạch. Dịch ngọc qua đâu, vết thương liền tới đó, độc lửa trong máu bị đẩy ra theo mồ hôi."],["item.thien_hien_ngoc_sach","Ngọc Sách Ban Hiến","Thiên Hiến Ngọc Sách",6,"phap_khi","thuy","cong","single","xuanwu","vfx_xuanwu_shield","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","glacial_crystal","high_dive",6026,"Bộ thẻ ngọc chép luật lệ do một vị đại nho soạn. Mở ra đọc một lượt là hai điều cấm cùng đứng, cả phe địch vừa khó hồi sức vừa khó dựng thuẫn."],["item.phan_thuy_thich","Phân Hải Đoạn Triều","Phân Thủy Băng Thích",6,"phap_khi","thuy,bang","cong","all","ice","vfx_ice_crystal","ground_swirl","glacier_tomb_encase","multi_shockwave_pulse","glacial_crystal","high_dive",8757,"Đôi thích băng vớt dưới đáy Vĩnh Triều Hải, chỗ Trung Châu chìm. Đâm một nhát, nước biển rẽ hai bên rồi đông cứng lại."],["item.thu_thuy_ngoc_tram","Thu Ba Đoạt Phách","Thu Thủy Ngọc Trâm",6,"phap_khi","thuy","cong","single","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","multi_shockwave_pulse","azure_pearl","orbit_left",30869,"Trâm ngọc xanh trong như nước mùa thu, cài trên tóc thì chẳng ai ngờ là binh khí. Đâm vào kẻ mang Mị Ấn, ấn vỡ ra, tinh khí của nó theo trâm chảy về người cầm."],["item.van_huyet_te_boc","Vạn Huyết Tề Bạo","Vạn Huyết Tề Bạo",6,"cong_phap","thuy","cong","all","nether","vfx_nether_portal","ground_swirl","nether_chain_prison","frost_crystal_shatter","abyssal_sapphire","sanctuary_pan",124105,"Một tiếng quát, máu trong người cả đám địch cùng sôi. Kẻ nào đã mang đủ vết thương thì máu bục ra khắp thân."],["item.doan_lang_kiem","Đoạn Võng Trảm","Đoạn Lãng Kiếm",6,"phap_khi","thuy,kim","cong","spread","sword","vfx_sword","silk_updraft","overhead_cleave_arc","multi_shockwave_pulse","abyssal_sapphire","orbit_left",3568,"Lưỡi ghép từ đuôi Kiếm Vĩ Ngư, gợn như vây cá. Một đường quét ngang, vảy kiếm gãy ra găm vào thịt cả đám địch như gai cá."],["bo.vinh_trieu_dinh_hai","Định Hải Hồi Triều","Vĩnh Triều Định Hải",6,"bo_tuyet_chieu","thuy","thu","single","xuanwu","vfx_xuanwu_shield","sanctuary_mist_rise","aegis_hex_fortress","sanctuary_wave_pulse","abyssal_sapphire","high_dive",2260,"Nước nhận đòn mà không vỡ, sóng lùi rồi sóng tới; ba lần như thế thì biển dựng thành tường, ai đánh vào cũng bị dội ngược."],["item.dinh_hai_chau","Định Hải Trấn Ba","Định Hải Châu",6,"phap_khi","thuy","thu","single","orb","vfx_frost_moon","sanctuary_mist_rise","aegis_hex_fortress","sanctuary_wave_pulse","abyssal_sapphire","orbit_left",37080,"Hai mươi bốn hạt châu xanh, tương truyền Ngũ Tổ dùng để giữ bờ biển lúc Trung Châu chìm. Rải quanh người, sóng đánh vào tự lặng."],["item.huyet_luong_tran_quan_ky","Huyết Hải Phong Thành","Huyết Lương Trấn Quan Kỳ",6,"phap_khi","vo_sac","cong","all","coffin","vfx_ice_crystal","sky_vortex_open","glacier_tomb_encase","cross_shui_mo_slash","cosmic_amethyst","high_dive",664,"Lá cờ Huyết Thành Lão Tổ cắm trên tường Uy Vân Kinh năm thú triều, thấm máu cả vạn yêu thú. Cờ phất một lần, khắp trận không ai hồi được thương."],["item.hac_le_tieu","Hạc Minh Cửu Cao","Hạc Lệ Tiêu",6,"phap_khi","vo_sac","cong","single","flute","vfx_jade_guqin","silk_updraft","sonic_concentric_rings","multi_shockwave_pulse","cosmic_amethyst","sweep_right",94370,"Ống tiêu tiện từ xương cánh tiên hạc, trắng như ngọc, nhẹ như không. Tiếng tiêu vút lên như hạc kêu trên chín tầng mây, kẻ trúng tiếng chấn động tận thần hồn."],["item.ngu_sac_phong_dinh","Ngũ Sắc Đinh Mạch","Ngũ Sắc Phong Đinh",6,"phap_khi","vo_sac","cong","single","needle","vfx_sword","pincer_swirls","seven_star_pin_volley","heavenly_pillar_burst","cosmic_amethyst","sweep_right",50515,"Cây đinh đồng năm màu đóng giữa năm bệ tượng Ngũ Tổ, giữ trận cho tượng đứng. Đóng vào người thì giáp hở ra, vết thương cũng không liền lại được."],["bo.huyet_sat_phan_thien","Thâu Thiên Hoán Huyết","Huyết Sát Phần Thiên",6,"bo_tuyet_chieu","vo_sac","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","cosmic_amethyst","sanctuary_pan",3483,"Máu người khác cũng là máu của ta."],["item.toai_nhac_quyen","Toái Nhạc Băng Quyền","Toái Nhạc Quyền",6,"cong_phap","vo_sac","cong","single","fist","vfx_titan_fist","earth_fissure_charge","titan_fist_barrage","heavenly_pillar_burst","imperial_gold","sanctuary_pan",6340,"Quyền phổ khắc trên vách một ngọn núi đã bị đấm sập nửa. Thể tu Nguyên Anh luyện tới chỗ cao, một quyền làm vỡ được cả đỉnh núi."],["item.van_hon_chu","Vạn Hồn Khốc Dạ","Vạn Hồn Chú",6,"cong_phap","vo_sac","cong","all","talisman","vfx_talisman_gold","starlight_gather","talisman_cage_detonate","cross_shui_mo_slash","cosmic_amethyst","sanctuary_pan",122344,"Chú văn gọi hồn oan quanh mình mà xua đi cắn người. Đọc xong một câu, gió lạnh nổi lên đầy tiếng khóc, oán khí cũng theo đó dồn vào lòng người đọc."],["item.yeu_hoang_phien","Yêu Hoàng Lâm Thế","Yêu Hoàng Phiên",6,"phap_khi","vo_sac","cong","spread","banner","vfx_banner_gold","silk_updraft","banner_plant_dominion","cross_shui_mo_slash","cosmic_amethyst","zoom_punch",6860,"Nội đan trong cờ chưa chết hẳn, nó nhận người luyện làm chủ. Phất cờ thì bóng một yêu hoàng đứng dậy sau lưng, vạn yêu cúi đầu."],["item.vo_anh_sat_kinh","Bách Sang Tề Phát","Vô Ảnh Sát Kinh",7,"cong_phap","am","cong","single","flute","vfx_rose_guqin","ground_swirl","sonic_concentric_rings","cross_shui_mo_slash","nether_violet","sanctuary_pan",121557,"Sát kinh không dạy giết bằng một nhát mà dạy để lại trăm vết nhỏ. Tới lúc ra tay thật, mọi vết cũ trên người địch cùng toác ra một lượt."],["item.minh_ha_chung","Minh Hà Hồi Hưởng","Minh Hà Chung",7,"phap_khi","am","khong_che","single","bell","vfx_bell_nether","rear_shadow_swirl","bell_triple_toll","multi_shockwave_pulse","nether_violet","sweep_right",6776,"Chuông đồng vớt dưới đáy một con sông ngầm, thân phủ rêu đen. Gõ một tiếng, kẻ nghe như chân lún xuống bùn, máu trong người chậm hẳn."],["item.u_minh_quy_liem","Quỷ Liêm Thu Hồn","U Minh Quỷ Liêm",7,"phap_khi","am","cong","all","saber","vfx_saber_crimson","pincer_swirls","overhead_cleave_arc","multi_shockwave_pulse","blood_crimson","zoom_punch",5758,"Lưỡi hái xương đen, cán quấn vải liệm, nghe đồn của quỷ sai dưới U Minh. Quét một vòng, kẻ địch thấy hồn lạnh đi, vết thương không lành được nữa."],["item.vo_minh_kiem","Vô Minh Tịch Diệt","Vô Minh Kiếm",7,"phap_khi","am","cong","single","sword","vfx_sword_crimson","qi_gather_hand","twin_helix_drill_beam","nether_abyss_eruption","nether_violet","sweep_right",3027,"Kiếm đen không vỏ, rút ra thì ánh đèn quanh đó tắt dần. Kẻ trúng kiếm, sinh cơ như bị khoét một lỗ, đan dược đổ vào cũng chảy mất."],["item.am_nguyet_quyet","Ám Nguyệt Trầm Hồn","Ám Nguyệt Quyết",7,"cong_phap","am","cong","spread","moon_sun","vfx_blood_moon","rear_shadow_swirl","mirror_refraction_prism","cross_shui_mo_slash","blood_crimson","low_uppercut",7856,"Pháp quyết gọi lên một vầng trăng đen phủ cả trận địa. Dưới ánh trăng ấy, thương thế của ai cũng lành chậm như người sắp chết."],["item.doat_phach_thu","Đoạt Phách Thôn Linh","Đoạt Phách Thủ",7,"cong_phap","am","cong","single","palm","vfx_buddha_palm","rear_shadow_swirl","heavenly_guillotine_drop","cross_shui_mo_slash","nether_violet","orbit_left",8976,"Bàn tay thò vào giữa ngực đối thủ, rút đi luồng sinh cơ và linh khí đang hộ thân, đem về cho mình dùng. Kẻ mang hồn ấn thì phách cũng bị kéo theo."],["item.thien_bang_cung","Bằng Tủy Hàn Tiễn","Thiên Bằng Cung",7,"phap_khi","bang","cong","single","bow","vfx_sword_gold","sky_vortex_open","bow_draw_supernova_shot","cross_shui_mo_slash","azure_pearl","orbit_left",622,"Thân cung là ống tủy chim bằng đông cứng, dây kết lông bằng vương. Buông dây là một mũi băng dài bay đi, xa ngàn trượng còn nghe gió rít."],["item.huyen_phong_han_phien","Hàn Phong Đoạt Khí","Huyền Phong Hàn Phiến",7,"phap_khi","bang,phong","cong","spread","fan","vfx_ice_lotus","pincer_swirls","fan_crescent_tempest","frost_crystal_shatter","glacial_crystal","low_uppercut",1703,"Quạt lông chim tuyết, phẩy một cái là gió lạnh quét qua mấy người. Gió cuốn luôn phép trợ thân của địch về tay chủ quạt."],["item.bang_thi_cot_kiem","Thiên Thi Băng Trảm","Băng Thi Cốt Kiếm",7,"phap_khi","bang","cong","all","sword","vfx_sword","silk_updraft","overhead_cleave_arc","frost_crystal_shatter","azure_pearl","orbit_left",2938,"Mài từ xương sống một băng thi vạn năm dưới đáy hang tuyết, thân kiếm trong như ngọc mà lạnh buốt tay. Chém một nhát, hàn khí phủ trắng cả chiến trường."],["item.van_ly_ngung_bang_quyet","Thiên Địa Ngưng Băng","Vạn Lý Ngưng Băng Quyết",7,"cong_phap","bang","khong_che","all","ice","vfx_ice_crystal","pincer_swirls","glacier_tomb_encase","multi_shockwave_pulse","glacial_crystal","high_dive",124865,"Một hơi thở ra, cả trận đóng thành băng, người đứng sững như tượng. Băng tan rồi hàn khí còn ngấm trong xương."],["item.tuyet_phach_thuan","Tuyết Phách Hộ Thân","Tuyết Phách Thuẫn",7,"phap_khi","bang","thu","single","xuanwu","vfx_xuanwu_shield","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","celestial_steel","low_uppercut",7368,"Thuẫn đẽo từ khối băng vạn năm trên đỉnh tuyết sơn, chưa từng tan. Dựng lên thì độc, lửa, dấu ấn bám trên người đều đông lại rồi vỡ vụn."],["item.bat_quai_dan_lo","Bát Quái Luyện Thiên","Bát Quái Đan Lô",7,"phap_khi","hoa","cong","all","cauldron","vfx_bronze_cauldron","starlight_gather","cauldron_refine_cage","tectonic_shatter","molten_flame","orbit_left",82579,"Lò đan tám mặt khắc tám quẻ, lửa trong lò cháy đã ba nghìn năm. Mở nắp, lửa tràn khắp trận, độc với lửa đang ngấm trong người địch gặp lửa lò thì nổ tung."],["item.thien_dia_chinh_khi_do","Chính Khí Hạo Đãng","Thiên Địa Chính Khí Đồ",7,"phap_khi","hoa","cong","all","flute","vfx_rose_guqin","ground_swirl","sonic_concentric_rings","heavenly_pillar_burst","molten_flame","high_dive",5211,"Bức tranh núi sông, dòng chữ đề ở góc viết bằng máu của một vị trung thần. Mở ra, chính khí trong tranh đè xuống cả phe địch; giới ngôn phe mình đứng càng nhiều, sức đè càng nặng."],["item.cuu_vi_huyen_dang","Cửu Vĩ Mê Tâm","Cửu Vĩ Huyễn Đăng",7,"phap_khi","hoa","khong_che","spread","lantern","vfx_fire_lotus","pincer_swirls","lantern_soul_orbit","tectonic_shatter","phoenix_crimson","zoom_punch",92363,"Đèn lồng da cáo, ngọn lửa hồng bên trong uốn thành chín cái đuôi. Ai nhìn vào ánh đèn sẽ thấy người mình nhớ nhất, rồi đứng ngây ra."],["item.diem_hai_phu","Diệm Hải Phù","Diệm Hải Phù",7,"phu_luc","hoa","cong","all","talisman","vfx_talisman_crimson","silk_updraft","talisman_cage_detonate","pyro_detonation","molten_flame","low_uppercut",5478,"Mực có máu kim ô quả, tờ phù để trong hộp ngọc vẫn sém nắp. Đốt lên thì biển lửa trải khắp trận, không kẻ địch nào thoát."],["item.gia_thien_huyet_thu","Già Thiên Huyết Thủ","Già Thiên Huyết Thủ",7,"cong_phap","hoa","cong","single","palm","vfx_buddha_palm","clean_flash_draw","heavenly_guillotine_drop","pyro_detonation","solar_amber","zoom_punch",396,"Bàn tay máu che kín nửa trời, chụp xuống là máu trong người địch bục ra. Giết người bằng chiêu này thì huyết nguyên đầy ngay."],["item.hon_thien_lang","Hỗn Thiên Triền Thân","Hỗn Thiên Lăng",7,"phap_khi","hoa","khong_che","single","cosmic","vfx_cosmic_galaxy","qi_gather_hand","orb_armillary_supernova","heavenly_pillar_burst","solar_amber","sanctuary_pan",8396,"Dải lụa đỏ dài bảy thước, nhúng xuống sông thì cả khúc sông sôi. Quăng ra nó tự quấn người, càng giãy càng siết."],["item.hoa_lan_truong","Lân Hỏa Phân Thiện","Hỏa Lân Trượng",7,"phap_khi","hoa","cong","single","staff","vfx_spear_dragon","ground_swirl","staff_dharma_slam","pyro_detonation","solar_amber","sanctuary_pan",2115,"Trượng gỗ tử đàn, đầu gắn sừng Hỏa Lân. Lửa đầu trượng không làm bỏng tay người hiền, chỉ bám lấy kẻ mang sát ý."],["item.phan_thien_chan_hoa","Phần Thiên Liệt Diễm","Phần Thiên Chân Hỏa",7,"cong_phap","hoa","cong","all","cauldron","vfx_bronze_cauldron","sky_vortex_open","cauldron_refine_cage","tectonic_shatter","molten_flame","zoom_punch",8617,"Lửa luyện trong lò đan ba trăm năm rồi luyện vào người. Thả ra một lần, cả khe núi cháy trụi, đá chảy thành nước."],["item.hong_tran_nghiep_hoa","Tình Kiếp Phần Thiên","Hồng Trần Nghiệp Hỏa",7,"cong_phap","hoa","cong","spread","phoenix","vfx_phoenix","sky_vortex_open","phoenix_high_arc_dive","tectonic_shatter","molten_flame","orbit_left",7876,"Lửa nhóm từ nợ tình, ai từng động lòng là lửa có chỗ bám. Cả trận đỏ rực, kẻ nào cũng thấy lại người cũ trong ngọn lửa."],["item.xich_uyen_ma_kiem","Xích Uyên Huyết Triều","Xích Uyên Ma Kiếm",7,"phap_khi","hoa","cong","spread","sword","vfx_sword_crimson","halo_behind_3d","twin_helix_drill_beam","pyro_detonation","solar_amber","low_uppercut",2345,"Kiếm rèn dưới đáy một vực máu, nơi một ma tông cổ tế cả thành người. Đốt ma niệm vung lên, máu trong người kẻ địch trào ra theo mũi kiếm như nước triều."],["item.am_hoa_chan_kinh","Âm Hỏa Luyện Hồn","Âm Hỏa Chân Kinh",7,"cong_phap","hoa","cong","spread","cauldron","vfx_bronze_cauldron","silk_updraft","cauldron_refine_cage","tectonic_shatter","phoenix_crimson","high_dive",2203,"Kinh luyện lửa âm từ chính hồn phách đã bắt giữ, đốt đâu cháy tận gốc thần hồn. Lửa xanh lét bắt vào dấu hồn nào là nổ tung chỗ ấy."],["item.tam_muoi_dan_hoa","Đan Hỏa Phần Thân","Tam Muội Đan Hỏa",7,"cong_phap","hoa","cong","single","needle","vfx_sword_crimson","silk_updraft","seven_star_pin_volley","heavenly_pillar_burst","phoenix_crimson","high_dive",32864,"Ngọn lửa đan sư nuôi trong đan điền trăm năm, chỉ dùng luyện thánh dược. Đem ra đánh người, lửa chui vào máu châm nổ mọi thứ độc, lửa, vết thương đang có, rồi cháy tiếp."],["item.dai_nhat_phat_an","Đại Nhật Phổ Chiếu","Đại Nhật Phật Ấn",7,"cong_phap","hoa","cong","single","seal","vfx_mountain_seal","qi_gather_hand","heavenly_guillotine_drop","pyro_detonation","solar_amber","sanctuary_pan",4814,"Ấn pháp kết bằng hai tay chắp trước ngực, mở ra là một vầng mặt trời nhỏ. Ánh sáng chiếu tới đâu, ma khí cháy xèo tới đó."],["item.bach_ho_dao","Bạch Hổ Sát Quang","Bạch Hổ Đao",7,"phap_khi","kim","cong","single","saber","vfx_saber_dragon","ground_swirl","overhead_cleave_arc","heavenly_pillar_burst","solar_amber","high_dive",8829,"Lưỡi đao tôi qua tinh huyết Bạch Hổ, trắng lạnh như sương. Chém ra để lại một vệt trắng giữa không trung, mãi mới tan."],["item.cung_ky_dao","Hung Dực Phân Thi","Cùng Kỳ Đao",7,"phap_khi","kim","cong","single","saber","vfx_saber_dragon","ground_swirl","overhead_cleave_arc","cross_shui_mo_slash","gilded_bronze","sanctuary_pan",2193,"Đao bản rộng, sống đao là xương cánh hổ hung thú, đen như sắt nguội. Kẻ ác cầm thì thấy ấm tay, người lương thiện cầm lâu buốt tận xương."],["item.huyet_ma_thien_dao","Huyết Hải Trầm Luân","Huyết Ma Thiên Đao",7,"cong_phap","kim","cong","single","saber","vfx_saber_dragon","silk_updraft","overhead_cleave_arc","pyro_detonation","gilded_bronze","zoom_punch",8762,"Đốt cạn ma niệm tích trong lòng, đao khí chém ra như sóng biển đỏ. Vết đao vừa chảy máu vừa thối rữa, đan dược thường không cứu kịp."],["item.lang_nguyet_cau","Khiếu Nguyệt Liệt Hồn","Lang Nguyệt Câu",7,"phap_khi","kim","cong","spread","moon_sun","vfx_frost_moon","sky_vortex_open","mirror_refraction_prism","pyro_detonation","imperial_gold","sweep_right",4714,"Đôi câu bạc, giữa chuôi khảm mắt trái của Thiên Lang Vương. Đêm trăng lưỡi câu tự sáng, vung lên nghe như cả bầy sói cùng hú."],["item.kim_quang_phu_chieu","Kim Quang Sắc Lệnh","Kim Quang Phù Chiếu",7,"phap_khi","kim","cong","single","talisman","vfx_talisman_gold","starlight_gather","talisman_cage_detonate","pyro_detonation","gilded_bronze","sanctuary_pan",1929,"Tờ chiếu vàng viết bằng chu sa trộn bột vàng, chữ \"Sắc\" ở giữa tự phát sáng. Đóng lên người địch là in dấu, đóng lần sau dấu cũ nổ, giáp nứt theo."],["item.bat_diet_kim_than","Kim Thân Bất Diệt","Bất Diệt Kim Thân",7,"cong_phap","kim","thu","single","saber","vfx_saber_dragon","sanctuary_mist_rise","aegis_hex_fortress","sanctuary_wave_pulse","gilded_bronze","zoom_punch",8572,"Pháp môn tối thượng của Kim Đạo Tự, cả chùa trăm năm mới có một người luyện thành. Thân phát kim quang, đao kiếm pháp bảo chém vào như chém tượng đồng."],["item.thai_huyen_kiem_kinh","Nhất Kiếm Phá Pháp","Thái Huyền Kiếm Kinh",7,"cong_phap","kim","cong","single","sword","vfx_sword","qi_gather_hand","overhead_cleave_arc","pyro_detonation","imperial_gold","sanctuary_pan",10181,"Kiếm kinh khắc trên vách đá một kiếm trủng, chữ nào cũng là vết kiếm. Một kiếm chém xuống, hộ thuẫn trước mũi kiếm rách toạc, dựng lại cũng chỉ mỏng một nửa."],["item.tuyet_menh_ti","Nhất Tuyến Tuyệt Mệnh","Tuyệt Mệnh Ti",7,"phap_khi","kim","cong","single","whip","vfx_jade_dragon","qi_gather_hand","whip_lash_figure8","nether_abyss_eruption","gilded_bronze","orbit_left",14447,"Một sợi tơ kim tằm mảnh hơn tóc, cuộn trong chiếc nhẫn bạc. Kéo căng giữa hai ngón tay, sợi tơ cắt qua hộ thể như cắt qua giấy, chỗ ấn cũ vỡ ra thì ấn mới đã in xuống."],["item.dai_phan_thien_chung","Phạn Chung Trấn Ma","Đại Phạn Thiên Chung",7,"phap_khi","kim","khong_che","all","bell","vfx_golden_bell","sky_vortex_open","bell_triple_toll","tectonic_shatter","imperial_gold","zoom_punch",2077,"Chuông đồng cao bằng ba người, xưa treo trên lầu chuông một ngôi đại tự Trung Châu. Đánh một tiếng, cả trận địa đứng sững như nghe sấm giữa trời quang."],["item.thi_hong_cong","Thi Hống Chấn Hồn","Thi Hống Công",7,"cong_phap","kim","cong","all","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","nether_abyss_eruption","solar_amber","high_dive",8147,"Tiếng gào của thi vương ngàn năm, cả chiến trường run lên như đất mộ sắp nứt. Phải đốt một mảng ma niệm lớn mới gào nổi một tiếng."],["item.tru_tien_kiem","Tru Tiên Nhất Kiếm","Tru Tiên Kiếm",7,"phap_khi","kim","cong","single","sword","vfx_sword","clean_flash_draw","ref_sword_convergence","heavenly_pillar_burst","imperial_gold","low_uppercut",15667,"Thanh kiếm Ngũ Tổ đúc để canh Thiên Môn. Chém được cả tiên nhân Linh giới tràn xuống."],["item.tram_than_phu","Trảm Thần Phù","Trảm Thần Phù",7,"phu_luc","kim","cong","single","talisman","vfx_talisman_gold","sky_vortex_open","talisman_cage_detonate","pyro_detonation","imperial_gold","sweep_right",1622,"Mực mài từ ngà cự tượng trộn hư linh phách, nét phù thẳng như một đường kiếm. Kích phát thành một đạo kiếm quang dài mười trượng, chém thẳng một người."],["item.tru_tien_tran_do","Tứ Kiếm Tru Tiên","Tru Tiên Trận Đồ",7,"phap_khi","kim,thuy","cong","all","sword","vfx_sword_gold","halo_behind_3d","ref_sword_convergence","heavenly_pillar_burst","solar_amber","zoom_punch",47766,"Bức đồ lụa vẽ bốn thanh kiếm cắm ở bốn cửa, mở ra thì cả trận thành sát địa. Kiếm khí từ bốn cửa cắt chéo nhau, thuẫn nào cũng rách, người nào cũng rỉ máu."],["item.van_binh_quy_tong","Vạn Binh Tề Lạc","Vạn Binh Quy Tông",7,"phap_khi","kim","cong","all","xuanwu","vfx_aegis_gold","clean_flash_draw","aegis_hex_fortress","multi_shockwave_pulse","solar_amber","sanctuary_pan",126654,"Hộp sắt chứa hơn nghìn món binh khí lỗi mà luyện khí sư cả đời không nỡ vứt. Mở nắp ra, cả nghìn món cùng bay xuống như mưa, chém thuẫn xé giáp khắp trận."],["item.ho_gia_khoi_ky","Vạn Khôi Hộ Giá","Hộ Giá Khôi Kỳ",7,"phap_khi","kim","thu","single","banner","vfx_banner_gold","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","gilded_bronze","sweep_right",126670,"Lá cờ lệnh đen viền vàng, phất lên thì mọi con khôi trên sân bỏ đánh, quay về đứng thành vòng quanh chủ. Khôi càng đông, vòng càng dày, chủ đứng giữa khó mà ngã."],["item.cuu_thien_loi_phu","Cửu Thiên Lôi Phù","Cửu Thiên Lôi Phù",7,"phu_luc","loi","cong","spread","talisman","vfx_talisman_violet","storm_clouds_thunder","talisman_cage_detonate","multi_shockwave_pulse","celestial_steel","zoom_punch",94292,"Phải vẽ trên đỉnh núi lúc trời giông, đúng chín tiếng sấm hạ chín nét. Kích phát thì chín đạo lôi giáng xuống đám địch, đất cháy thành kính."],["item.kinh_loi_dao","Kinh Lôi Đoạn Hồn","Kinh Lôi Đao",7,"phap_khi","loi","cong","single","saber","vfx_saber_dragon","sky_vortex_open","overhead_cleave_arc","lightning_cataclysm","cosmic_amethyst","sweep_right",4422,"Đao rèn trong lòng một trận lôi kiếp, sống đao còn vằn vện vết sét. Chém ngã một kẻ, sấm chưa dứt tiếng đã sẵn đao thứ hai."],["item.dan_kiep_loi_ky","Thiên Kiếp Giáng Đỉnh","Dẫn Kiếp Lôi Kỳ",7,"phap_khi","loi","cong","single","banner","vfx_banner_nether","ground_swirl","banner_plant_dominion","heavenly_pillar_burst","celestial_steel","low_uppercut",6959,"Lá cờ từng cắm trên đỉnh núi lúc một lão quái độ kiếp thất bại. Phất cờ là gọi kiếp lôi giáng xuống đúng đầu một người."],["item.thien_loi_chinh_phap","Thiên Lôi Cửu Giáng","Thiên Lôi Chính Pháp",7,"cong_phap","loi","cong","single","thunder","vfx_thunder_dragon","sky_vortex_open","tribulation_5bolt_storm","heavenly_pillar_burst","cosmic_amethyst","sanctuary_pan",95518,"Chính pháp thay trời giáng sét, gọi chín đạo lôi liền nhau. Đạo trước để dấu, đạo sau theo dấu ấy mà xuống."],["item.thien_phat_loi_an","Thiên Phạt Lôi Giáng","Thiên Phạt Lôi Ấn",7,"phap_khi","loi","cong","all","seal","vfx_mountain_seal","qi_gather_hand","heavenly_guillotine_drop","lightning_cataclysm","cosmic_amethyst","orbit_left",393,"Ấn ngọc khắc hai chữ \"Thiên Phạt\", đóng xuống thì sét giáng khắp trận. Kẻ đã mang dấu sét bị đánh nát cả giáp lẫn xương."],["item.thap_dien_mai_phuc","Thập Diện Kim Cổ","Thập Diện Mai Phục",7,"cong_phap","loi","thu","allies","guqin","vfx_jade_guqin","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","thunder_violet","low_uppercut",2026,"Khúc tỳ bà tả trận vây mười mặt, tiếng trống dồn với tiếng đao kiếm cùng nổi trong bốn dây. Phe mình nghe thì máu sôi, bước nhanh, đòn nặng, quanh người dựng một tầng cương khí."],["item.tu_tieu_than_kiem","Tử Tiêu Lôi Kiếm","Tử Tiêu Thần Kiếm",7,"phap_khi","loi","cong","spread","sword","vfx_sword_violet","sky_vortex_open","rain_of_hundred_lances","multi_shockwave_pulse","celestial_steel","zoom_punch",3790,"Kiếm tím luyện trong tầng mây nơi sấm sinh ra. Mỗi lần ra khỏi vỏ, trời quang cũng có tiếng sấm đáp lời."],["item.van_loi_thien_lao","Vạn Lôi Tỏa Thiên","Vạn Lôi Thiên Lao",7,"cong_phap","loi","khong_che","all","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","multi_shockwave_pulse","cosmic_amethyst","sweep_right",124477,"Trời sập xuống thành lưới sét trùm cả trận, ai trong lưới cũng đứng sững. Thuẫn hộ thân gặp lưới thì rách như giấy."],["item.hat_vi_tien","Cửu Tiết Đoạn Hồn","Hạt Vĩ Tiên",7,"phap_khi","moc","cong","single","whip","vfx_jade_dragon","ground_swirl","whip_lash_figure8","heavenly_pillar_burst","emerald_jade","sweep_right",94645,"Roi chín đốt, đốt nào cũng là một đốt đuôi hạt yêu bọc canh kim. Quất trúng một roi, độc xanh theo máu chạy ngược lên tim."],["item.cuu_doc_thien_la","Cửu Độc Thiên La","Cửu Độc Thiên La",7,"phap_khi","moc","cong","all","nether","vfx_nether_portal","rear_shadow_swirl","nether_chain_prison","gale_cyclone_burst","jade_spring","zoom_punch",96120,"Lưới dệt từ tơ của chín con nhện chúa, mỗi sợi ngậm một thứ độc khác nhau. Chủ nhân đốt ma niệm tung lưới, cả trận phủ một màn sương tím, kẻ hít phải thấy chín cơn đau cùng lúc."],["item.hoa_cot_than_chuong","Hóa Cốt Miên Chưởng","Hóa Cốt Thần Chưởng",7,"cong_phap","moc","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","gale_cyclone_burst","emerald_jade","sanctuary_pan",7936,"Chưởng nhẹ như phủi bụi, trúng người không thấy vết. Ba ngày sau xương kẻ đó mềm như bún, còn độc khí dội ngược làm ma niệm người ra chưởng dày thêm."],["item.thanh_de_hoi_xuan_dang","Hồi Xuân Chiếu Lâm","Thanh Đế Hồi Xuân Đăng",7,"phap_khi","moc","hoi_phuc","allies","lantern","vfx_jade_lotus","ground_swirl","lantern_soul_orbit","vitality_petal_bloom","emerald_jade","orbit_left",3443,"Đèn gỗ xanh, bấc là sợi rễ cây linh, đốt bằng dầu ép từ hạt ngô đồng. Ánh đèn rọi tới đâu, cỏ cây tới đó nảy lộc, vết thương cũng liền theo."],["item.hu_dang_phu","Hủ Đằng Phù","Hủ Đằng Phù",7,"phu_luc","moc","cong","single","talisman","vfx_talisman_jade","silk_updraft","talisman_cage_detonate","heavenly_pillar_burst","emerald_jade","sanctuary_pan",3298,"Mực ngâm hư linh phách với chướng độc tinh, giấy để lâu mọc nấm đen. Kích phát thì dây leo đen trồi lên quấn khắp người đối thủ, chỗ dây bám thịt héo như gỗ mục."],["item.kho_vinh_van_moc_kinh","Khô Vinh Nhất Niệm","Khô Vinh Vạn Mộc Kinh",7,"cong_phap","moc","cong","single","lotus","vfx_jade_lotus","ground_swirl","world_tree_spring_bloom","multi_shockwave_pulse","jade_spring","sanctuary_pan",127749,"Đạo của cỏ cây là tươi rồi héo, héo rồi lại tươi. Người luyện thành một niệm rút sinh khí khỏi kẻ địch, xanh tươi bên này thì khô héo bên kia."],["item.truong_sinh_moc_giap_quyet","Mộc Giáp Trường Sinh","Trường Sinh Mộc Giáp Quyết",7,"cong_phap","moc","thu","single","xuanwu","vfx_xuanwu_shield","qi_gather_hand","aegis_hex_fortress","multi_shockwave_pulse","jade_spring","sweep_right",8671,"Vận mộc khí kết thành một lớp vỏ cây bọc quanh thân, vỏ nứt chỗ nào thì nhựa xanh ứa ra lấp chỗ đó. Giáp vỡ hẳn, nhựa còn đọng lại trên người mà lành vết thương."],["item.thanh_loan_tram","Thanh Loan Hồi Xuân","Thanh Loan Trâm",7,"phap_khi","moc","hoi_phuc","allies","lotus","vfx_jade_lotus","ground_swirl","world_tree_spring_bloom","vitality_petal_bloom","jade_spring","low_uppercut",3395,"Trâm ngọc cài một sợi lông Thanh Loan xanh như lá non. Rút trâm vẩy một vòng, vết thương người quanh mình khép miệng như cây ra lộc."],["item.thanh_moc_than_thuong","Thanh Long Xuyên Lâm","Thanh Mộc Thần Thương",7,"phap_khi","moc","cong","single","spear","vfx_spear_dragon","pincer_swirls","mach_pierce_thrust","multi_shockwave_pulse","emerald_jade","low_uppercut",4415,"Cán thương là thân một cây tùng sống, đầu thương còn đâm chồi. Đâm trúng ai thì sinh khí người đó theo cán chảy ngược về tay cầm."],["item.tao_hoa_phu","Tạo Hóa Phù","Tạo Hóa Phù",7,"phu_luc","moc","hoi_phuc","single","talisman","vfx_talisman_jade","sanctuary_mist_rise","talisman_cage_detonate","sanctuary_wave_pulse","jade_spring","high_dive",4664,"Mực ngâm cành ngô đồng với hư linh phách, giấy cũ để lâu lại non như lá mới. Đốt lên thì thịt nát liền da, sinh cơ còn chảy mấy lượt sau."],["item.tu_sa_doc_cham","Tử Sa Phệ Cốt","Tử Sa Độc Châm",7,"phap_khi","moc","cong","spread","needle","vfx_sword","qi_gather_hand","seven_star_pin_volley","gale_cyclone_burst","jade_spring","zoom_punch",11981,"Chín cây kim ngâm tủy độc của Hạt Vương, đầu kim tím sẫm, thơm mùi hoa. Châm rơi xuống cát, cát quanh đó tím đi một vòng."],["item.lac_diep_phi_hoa_quyet","Vạn Diệp Phi Hoa","Lạc Diệp Phi Hoa Quyết",7,"cong_phap","moc","cong","all","lotus","vfx_jade_lotus","pincer_swirls","world_tree_spring_bloom","gale_cyclone_burst","emerald_jade","high_dive",124835,"Phất tay một cái, lá rụng hoa tàn cả khu rừng cùng bay lên, cánh nào cũng sắc như lưỡi dao. Trúng càng nhiều người, sinh khí cỏ cây dội về thân càng dày."],["item.van_thu_sinh_hoan","Vạn Thú Hộ Mệnh","Vạn Thú Sinh Hoàn",7,"phap_khi","moc","hoi_phuc","single","chakra","vfx_chakra_jade","silk_updraft","world_tree_spring_bloom","sanctuary_wave_pulse","emerald_jade","high_dive",125709,"Vòng gỗ trầm khắc trăm con thú nối đuôi nhau. Chủ bị thương, bầy thú trên sân cùng rống một tiếng, hơi ấm từ chúng chảy vào người chủ, bầy càng đông càng hồi nhanh."],["item.van_dang_toa_thien","Vạn Đằng Phược Long","Vạn Đằng Tỏa Thiên",7,"phap_khi","moc","khong_che","single","chain","vfx_bagua","pincer_swirls","nether_chain_prison","heavenly_pillar_burst","emerald_jade","sanctuary_pan",126182,"Một búi rễ già cuộn tròn, ném ra thì nở thành cả rừng dây leo. Kẻ đang trúng độc thì gân cốt rã rời, dây quấn một vòng là hết đường giãy."],["item.truong_sinh_huyet_kinh","Đoạt Mệnh Tục Sinh","Trường Sinh Huyết Kinh",7,"cong_phap","moc","hoi_phuc","single","nether","vfx_blood_moon","sanctuary_mist_rise","world_tree_spring_bloom","sanctuary_wave_pulse","emerald_jade","low_uppercut",52,"Hút sinh khí từ máu đã đổ quanh trận mà nối mạng mình. Vết thương khép nhanh, ma niệm lại nặng thêm như vừa uống máu người."],["item.dao_hoa_mi_phien","Đào Hoa Mê Chướng","Đào Hoa Mị Phiến",7,"phap_khi","moc","khong_che","spread","fan","vfx_jade_lotus","silk_updraft","fan_crescent_tempest","multi_shockwave_pulse","emerald_jade","orbit_left",2756,"Quạt xương ngà căng lụa hồng, vẽ một cây đào nở trái mùa. Phẩy một cái, cánh đào bay khắp trận, kẻ địch mỉm cười buông binh khí."],["item.cuu_thien_cuong_phong","Cương Phong Liệt Không","Cửu Thiên Cương Phong",7,"cong_phap","phong","cong","spread","tornado","vfx_jade_dragon","silk_updraft","tornado_spiral_lift","cross_shui_mo_slash","jade_spring","low_uppercut",93002,"Gió trên chín tầng trời cứng như đao, chim bay lạc vào thành một nắm lông. Dẫn được một sợi xuống, cả phe theo gió mà ra tay nhanh hơn."],["item.cuong_phong_kiem","Cương Phong Liệt Không","Cương Phong Kiếm",7,"phap_khi","phong","cong","single","sword","vfx_sword_jade","sky_vortex_open","overhead_cleave_arc","cross_shui_mo_slash","celestial_steel","orbit_left",8722,"Kiếm luyện từ luồng cương phong thổi trên chín tầng mây, thân mỏng gần như trong suốt. Người cầm kiếm đi nhanh như gió, mà kiếm theo gió càng chém càng sắc."],["item.vo_tung_phong_chuong","Phong Quá Vô Ngân","Vô Tung Phong Chưởng",7,"cong_phap","phong","cong","single","palm","vfx_buddha_palm","sky_vortex_open","heavenly_guillotine_drop","multi_shockwave_pulse","emerald_jade","high_dive",3514,"Chưởng nhẹ như gió lướt qua mặt, đánh liền tay không ngơi. Mỗi chưởng giật lấy một phần phép hộ thân của đối thủ, người ra chưởng càng đánh càng nhanh."],["item.phong_loi_si","Song Sí Phân Lôi","Phong Lôi Sí",7,"phap_khi","phong,loi","cong","spread","thunder","vfx_fist_thunder","ground_swirl","tribulation_5bolt_storm","lightning_cataclysm","jade_spring","orbit_left",25943,"Đôi cánh của một con đại bằng chết trong cơn giông, vỗ một cái là gió cuốn sét quét qua cả hàng. Thuẫn hộ thân rách lỗ chỗ, người đeo cánh đã lướt sang chỗ khác."],["item.tinh_phong_binh","Tịnh Phong Phất Trần","Tịnh Phong Bình",7,"phap_khi","phong","hoi_phuc","allies","gourd","vfx_cauldron_jade","silk_updraft","world_tree_spring_bloom","sanctuary_wave_pulse","celestial_steel","low_uppercut",4957,"Bình ngọc đựng gió mát trên đỉnh núi tuyết, nghiêng bình là gió thổi khắp phe mình. Độc, lửa, vết thương tan theo gió, ai nấy thân nhẹ như bay."],["item.van_hon_phien","Vạn Hồn Khốc Phong","Vạn Hồn Phiên",7,"phap_khi","phong","khong_che","all","banner","vfx_war_banner","qi_gather_hand","banner_plant_dominion","multi_shockwave_pulse","emerald_jade","sweep_right",120577,"Cờ đen nhốt mười vạn oan hồn, mỗi hồn là một tu sĩ từng chết dưới tay chủ cũ. Phất lên, gió âm gào khắp trận, kẻ nghe đứng chết lặng."],["item.bat_chu_tran_than_quyet","Bất Chu Bất Đảo","Bất Chu Trấn Thân Quyết",7,"cong_phap","tho","thu","single","hammer","vfx_mountain_seal","silk_updraft","aegis_hex_fortress","multi_shockwave_pulse","amber_mountain","low_uppercut",8777,"Pháp môn lấy cột chống trời trong truyền thuyết làm gốc, thân đứng như núi đá. Lớp đá phủ ngoài giữ được ba nhịp, đòn chí mạng tới cũng không quật ngã được."],["item.cuu_chau_tran_dia_quyet","Cửu Châu Áp Đỉnh","Cửu Châu Trấn Địa Quyết",7,"cong_phap","tho","khong_che","all","cauldron","vfx_bronze_cauldron","earth_fissure_charge","cauldron_refine_cage","tectonic_shatter","amber_mountain","zoom_punch",98756,"Trận quyết gọi chín ngọn núi hư ảnh đè xuống cả trận. Kẻ bị đè quỳ rạp hai nhịp, nhấc tay cũng không nổi."],["item.huyet_son_ma_than","Huyết Sơn Bất Động","Huyết Sơn Ma Thân",7,"cong_phap","tho","thu","single","seal","vfx_mountain_seal","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","amber_mountain","orbit_left",6801,"Đốt ma niệm dồn máu khắp người về một chỗ, thân đứng sừng sững như núi máu. Đòn đánh vào chỉ làm gợn mặt máu rồi lặng."],["item.ham_dia_con","Hám Địa Phiên Sơn","Hám Địa Côn",7,"phap_khi","tho","cong","single","banner","vfx_banner_gold","qi_gather_hand","banner_plant_dominion","tectonic_shatter","antique_bronze","high_dive",1794,"Cây côn đẽo từ cột đá chống một hang núi sập, nặng đến mức đặt xuống là lún nửa thước. Thuẫn hộ thân gặp nó thì vỡ, giáp bên trong nứt theo."],["item.hau_tho_than_bi","Hậu Thổ Trấn Giới","Hậu Thổ Thần Bi",7,"phap_khi","tho","thu","allies","seal","vfx_mountain_seal","silk_updraft","aegis_hex_fortress","sanctuary_wave_pulse","antique_bronze","zoom_punch",7429,"Tấm bia đá Ngũ Tổ dựng ở ranh Nhân giới, chữ khắc đã mòn hết. Cắm bia xuống, đất trong vòng mười trượng cứng như sắt."],["item.pha_son_than_quyen","Liệt Thạch Toái Giáp","Phá Sơn Thần Quyền",7,"cong_phap","tho","cong","single","fist","vfx_titan_fist","qi_gather_hand","titan_fist_barrage","tectonic_shatter","antique_bronze","zoom_punch",234,"Quyền của thể tu đập núi mở đường, mỗi quyền làm nứt một tầng giáp. Đánh càng lâu, khí lực người ra quyền càng dâng."],["item.thien_cuong_phu","Thiên Cương Phù","Thiên Cương Phù",7,"phu_luc","tho","thu","allies","talisman","vfx_talisman_gold","silk_updraft","talisman_cage_detonate","multi_shockwave_pulse","antique_bronze","sweep_right",2769,"Phù trấn trận của đại tông, vẽ trên nền ngà cự tượng. Đốt lên thì ba mươi sáu điểm cương khí kết thành vòm, che cả bên mình hai lượt."],["item.chan_nhac_co","Địa Long Phiên Thân","Chấn Nhạc Cổ",7,"phap_khi","tho","cong","spread","banner","vfx_banner_gold","qi_gather_hand","banner_plant_dominion","tectonic_shatter","amber_mountain","sanctuary_pan",5206,"Trống bịt da lưng cự tượng hồng hoang, gõ một hồi thì đất trăm trượng gợn sóng như rồng trở mình. Giáp đã nứt gặp tiếng trống này thì vỡ tung."],["item.huyet_tuyen_ma_binh","Huyết Tuyền Đảo Quán","Huyết Tuyền Ma Bình",7,"phap_khi","thuy","cong","single","gourd","vfx_cauldron_jade","ground_swirl","gourd_torrent_stream","frost_crystal_shatter","abyssal_sapphire","zoom_punch",5571,"Bình ngọc đen, dốc ngược mà máu trong bình chưa từng cạn. Nghiêng bình là một dòng máu lạnh xối thẳng vào kẻ địch; mỗi lần dốc, ma niệm lại đầy thêm."],["item.tinh_dau_thuan","Huyền Vũ Tinh Đẩu","Tinh Đẩu Thuẫn",7,"phap_khi","thuy","thu","allies","xuanwu","vfx_xuanwu_shield","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","glacial_crystal","orbit_left",3464,"Thuẫn mai Huyền Quy, bảy vết sao bắc đẩu trên mặt đêm nào cũng sáng mờ. Người Bắc Minh trông thấy thì hỏi lai lịch trước, hỏi giá sau."],["item.hoa_long_truong","Hóa Long Phiên Hải","Hóa Long Trượng",7,"phap_khi","thuy","cong","all","staff","vfx_spear_dragon","sky_vortex_open","staff_dharma_slam","tidal_vortex_crash","glacial_crystal","low_uppercut",2668,"Trượng sừng giao, đầu trượng ngậm viên châu có bóng rồng bơi. Dộng trượng xuống, nước ở đâu cũng dựng thành sóng cuộn về phía địch."],["item.than_lau_chau","Hải Thị Thận Lâu","Thận Lâu Châu",7,"phap_khi","thuy","khong_che","all","orb","vfx_frost_moon","ground_swirl","orb_armillary_supernova","frost_crystal_shatter","azure_pearl","low_uppercut",2853,"Hạt châu trắng đục Hải Thận Vương để lại, trong châu thấp thoáng bóng một tòa lầu. Tung lên thì lầu dựng giữa trận, kẻ địch đứng nhìn cửa lầu quên cả ra tay, hồn bị in dấu."],["item.long_huyet_thuong","Long Huyết Phiên Giang","Long Huyết Thương",7,"phap_khi","thuy","cong","single","spear","vfx_spear_ice","pincer_swirls","mach_pierce_thrust","gale_cyclone_burst","azure_pearl","low_uppercut",6563,"Cán thương là đốt sống giao vương ngấm long huyết, đỏ thẫm như ngâm máu. Đâm xuống sông thì cả khúc sông sôi lăn tăn."],["item.ly_long_giap","Ly Long Hộ Thể","Ly Long Giáp",7,"phap_khi","thuy","thu","single","xuanwu","vfx_xuanwu_shield","ground_swirl","aegis_hex_fortress","sanctuary_wave_pulse","abyssal_sapphire","sanctuary_pan",7102,"Giáp kết vảy rồng không sừng, xanh lam ánh vàng ở mép. Đòn đánh vào bị dòng nước xoáy quanh vảy cuốn lệch đi."],["item.tran_hai_than_chuy","Thần Chùy Trấn Hải","Trấn Hải Thần Chùy",7,"phap_khi","thuy","cong","spread","hammer","vfx_mountain_seal","sky_vortex_open","hammer_thunder_smash","lightning_cataclysm","azure_pearl","orbit_left",1038,"Chùy Huyền Vũ Lão Tổ dùng trấn yêu triều Bắc cương. Một chùy nện xuống băng biển, sóng đông cứng lại thành tường dài mười dặm."],["item.thuy_lao_phu","Thủy Lao Phù","Thủy Lao Phù",7,"phu_luc","thuy","khong_che","single","talisman","vfx_talisman_ice","qi_gather_hand","talisman_cage_detonate","multi_shockwave_pulse","glacial_crystal","orbit_left",31,"Mực hòa một giọt thiên nhất chân thủy, nặng như thủy ngân. Ném ra thì một khối nước trùm lấy đối thủ thành ngục, hai lượt không phá nổi."],["item.ngoc_tinh_binh","Tịnh Bình Cam Lộ","Ngọc Tịnh Bình",7,"phap_khi","thuy","hoi_phuc","allies","gourd","vfx_cauldron_jade","starlight_gather","world_tree_spring_bloom","sanctuary_wave_pulse","abyssal_sapphire","sanctuary_pan",8638,"Bình ngọc trắng cắm một cành dương liễu không bao giờ héo. Vẩy cành liễu, giọt nước nào rơi xuống cũng là một giọt cam lộ."],["item.cuu_anh_ho","Băng Hỏa Tương Tiên","Cửu Anh Hồ",7,"phap_khi","vo_sac","cong","spread","ice","vfx_ice_crystal","qi_gather_hand","glacier_tomb_encase","cross_shui_mo_slash","celestial_steel","orbit_left",94057,"Hồ lô đôi luyện từ mật hung thú chín đầu, một ngăn lạnh như băng, một ngăn nóng như than. Mở nút, hai luồng khí đẩy nhau phun ra."],["item.khai_thien_quyen","Khai Thiên Nhất Kích","Khai Thiên Quyền",7,"cong_phap","vo_sac","cong","single","fist","vfx_titan_fist","earth_fissure_charge","titan_fist_barrage","heavenly_pillar_burst","imperial_gold","sweep_right",16072,"Quyền của thể tu Trung Châu trước ngày chìm, chỉ có một thức. Truyền rằng người sáng quyền từng đấm thủng mây kiếp, tự mình đánh tan thiên lôi."],["item.phuc_hy_cam","Thiên Lại Tịnh Ma","Phục Hy Cầm",7,"phap_khi","vo_sac","cong","all","guqin","vfx_jade_guqin","clean_flash_draw","sonic_concentric_rings","pyro_detonation","imperial_gold","sweep_right",1284,"Cổ cầm thân ngô đồng, tương truyền mô theo cây đàn đầu tiên của người xưa. Dây đàn khẽ động, tà khí trong vòng mười trượng tan như sương gặp nắng."],["item.thien_ma_an","Thiên Ma Trấn Hồn","Thiên Ma Ấn",7,"cong_phap","vo_sac","khong_che","single","seal","vfx_mountain_seal","earth_fissure_charge","heavenly_guillotine_drop","tectonic_shatter","cosmic_amethyst","high_dive",3740,"Một dấu ấn đen in thẳng vào thần hồn, kẻ trúng thấy bóng Thiên Ma đứng sau lưng mình. Ấn mở một lần phải đợi lâu mới mở lại."],["item.thao_thiet_an","Thôn Thiên Phệ Địa","Thao Thiết Ấn",7,"phap_khi","vo_sac","cong","all","seal","vfx_mountain_seal","ground_swirl","heavenly_guillotine_drop","tectonic_shatter","imperial_gold","low_uppercut",5309,"Ấn đồng đúc quanh một xương hàm thật, vân Thao Thiết phủ kín bốn mặt. Đập ấn xuống, linh khí quanh trận bị hút sạch vào miệng thú khắc trên ấn."],["item.tu_la_sat_kiem","Tu La Diệt Thế","Tu La Sát Kiếm",7,"cong_phap","vo_sac","cong","single","sword","vfx_sword","starlight_gather","twin_helix_drill_beam","multi_shockwave_pulse","celestial_steel","orbit_left",7505,"Kiếm của Tu La đạo, sát khí tích bao nhiêu trận thì kiếm nặng bấy nhiêu. Kiếm ra không để lại xác lành, ma niệm người cầm cũng không còn đường lui."],["bo.thien_ma_tu_la","Tu La Đồ Lục","Thiên Ma Tu La",7,"bo_tuyet_chieu","vo_sac,kim","cong","single","nether","vfx_blood_moon","rear_shadow_swirl","nether_chain_prison","multi_shockwave_pulse","celestial_steel","zoom_punch",66224,"Kiếm Tu La hút sát khí vào lòng, đao Huyết Ma xả ra thành biển máu; ba lần qua tay thì ma tâm tự đi tìm người mà giết."],["item.van_quy_phien","Vạn Quỷ Triều Tông","Vạn Quỷ Phiên",7,"phap_khi","vo_sac","cong","all","banner","vfx_banner_gold","ground_swirl","banner_plant_dominion","cross_shui_mo_slash","celestial_steel","zoom_punch",124947,"Cờ đen cắm trên Quỷ Vương Ấn, mặt cờ chi chít tên người chết. Phất cờ, âm binh bốn phía kéo đến cúi đầu rồi xông lên."],["bo.u_minh_han_hon","Âm Phong Tỏa Phách","U Minh Hàn Hồn",7,"bo_tuyet_chieu","vo_sac,bang","cong","all","chain","vfx_bagua","rear_shadow_swirl","nether_chain_prison","cross_shui_mo_slash","cosmic_amethyst","high_dive",4864,"Gương lạnh giữ hồn, cờ gọi quỷ, đủ ba lần thì gió âm thổi qua cả trận."],["item.van_tai_han_tinh","Hàn Tinh Ngưng Sương","Vạn Tái Hàn Tinh",8,"phap_khi","bang","cong","spread","ice","vfx_ice_crystal","silk_updraft","glacier_tomb_encase","cross_shui_mo_slash","glacial_crystal","low_uppercut",128270,"Khối băng lấy từ đáy giếng sâu nhất Trung Châu, ba nghìn năm không tan dù đất đã chìm. Hàn khí tỏa ra không ngớt, kẻ đứng gần chậm tay dần rồi đông cứng tại chỗ."],["item.am_huyet_ma_bat","Huyết Bát Thôn Sinh","Ẩm Huyết Ma Bát",8,"phap_khi","hoa","cong","single","nether","vfx_nether_portal","qi_gather_hand","nether_chain_prison","nether_abyss_eruption","phoenix_crimson","orbit_left",88479,"Bát sọ của một ma tu Trung Châu, uống máu tu sĩ mà sống qua ngày đất chìm. Cầm nó, máu mình cũng hao đi; vết thương nó mở không khép, thuốc không cầm nổi. Tà tu đốt ma niệm vào bát thì máu kẻ địch chảy ngược về chủ."],["item.lieu_nguyen_hoa_kinh","Liệt Diễm Liệu Nguyên","Liệu Nguyên Hỏa Kinh",8,"cong_phap","hoa","cong","all","xuanwu","vfx_aegis_gold","sky_vortex_open","aegis_hex_fortress","heavenly_pillar_burst","molten_flame","orbit_left",7564,"Pháp quyết của hỏa tu Trung Châu, xưa thiêu cả đạo quân yêu thú dưới chân đài Đoạn Thiên. Lửa lan khắp hàng địch, đốt thủng hộ thuẫn; kẻ nào đang mang thương tích, lửa càng ăn sâu."],["item.bat_chiet_kiem","Bất Chiết Trảm","Bất Chiết Kiếm",8,"phap_khi","kim","cong","single","sword","vfx_sword","starlight_gather","overhead_cleave_arc","pyro_detonation","solar_amber","sweep_right",5739,"Kiếm của Đoạn Thiên Chiến rơi xuống đầm như mưa, thanh nào cũng gãy, riêng nó còn nguyên. Không sắc bằng Toái Thiên, nhưng chém bao nhiêu cũng không mẻ, ra chiêu nhẹ tay hơn."],["item.phong_mon_kim_toa","Kim Tỏa Phong Môn","Phong Môn Kim Tỏa",8,"phap_khi","kim","khong_che","all","chain","vfx_bagua","qi_gather_hand","nether_chain_prison","nether_abyss_eruption","gilded_bronze","orbit_left",5331,"Ổ khóa vàng trên cửa Điện Thiên Môn, năm tổ sư đúc để khóa lối lên trời. Khóa bật ra một tiếng, cả trận như cửa bị cài then, linh khí trên người đối thủ rơi vào tay người cầm khóa."],["item.toai_thien_kiem","Toái Thiên","Toái Thiên Kiếm",8,"phap_khi","kim","cong","single","sword","vfx_sword","silk_updraft","overhead_cleave_arc","pyro_detonation","gilded_bronze","orbit_left",283,"Mảnh kiếm gãy năm xưa từng chém vào phong ấn Thiên Môn. Không theo ai qua kiếp, nhưng kiếp này cầm nó thì trời cũng phải tránh đường."],["item.bo_de_xa_loi","Xá Lợi Phổ Chiếu","Bồ Đề Xá Lợi",8,"phap_khi","kim","thu","allies","orb","vfx_solar_sun","ground_swirl","aegis_hex_fortress","multi_shockwave_pulse","imperial_gold","low_uppercut",8318,"Xá lợi của một cao tăng Trung Châu, người ngồi tụng kinh cho kẻ chết tới hơi thở cuối khi đất chìm. Kim quang tỏa ra che cả bên mình, gột độc, lửa, hàn khí trên người đồng đạo; ai đứng trong quang thì khó ngã."],["item.doan_thien_chien_ky","Đoạn Thiên Lệnh","Đoạn Thiên Chiến Kỳ",8,"phap_khi","kim,hoa","cong","all","banner","vfx_banner_gold","ground_swirl","banner_plant_dominion","multi_shockwave_pulse","solar_amber","sweep_right",39,"Lá cờ liên quân nhân tộc cắm trên đài đá trong trận chém Yêu Hoàng, vải cháy xém mà chưa rách. Phất lên một lần, kim khí và lửa trút xuống cả hàng địch."],["item.do_hon_linh","Độ Hồn Nhiếp Phách","Độ Hồn Linh",8,"phap_khi","kim","khong_che","single","bell","vfx_golden_bell","silk_updraft","bell_triple_toll","pyro_detonation","gilded_bronze","low_uppercut",4053,"Chuông đồng nhỏ, cán buộc dải vải trắng đã ngả vàng, tương truyền rơi từ tay người chèo đò bến Vong Xuyên. Lắc lên, hồn kẻ địch khựng lại. Chết mà còn giữ chuông, nó tự theo ngươi sang kiếp sau, không chiếm chỗ của bảo vật nào khác trên đò."],["item.thien_mon_loi_luc","Thiên Môn Liên Lôi","Thiên Môn Lôi Lục",8,"cong_phap","loi","khong_che","spread","thunder","vfx_fist_thunder","qi_gather_hand","tribulation_5bolt_storm","multi_shockwave_pulse","cosmic_amethyst","orbit_left",68901,"Lôi pháp chép theo tiếng sấm đánh xuống Thiên Môn ngày cửa trời khép. Sét nhảy từ kẻ này sang kẻ khác, xé thuẫn, trói chân, để lại dấu sét chờ đòn sau nổ."],["item.van_linh_cot_dich","Bách Linh Hô Ứng","Vạn Linh Cốt Địch",8,"phap_khi","moc","hoi_phuc","allies","flute","vfx_jade_guqin","sanctuary_mist_rise","sonic_concentric_rings","vitality_petal_bloom","emerald_jade","sanctuary_pan",122472,"Ống sáo xương của người chăn thú cho liên quân Trung Châu, thổi một tiếng thì muôn thú quanh núi kéo về. Con theo chủ nghe sáo thì vết thương liền dần, lao lên nhanh hơn một nhịp."],["item.van_doc_ho_lo","Bách Độc Tề Phát","Vạn Độc Hồ Lô",8,"phap_khi","moc","cong","all","gourd","vfx_cauldron_jade","pincer_swirls","gourd_torrent_stream","heavenly_pillar_burst","jade_spring","low_uppercut",127013,"Hồ lô của một độc sư Trung Châu, trong ruột nuôi trăm loài độc trùng sống sót qua ngày đất chìm. Mở nút, độc cũ trên người kẻ địch vỡ tung một lượt, rồi khí độc mới phủ lại cả hàng."],["item.cuu_cung_tran_do","Cửu Cung Khốn Địa","Cửu Cung Trận Đồ",8,"phap_khi","tho","cong","all","cosmic","vfx_cosmic_galaxy","qi_gather_hand","orb_armillary_supernova","tectonic_shatter","amber_mountain","low_uppercut",91178,"Tấm lụa vẽ trận của trận sư Trung Châu, từng giăng quanh đài Đoạn Thiên giữ chân Yêu Hoàng. Trải ra, chín cung khóa cả hàng địch, giáp lỏng thuẫn tan, đòn nào đánh vào cũng ngấm sâu."],["item.ham_thien_quyen_kinh","Hám Thiên Nhất Quyền","Hám Thiên Quyền Kinh",8,"cong_phap","tho","cong","single","fist","vfx_titan_fist","ground_swirl","titan_fist_barrage","heavenly_pillar_burst","imperial_gold","sanctuary_pan",10865,"Quyền phổ của một thể tu Trung Châu, người tay không đỡ Yêu Hoàng ba hiệp trong trận cuối. Khí huyết càng dày quyền càng nặng; một quyền đánh ra, giáp đối phương nứt toác, thân mình đứng như núi."],["item.cam_lo_tinh_binh","Cam Lộ Sái Tịnh","Cam Lộ Tịnh Bình",8,"phap_khi","thuy","hoi_phuc","single","gourd","vfx_cauldron_jade","starlight_gather","world_tree_spring_bloom","vitality_petal_bloom","azure_pearl","orbit_left",8854,"Bình ngọc trắng của một tiên cô thời Trung Châu, xưa hứng sương đỉnh núi tưới vườn thuốc. Nước rót ra không cạn; tưới lên linh điền, cây lên nhanh như được thêm mùa. Bình theo hồn chủ qua cầu, như sương về lại đỉnh núi."],["item.nghich_lan_thuan","Nghịch Lân Hộ Thể","Nghịch Lân Thuẫn",8,"phap_khi","thuy","thu","single","xuanwu","vfx_xuanwu_shield","sanctuary_mist_rise","aegis_hex_fortress","multi_shockwave_pulse","glacial_crystal","high_dive",7600,"Khiên đúc từ vảy ngược dưới cổ một con giao thời Trung Châu. Đòn đánh vào khiên dội lại thành nộ khí, hai lượt sau người cầm ra tay nặng hơn."],["item.van_kiep_hon_dang","Hồn Đăng Chiếu Mệnh","Vạn Kiếp Hồn Đăng",8,"phap_khi","vo_sac","hoi_phuc","single","lantern","vfx_jade_lotus","starlight_gather","lantern_soul_orbit","sanctuary_wave_pulse","imperial_gold","high_dive",125358,"Đèn thắp bằng hồn hỏa của một tu sĩ kẹt lại khi Thiên Môn khép. Chủ chết, đèn không tắt; nó đi theo hồn qua cầu Nại Hà."],["item.khai_thien_kich","Khai Thiên Phách","Khai Thiên Kích",8,"phap_khi","vo_sac","cong","single","spear","vfx_spear_dragon","sky_vortex_open","mach_pierce_thrust","heavenly_pillar_burst","imperial_gold","orbit_left",5278,"Cây kích từng bổ cụt đỉnh Tàn Phong trong trận Đoạn Thiên. Nặng tới mức phải chờ nó lấy đà; để càng lâu không vung, nhát bổ xuống càng nặng."],["item.phong_thien_an","Ngũ Tổ Phong Thiên","Phong Thiên Ấn",8,"cong_phap","vo_sac","khong_che","single","seal","vfx_mountain_seal","earth_fissure_charge","heavenly_guillotine_drop","pyro_detonation","imperial_gold","sweep_right",57708,"Ấn quyết năm tổ sư dùng để khép Thiên Môn, khắc trên mái điện Trung Châu dưới đáy biển. Ấn xuống một lần, linh lực đối phương như cửa bị niêm, nhất thời không xoay nổi."],["item.doan_nhac_ba_dao","Đoạn Nhạc Trảm","Đoạn Nhạc Bá Đao",8,"phap_khi","vo_sac","cong","single","saber","vfx_saber_dragon","silk_updraft","overhead_cleave_arc","cross_shui_mo_slash","celestial_steel","sweep_right",4718,"Đao của một viên tướng trong trận Đoạn Thiên, chém gãy mấy chục thanh kiếm tiên rồi chìm xuống đầm cùng chúng. Càng ăn đòn, nhát chém kế càng nặng, như núi đè lên lưỡi."]];

    /**
 * Vạn Kiếp Họa Đồ Giám — v12 UY VŨ BÙNG NỔ & STRICT SINGLE-HERO AAA VFX DIRECTOR (ALL 576 REAL GAME SKILLS)
 * - IRONCLAD SINGLE-HERO LAW: Every skill shows ONLY ONE hero artifact matching its exact name!
 *   (ZERO random galaxy planets, ZERO stacked extra compass arrays, ZERO unrelated portals/lotuses/crystals!)
 * - Beat 1 (0.00-0.40): 12 Clean Pure-VFX Cast Rituals (single engraved array ONLY on array/sword/formation skills!)
 * - Beat 2 (0.08-0.65): 36 Archetype-Faithful Strikes using ONLY heroTex + genuine fluid/ink/lightning/shockwave VFX
 * - Beat 3 (hitAt-1.00): 12 Pure-VFX Houdini Detonations & Finishers (ZERO extra object images!)
 * - Integrated 3-Beat Millisecond-Synced Cinematic SFX Hooks (VK_SFX3D)!
 */
(function (global) {
  'use strict';

  const { M4 } = global.VK3D;
  const _m = M4.create();

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInCubic = (t) => Math.pow(clamp01(t), 3);
  const easeOutBack = (t) => { const c = 1.65; const x = clamp01(t) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
  const lerp = (a, b, t) => a + (b - a) * t;

  // ==================== 1. REAL GAME METADATA & LABELS ====================
  const GRADE_INFO = {
    dia:    { id: 'dia',    num: 4, label: 'Địa Phẩm',     seal: 'ĐỊA',    color: '#15803d', dur: 1.44, hitAt: 0.45, scale: 0.66, bgInt: 0.30 },
    thien:  { id: 'thien',  num: 5, label: 'Thiên Phẩm',   seal: 'THIÊN',  color: '#0369a1', dur: 1.58, hitAt: 0.46, scale: 0.72, bgInt: 0.38 },
    tien:   { id: 'tien',   num: 6, label: 'Tiên Phẩm',    seal: 'TIÊN',   color: '#b45309', dur: 1.72, hitAt: 0.46, scale: 0.78, bgInt: 0.48 },
    than:   { id: 'than',   num: 7, label: 'Thần Phẩm',    seal: 'THẦN',   color: '#9f1239', dur: 1.88, hitAt: 0.47, scale: 0.84, bgInt: 0.56 },
    nghich: { id: 'nghich', num: 8, label: 'Nghịch Thiên', seal: 'NGHỊCH', color: '#6b21a8', dur: 2.02, hitAt: 0.47, scale: 0.90, bgInt: 0.64 },
  };
  const GRADE_BY_NUM = { 4: 'dia', 5: 'thien', 6: 'tien', 7: 'than', 8: 'nghich' };

  const HE_META = {
    kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ',
    phong: 'Phong', loi: 'Lôi', bang: 'Băng', am: 'Âm / Ám', vo_sac: 'Vô Sắc',
  };
  const DANG_META = { cong: 'Công kích', thu: 'Phòng ngự', khong_che: 'Khống chế', hoi_phuc: 'Hồi phục' };
  const SOURCE_META = { cong_phap: 'Công pháp', phap_khi: 'Pháp khí', phu_luc: 'Phù lục', bo_tuyet_chieu: 'Tuyệt chiêu Bộ' };

  const ARCH_LABELS = {
    sword: 'Tiên Kiếm Điện Ảnh', spear: 'Long Thương / Chiến Kích', saber: 'Long Đao Thủy Mặc', bow: 'Thần Cung & Tinh Tiễn',
    needle: 'Thất Tinh Phi Châm', whip: 'Linh Tiên Hỏa Lưu', chain: 'Khốn Yêu Tỏa Hồn',
    hammer: 'Lôi Đình Chiến Chùy', staff: 'Hoàng Kim Thiền Trượng', brush: 'Phán Quan Thủy Mặc Bút',
    orb: 'Hỗn Thiên Linh Châu', mirror: 'Côn Lôn Bảo Kính', lantern: 'Liên Hoa Hồn Đăng',
    gourd: 'Xích Diễm Thần Hồ Lô', fan: 'Bích Ngọc Bảo Phiến', flute: 'Ngọc Tiêu Âm Ba',
    guqin: 'Bích Ngọc Cổ Cầm', coffin: 'Hàn Ngục Băng Quan', xuanwu: 'Thần Thuẫn Hộ Thân',
    claw: 'U Minh Ma Trảo', fist: 'Hám Thiên Thần Quyền', finger: 'Xuyên Tâm Linh Chỉ',
    palm: 'Đại Nhật Phật Chưởng', bell: 'Đông Hoàng Kim Chung', pagoda: 'Cửu Tầng Linh Lung Tháp',
    cauldron: 'Trấn Quốc Long Đỉnh', banner: 'Huyết Trì Chiến Kỳ', chakra: 'Liên Hoa Phi Hoàn',
    seal: 'Phiên Thiên Long Ấn', talisman: 'Bát Đạo Thần Phù', dragon: 'Thần Long Đằng Vân',
    phoenix: 'Chu Tước Thần Phượng', lotus: 'Thần Liên Khai Nở', thunder: 'Cửu Tiêu Thiên Kiếp Lôi',
    ice: 'Huyền Băng Tinh Tháp', moon_sun: 'Nhật Nguyệt Thần Luân', tornado: 'Long Quyển Bão Tố',
    cosmic: 'Hỗn Thiên Tinh Hà', nether: 'U Minh Luân Hồi Môn',
  };

  const CAST_LABELS = {
    halo_behind_3d: 'Kim Trận Thái Cực Sau Lưng',
    qi_gather_hand: 'Xoáy Linh Khí Tụ Tại Tay',
    silk_updraft: 'Lụa Khí Tiên Vân Cuốn Dâng',
    ground_swirl: 'Linh Khí Xoáy Nền Dưới Chân',
    earth_fissure_charge: 'Nứt Đất Tụ Địa Linh Khí',
    sky_vortex_open: 'Xoáy Khí Khai Mở Trên Không',
    pincer_swirls: 'Song Xoáy Linh Khí Gọng Kìm',
    starlight_gather: 'Thất Tinh Quang Điểm Tụ Khí',
    storm_clouds_thunder: 'Mây Đen Sấm Chớp Tụ Đỉnh',
    rear_shadow_swirl: 'Hắc Khí Xoáy Tập Kích Sau Lưng',
    sanctuary_mist_rise: 'Linh Vân Bảo Hộ Cuốn Quanh Thân',
    clean_flash_draw: 'Sắc Quang Xuất Chiêu Tốc Biến',
  };

  const STRIKE_LABELS = {
    ref_sword_convergence: 'Vạn Kiếm Quy Tông → Hợp Thể Cự Kiếm & Kiếm Khí Thủy Mặc',
    mach_pierce_thrust: 'Đột Kích Xé Gió Xuyên 3 Tầng Khí Bạo',
    overhead_cleave_arc: 'Phách Không Cự Trảm & Song Đao Khí Thủy Mặc',
    horizontal_reap_sweep: 'Hoành Tảo Đao/Kiếm Khí Hỏa Diễm Thủy Mặc',
    triple_x_cross_blitz: 'Tam Đạo Chữ X Liên Trảm Thủy Mặc',
    heavenly_guillotine_drop: 'Thiên Giáng Cự Khí & Trụ Linh Quang Nát Đất',
    seven_star_pin_volley: 'Thất Tinh Liên Châu Phi Binh Xạ Kích',
    twin_helix_drill_beam: 'Hồng Lưu Linh Quang Xoắn Lụa Xuyên Tâm',
    bow_draw_supernova_shot: 'Xạ Kích Tinh Tiễn Xé Rách Khí Bạo',
    rain_of_hundred_lances: 'Thiên Vũ Giáng Lạc Chéo & Bạo Khí',
    whip_lash_figure8: 'Linh Tiên Hỏa Lưu Quất Sóng & Sét Nổ',
    orbit_chakram_bloom: 'Bát Hoàn Liên Hoa Xoay Nở Quy Tụ',
    ground_eruption_chain: 'Tam Liên Địa Chấn Nứt Đất Phun Trào',
    dragon_3d_coil_plunge: 'Thần Long Đằng Vân Xoáy Khí Lao Xuống',
    phoenix_high_arc_dive: 'Thần Phượng Vỗ Cánh Mưa Lông Hỏa Diễm',
    tornado_spiral_lift: 'Long Quyển 7 Tầng Bão Xoáy Cuốn Thanh Long',
    meteor_cluster_barrage: 'Ngũ Đạo Thiên Hỏa Vẫn Thạch Oanh Kích',
    claw_4talon_rip: 'Ma Trảo Xé Trời Tứ Trảo Thủy Mặc Trảm',
    titan_fist_barrage: 'Hám Thiên Thần Quyền Phá Vỡ 3 Tầng Khí Bạo',
    hammer_thunder_smash: 'Lôi Đình Chiến Chùy Kéo Sét Phân Nhánh Đập Nát Đất',
    staff_dharma_slam: 'Thiền Trượng Trấn Thiên & Kim Quang Trụ',
    brush_calligraphy_seal: 'Phán Quan Bút Vẽ Tam Nét Thủy Mặc Khai Nổ',
    orb_armillary_supernova: 'Thần Châu Cuốn Xoáy Linh Khí Bạo Phát',
    mirror_refraction_prism: 'Bảo Kính Khúc Xạ Ngũ Đạo Linh Quang Lưu',
    lantern_soul_orbit: 'Liên Hoa Hồn Đăng Thả Thất Đạo Hồn Hỏa',
    gourd_torrent_stream: 'Thần Hồ Lô Phun Hồng Lưu Hỏa Diễm',
    fan_crescent_tempest: 'Bảo Phiến Quét Tam Đạo Cuồng Phong Thủy Mặc',
    cauldron_refine_cage: 'Long Đỉnh Luyện Thiên Phun Hỏa Trụ',
    banner_plant_dominion: 'Chiến Kỳ Cắm Đất Gọi Tam Đạo Sét Phân Nhánh',
    bell_triple_toll: 'Kim Chung Ngân Vang Tam Tầng Sóng Khí Bạo',
    talisman_cage_detonate: 'Bát Đạo Thần Phù Liên Kết Tơ Linh Khai Hỏa',
    tribulation_5bolt_storm: 'Mây Đen Thiên Kiếp & 5 Đạo Sét Phân Nhánh Thực',
    glacier_tomb_encase: 'Hàn Băng Tinh Tháp & Nổ Mảnh Băng Kim Cương',
    tidal_tsunami_crash: 'Thương Hải Ba Đào & Thủy Long Ập Xuống',
    sonic_concentric_rings: 'Cổ Cầm Khẩy Tứ Đạo Âm Nhận Thủy Mặc',
    nether_chain_prison: 'U Minh Môn & Lục Đạo Hồn Khí Tỏa Thân',
    aegis_hex_fortress: 'Thần Thuẫn Hộ Thân & Kết Giới Linh Vân Bất Phá',
    world_tree_spring_bloom: 'Thần Liên Khai Nở & Mưa Cánh Hoa Hồi Xuân',
  };

  const CLIMAX_LABELS = {
    pyro_detonation: 'Hỏa Bạo Nấm Khói 3D & Nứt Đất Dung Nham',
    tectonic_shatter: 'Địa Chấn Nứt Đất & Trụ Khí Bạo Phát',
    heavenly_pillar_burst: 'Trụ Thiên Quang Sôi Trào Xé Trời',
    cross_shui_mo_slash: 'Song Đạo Trảm Chữ Thập Thủy Mặc',
    lightning_cataclysm: 'Lồng Sét Phân Nhánh Thiên Kiếp',
    frost_crystal_shatter: 'Nổ Vỡ Mảnh Băng Kim Cương & Sương Hàn',
    gale_cyclone_burst: 'Bão Lốc Xoáy 7 Tầng Quét Sạch Tứ Phương',
    tidal_vortex_crash: 'Xoáy Thủy Triều & Sóng Bạo Xé Gió',
    multi_shockwave_pulse: 'Tam Tầng Sóng Khí Bạo Lan Khắp Sân',
    nether_abyss_eruption: 'Hắc Hỏa U Minh Bạo Phát & Mực Thủy Mặc',
    sanctuary_wave_pulse: 'Xung Nhịp Sóng Hộ Thân & Linh Vân Bảo Vệ',
    vitality_petal_bloom: 'Quang Trụ Sinh Cơ & Mưa Cánh Hoa Hồi Xuân',
  };

  function detectSkillGrade(input) {
    if (input == null) return null;
    if (typeof input === 'number') {
      if (input >= 8) return 'nghich'; if (input >= 7) return 'than';
      if (input >= 6) return 'tien'; if (input >= 5) return 'thien';
      if (input >= 4) return 'dia'; return null;
    }
    const s = String(input).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    if (/(nghich thien|chi ton|hon don de)/.test(s)) return 'nghich';
    if (/(than pham|thanh pham|de pham|co than)/.test(s)) return 'than';
    if (/(tien pham|tien thuat|tien giai|chan tien)/.test(s)) return 'tien';
    if (/(thien pham|thien giai|thien cap)/.test(s)) return 'thien';
    if (/(dia pham|dia giai|dia cap)/.test(s)) return 'dia';
    return null;
  }
  function isEligibleGrade(input) { return detectSkillGrade(input) !== null; }

  // ==================== 2. HIGH-CONTRAST SHUI-MO ELEMENTAL PALETTES ====================
  const PAL = {
    imperial_gold:    { dark: [0.24, 0.14, 0.04], c1: [0.95, 0.66, 0.12], c2: [1.00, 0.98, 0.86], bg: [0.34, 0.22, 0.06], arr: 'vfx_array_gold',    fxVar: 'pyro',      partTheme: 'holy_gold' },
    celestial_steel:  { dark: [0.06, 0.16, 0.34], c1: [0.14, 0.62, 0.98], c2: [0.94, 0.99, 1.00], bg: [0.08, 0.22, 0.40], arr: 'vfx_array_azure',   fxVar: 'frost',     partTheme: 'ink_sword' },
    gilded_bronze:    { dark: [0.22, 0.13, 0.05], c1: [0.88, 0.56, 0.14], c2: [1.00, 0.95, 0.74], bg: [0.30, 0.18, 0.06], arr: 'vfx_array_gold',    fxVar: 'pyro',      partTheme: 'earth_rock' },
    solar_amber:      { dark: [0.28, 0.09, 0.03], c1: [0.98, 0.40, 0.05], c2: [1.00, 0.96, 0.70], bg: [0.38, 0.14, 0.04], arr: 'vfx_array_gold',    fxVar: 'pyro',      partTheme: 'fire' },
    molten_flame:     { dark: [0.22, 0.06, 0.04], c1: [0.96, 0.20, 0.05], c2: [1.00, 0.92, 0.46], bg: [0.38, 0.08, 0.04], arr: 'vfx_array_crimson', fxVar: 'pyro',      partTheme: 'fire' },
    phoenix_crimson:  { dark: [0.24, 0.05, 0.07], c1: [0.98, 0.16, 0.12], c2: [1.00, 0.93, 0.54], bg: [0.36, 0.07, 0.08], arr: 'vfx_array_crimson', fxVar: 'pyro',      partTheme: 'phoenix_feather' },
    abyssal_sapphire: { dark: [0.04, 0.12, 0.28], c1: [0.06, 0.48, 0.96], c2: [0.84, 0.98, 1.00], bg: [0.06, 0.16, 0.36], arr: 'vfx_array_azure',   fxVar: 'vortex',    partTheme: 'water' },
    azure_pearl:      { dark: [0.05, 0.18, 0.34], c1: [0.10, 0.68, 0.98], c2: [0.92, 0.99, 1.00], bg: [0.08, 0.22, 0.38], arr: 'vfx_array_azure',   fxVar: 'vortex',    partTheme: 'water' },
    glacial_crystal:  { dark: [0.08, 0.20, 0.38], c1: [0.16, 0.76, 1.00], c2: [0.96, 0.99, 1.00], bg: [0.08, 0.24, 0.42], arr: 'vfx_array_azure',   fxVar: 'frost',     partTheme: 'ice' },
    antique_bronze:   { dark: [0.22, 0.14, 0.06], c1: [0.84, 0.56, 0.15], c2: [1.00, 0.94, 0.70], bg: [0.28, 0.18, 0.08], arr: 'vfx_array_gold',    fxVar: 'pyro',      partTheme: 'earth_rock' },
    amber_mountain:   { dark: [0.24, 0.14, 0.05], c1: [0.90, 0.54, 0.12], c2: [1.00, 0.94, 0.68], bg: [0.30, 0.18, 0.06], arr: 'vfx_array_gold',    fxVar: 'pyro',      partTheme: 'earth_rock' },
    emerald_jade:     { dark: [0.04, 0.20, 0.12], c1: [0.08, 0.76, 0.44], c2: [0.88, 1.00, 0.88], bg: [0.06, 0.26, 0.16], arr: 'vfx_array_jade',    fxVar: 'vortex',    partTheme: 'wind_leaf' },
    venom_jade:       { dark: [0.14, 0.06, 0.20], c1: [0.18, 0.78, 0.28], c2: [0.86, 0.56, 1.00], bg: [0.12, 0.24, 0.16], arr: 'vfx_array_jade',    fxVar: 'vortex',    partTheme: 'nether_soul' },
    jade_spring:      { dark: [0.04, 0.22, 0.18], c1: [0.10, 0.80, 0.60], c2: [0.92, 1.00, 0.92], bg: [0.06, 0.26, 0.22], arr: 'vfx_array_jade',    fxVar: 'vortex',    partTheme: 'lotus_petal' },
    thunder_violet:   { dark: [0.14, 0.06, 0.34], c1: [0.46, 0.24, 0.98], c2: [0.94, 0.97, 1.00], bg: [0.16, 0.08, 0.38], arr: 'vfx_array_violet',  fxVar: 'lightning', partTheme: 'thunder' },
    cosmic_amethyst:  { dark: [0.18, 0.06, 0.32], c1: [0.60, 0.18, 0.94], c2: [0.96, 0.92, 1.00], bg: [0.20, 0.08, 0.36], arr: 'vfx_array_violet',  fxVar: 'pyro',      partTheme: 'holy_gold' },
    nether_violet:    { dark: [0.14, 0.04, 0.22], c1: [0.54, 0.12, 0.84], c2: [0.96, 0.68, 1.00], bg: [0.18, 0.06, 0.30], arr: 'vfx_array_violet',  fxVar: 'pyro',      partTheme: 'nether_soul' },
    blood_crimson:    { dark: [0.18, 0.03, 0.06], c1: [0.88, 0.08, 0.18], c2: [1.00, 0.80, 0.66], bg: [0.36, 0.05, 0.10], arr: 'vfx_array_crimson', fxVar: 'pyro',      partTheme: 'nether_soul' },
  };

  const IS_POLE = (tex) => tex.startsWith('vfx_sword') || tex.startsWith('vfx_spear') || tex.startsWith('vfx_saber');

  function deformForTex(tex) {
    if (tex.includes('phoenix')) return { deformMode: 1.0, deformAmp: 1.32 };
    if (tex.includes('dragon') && !tex.includes('spear') && !tex.includes('saber')) return { deformMode: 2.0, deformAmp: 1.32 };
    if (tex.includes('lotus'))   return { deformMode: 3.0, deformAmp: 1.22 };
    if (tex.includes('banner') || tex.includes('talisman')) return { deformMode: 2.0, deformAmp: 0.55 };
    return { deformMode: 0.0, deformAmp: 0.0 };
  }

  // ==================== 3. CLEAN AAA CAMERA & ORGANIC HELPER FUNCTIONS ====================
  function updateCinemaCam(stage, sk, p, camStyle, grade) {
    const mult = grade === 'nghich' ? 1.15 : grade === 'than' ? 1.0 : grade === 'tien' ? 0.82 : grade === 'thien' ? 0.65 : 0.48;
    const wIn = smoothstep(0.0, 0.24, p);
    const wOut = 1 - smoothstep(0.76, 1.0, p);
    const env = wIn * wOut * mult;
    const dir = sk.isSelfTarget ? -1 : 1;
    let yaw = 0, pitch = 0, fx = 0, pz = 0;
    switch (camStyle) {
      case 'sweep_right':
        yaw = lerp(-0.10, 0.11, smoothstep(0.10, 0.52, p)) * env * dir;
        fx = lerp(-0.30, 0.42, smoothstep(0.12, 0.50, p)) * env * dir;
        pz = 0.44 * env; break;
      case 'high_dive':
        pitch = lerp(-0.04, 0.09, smoothstep(0.08, 0.48, p)) * env;
        yaw = 0.08 * env * dir;
        fx = 0.34 * smoothstep(0.18, 0.50, p) * env * dir;
        pz = 0.36 * env; break;
      case 'zoom_punch':
        pz = lerp(0.14, 0.82, smoothstep(0.10, 0.48, p)) * env;
        fx = 0.40 * smoothstep(0.15, 0.48, p) * env * dir; break;
      case 'orbit_left':
        yaw = lerp(0.10, -0.09, smoothstep(0.08, 0.55, p)) * env * dir;
        pitch = 0.05 * env; pz = 0.38 * env; break;
      case 'low_uppercut':
        pitch = -0.05 * env;
        yaw = lerp(-0.07, 0.08, smoothstep(0.10, 0.52, p)) * env * dir;
        pz = 0.46 * env; break;
      case 'sanctuary_pan':
        yaw = Math.sin(p * Math.PI) * 0.11 * env * dir;
        fx = (sk.isSelfTarget ? -0.34 : 0.24) * env;
        pz = 0.40 * env; break;
    }
    stage.setCinemaCam(yaw, pitch, fx, pz);
  }

  function drawFormation(stage, texKey, x, y, z, scale, rx, ry, rz, opacity, isFloor) {
    if (opacity <= 0.015) return;
    M4.compose(_m, x, y, z, rx, ry, rz, scale, isFloor ? 1 : scale, isFloor ? scale : 0.2);
    stage.drawSculpted3D(texKey, _m, { opacity, flatDisc: isFloor, sheen: 0.72, glowBoost: 0.32 });
  }

  function drawSilkWrap(stage, cx, cy, cz, length, radius, axisAngle, opacity, pal, strands = 2) {
    if (opacity <= 0.015) return;
    const t = stage._time, ca = Math.cos(axisAngle), sa = Math.sin(axisAngle);
    for (let s = 0; s < strands; s++) {
      const pts = [], ws = [];
      for (let i = 0; i < 28; i++) {
        const k = i / 27, along = (k - 0.5) * length, theta = s * Math.PI + k * Math.PI * 3.2 - t * 6.8, env = Math.sin(k * Math.PI);
        const perp = Math.cos(theta) * radius * (0.35 + 0.70 * env), depth = Math.sin(theta) * radius * 0.75;
        pts.push([cx + ca * along - sa * perp, cy + sa * along + ca * perp, cz + depth]);
        ws.push((0.20 + 0.44 * env) * (s === 0 ? 1.0 : 0.74));
      }
      stage.drawSilkRibbon(pts, ws, pal, opacity * 0.90, { flowAmp: 0.10, scrollSpeed: 2.1, repeatV: 1.6 });
      stage.drawSilkRibbon(pts, ws.map((w) => w * 0.52), pal, opacity * 0.78, { flowAmp: 0.07, scrollSpeed: 2.6, repeatV: 1.8, additive: true });
    }
  }

  function drawFluidPillar(stage, x, z, width, height, pal, opacity) {
    if (opacity <= 0.015) return;
    stage.drawAAABeam([x, 0.02, z], [x, height, z], width, pal, opacity, { wobble: 0.12, scrollSpeed: 2.8, repeatV: 1.8 });
    stage.drawAAAVortex(x, 0.08, z, width * 2.1, width * 1.9, pal, opacity * 0.85, { flatDisc: true, speed: 1.1 });
  }

  // ==================== 4. BEAT 1: 12 STRICTLY PURE-VFX CAST RITUALS (ZERO UNRELATED ARTIFACTS!) ====================
  function renderBeat1Cast(stage, sk, p, cfg) {
    if (p > 0.44) return;
    const { castMode, arrayTex, pal, tierScale, seed } = cfg;
    const fx = sk.from[0], fy = sk.from[1], fz = sk.from[2];
    const tx = sk.to[0], ty = sk.to[1], tz = sk.to[2];
    const open = easeOutBack(smoothstep(0.0, 0.18, p));
    const fade = 1 - smoothstep(0.24, 0.42, p);
    if (fade <= 0.015) return;
    const t = stage._time;

    if (p < 0.22 && Math.random() < 0.42) {
      const a = Math.random() * Math.PI * 2, rr = 1.5 + Math.random() * 0.8;
      stage.spawnParticle({
        x: fx + Math.cos(a) * rr, y: fy + (Math.random() - 0.5) * 1.2, z: fz + Math.sin(a) * 0.45,
        vx: -Math.cos(a) * 3.6, vy: 0.2, vz: -Math.sin(a) * 1.3,
        gravity: 0, drag: 0.93, col: Math.random() < 0.5 ? pal.c1 : pal.c2, size: 10, tile: 3, life: 0.30,
      });
    }

    switch (castMode) {
      case 'halo_behind_3d':
        // Clean luminous Taiji-Lotus formation behind caster (ONLY for array/sword/formation skills!)
        drawFormation(stage, arrayTex, fx - 0.12, fy + 0.26, fz - 0.52, 3.30 * tierScale * open, 0, 0, t * 0.65, fade * 0.95, false);
        break;
      case 'qi_gather_hand':
        stage.drawAAAVortex(fx + 0.50, fy + 0.16, fz + 0.22, 1.55 * tierScale * open, 1.55 * tierScale * open, pal, fade * 0.86, { spin: 3.4 });
        stage.drawFocalGlint(fx + 0.50, fy + 0.16, fz + 0.26, 1.35 * tierScale * open, pal, fade * 0.90);
        break;
      case 'silk_updraft':
        drawSilkWrap(stage, fx, fy + 0.20, fz, 2.55 * tierScale, 1.08 * tierScale, Math.PI * 0.5, fade * 0.88, pal, 2);
        break;
      case 'ground_swirl':
        stage.drawAAAVortex(fx, 0.08, fz, 3.15 * tierScale * open, 2.95 * tierScale * open, pal, fade * 0.86, { flatDisc: true, speed: 1.25 });
        break;
      case 'earth_fissure_charge':
        stage.drawCraterFissure(fx, fz, 2.95 * tierScale * open, pal, fade * 0.88);
        stage.drawAAAVortex(fx, 0.08, fz, 3.05 * tierScale * open, 2.85 * tierScale * open, pal, fade * 0.78, { flatDisc: true, speed: 1.1 });
        break;
      case 'sky_vortex_open':
        stage.drawAAAVortex(tx, 3.62, tz, 3.25 * tierScale * open, 3.05 * tierScale * open, pal, fade * 0.86, { flatDisc: true, speed: 1.2 });
        stage.drawFocalGlint(tx, 3.58, tz, 1.45 * tierScale * open, pal, fade * 0.80);
        break;
      case 'pincer_swirls':
        for (const s of [-1, 1]) {
          stage.drawAAAVortex(tx + s * 1.55, ty + 0.22, tz - 0.18, 2.05 * tierScale * open, 2.05 * tierScale * open, pal, fade * 0.85, { spin: s * 2.4 });
          stage.drawFocalGlint(tx + s * 1.55, ty + 0.22, tz - 0.14, 0.95 * tierScale * open, pal, fade * 0.82);
        }
        break;
      case 'starlight_gather': {
        const dip = [[-1.35, 3.20], [-0.78, 3.45], [-0.22, 3.28], [0.26, 3.05], [0.46, 2.55], [1.12, 2.60], [1.28, 3.14]];
        const pts = dip.map(([dx, dy], i) => [dx + (fx + tx) * 0.25, dy, -0.32 + Math.sin(i) * 0.16]);
        stage.drawSilkRibbon(pts, pts.map(() => 0.18 * tierScale * open), pal, fade * 0.78, { flowAmp: 0.06, additive: true });
        for (const pt of pts) stage.drawFocalGlint(pt[0], pt[1], pt[2], 0.66 * tierScale * open, pal, fade * 0.90);
        break;
      }
      case 'storm_clouds_thunder':
        for (let c = 0; c < 4; c++) {
          stage.drawCloudPlume(tx + (c - 1.5) * 0.95, 3.85 + (c % 2) * 0.2, tz - 0.15, 2.30 * tierScale * open, 1.00 * tierScale * open, c * 0.6, {
            tint: [0.16, 0.14, 0.28], tintMix: 0.92, opacity: fade * 0.74,
          });
        }
        if (p > 0.10) stage.drawAAALightning(tx - 0.9, 3.8, tz, tx + 0.9, 3.6, tz, 1.25 * tierScale, pal, fade * 0.88, seed);
        break;
      case 'rear_shadow_swirl':
        stage.drawAAAVortex(tx + 0.65, ty + 0.22, tz - 0.45, 3.10 * tierScale * open, 3.10 * tierScale * open, pal, fade * 0.88, { spin: -2.2 });
        break;
      case 'sanctuary_mist_rise':
        stage.drawAAAVortex(fx, 0.10, fz, 3.10 * tierScale * open, 2.90 * tierScale * open, pal, fade * 0.78, { flatDisc: true, speed: 0.95 });
        drawSilkWrap(stage, fx, fy + 0.14, fz, 2.40 * tierScale, 1.15 * tierScale, Math.PI * 0.5, fade * 0.84, pal, 2);
        break;
      case 'clean_flash_draw':
        stage.drawFocalGlint(fx + 0.42, fy + 0.18, fz + 0.30, 1.65 * tierScale * open, pal, fade * 0.94);
        M4.compose(_m, fx, 0.08, fz, 0, seed, 0, 2.35 * tierScale * open, 1, 2.15 * tierScale * open);
        stage.drawFlipbook3D('fx_flip_shockwave', clamp01(p * 2.4), _m, { pal, opacity: fade * 0.72, flatDisc: true });
        break;
    }
  }

  // ==================== 5. BEAT 2: STRICTLY SINGLE-HERO STRIKE CHOREOGRAPHIES ====================
  function renderBeat2Strike(stage, sk, p, cfg) {
    const { strikeMode, heroTex, pal, tierScale, seed, numCount, hePrimary } = cfg;
    const fx = sk.from[0], fy = sk.from[1], fz = sk.from[2];
    const tx = sk.to[0], ty = sk.to[1], tz = sk.to[2];
    const env = smoothstep(0.06, 0.16, p) * (1 - smoothstep(0.84, 1.0, p));
    if (env <= 0.015) return;
    const t = stage._time;
    const defo = deformForTex(heroTex);
    const pole = IS_POLE(heroTex);

    switch (strikeMode) {
      case 'ref_sword_convergence': {
        const n = numCount > 0 ? Math.max(4, Math.min(12, numCount === 4 ? 4 : numCount)) : 10;
        const swPool = [heroTex, 'vfx_sword_gold', 'vfx_sword_crimson', 'vfx_sword_jade', 'vfx_sword_violet'];
        const mergeP = smoothstep(0.42, 0.55, p);
        if (mergeP < 0.96) {
          for (let i = 0; i < n; i++) {
            const st = 0.06 + (i / n) * 0.22, fp = clamp01((p - st) / 0.26), e = easeInCubic(fp);
            const ang = (i / n) * Math.PI * 2 + t * 1.6;
            const sx = fx - 0.12 + Math.cos(ang) * 1.30, sy = fy + 0.35 + Math.sin(ang) * 1.20, sz = -0.22 + Math.sin(ang) * 0.45;
            const px = lerp(sx, tx + 0.15, e), py = lerp(sy, ty + ((i % 3) - 1) * 0.36, e), pz = lerp(sz, tz + 0.32, e);
            const bx = lerp(sx, tx + 0.15, Math.max(0, e - 0.40)), by = lerp(sy, ty + ((i % 3) - 1) * 0.36, Math.max(0, e - 0.40));
            const fade = (1 - mergeP) * env;
            if (fp > 0.04 && fp < 0.96) stage.drawSilkRibbon([[bx, by, sz], [px, py, pz]], [0.10, 0.42 * tierScale], pal, fade * 0.88, { flowAmp: 0.08 });
            const sc = (n <= 4 ? 1.80 : 1.20) * tierScale;
            M4.aimAt(_m, px, py, pz, tx - sx + 0.1, ty - sy, tz - sz, sc, sc * 1.22, sc, 0);
            stage.drawSculpted3D(n === 4 ? swPool[(i + 1) % 5] : heroTex, _m, { opacity: fade, thickness: 0.06, sheen: 0.94, glowBoost: 0.26 });
          }
          if (p > 0.18 && p < 0.54) {
            const bp = smoothstep(0.18, 0.28, p) * (1 - smoothstep(0.42, 0.54, p));
            stage.drawAAABeam([fx - 0.15, fy + 0.22, 0.30], [tx + 1.1, fy + 0.22, 0.30], 0.36 * tierScale, pal, bp * 0.94, { scrollSpeed: 4.0 });
          }
        }
        if (p > 0.40 && p < 0.78) {
          stage.drawAAASlash(tx - 0.15, ty + 0.18, tz + 0.50, (p - 0.40) / 0.38, 3.8 * tierScale, 3.8 * tierScale, 0.18, 0.24, -0.35, pal, 0.96);
        }
        if (p >= 0.42) {
          const mp = easeOutBack(smoothstep(0.42, 0.56, p)), mFade = 1 - smoothstep(0.84, 1.0, p);
          const cx = lerp(fx + 0.65, tx - 0.10, easeOutCubic(smoothstep(0.42, 0.64, p))), sc = 3.45 * tierScale * mp;
          M4.compose(_m, cx, fy + 0.22, tz + 0.46, 0, Math.sin(t * 2.4) * 0.14, -Math.PI * 0.5, sc * 0.92, sc * 1.15, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: mFade, castShadow: true, thickness: 0.12, sheen: 0.98, glowBoost: 0.24 });
          drawSilkWrap(stage, cx, fy + 0.22, tz + 0.48, sc * 1.18, 0.36 * tierScale, 0, mFade * 0.94, pal, 2);
        }
        break;
      }

      case 'mach_pierce_thrust': {
        const fp = clamp01((p - 0.10) / 0.36), cy = fy + 0.16;
        const hx = lerp(fx - 0.15, tx - 0.32, easeOutCubic(Math.min(1, fp * 1.12)));
        const fade = 1 - smoothstep(0.82, 1.0, p);
        stage.drawAAABeam([fx - 0.1, cy, tz + 0.32], [hx + 0.95, cy, tz + 0.32], 0.46 * tierScale, pal, fade * 0.92, { wobble: 0.06, scrollSpeed: 4.6 });
        for (let r = 0; r < 3; r++) {
          const rp = clamp01((p - (0.14 + r * 0.08)) / 0.42);
          if (rp > 0.01 && rp < 0.98) {
            const rx = lerp(fx + 0.50, tx - 0.12, (r + 0.5) / 3);
            const rr = lerp(1.1, 2.9 * tierScale, easeOutCubic(rp));
            M4.compose(_m, rx, cy, tz + 0.34, 0, 0.98, seed + r * 1.3, rr, rr, 1);
            stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.94, flowAmp: 0.025 });
          }
        }
        const sc = 2.85 * tierScale * smoothstep(0.06, 0.16, p);
        if (pole) {
          M4.compose(_m, hx, cy, tz + 0.44, 0, 0, -Math.PI * 0.5, sc * 0.92, sc * 1.14, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: fade, castShadow: true, thickness: 0.10, sheen: 0.98, glowBoost: 0.34, afterimage: fp < 0.92 ? { dx: -0.38, dy: 0, col: pal.c1 } : null });
          drawSilkWrap(stage, hx - 0.25, cy, tz + 0.46, sc * 0.92, 0.28 * tierScale, 0, fade * 0.85, pal, 2);
        } else {
          M4.compose(_m, fx + 0.4, cy + 0.25, fz - 0.25, 0, 0, t * 0.6, 2.2 * tierScale, 2.2 * tierScale, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: fade * 0.92, sheen: 0.92, glowBoost: 0.34 });
          stage.drawImpactFlash(hx + 0.3, cy, tz + 0.46, 2.2 * tierScale, t * 3.0, pal, fade * 0.94);
        }
        break;
      }

      case 'overhead_cleave_arc': {
        const swP = clamp01((p - 0.06) / 0.34), slash1 = clamp01((p - 0.20) / 0.48), slash2 = clamp01((p - 0.30) / 0.48);
        const sFade = 1 - smoothstep(0.56, 0.80, p);
        const ang = lerp(1.05, -1.72, easeInCubic(swP));
        const sc = 2.75 * tierScale * smoothstep(0.06, 0.14, p);
        if (sFade > 0.02) {
          M4.compose(_m, lerp(fx + 0.25, lerp(fx, tx, 0.42), swP), fy + 0.42 + Math.sin(swP * Math.PI) * 0.45, tz + 0.42, 0, 0.24, ang, sc * 0.95, sc * 1.12, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: sFade, castShadow: true, thickness: 0.12, sheen: 0.98, glowBoost: 0.34, afterimage: swP > 0.12 && swP < 0.92 ? { dx: -0.28, dy: 0.22, col: pal.c1 } : null });
        }
        if (slash1 > 0.01 && slash1 < 0.99) {
          const wx = lerp(fx + 0.65, tx, easeOutCubic(Math.min(1, slash1 * 1.3)));
          stage.drawAAASlash(wx, ty + 0.18, tz + 0.48, slash1, 4.3 * tierScale, 4.5 * tierScale, 0.12, 0.28, -0.22, pal, 0.98);
        }
        if (slash2 > 0.01 && slash2 < 0.99) {
          const wx2 = lerp(fx + 0.75, tx + 0.15, easeOutCubic(Math.min(1, slash2 * 1.3)));
          stage.drawAAASlash(wx2, ty + 0.10, tz + 0.54, slash2, 3.8 * tierScale, 4.0 * tierScale, -0.18, -0.22, 0.42, pal, 0.94);
        }
        break;
      }

      case 'horizontal_reap_sweep': {
        const fp = easeOutCubic(smoothstep(0.10, 0.52, p)), fade = 1 - smoothstep(0.76, 1.0, p);
        const sp = clamp01((p - 0.14) / 0.56);
        const ang = lerp(-Math.PI * 0.72, Math.PI * 0.78, fp);
        const cx = tx - 0.48, rad = 2.05 * tierScale;
        const px = cx + Math.cos(ang) * rad, pz = tz + Math.sin(ang) * rad * 0.55;
        if (sp > 0.01 && sp < 0.99) {
          stage.drawAAASlash(tx, ty + 0.12, tz + 0.22, sp, 4.5 * tierScale, 4.0 * tierScale, Math.PI * 0.36, 0.12, -0.4, pal, 0.98);
          stage.drawAAASlash(tx, ty + 0.26, tz + 0.28, Math.max(0, sp - 0.10), 4.0 * tierScale, 3.5 * tierScale, Math.PI * 0.38, -0.14, 0.25, pal, 0.86);
        }
        M4.compose(_m, px, ty + 0.15, pz + 0.35, 0.32, -ang * 0.45, ang + Math.PI * 0.5, 2.25 * tierScale, 2.40 * tierScale, 1);
        stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: fade, castShadow: true, thickness: 0.10, sheen: 0.96 }, defo));
        break;
      }

      case 'triple_x_cross_blitz': {
        const n = numCount >= 2 && numCount <= 5 ? numCount : 3;
        for (let i = 0; i < n; i++) {
          const st = 0.08 + i * 0.11, fp = clamp01((p - st) / 0.40);
          if (fp <= 0.01 || fp >= 0.99) continue;
          const ang = (i % 2 === 0 ? 0.58 : -0.62) + (i - 1) * 0.20;
          const sx = tx - Math.cos(ang) * 2.2, sy = ty - Math.sin(ang) * 1.5;
          const ex = tx + Math.cos(ang) * 2.2, ey = ty + Math.sin(ang) * 1.5;
          const px = lerp(sx, ex, easeOutCubic(Math.min(1, fp * 1.4))), py = lerp(sy, ey, easeOutCubic(Math.min(1, fp * 1.4)));
          stage.drawAAASlash(tx, ty + (i - 1) * 0.22, tz + 0.44 + i * 0.04, fp, 4.0 * tierScale, 4.0 * tierScale, 0.16, (i % 2 ? 0.25 : -0.25), ang, pal, 0.96);
          if (fp < 0.65) {
            M4.aimAt(_m, px, py, tz + 0.50, ex - sx, ey - sy, 0, 1.80 * tierScale, 2.20 * tierScale, 1.80 * tierScale, 0);
            stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: 1 - fp / 0.65, sheen: 0.96 }, defo));
          }
        }
        break;
      }

      case 'heavenly_guillotine_drop': {
        const slam = easeInCubic(smoothstep(0.10, 0.46, p));
        const py = lerp(5.4, pole ? 1.55 : 2.02, slam);
        const sc = (pole ? 3.15 * tierScale : Math.min(2.75, 2.40 * tierScale)) * smoothstep(0.06, 0.16, p);
        drawFluidPillar(stage, tx, tz - 0.10, 1.55 * tierScale, 5.8, pal, env * 0.80);
        if (pole) M4.aimAt(_m, tx, py, tz + 0.46, 0, -1, 0, sc * 0.82, sc * 1.22, sc, 0);
        else M4.compose(_m, tx, py, tz + 0.44, 0, Math.sin(t * 2) * 0.10, 0, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: env, castShadow: true, thickness: 0.14, sheen: 0.98, glowBoost: 0.26 }, defo));
        if (p > 0.34) stage.drawAAAVortex(tx, 0.12, tz, 3.6 * tierScale, 3.2 * tierScale, pal, env * 0.86, { flatDisc: true, speed: 1.4 });
        break;
      }

      case 'seven_star_pin_volley': {
        const n = numCount >= 3 && numCount <= 12 ? numCount : 7;
        const starPts = [];
        for (let i = 0; i < n; i++) {
          const ang = -Math.PI * 0.65 + (i / Math.max(1, n - 1)) * Math.PI * 1.3;
          starPts.push([fx + 0.25 + Math.cos(ang) * 1.45 * tierScale, fy + 0.65 + Math.sin(ang) * 1.35 * tierScale, -0.22 + Math.cos(ang * 2) * 0.35]);
        }
        if (p < 0.34) {
          const cf = 1 - smoothstep(0.22, 0.34, p);
          stage.drawSilkRibbon(starPts, starPts.map(() => 0.18 * tierScale), pal, cf * 0.80, { additive: true });
          for (const pt of starPts) stage.drawFocalGlint(pt[0], pt[1], pt[2], 0.58 * tierScale, pal, cf * 0.92);
        }
        for (let i = 0; i < n; i++) {
          const st = 0.12 + (i / n) * 0.22, fp = clamp01((p - st) / 0.24), e = easeInCubic(fp);
          const s = starPts[i];
          const px = lerp(s[0], tx + 0.15, e), py = lerp(s[1], ty + ((i % 3) - 1) * 0.32, e), pz = lerp(s[2], tz + 0.35, e);
          const bx = lerp(s[0], tx + 0.15, Math.max(0, e - 0.45)), by = lerp(s[1], ty + ((i % 3) - 1) * 0.32, Math.max(0, e - 0.45));
          const fade = 1 - smoothstep(0.82, 1.0, p);
          if (fp > 0.02) stage.drawSilkRibbon([[bx, by, pz], [px, py, pz]], [0.06, 0.28 * tierScale], pal, fade * 0.90, { beam: true });
          M4.aimAt(_m, px, py, pz + 0.04, tx - s[0] + 0.1, ty - s[1], tz - s[2], 1.15 * tierScale, 1.45 * tierScale, 1.15 * tierScale, 0);
          stage.drawSculpted3D(heroTex, _m, { opacity: fade, sheen: 0.96, glowBoost: 0.28 });
        }
        break;
      }

      case 'twin_helix_drill_beam': {
        const fp = clamp01((p - 0.08) / 0.40), reach = easeOutCubic(Math.min(1, fp * 1.35));
        const ex = lerp(fx + 0.35, tx + 1.15, reach), cy = fy + 0.18, bFade = 1 - smoothstep(0.76, 1.0, p);
        stage.drawAAABeam([fx + 0.2, cy, tz + 0.30], [ex, cy, tz + 0.30], 0.62 * tierScale * bFade, pal, bFade * 0.96, { wobble: 0.08, scrollSpeed: 4.5 });
        drawSilkWrap(stage, (fx + ex) * 0.5, cy, tz + 0.34, Math.max(0.5, ex - fx), 0.55 * tierScale, 0, bFade * 0.94, pal, 2);
        const hx = lerp(fx + 0.5, tx - 0.2, easeOutCubic(fp)), sc = 2.60 * tierScale;
        if (pole) M4.compose(_m, hx, cy, tz + 0.44, 0, 0, -Math.PI * 0.5, sc * 0.88, sc * 1.12, 1);
        else M4.compose(_m, hx, cy, tz + 0.44, 0, 0, -0.15, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: bFade, castShadow: true, thickness: 0.10, sheen: 0.96 }, defo));
        break;
      }

      case 'bow_draw_supernova_shot': {
        const drawP = clamp01((p - 0.04) / 0.26), fireP = clamp01((p - 0.26) / 0.34);
        const bowFade = 1 - smoothstep(0.52, 0.78, p);
        const bx = fx + 0.72, by = fy + 0.22, bz = fz + 0.35;
        if (bowFade > 0.02) {
          const bowPts = [], bowWs = [];
          for (let i = 0; i <= 18; i++) {
            const u = i / 18, a = -1.25 + u * 2.50, bend = 1.0 + drawP * 0.18;
            bowPts.push([bx + Math.cos(a) * 0.82 * tierScale * bend, by + Math.sin(a) * 1.42 * tierScale, bz]);
            bowWs.push((0.18 + 0.26 * Math.sin(u * Math.PI)) * tierScale);
          }
          stage.drawSilkRibbon(bowPts, bowWs, pal, bowFade * 0.94, { beam: true, flowAmp: 0.06 });
          stage.drawAAAVortex(bx + 0.55, by, bz + 0.04, (1.1 + drawP * 1.2) * tierScale, (1.1 + drawP * 1.2) * tierScale, pal, bowFade * 0.85, { spin: 3.5 });
          if (fireP < 0.18) stage.drawFocalGlint(bx + 0.60, by, bz + 0.08, (1.0 + drawP * 1.6) * tierScale, pal, bowFade * 0.96);
        }
        if (fireP > 0.01) {
          const fe = easeOutCubic(fireP), ax = lerp(bx + 0.55, tx + 0.45, fe), af = 1 - smoothstep(0.78, 1.0, p);
          stage.drawAAABeam([bx + 0.35, by, bz], [ax + 0.6, by, bz], 0.56 * tierScale * af, pal, af * 0.98, { scrollSpeed: 5.2 });
          M4.aimAt(_m, ax - 0.1, by, bz + 0.08, 1, 0, 0, 1.9 * tierScale, 2.35 * tierScale, 1.9 * tierScale, 0);
          stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: af, castShadow: true, sheen: 0.98, glowBoost: 0.35 }, defo));
          for (let r = 0; r < 3; r++) {
            const rp = clamp01(fireP * 1.4 - r * 0.14);
            if (rp > 0.02 && rp < 0.96) {
              const rx = lerp(bx + 0.9, tx - 0.1, (r + 0.5) / 3);
              M4.compose(_m, rx, by, bz, 0, 0.98, r * 1.1, lerp(1.0, 2.7 * tierScale, rp), lerp(1.0, 2.7 * tierScale, rp), 1);
              stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.90 });
            }
          }
        }
        break;
      }

      case 'rain_of_hundred_lances': {
        const n = numCount >= 5 ? Math.min(12, numCount) : 10;
        for (let i = 0; i < n; i++) {
          const st = 0.06 + (i / n) * 0.28, fp = clamp01((p - st) / 0.24);
          if (fp <= 0) continue;
          const e = easeInCubic(fp), fade = 1 - smoothstep(0.80, 1.0, fp);
          const ox = ((i % 5) - 2) * 0.52, oz = (Math.floor(i / 5) - 0.5) * 0.55;
          const sx = tx - 1.9 + ox, sy = 5.3, ex = tx + ox * 0.6, ey = 0.45;
          const px = lerp(sx, ex, e), py = lerp(sy, ey, e), pz = tz + 0.28 + oz;
          const bx = lerp(sx, ex, Math.max(0, e - 0.44)), by = lerp(sy, ey, Math.max(0, e - 0.44));
          stage.drawSilkRibbon([[bx, by, pz], [px, py, pz]], [0.06, 0.30 * tierScale], pal, fade * 0.92, { beam: true });
          const sc = 1.45 * tierScale;
          M4.aimAt(_m, px, py, pz + 0.04, ex - sx, ey - sy, 0, sc * 0.72, sc * 1.25, sc, 0);
          stage.drawSculpted3D(heroTex, _m, { opacity: fade, sheen: 0.96, glowBoost: 0.22 });
          if (fp > 0.72 && fp < 0.98) stage.drawImpactFlash(ex, 0.35, pz, 1.45 * tierScale, i * 0.9, pal, (1 - (fp - 0.72) / 0.26) * 0.85);
        }
        break;
      }

      case 'whip_lash_figure8': {
        const lashP = clamp01((p - 0.08) / 0.46), fade = 1 - smoothstep(0.76, 1.0, p);
        const pts = [], ws = [];
        const segs = 34;
        for (let i = 0; i <= segs; i++) {
          const k = i / segs, reach = Math.min(1, lashP * 1.45), u = k * reach;
          const wave = Math.sin(u * Math.PI * 3.0 - lashP * 14.0) * (0.36 + 0.55 * u) * tierScale;
          const zWave = Math.cos(u * Math.PI * 2.4 - lashP * 11.0) * 0.55 * tierScale;
          pts.push([lerp(fx + 0.45, tx + 0.35, u), lerp(fy + 0.15, ty + 0.15, u) + wave, tz + 0.30 + zWave]);
          ws.push((0.52 - 0.30 * k) * tierScale);
        }
        stage.drawSilkRibbon(pts, ws, pal, fade * 0.92, { beam: true, flowAmp: 0.12, scrollSpeed: 3.6 });
        stage.drawSilkRibbon(pts, ws.map((w) => w * 0.55), pal, fade * 0.86, { flowAmp: 0.08, scrollSpeed: 4.2, additive: true });
        if (lashP > 0.32) {
          const tip = pts[segs], mid = pts[16];
          stage.drawAAASlash(tip[0], tip[1], tip[2] + 0.08, clamp01((lashP - 0.32) / 0.68), 3.8 * tierScale, 3.8 * tierScale, 0.22, 0.35, -0.45, pal, fade * 0.96);
          stage.drawAAALightning(mid[0], mid[1], mid[2], tip[0], tip[1], tip[2], 1.1 * tierScale, pal, fade * 0.90, seed);
        }
        break;
      }

      case 'orbit_chakram_bloom': {
        const n = numCount >= 4 && numCount <= 10 ? numCount : 8;
        const converge = smoothstep(0.42, 0.56, p);
        if (converge < 0.95) {
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * Math.PI * 2 + t * 3.0, fp = clamp01((p - 0.06) / 0.40), e = easeOutCubic(fp);
            const rad = lerp(0.55, 1.75 * tierScale, Math.sin(fp * Math.PI)) * (1 - converge * 0.85);
            const cx = lerp(fx + 0.25, tx, e) + Math.cos(ang) * rad, cy = lerp(fy + 0.2, ty + 0.15, e) + Math.sin(ang) * rad * 0.85, cz = tz + 0.34 + Math.sin(ang) * 0.48;
            const sc = 1.18 * tierScale;
            M4.compose(_m, cx, cy, cz, 0.42, Math.cos(ang) * 0.45, -t * 12.0 + i, sc, sc, 1);
            stage.drawSculpted3D(heroTex, _m, { opacity: (1 - converge) * env, thickness: 0.07, sheen: 0.96, glowBoost: 0.32 });
          }
        }
        if (p >= 0.40) {
          const mp = easeOutBack(smoothstep(0.40, 0.56, p)), mFade = 1 - smoothstep(0.84, 1.0, p), sc = 2.80 * tierScale * mp;
          M4.compose(_m, tx, ty + 0.15, tz + 0.44, 0.28, Math.sin(t * 3) * 0.25, -t * 8.0, sc, sc, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: mFade, castShadow: true, thickness: 0.12, sheen: 0.98, glowBoost: 0.36 });
          stage.drawAAASlash(tx, ty + 0.15, tz + 0.48, clamp01((p - 0.40) / 0.50), 4.2 * tierScale, 4.2 * tierScale, 0.32, 0, t * 2.0, pal, mFade * 0.90);
        }
        break;
      }

      case 'ground_eruption_chain': {
        for (let i = 0; i < 3; i++) {
          const st = 0.08 + i * 0.12, up = easeOutBack(smoothstep(st, st + 0.22, p)), ep = clamp01((p - st) / 0.58);
          if (up <= 0.02) continue;
          const x = lerp(fx + 0.95, tx, i / 2), isLast = i === 2, sc = (isLast ? 2.55 : 1.48) * tierScale * up;
          stage.drawCraterFissure(x, tz, (isLast ? 3.2 : 2.1) * tierScale * up, pal, env * 0.92);
          M4.compose(_m, x, (isLast ? 1.4 : 0.9) * up, tz + 0.18, 0, 0, i * 0.8, (isLast ? 3.1 : 2.0) * tierScale, (isLast ? 3.2 : 2.1) * tierScale, 1);
          stage.drawFlipbook3D('fx_flip_explosion', ep, _m, { pal, opacity: env * 0.88, flowAmp: 0.028 });
          M4.compose(_m, x, (isLast ? 1.25 : 0.85) * up, tz + (isLast ? 0.42 : 0.28), 0, 0, isLast ? 0 : -0.16, sc, sc, 1);
          stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: env, castShadow: isLast, thickness: 0.08, sheen: 0.94 }, defo));
        }
        break;
      }

      case 'dragon_3d_coil_plunge': {
        const fp = clamp01((p - 0.06) / 0.46), pts = [], ws = [];
        for (let i = 0; i < 24; i++) {
          const k = i / 23, kf = k * fp;
          pts.push([lerp(fx - 0.1, tx + 0.15, kf), fy + 0.55 + Math.sin(kf * Math.PI * 2.5 + seed) * 1.05, tz + 0.36 + Math.cos(kf * Math.PI * 2.5 + seed) * 0.62]);
          ws.push(0.75 * Math.sin(k * Math.PI) * tierScale);
        }
        if (fp > 0.05) {
          stage.drawSilkRibbon(pts, ws, pal, env * 0.92, { flowAmp: 0.11, scrollSpeed: 2.8 });
          stage.drawSilkRibbon(pts, ws.map((w) => w * 0.48), pal, env * 0.85, { beam: true, additive: true });
        }
        const head = pts[23], sc = 3.25 * tierScale * smoothstep(0.06, 0.16, p);
        M4.compose(_m, head[0], head[1], head[2] + 0.08, 0, 0, Math.sin(t * 5) * 0.14 - 0.10, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, deformMode: 2.0, deformAmp: 1.35, sheen: 0.96, glowBoost: 0.30 });
        break;
      }

      case 'phoenix_high_arc_dive': {
        const fp = clamp01((p - 0.06) / 0.44), e = easeInCubic(fp);
        const px = lerp(fx - 0.25, tx + 0.1, e), py = lerp(fy + 0.65, ty + 0.18, e) + Math.sin(fp * Math.PI) * 2.45;
        const trail = [], ws = [];
        for (let k = 0; k < 16; k++) {
          const kp = Math.max(0, fp - (15 - k) * 0.024), ke = easeInCubic(kp);
          trail.push([lerp(fx - 0.25, tx + 0.1, ke), lerp(fy + 0.65, ty + 0.18, ke) + Math.sin(kp * Math.PI) * 2.45, tz + 0.34]);
          ws.push((k / 15) * 0.95 * tierScale);
        }
        if (fp > 0.04) stage.drawSilkRibbon(trail, ws, pal, env * 0.95, { beam: true, flowAmp: 0.12 });
        const sc = 3.25 * tierScale * smoothstep(0.06, 0.14, p);
        M4.compose(_m, px, py, tz + 0.44, 0, 0, fp > 0.48 ? -0.38 : 0.24, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, deformMode: 1.0, deformAmp: 1.45, sheen: 0.96, glowBoost: 0.34 });
        if (Math.random() < 0.72) stage.spawnOrganicBurst(px, py, tz + 0.4, 2, pal, 'phoenix_feather');
        break;
      }

      case 'tornado_spiral_lift': {
        const rise = easeOutCubic(smoothstep(0.06, 0.46, p));
        stage.drawAAAVortex(tx, 0.18, tz, 3.35 * tierScale * rise, 3.1 * tierScale * rise, pal, env * 0.92, { tornadoHeight: 3.95 * tierScale * rise, speed: 1.35 });
        const sc = 2.90 * tierScale * rise;
        M4.compose(_m, tx + Math.sin(t * 5) * 0.24, lerp(0.6, 2.35, rise), tz + 0.44, 0, 0, Math.sin(t * 4) * 0.14, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, deformMode: 2.0, deformAmp: 1.35, sheen: 0.94, glowBoost: 0.28 });
        if (Math.random() < 0.60) stage.spawnOrganicBurst(tx, 1.4, tz, 2, pal, 'wind_leaf');
        break;
      }

      case 'meteor_cluster_barrage': {
        const n = numCount >= 3 && numCount <= 8 ? numCount : 5;
        for (let i = 0; i < n; i++) {
          const st = 0.06 + (i / n) * 0.24, fp = clamp01((p - st) / 0.30);
          if (fp <= 0) continue;
          const e = easeInCubic(fp), fade = 1 - smoothstep(0.78, 1.0, fp);
          const ox = ((i % 3) - 1) * 0.78, sx = tx - 2.6 + ox, sy = 5.3, ex = tx + ox * 0.45, ey = 0.65;
          const px = lerp(sx, ex, e), py = lerp(sy, ey, e), pz = tz + 0.34 + ((i % 2) - 0.5) * 0.4;
          const bx = lerp(sx, ex, Math.max(0, e - 0.45)), by = lerp(sy, ey, Math.max(0, e - 0.45));
          stage.drawSilkRibbon([[bx, by, pz], [px, py, pz]], [0.14, 0.72 * tierScale], pal, fade * 0.94, { beam: true, flowAmp: 0.13 });
          const sc = (i === n - 1 ? 2.25 : 1.55) * tierScale;
          M4.compose(_m, px, py, pz + 0.05, 0, 0, t * 3 + i, sc, sc, 1);
          stage.drawFlipbook3D('fx_flip_explosion', (fp * 0.65) % 0.8, _m, { pal, opacity: fade * 0.98, flowAmp: 0.032 });
        }
        break;
      }

      case 'claw_4talon_rip': {
        const lunge = easeOutCubic(smoothstep(0.08, 0.40, p));
        const rend1 = clamp01((p - 0.22) / 0.40), rend2 = clamp01((p - 0.34) / 0.42);
        const cx = lerp(fx + 0.4, tx - 0.15, lunge), cy = lerp(fy + 0.52, ty - 0.06, lunge), cf = 1 - smoothstep(0.65, 0.90, p);
        const sc = 2.85 * tierScale * smoothstep(0.06, 0.14, p);
        if (cf > 0.02) {
          M4.compose(_m, cx, cy, tz + 0.48, 0, 0.2, lerp(0.35, -0.45, lunge), sc, sc, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: cf, castShadow: true, thickness: 0.10, sheen: 0.94, glowBoost: 0.35 });
        }
        if (rend1 > 0.01) {
          stage.drawClawSlash3D(tx, ty + 0.12, tz + 0.56, lerp(1.5, 3.65 * tierScale, easeOutCubic(rend1)), 0.08, pal, (1 - smoothstep(0.55, 1.0, rend1)) * 0.98);
          stage.drawAAASlash(tx, ty + 0.12, tz + 0.50, rend1, 3.6 * tierScale, 3.6 * tierScale, 0.1, 0.2, -0.35, pal, 0.88);
        }
        if (rend2 > 0.01) {
          stage.drawClawSlash3D(tx, ty + 0.05, tz + 0.58, lerp(1.4, 3.45 * tierScale, easeOutCubic(rend2)), -1.42, pal, (1 - smoothstep(0.55, 1.0, rend2)) * 0.96);
          stage.drawAAASlash(tx, ty + 0.05, tz + 0.52, rend2, 3.4 * tierScale, 3.4 * tierScale, -0.1, -0.2, 0.65, pal, 0.84);
        }
        break;
      }

      case 'titan_fist_barrage': {
        const isOnePunch = numCount === 1;
        const fp = clamp01((p - 0.08) / 0.36), e = easeInCubic(fp), py = lerp(fy, ty, e) + 0.06;
        const px = lerp(fx + 0.10, tx, e), fade = 1 - smoothstep(0.80, 1.0, p);
        if (!isOnePunch && p < 0.42) {
          for (let j = 0; j < 2; j++) {
            const jp = clamp01((p - (0.06 + j * 0.10)) / 0.22);
            if (jp > 0.02 && jp < 0.98) {
              M4.compose(_m, lerp(fx + 0.1, tx, easeInCubic(jp)), py + (j ? 0.45 : -0.38), tz + 0.32, 0, 0, 0, 1.65 * tierScale, 1.65 * tierScale, 1);
              stage.drawSculpted3D(heroTex, _m, { opacity: Math.sin(jp * Math.PI) * 0.72, sheen: 0.95 });
            }
          }
        }
        for (let r = 0; r < 3; r++) {
          const rp = clamp01((p - (0.14 + r * 0.09)) / 0.44);
          if (rp > 0.01 && rp < 0.98) {
            const rx = lerp(fx + 0.55, tx, (r + 0.5) / 3), rr = lerp(1.0, 2.9 * tierScale, easeOutCubic(rp));
            M4.compose(_m, rx, py, tz + 0.38, 0, 0.98, seed + r * 1.4, rr, rr, 1);
            stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.96, flowAmp: 0.026 });
          }
        }
        stage.drawAAABeam([fx, py, tz + 0.34], [px + 0.25, py, tz + 0.34], 0.46 * tierScale, pal, fade * 0.82, { scrollSpeed: 4.5 });
        const sc = (isOnePunch ? 2.65 : 2.35) * tierScale * smoothstep(0.06, 0.14, p);
        M4.compose(_m, px, py, tz + 0.48, 0, 0, 0, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: fade, castShadow: true, thickness: 0.12, sheen: 0.98, glowBoost: 0.36, afterimage: fp < 0.95 ? { dx: -0.40, dy: 0, col: pal.c1 } : null });
        break;
      }

      case 'hammer_thunder_smash': {
        const swing = easeInCubic(smoothstep(0.08, 0.46, p));
        const ang = lerp(1.15, -0.35, swing);
        const hx = lerp(fx + 0.55, tx - 0.12, easeOutCubic(swing)), hy = lerp(3.4, 1.65, swing);
        const sc = 2.65 * tierScale * smoothstep(0.06, 0.16, p);
        M4.compose(_m, hx, hy, tz + 0.44, 0, 0.18, ang, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, thickness: 0.12, sheen: 0.96, glowBoost: 0.38, afterimage: swing < 0.92 ? { dx: -0.22, dy: 0.32, col: pal.c1 } : null });
        stage.drawAAALightning(hx, 4.4, tz + 0.2, hx, hy - 0.2, tz + 0.42, 1.85 * tierScale, pal, env * 0.98, seed);
        if (p > 0.18) {
          stage.drawAAALightning(tx, 4.5, tz + 0.1, tx, 0.08, tz + 0.34, 2.45 * tierScale, pal, env * 0.98, seed + 17);
          stage.drawAAALightning(tx + 0.72, 4.2, tz + 0.1, tx + 0.25, 0.12, tz + 0.30, 1.55 * tierScale, pal, env * 0.88, seed + 41);
        }
        if (p > 0.34) stage.drawAAASlash(tx, ty + 0.15, tz + 0.48, clamp01((p - 0.34) / 0.45), 3.8 * tierScale, 3.8 * tierScale, 0.2, 0.25, -0.65, pal, env * 0.92);
        break;
      }

      case 'staff_dharma_slam': {
        const slam = easeInCubic(smoothstep(0.08, 0.44, p)), sy = lerp(4.8, 1.75, slam), sc = 3.05 * tierScale;
        drawFluidPillar(stage, tx, tz - 0.06, 1.35 * tierScale, 5.4, pal, env * 0.85);
        M4.aimAt(_m, tx, sy, tz + 0.44, 0, -1, 0, sc * 0.78, sc * 1.18, sc, 0);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, thickness: 0.10, sheen: 0.98, glowBoost: 0.28 });
        if (p > 0.36) {
          for (let k = 0; k < 2; k++) {
            const rp = clamp01((p - (0.36 + k * 0.10)) / 0.48);
            if (rp > 0.01) {
              const rr = lerp(1.4, (4.8 + k * 0.6) * tierScale, easeOutCubic(rp));
              M4.compose(_m, tx, 0.10 + k * 0.22, tz, 0, k * 1.4, 0, rr, 1, rr * 0.86);
              stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.94, flatDisc: true });
            }
          }
        }
        break;
      }

      case 'brush_calligraphy_seal': {
        const angles = [0.22, -1.35, -0.58];
        for (let s = 0; s < 3; s++) {
          const sp = clamp01((p - (0.08 + s * 0.11)) / 0.42);
          if (sp > 0.01 && sp < 0.99) {
            stage.drawAAASlash(tx + (s - 1) * 0.25, ty + (1 - s) * 0.28, tz + 0.44 + s * 0.04, sp, 3.6 * tierScale, 3.6 * tierScale, 0.12, 0.18 * (s - 1), angles[s], pal, 0.96);
          }
        }
        M4.compose(_m, tx - 0.15, ty + 0.35, tz + 0.48, 0, 0, Math.sin(t * 5) * 0.12, 1.85 * tierScale, 1.85 * tierScale, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.94, castShadow: true, deformMode: 2.0, deformAmp: 0.45, sheen: 0.96 });
        break;
      }

      case 'orb_armillary_supernova': {
        const fp = clamp01((p - 0.06) / 0.40), e = easeInCubic(fp);
        const ox = lerp(fx + 0.2, tx, e), oy = lerp(fy + 0.35, ty + 0.22, e) + Math.sin(fp * Math.PI) * 0.85, oz = tz + 0.38;
        const sc = lerp(1.35, 2.55 * tierScale, easeOutCubic(Math.min(1, p * 2.2)));
        stage.drawAAAVortex(ox, oy, oz - 0.08, sc * 1.45, sc * 1.45, pal, env * 0.90, { spin: 3.2 });
        M4.compose(_m, ox, oy, oz + 0.06, 0, 0, t * 1.4, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.98, castShadow: true, sheen: 0.96, glowBoost: 0.35 });
        drawSilkWrap(stage, ox, oy, oz + 0.10, sc * 1.1, 0.55 * tierScale, t * 1.6, env * 0.86, pal, 2);
        break;
      }

      case 'mirror_refraction_prism': {
        const open = easeOutBack(smoothstep(0.06, 0.28, p));
        const mx = sk.isSelfTarget ? tx + 0.72 : fx + 0.78, my = fy + 0.32, mz = tz + 0.38;
        M4.compose(_m, mx, my, mz, 0, sk.isSelfTarget ? -0.32 : 0.36, t * 0.7, 2.25 * tierScale * open, 2.25 * tierScale * open, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.96, castShadow: true, thickness: 0.10, sheen: 0.98, glowBoost: 0.34 });
        if (p > 0.18) {
          const bp = smoothstep(0.18, 0.34, p) * (1 - smoothstep(0.76, 1.0, p));
          for (let i = -2; i <= 2; i++) {
            const ex = sk.isSelfTarget ? mx + 2.0 : tx + 0.65;
            const ey = (sk.isSelfTarget ? my : ty) + i * 0.42;
            stage.drawAAABeam([mx, my, mz + 0.05], [lerp(mx, ex, bp), lerp(my, ey, bp), tz + 0.35], 0.24 * tierScale, pal, bp * 0.92, { scrollSpeed: 4.2 });
          }
        }
        break;
      }

      case 'lantern_soul_orbit': {
        const open = easeOutBack(smoothstep(0.06, 0.30, p)), lx = (fx + tx) * 0.5, ly = 2.65 + Math.sin(t * 3) * 0.12;
        M4.compose(_m, lx, ly, tz + 0.36, 0, 0, 0, 2.15 * tierScale * open, 2.05 * tierScale * open, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.96, castShadow: true, deformMode: 3.0, deformAmp: 1.25, sheen: 0.96, glowBoost: 0.36 });
        stage.drawFocalGlint(lx, ly + 0.25, tz + 0.42, 1.65 * tierScale * open, pal, env * 0.88);
        for (let i = 0; i < 7; i++) {
          const sp = clamp01((p - (0.12 + i * 0.05)) / 0.36), e = easeInCubic(sp);
          const a = (i / 7) * Math.PI * 2 + t * 3.4;
          const px = lerp(lx + Math.cos(a) * 1.35, tx, e), py = lerp(ly + Math.sin(a) * 0.72, ty + 0.15, e), pz = tz + 0.35 + Math.sin(a) * 0.5;
          M4.compose(_m, px, py, pz, 0, 0, t * 2 + i, 0.95 * tierScale, 0.95 * tierScale, 1);
          stage.drawFlipbook3D('fx_flip_explosion', (sp * 0.7) % 0.75, _m, { pal, opacity: env * 0.90, flowAmp: 0.03 });
        }
        break;
      }

      case 'gourd_torrent_stream': {
        const open = easeOutBack(smoothstep(0.06, 0.28, p)), gx = fx + 0.58, gy = fy + 1.18, gz = tz + 0.36;
        M4.compose(_m, gx, gy, gz, 0.12, 0.25, -0.72, 2.05 * tierScale * open, 2.05 * tierScale * open, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.96, castShadow: true, thickness: 0.10, sheen: 0.96, glowBoost: 0.28 });
        if (p > 0.18) {
          const tp = smoothstep(0.18, 0.38, p) * (1 - smoothstep(0.76, 1.0, p));
          stage.drawAAABeam([gx + 0.40, gy - 0.16, gz + 0.04], [tx + 0.45, ty - 0.05, tz + 0.36], 1.15 * tierScale * tp, pal, tp * 0.96, { wobble: 0.16, scrollSpeed: 4.2 });
          drawSilkWrap(stage, (gx + tx) * 0.5, (gy + ty) * 0.5, tz + 0.40, Math.hypot(tx - gx, ty - gy) * tp, 0.48 * tierScale, Math.atan2(ty - gy, tx - gx), tp * 0.92, pal, 2);
        }
        break;
      }

      case 'fan_crescent_tempest': {
        const sw = easeOutCubic(smoothstep(0.08, 0.42, p));
        M4.compose(_m, fx + 0.85, fy + 0.30, tz + 0.40, 0.12, lerp(-0.35, 0.45, sw), lerp(0.45, -0.65, sw), 2.15 * tierScale, 2.15 * tierScale, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.94, castShadow: true, sheen: 0.95, glowBoost: 0.26 });
        for (let k = 0; k < 3; k++) {
          const wp = clamp01((p - (0.14 + k * 0.09)) / 0.46);
          if (wp <= 0.01 || wp >= 0.99) continue;
          const wx = lerp(fx + 0.85, tx + 0.45, easeOutCubic(Math.min(1, wp * 1.25)));
          stage.drawAAASlash(wx, ty + (k - 1) * 0.45, tz + 0.44 + k * 0.04, wp, 3.8 * tierScale, 3.9 * tierScale, 0.18 * (k - 1), 0.25, (k - 1) * 0.30, pal, 0.95);
        }
        break;
      }

      case 'cauldron_refine_cage': {
        const open = easeOutBack(smoothstep(0.06, 0.34, p)), cy = lerp(4.3, 1.98, easeInCubic(smoothstep(0.06, 0.40, p)));
        drawFluidPillar(stage, tx, tz - 0.08, 1.65 * tierScale * open, 5.2, pal, env * 0.86);
        M4.compose(_m, tx, cy, tz + 0.44, 0, Math.sin(t * 2) * 0.14, 0, Math.min(2.60, 2.30 * tierScale) * open, Math.min(2.60, 2.30 * tierScale) * open, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, thickness: 0.12, sheen: 0.96, glowBoost: 0.28 });
        stage.drawAAAVortex(tx, 0.16, tz, 3.5 * tierScale * open, 3.2 * tierScale * open, pal, env * 0.88, { flatDisc: true, speed: 1.4 });
        break;
      }

      case 'banner_plant_dominion': {
        const slam = easeInCubic(smoothstep(0.08, 0.40, p)), bx = tx + 0.32, by = lerp(4.8, 1.88, slam), sc = Math.min(3.05, 2.72 * tierScale);
        M4.compose(_m, bx, by, tz + 0.38, 0, 0.12, lerp(-0.20, -0.05, slam), sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, deformMode: 2.0, deformAmp: 0.65, sheen: 0.96, glowBoost: 0.28 });
        if (p > 0.34) {
          stage.drawCraterFissure(tx, tz, 3.6 * tierScale, pal, env * 0.92);
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2 + t * 1.8;
            stage.drawAAALightning(bx, by + 1.15, tz + 0.35, tx + Math.cos(a) * 1.55, 0.10, tz + Math.sin(a) * 0.8, 1.35 * tierScale, pal, env * 0.96, seed + i * 23);
          }
        }
        break;
      }

      case 'bell_triple_toll': {
        const drop = easeInCubic(smoothstep(0.06, 0.42, p)), py = lerp(5.0, 2.08, drop), sc = Math.min(2.68, 2.40 * tierScale);
        const sway = p > 0.42 ? Math.sin((p - 0.42) * 34) * 0.09 * (1 - p) : 0;
        M4.compose(_m, tx, py, tz + 0.42, 0, Math.sin(t * 2) * 0.12, sway, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, thickness: 0.14, sheen: 0.98, glowBoost: 0.26 });
        if (p > 0.34) {
          for (let k = 0; k < 3; k++) {
            const rp = clamp01((p - (0.34 + k * 0.09)) / 0.46);
            if (rp > 0.01) {
              const rr = lerp(1.2, (4.8 + k * 0.5) * tierScale, easeOutCubic(rp));
              M4.compose(_m, tx, 0.15 + k * 0.38, tz, 0, k * 1.1, 0, rr, 1, rr * 0.86);
              stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.94, flatDisc: true });
            }
          }
        }
        break;
      }

      case 'talisman_cage_detonate': {
        const n = numCount >= 4 && numCount <= 10 ? numCount : 8;
        const open = easeOutBack(smoothstep(0.06, 0.32, p)), ignite = smoothstep(0.36, 0.52, p);
        const rad = lerp(1.95, 1.22, ignite) * tierScale * open;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + t * (2.0 + ignite * 2.4);
          const px = tx + Math.cos(a) * rad, py = ty + 0.22 + Math.sin(a * 2 + t * 3) * 0.32, pz = tz + Math.sin(a) * rad * 0.65;
          M4.compose(_m, px, py, pz, 0, -a * 0.45, Math.sin(t * 4 + i) * 0.12, 1.15 * tierScale * open, 1.15 * tierScale * open, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: env, sheen: 0.96, glowBoost: 0.30 + ignite * 0.55, deformMode: 2.0, deformAmp: 0.42 });
          if (ignite > 0.05) stage.drawSilkRibbon([[px, py, pz], [tx, ty + 0.15, tz + 0.1]], [0.16 * tierScale, 0.24 * tierScale], pal, env * ignite * 0.90, { beam: true });
        }
        break;
      }

      case 'tribulation_5bolt_storm': {
        for (let i = 0; i < 5; i++) {
          const st = 0.08 + i * 0.08, sp = clamp01((p - st) / 0.30);
          if (sp > 0.01 && sp < 0.98) {
            const ox = ((i % 3) - 1) * 0.92, sf = Math.sin(sp * Math.PI);
            stage.drawAAALightning(tx + ox * 0.35, 4.35, tz + 0.15, tx + ox, 0.08, tz + 0.28, 1.95 * tierScale, pal, sf * 0.98, seed + i * 31);
          }
        }
        const slam = easeInCubic(smoothstep(0.14, 0.48, p)), sc = 2.85 * tierScale * smoothstep(0.08, 0.20, p);
        M4.compose(_m, tx, lerp(4.6, 1.88, slam), tz + 0.44, 0, 0, 0, sc, sc, 1);
        stage.drawSculpted3D(heroTex, _m, Object.assign({ opacity: env, castShadow: true, sheen: 0.96, glowBoost: 0.36 }, defo));
        break;
      }

      case 'glacier_tomb_encase': {
        const n = 5;
        for (let i = 0; i < n; i++) {
          const st = 0.06 + i * 0.05, up = easeOutBack(smoothstep(st, st + 0.24, p));
          if (up <= 0.02) continue;
          const a = (i / n) * Math.PI * 2 + seed, r = i === n - 1 ? 0 : 1.15 * tierScale;
          const sx = tx + Math.cos(a) * r, sz = tz + Math.sin(a) * r * 0.55;
          const sc = (i === n - 1 ? 2.55 : 1.72) * tierScale * up;
          M4.compose(_m, sx, (i === n - 1 ? 1.35 : 1.05) * up, sz + (i === n - 1 ? 0.42 : 0.20), 0, 0, (i === n - 1 ? 0 : -Math.cos(a) * 0.22), sc, sc, 1);
          stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.96, castShadow: i === n - 1, sheen: 0.98 });
        }
        if (p > 0.28) {
          const fp = clamp01((p - 0.28) / 0.58);
          M4.compose(_m, tx, ty + 0.15, tz + 0.46, 0, 0, seed, 3.8 * tierScale, 3.8 * tierScale, 1);
          stage.drawFlipbook3D('fx_flip_frost_shatter', fp, _m, { pal, opacity: env * 0.95, naturalMix: 0.40 });
        }
        break;
      }

      case 'tidal_tsunami_crash': {
        const fp = easeOutCubic(smoothstep(0.08, 0.50, p)), wx = lerp(fx + 0.2, tx + 0.35, fp);
        for (let k = 0; k < 2; k++) {
          const sp = clamp01((p - (0.12 + k * 0.10)) / 0.52);
          if (sp > 0.01 && sp < 0.99) {
            stage.drawAAASlash(wx - k * 0.45, 1.38 + k * 0.24, tz + 0.36 - k * 0.10, sp, (4.2 - k * 0.5) * tierScale, (4.2 - k * 0.5) * tierScale, 0.18, 0.25, -0.35, pal, 0.95);
          }
        }
        M4.compose(_m, wx, 1.65, tz + 0.45, 0, 0, -0.12, 2.95 * tierScale, 2.95 * tierScale, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, deformMode: 2.0, deformAmp: 1.35, sheen: 0.96 });
        if (Math.random() < 0.65) stage.spawnOrganicBurst(wx, 1.3, tz + 0.4, 2, pal, 'water');
        break;
      }

      case 'sonic_concentric_rings': {
        const open = easeOutBack(smoothstep(0.06, 0.26, p));
        M4.compose(_m, fx + 0.65, fy + 0.22 + Math.sin(t * 3) * 0.08, fz + 0.36, 0, 0.25, -0.14, 1.98 * tierScale * open, 1.98 * tierScale * open, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, thickness: 0.08, sheen: 0.96 });
        for (let k = 0; k < 4; k++) {
          const wp = clamp01((p - (0.10 + k * 0.08)) / 0.44);
          if (wp > 0.01 && wp < 0.98) {
            const wx = lerp(fx + 0.95, tx + 0.45, easeOutCubic(wp));
            stage.drawAAASlash(wx, fy + 0.18 + (k % 2 ? 0.25 : -0.25), tz + 0.38, wp, 3.2 * tierScale, 3.4 * tierScale, 0.15, 0.35, (k % 2 ? 0.25 : -0.25), pal, 0.92);
          }
        }
        if (Math.random() < 0.55) stage.spawnOrganicBurst(fx + 0.9, fy + 0.2, tz + 0.3, 2, pal, 'lotus_petal');
        break;
      }

      case 'nether_chain_prison': {
        const cinch = easeOutCubic(smoothstep(0.10, 0.46, p));
        M4.compose(_m, tx, ty + 0.22, tz - 0.58, 0, 0, -t * 1.2, 3.05 * tierScale, 3.05 * tierScale, 0.25);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.94, sheen: 0.94, glowBoost: 0.34 });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + 0.42;
          const ax = tx + Math.cos(a) * 2.55, ay = 0.28 + (i % 3) * 1.15, az = tz + 0.25 + Math.sin(a) * 0.85;
          const bx = lerp(ax, tx + Math.cos(a) * 0.28, cinch), by = lerp(ay, ty + 0.05, cinch), bz = lerp(az, tz + 0.38, cinch);
          stage.drawSilkRibbon([[ax, ay, az], [bx, by, bz]], [0.22 * tierScale, 0.32 * tierScale], pal, env * 0.94, { beam: true, flowAmp: 0.10 });
        }
        stage.drawAAAVortex(tx, 0.12, tz, (3.4 - cinch * 0.9) * tierScale, (3.0 - cinch * 0.8) * tierScale, pal, env * 0.88, { flatDisc: true, speed: -1.5 });
        break;
      }

      // --- STRICT SINGLE-HERO SHIELD DEFENSE (Thanh Mộc Hộ Thân / Huyền Vũ Hộ Hải / Thiết Cốt / Hỏa Giáp!) ---
      // ONLY the sculpted shield + pure organic protective silk mist & swirling elemental aura (ZERO extra compass/galaxy!)
      case 'aegis_hex_fortress': {
        const open = easeOutBack(smoothstep(0.06, 0.30, p));
        // Always canonical Left->Right (+0.54 in front of defender); mirrorX automatically places Right-side shields facing Left!
        const shX = tx + (sk.isSelfTarget ? 0.54 : 0), shY = ty + 0.04 + Math.sin(t * 3) * 0.06, sc = 2.45 * tierScale * open;
        stage.drawAAAVortex(tx, 0.12, tz, 3.30 * tierScale * open, 3.00 * tierScale * open, pal, env * 0.86, { flatDisc: true, speed: 1.15 });
        drawSilkWrap(stage, tx, ty + 0.10, tz + 0.15, 2.55 * tierScale, 1.32 * tierScale, Math.PI * 0.5, env * 0.92, pal, 2);
        // Heroic lock-in shield flash right when shield materializes!
        if (p > 0.14 && p < 0.36) {
          const lp = (p - 0.14) / 0.22;
          stage.drawImpactFlash(shX, shY, tz + 0.58, (1.5 + lp * 1.9) * tierScale, lp * 0.6, pal, (1 - lp) * 0.84);
        }
        M4.compose(_m, shX, shY, tz + 0.54, 0, sk.isSelfTarget ? -0.26 : 0, 0, sc * 0.94, sc, 1);
        const tintMix = (hePrimary === 'moc' || hePrimary === 'hoa' || hePrimary === 'bang' || hePrimary === 'loi' || hePrimary === 'am') ? 0.28 : 0.0;
        stage.drawSculpted3D(heroTex, _m, { opacity: env, castShadow: true, thickness: 0.14, tint: pal.c1, tintMix, sheen: 0.98, glowBoost: 0.34 });
        if (Math.random() < 0.72) stage.spawnOrganicBurst(tx, ty + 0.2, tz + 0.2, 3, pal, pal.partTheme || 'holy_gold');
        break;
      }

      // --- STRICT SINGLE-HERO LOTUS / SPRING HEALING (Khô Mộc Phùng Xuân — ONLY Sculpted Lotus + Warm Pillar + Petal Rain!) ---
      case 'world_tree_spring_bloom': {
        const open = easeOutBack(smoothstep(0.06, 0.36, p));
        M4.compose(_m, tx, 0.72, tz + 0.36, 0, 0, 0, 2.40 * tierScale * open, 2.15 * tierScale * open, 1);
        stage.drawSculpted3D(heroTex, _m, { opacity: env * 0.98, castShadow: true, deformMode: 3.0, deformAmp: 1.30, sheen: 0.94 });
        drawFluidPillar(stage, tx, tz - 0.10, 1.45 * tierScale * open, 4.4, pal, env * 0.65);
        if (Math.random() < 0.72) stage.spawnOrganicBurst(tx, 1.0, tz, 2, pal, 'lotus_petal');
        break;
      }
    }
  }

  // ==================== 6. BEAT 3: 12 STRICTLY PURE-VFX HOUDINI FINISHERS (ZERO EXTRA IMAGES!) ====================
  function renderBeat3Climax(stage, sk, p, cfg) {
    const { climaxMode, arch, hePrimary, pal, tierScale, seed, hitAt, grade } = cfg;
    // Pre-Impact 70ms Blistering Suction Compression Glint (pairs with audio vacuum right before explosion!)
    if (!sk.isSelfTarget && p >= hitAt - 0.075 && p < hitAt) {
      const vp = (p - (hitAt - 0.075)) / 0.075;
      const vSc = lerp(2.6, 0.45, easeInCubic(vp)) * tierScale;
      stage.drawFocalGlint(sk.to[0], sk.to[1] + 0.14, sk.to[2] + 0.42, vSc, pal, (0.55 + vp * 0.45));
    }

    if (p < hitAt - 0.04) return;
    const imp = clamp01((p - (hitAt - 0.04)) / (1.0 - (hitAt - 0.04)));
    const fade = 1 - smoothstep(0.46, 1.0, imp);
    if (fade <= 0.015) return;

    const tx = sk.to[0], ty = sk.to[1], tz = sk.to[2];
    const e = easeOutCubic(imp);

    // One-time 10x rotating textured organic particle burst + additive blazing spark fountain!
    if (!sk.state.burstFired && p >= hitAt) {
      sk.state.burstFired = true;
      const cnt = grade === 'nghich' ? 165 : grade === 'than' ? 140 : grade === 'tien' ? 115 : grade === 'thien' ? 88 : 68;
      const theme = (arch === 'lotus' || arch === 'chakra' || arch === 'guqin' || arch === 'flute') ? 'lotus_petal'
        : (arch === 'phoenix') ? 'phoenix_feather'
        : (hePrimary === 'bang' || arch === 'ice' || arch === 'coffin') ? 'ice'
        : (hePrimary === 'loi' || arch === 'thunder' || arch === 'hammer') ? 'thunder'
        : (arch === 'sword' || arch === 'saber' || arch === 'brush') ? 'ink_sword'
        : (arch === 'fist' || arch === 'seal' || arch === 'spear') ? 'earth_rock'
        : (pal.partTheme || 'mixed');
      stage.spawnOrganicBurst(tx, ty * 0.82, tz + 0.18, cnt, pal, theme);
      if (theme !== 'mixed' && !sk.isSelfTarget) stage.spawnOrganicBurst(tx, ty, tz + 0.25, Math.round(cnt * 0.30), pal, 'mixed');
    }

    let fxVar = pal.fxVar || 'pyro';
    if (climaxMode === 'frost_crystal_shatter' || hePrimary === 'bang' || arch === 'ice' || arch === 'coffin') fxVar = 'frost';
    else if (climaxMode === 'lightning_cataclysm' || hePrimary === 'loi' || arch === 'thunder') fxVar = 'lightning';
    else if (climaxMode === 'gale_cyclone_burst' || climaxMode === 'tidal_vortex_crash' || arch === 'tornado') fxVar = 'vortex';

    // Core offensive detonation (pure organic fluid flipbooks + cracked earth — ZERO extra artifact images!)
    if (!sk.isSelfTarget) {
      stage.drawAAAExplosion(tx, ty + 0.14, tz + 0.16, imp, tierScale, pal, fxVar, seed);
      stage.drawCraterFissure(tx, tz, lerp(1.4, 4.10 * tierScale, Math.min(1, e * 1.4)), pal, fade * 0.92);
    }

    const bp = imp, be = e, bFade = fade;

    // 100% PURE ORGANIC VFX FINISHERS (ZERO drawSculpted3D, ZERO drawFormation!)
    switch (climaxMode) {
      case 'pyro_detonation': {
        const sc = lerp(1.8, 3.9 * tierScale, be);
        M4.compose(_m, tx, ty + 0.45, tz + 0.26, 0, 0, seed + 0.9, sc, sc, 1);
        stage.drawFlipbook3D('fx_flip_explosion', bp, _m, { pal, opacity: bFade * 0.88, flowAmp: 0.032 });
        break;
      }
      case 'tectonic_shatter':
        drawFluidPillar(stage, tx, tz - 0.05, 1.85 * tierScale * (1 - bp * 0.30), 5.6, pal, bFade * 0.90);
        break;
      case 'heavenly_pillar_burst':
        drawFluidPillar(stage, tx, tz, 2.15 * tierScale * (0.88 + 0.24 * Math.sin(bp * Math.PI)), 6.3, pal, bFade * 0.96);
        break;
      case 'cross_shui_mo_slash':
        if (bp < 0.78) {
          stage.drawAAASlash(tx, ty + 0.16, tz + 0.48, bp / 0.78, 4.5 * tierScale, 4.5 * tierScale, 0.14, 0.22, 0.56, pal, 0.96);
          stage.drawAAASlash(tx, ty + 0.16, tz + 0.52, bp / 0.78, 4.5 * tierScale, 4.5 * tierScale, -0.14, -0.22, -0.56, pal, 0.96);
        }
        break;
      case 'lightning_cataclysm':
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + seed, r = 1.38 * tierScale;
          stage.drawAAALightning(tx + Math.cos(a) * r, 4.2, tz + Math.sin(a) * r * 0.55, tx + Math.cos(a) * r * 0.4, 0.08, tz + Math.sin(a) * r * 0.4, 1.65 * tierScale, pal, bFade * 0.96, seed + i * 29);
        }
        break;
      case 'frost_crystal_shatter': {
        const sc = lerp(2.0, 4.2 * tierScale, be);
        M4.compose(_m, tx, ty + 0.18, tz + 0.38, 0, 0, seed + 0.7, sc, sc, 1);
        stage.drawFlipbook3D('fx_flip_frost_shatter', bp, _m, { pal, opacity: bFade * 0.95, naturalMix: 0.42 });
        break;
      }
      case 'gale_cyclone_burst':
        stage.drawAAAVortex(tx, 0.22, tz, lerp(2.2, 4.0 * tierScale, be), lerp(2.0, 3.6 * tierScale, be), pal, bFade * 0.92, { tornadoHeight: 4.0 * tierScale, speed: 1.5 });
        break;
      case 'tidal_vortex_crash':
        stage.drawAAAVortex(tx, 0.12, tz, lerp(2.0, 4.4 * tierScale, be), lerp(1.8, 3.8 * tierScale, be), pal, bFade * 0.94, { flatDisc: true, speed: 1.8 });
        if (bp < 0.76) stage.drawAAASlash(tx, ty + 0.20, tz + 0.42, bp / 0.76, 4.4 * tierScale, 4.2 * tierScale, 0.26, 0.18, -0.32, pal, 0.92);
        break;
      case 'multi_shockwave_pulse':
        for (let k = 0; k < 3; k++) {
          const rp = clamp01(bp * 1.40 - k * 0.14);
          if (rp > 0.01) {
            const rr = lerp(1.3, (4.8 + k * 0.6) * tierScale, easeOutCubic(rp));
            M4.compose(_m, tx, 0.10 + k * 0.28, tz, 0, k * 1.4, 0, rr, 1, rr * 0.85);
            stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.92, flatDisc: true });
          }
        }
        break;
      case 'nether_abyss_eruption':
        stage.drawAAAVortex(tx, ty + 0.15, tz + 0.12, lerp(2.4, 4.1 * tierScale, be), lerp(2.4, 4.1 * tierScale, be), pal, bFade * 0.94, { spin: -3.6 });
        if (bp < 0.78) stage.drawAAASlash(tx, ty + 0.15, tz + 0.46, bp / 0.78, 4.2 * tierScale, 4.2 * tierScale, 0.15, 0.2, -0.45, pal, 0.92);
        break;
      case 'sanctuary_wave_pulse':
        // Clean protective pulse around Phe Ta — ZERO extra compass, ZERO galaxy!
        for (let k = 0; k < 2; k++) {
          const rp = clamp01(bp * 1.35 - k * 0.18);
          if (rp > 0.01) {
            const rr = lerp(1.5, (4.2 + k * 0.65) * tierScale, easeOutCubic(rp));
            M4.compose(_m, tx, 0.12 + k * 0.22, tz, 0, k * 1.5, 0, rr, 1, rr * 0.86);
            stage.drawFlipbook3D('fx_flip_shockwave', rp, _m, { pal, opacity: (1 - rp) * 0.88, flatDisc: true });
          }
        }
        stage.drawAAAVortex(tx, 0.14, tz, 3.6 * tierScale, 3.3 * tierScale, pal, bFade * 0.78, { flatDisc: true, speed: 0.9 });
        break;
      case 'vitality_petal_bloom':
        // Warm rising vitality beam + gentle vortex + lotus petal shower — ZERO extra lotus/compass image!
        drawFluidPillar(stage, tx, tz - 0.08, 1.75 * tierScale, 5.2, pal, bFade * 0.74);
        stage.drawAAAVortex(tx, 0.12, tz, 3.6 * tierScale, 3.3 * tierScale, pal, bFade * 0.80, { flatDisc: true, speed: 0.95 });
        break;
    }
  }

  // ==================== 7. BUILD ALL 576 REAL GAME SKILLS (v11 CONSISTENT + SYNCED SFX!) ====================
  const RAW = global.VK_SKILLS_RAW || [];
  const SKILLS = RAW.map((r, idx) => {
    const [itemId, skillName, itemName, phamCap, source, heCsv, dang, scope, arch, heroTex, castMode, strikeMode, climaxMode, matKey, camStyle, packedSeed, desc] = r;
    const numCount = Math.floor(packedSeed / 10000);
    const seed = packedSeed % 10000;
    const grade = GRADE_BY_NUM[phamCap] || 'than';
    const gi = GRADE_INFO[grade];
    const pal = PAL[matKey] || PAL.imperial_gold;
    const hes = heCsv.split(',').filter(Boolean);
    const hePrimary = hes[0] || 'vo_sac';
    const heLabel = hes.map((h) => HE_META[h] || h).join(' · ');
    const arrayTex = pal.arr || 'vfx_array_gold';

    const cfg = {
      name: skillName, scope, arch, hePrimary, heroTex, arrayTex, castMode, strikeMode, climaxMode, pal, camStyle,
      tierScale: gi.scale, bgInt: gi.bgInt, hitAt: gi.hitAt, grade, seed, numCount, dang,
    };

    return {
      id: `${itemId}__${idx}`,
      itemId, name: skillName, itemName, phamCap, grade, source,
      he: hePrimary, hes, heLabel, dang,
      dangLabel: DANG_META[dang] || dang,
      sourceLabel: SOURCE_META[source] || source,
      scope, arch, heroTex, arrayTex,
      thumb: `./vfx/${heroTex}.webp`,
      castMode, flightMode: strikeMode, strikeMode, climaxMode, matKey, camStyle, numCount,
      schoolLabel: `${heLabel} · ${DANG_META[dang] || dang}`,
      duration: gi.dur,
      hitAt: gi.hitAt,
      desc: desc || `${SOURCE_META[source] || ''} ${itemName} (${gi.label}).`,
      meshesUsed: [
        `Hình chủ đạo: ${ARCH_LABELS[arch] || arch}`,
        `Khởi: ${CAST_LABELS[castMode] || castMode}`,
        `Tung: ${STRIKE_LABELS[strikeMode] || strikeMode}`,
        `Nổ AAA: ${CLIMAX_LABELS[climaxMode] || climaxMode}`,
      ],
      create() { return { burstFired: false, sfxCast: false, sfxStrike: false, sfxVacuum: false, sfxImpact: false }; },
      render(stage, sk, p) {
        const sfx = global.VK_SFX3D;
        if (sfx && sfx.enabled) {
          if (typeof sfx.setMirrorPan === 'function') sfx.setMirrorPan(!!sk.mirrorX);
          if (!sk.state.sfxCast && p >= 0.0) {
            sk.state.sfxCast = true;
            sfx.playBeat1Cast(cfg);
          }
          if (!sk.state.sfxStrike && p >= 0.14) {
            sk.state.sfxStrike = true;
            sfx.playBeat2Strike(cfg);
          }
          const vacuumLeadP = Math.min(0.145, 0.192 / gi.dur);
          if (!sk.state.sfxVacuum && !sk.isSelfTarget && p >= Math.max(0.22, gi.hitAt - vacuumLeadP)) {
            sk.state.sfxVacuum = true;
            sfx.playPreImpactVacuum(cfg);
          }
          if (!sk.state.sfxImpact && p >= gi.hitAt) {
            sk.state.sfxImpact = true;
            sfx.playBeat3Impact(cfg);
          }
        }

        const env = smoothstep(0.0, 0.10, p) * (1 - smoothstep(0.84, 1.0, p));
        stage.domainTint.active = env * cfg.bgInt;
        stage.domainTint.color  = pal.bg;
        stage.domainTint.accent = pal.c1;
        stage.skillLight.pos = [lerp(sk.from[0], sk.to[0], clamp01(p * 1.8)), 1.7, 0.5];
        stage.skillLight.color = pal.c1;
        stage.skillLight.intensity = Math.max(stage.skillLight.intensity, env * cfg.bgInt * 1.6);

        updateCinemaCam(stage, sk, p, camStyle, grade);
        renderBeat1Cast(stage, sk, p, cfg);
        renderBeat2Strike(stage, sk, p, cfg);
        renderBeat3Climax(stage, sk, p, cfg);
      },
    };
  });

  const _byItemId = new Map();
  const _byNameNorm = new Map();
  const _byItemNameNorm = new Map();
  const normStr = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  for (const sk of SKILLS) {
    if (sk.itemId && !_byItemId.has(sk.itemId)) _byItemId.set(sk.itemId, sk);
    const nn = normStr(sk.name);
    if (nn && !_byNameNorm.has(nn)) _byNameNorm.set(nn, sk);
    const inm = normStr(sk.itemName);
    if (inm && !_byItemNameNorm.has(inm)) _byItemNameNorm.set(inm, sk);
  }

  const ARCH_HINTS = [
    ['sword', /\b(kiem|phi kiem)\b/], ['saber', /\b(dao|liem|chuy thu)\b/], ['spear', /\b(thuong|kich|mau)\b/],
    ['bow', /\b(cung|no|tien)\b/], ['needle', /\b(cham|kim|dinh|tieu)\b/], ['whip', /\b(tien|roi|tac|ti|thang)\b/],
    ['chain', /\b(xich|toa|lien|vong|luoi)\b/], ['hammer', /\b(chuy|bua)\b/], ['staff', /\b(truong|con|gay)\b/],
    ['brush', /\b(but|nghien)\b/], ['orb', /\b(chau|hoan)\b/], ['mirror', /\b(kinh|guong)\b/],
    ['lantern', /\b(dang|den)\b/], ['gourd', /\b(ho lo|binh|ho)\b/], ['fan', /\b(phien|quat|tan)\b/],
    ['flute', /\b(tieu|dich|sao)\b/], ['guqin', /\b(cam|ty ba|ti ba|dan|khong hau)\b/],
    ['xuanwu', /\b(thuan|khien|giap|khai|trao)\b/], ['bell', /\b(chung|chuong|linh)\b/],
    ['pagoda', /\b(thap)\b/], ['cauldron', /\b(dinh|lo)\b/], ['banner', /\b(ky|co|phien)\b/],
    ['seal', /\b(an|bi)\b/], ['talisman', /\b(phu)\b/], ['chakra', /\b(luan|hoan)\b/],
    ['claw', /\b(trao|vuot)\b/], ['fist', /\b(quyen)\b/], ['palm', /\b(chuong|thu)\b/],
    ['finger', /\b(chi)\b/], ['lotus', /\b(lien|hoa)\b/], ['phoenix', /\b(phuong|loan)\b/],
    ['dragon', /\b(long|giao)\b/],
  ];
  const FIRE_PALS = new Set(['molten_flame', 'phoenix_crimson', 'solar_amber']);
  const BLOOD_PALS = new Set(['blood_crimson', 'molten_flame', 'phoenix_crimson']);
  const GRADE_ORDER = ['dia', 'thien', 'tien', 'than', 'nghich'];

  function cleanItemKey(raw) {
    if (!raw || typeof raw !== 'string') return '';
    return raw.replace(/~.*$/, '').replace(/^(?:natal|blood|fire|ban_menh|te_huyet)[:#]/i, '').trim();
  }

  function inferArchFromHints(text) {
    const t = normStr(text);
    if (!t) return '';
    for (let i = 0; i < ARCH_HINTS.length; i++) {
      if (ARCH_HINTS[i][1].test(t)) return ARCH_HINTS[i][0];
    }
    return '';
  }

  function boostGrade(g, minGrade, step) {
    const idx = Math.max(0, GRADE_ORDER.indexOf(g || 'dia'));
    const minIdx = Math.max(0, GRADE_ORDER.indexOf(minGrade || 'dia'));
    return GRADE_ORDER[Math.min(GRADE_ORDER.length - 1, Math.max(minIdx, idx + (step || 0)))];
  }

  function resolveSkillForGame(skillObj) {
    if (!skillObj) return null;
    const specialKind = skillObj.specialKind || '';
    const explicitGrade = detectSkillGrade(skillObj.pham_cap ?? skillObj.pham ?? skillObj.grade ?? skillObj.tier ?? null);

    // 1. Direct lookup by item id / baseItemId (exact bespoke 3D artifact when available)
    const idCandidates = [skillObj.item, skillObj.itemId, skillObj.id, skillObj.baseItemId]
      .map(cleanItemKey).filter(Boolean);
    for (let i = 0; i < idCandidates.length; i++) {
      const cid = idCandidates[i];
      if (_byItemId.has(cid)) {
        const sk = _byItemId.get(cid);
        let grade = explicitGrade && GRADE_ORDER.indexOf(explicitGrade) > GRADE_ORDER.indexOf(sk.grade) ? explicitGrade : sk.grade;
        if (specialKind === 'blood_sacrifice') grade = boostGrade(grade, 'tien', 1);
        return { skill: sk, grade };
      }
    }

    // 2. Direct lookup by skill name (full, suffix-trimmed, prefix-trimmed) or item name
    const rawName = String(skillObj.ten || skillObj.name || '').trim();
    const nn = normStr(rawName);
    const afterPrefix = normStr(rawName.replace(/^[^:·–\-]+[:·–\-]\s*/, ''));
    const beforeSuffix = normStr(rawName.replace(/\s*[·\-–(（\[].*$/, ''));
    const nameCandidates = [nn, afterPrefix, beforeSuffix].filter(Boolean);
    for (let i = 0; i < nameCandidates.length; i++) {
      if (_byNameNorm.has(nameCandidates[i])) {
        const sk = _byNameNorm.get(nameCandidates[i]);
        let grade = explicitGrade && GRADE_ORDER.indexOf(explicitGrade) > GRADE_ORDER.indexOf(sk.grade) ? explicitGrade : sk.grade;
        if (specialKind === 'blood_sacrifice') grade = boostGrade(grade, 'tien', 1);
        return { skill: sk, grade };
      }
    }
    const itemNameNorm = normStr(skillObj.itemName || '');
    if (itemNameNorm && _byItemNameNorm.has(itemNameNorm)) {
      const sk = _byItemNameNorm.get(itemNameNorm);
      let grade = explicitGrade && GRADE_ORDER.indexOf(explicitGrade) > GRADE_ORDER.indexOf(sk.grade) ? explicitGrade : sk.grade;
      if (specialKind === 'blood_sacrifice') grade = boostGrade(grade, 'tien', 1);
      return { skill: sk, grade };
    }

    // 3. Determine grade (strictly skip regular Phàm/Hoàng/Huyền, but ALWAYS allow Dị hỏa / Huyết tế / Bản mệnh!)
    let grade = explicitGrade || detectSkillGrade(rawName);
    if (specialKind === 'fire_fusion') grade = boostGrade(grade || 'thien', 'thien', 0);
    else if (specialKind === 'blood_sacrifice') grade = boostGrade(grade || 'tien', 'tien', 1);
    else if (specialKind === 'natal') grade = boostGrade(grade || 'dia', 'dia', 0);
    if (!grade) return null;

    // 4. Smart visual matching by dang (role) + specialKind theme + element (he) + weapon arch + closest grade
    const wantDang = skillObj.dang || skillObj.kind || (specialKind === 'fire_fusion' || specialKind === 'blood_sacrifice' ? 'cong' : '');
    const wantHes = Array.isArray(skillObj.he) ? skillObj.he.filter(Boolean) : (skillObj.he ? [skillObj.he] : []);
    const wantArch = inferArchFromHints(`${skillObj.itemName || ''} ${rawName} ${Array.isArray(skillObj.tags) ? skillObj.tags.join(' ') : ''}`);

    let pool = SKILLS;
    const narrow = (fn) => {
      const next = pool.filter(fn);
      if (next.length > 0) pool = next;
    };

    if (wantDang) narrow((s) => s.dang === wantDang);
    if (specialKind === 'fire_fusion') {
      narrow((s) => FIRE_PALS.has(s.matKey) || (Array.isArray(s.hes) && s.hes.includes('hoa')));
      if (wantHes.length > 0) narrow((s) => wantHes.some((h) => s.he === h || (Array.isArray(s.hes) && s.hes.includes(h))));
      narrow((s) => s.arch === 'phoenix' || s.arch === 'dragon' || s.arch === 'lotus' || s.arch === 'cauldron' || s.arch === 'orb' || s.arch === 'sword');
    } else if (specialKind === 'blood_sacrifice') {
      narrow((s) => BLOOD_PALS.has(s.matKey));
      if (wantArch) narrow((s) => s.arch === wantArch);
      if (wantHes.length > 0) narrow((s) => wantHes.some((h) => s.he === h || (Array.isArray(s.hes) && s.hes.includes(h))));
    } else {
      if (wantArch) narrow((s) => s.arch === wantArch);
      if (wantHes.length > 0) narrow((s) => wantHes.some((h) => s.he === h || (Array.isArray(s.hes) && s.hes.includes(h))));
    }
    narrow((s) => s.grade === grade);

    const hashKey = nn || itemNameNorm || specialKind || 'skill';
    let h = 0;
    for (let i = 0; i < hashKey.length; i++) h = ((h << 5) - h + hashKey.charCodeAt(i)) | 0;
    return { skill: pool[Math.abs(h) % pool.length] || SKILLS[0], grade };
  }

  global.VK_SKILLS3D = {
    GRADE_INFO, HE_META, DANG_META, SOURCE_META, ARCH_LABELS, CAST_LABELS, STRIKE_LABELS, CLIMAX_LABELS,
    SKILLS, detectSkillGrade, isEligibleGrade, resolveSkillForGame,
  };
})(_vkScope);


    const VK3D = _vkScope.VK3D;
    const VK_SFX3D = _vkScope.VK_SFX3D;
    const VK_SKILLS3D = _vkScope.VK_SKILLS3D;

    function injectPart5Styles() {
      if (document.getElementById('vk-hdg-v200-css')) return;
      const st = document.createElement('style');
      st.id = 'vk-hdg-v200-css';
      st.textContent = `
        /* WebGL 3D Skill Overlay Canvas — strictly inside .san-khau, zero touch/click blocking, PC & Mobile safe */
        .san-khau { position: relative; }
        .vk-hdg-vfx3d-canvas {
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          pointer-events: none !important;
          touch-action: none !important;
          z-index: 4 !important;
          display: block !important;
          background: transparent !important;
        }
        /* Keep game skill name banner readable above 3D VFX while hiding redundant tiny 2D cast icon during 3D skill */
        .san-khau.vk-hdg-3d-playing .fx-cast-vung { z-index: 6 !important; pointer-events: none !important; }
        .san-khau.vk-hdg-3d-playing .fx-cast-hinh { opacity: 0 !important; transition: opacity 0.12s ease !important; }
        /* Ensure unit HP plates & top round badge stay cleanly clickable and readable on both PC & narrow mobile */
        .san-khau .unit-plate { position: relative; z-index: 5; }
        .san-khau .san-hiep { z-index: 6; }

        /* === NHÂN VẬT 2.5D ĐỘNG NHẸ (GIỮ NGUYÊN ẢNH GỐC, KHÔNG ẨN SPRITE, KHÔNG PHÁ scaleX(-1)!) === */
        @supports (translate: 0px 0px) and (scale: 1) {
          body.vk-hdg-25d-on .san-khau .san-nguoi .san-anh img.chan-dung:not(.chan-dung-cu)[data-vk25d="calm"] {
            transform-origin: center bottom;
            animation: vk25d-calm-breath 3.9s ease-in-out infinite;
            animation-delay: var(--vk25d-delay, 0s);
          }
          body.vk-hdg-25d-on .san-khau .san-nguoi .san-anh img.chan-dung:not(.chan-dung-cu)[data-vk25d="beast"] {
            transform-origin: center bottom;
            animation: vk25d-beast-breath 3.2s ease-in-out infinite;
            animation-delay: var(--vk25d-delay, 0s);
          }
          body.vk-hdg-25d-on .san-khau .san-nguoi .san-anh img.chan-dung:not(.chan-dung-cu)[data-vk25d="fly"] {
            transform-origin: center center;
            animation: vk25d-fly-hover 3.5s ease-in-out infinite;
            animation-delay: var(--vk25d-delay, 0s);
          }
          /* Crisp subtle action lunge / hit recoil layered safely via individual properties */
          body.vk-hdg-25d-on .san-khau .san-nguoi.ra-tay.left .san-anh img.chan-dung:not(.chan-dung-cu) {
            animation: vk25d-cast-l 0.42s cubic-bezier(.18, .9, .3, 1) !important;
          }
          body.vk-hdg-25d-on .san-khau .san-nguoi.ra-tay.right .san-anh img.chan-dung:not(.chan-dung-cu) {
            animation: vk25d-cast-r 0.42s cubic-bezier(.18, .9, .3, 1) !important;
          }
          body.vk-hdg-25d-on .san-khau .san-nguoi.trung-don.left .san-anh img.chan-dung:not(.chan-dung-cu) {
            animation: vk25d-hit-l 0.36s cubic-bezier(.18, .9, .3, 1) !important;
          }
          body.vk-hdg-25d-on .san-khau .san-nguoi.trung-don.right .san-anh img.chan-dung:not(.chan-dung-cu) {
            animation: vk25d-hit-r 0.36s cubic-bezier(.18, .9, .3, 1) !important;
          }
          @keyframes vk25d-calm-breath {
            0%, 100% { translate: 0px 0px; scale: 1 1; rotate: 0deg; }
            50%      { translate: 0px -2px; scale: 1.006 1.014; rotate: 0.32deg; }
          }
          @keyframes vk25d-beast-breath {
            0%, 100% { translate: 0px 0px; scale: 1 1; rotate: 0deg; }
            50%      { translate: 0px -2.5px; scale: 1.009 1.016; rotate: -0.45deg; }
          }
          @keyframes vk25d-fly-hover {
            0%, 100% { translate: 0px 0px; scale: 1 1; rotate: -0.4deg; }
            50%      { translate: 0px -5px; scale: 1.008 1.012; rotate: 0.55deg; }
          }
          @keyframes vk25d-cast-l {
            0%   { translate: 0px 0px; scale: 1 1; }
            35%  { translate: 14px -3px; scale: 1.03 1.02; }
            100% { translate: 0px 0px; scale: 1 1; }
          }
          @keyframes vk25d-cast-r {
            0%   { translate: 0px 0px; scale: 1 1; }
            35%  { translate: -14px -3px; scale: 1.03 1.02; }
            100% { translate: 0px 0px; scale: 1 1; }
          }
          @keyframes vk25d-hit-l {
            0%   { translate: 0px 0px; filter: brightness(1); }
            24%  { translate: -11px -2px; filter: brightness(1.42); }
            100% { translate: 0px 0px; filter: brightness(1); }
          }
          @keyframes vk25d-hit-r {
            0%   { translate: 0px 0px; filter: brightness(1); }
            24%  { translate: 11px -2px; filter: brightness(1.42); }
            100% { translate: 0px 0px; filter: brightness(1); }
          }
        }
        /* Chừa ảnh đang chuyển cảnh: game chỉ gỡ ảnh cũ (.chan-dung-cu) khi hoạt ảnh mờ dần chạy xong.
           Tắt nó đi thì ảnh cũ kẹt lại, chồng lên người mới ra trên máy tắt hiệu ứng chuyển động. */
        @media (prefers-reduced-motion: reduce) {
          body.vk-hdg-25d-on .san-khau .san-nguoi .san-anh img.chan-dung:not(.chan-dung-cu):not(.chan-dung-moi) {
            animation: none !important;
          }
        }
      `;
      document.head.appendChild(st);
    }

    _registerSubMod(4, {
      id: MOD_ID,
      name: 'Nhân Vật 2.5D & Skill 3D Điện Ảnh',
      version: '2.0.0',
      author: 'Skill 3D: Diệt Thiên Đạo · Tích hợp: Thái Bình Dương',
      apiVersion: 1,

      ready(tt, mod) {
        if (!VK3D || !VK_SKILLS3D || !VK_SFX3D) return;
        injectPart5Styles();

        let on25D = docCongTac(mod, 'bat_nhan_vat_25d', true);
        let onSkill3D = docCongTac(mod, 'bat_skill_3d', true);
        let onAudio = docCongTac(mod, 'bat_am_thanh_skill', true);
        let perfMode = 'auto';
        try {
          const sv = localStorage.getItem(PERF_STORAGE_KEY);
          if (sv === 'eco' || sv === 'max' || sv === 'auto') perfMode = sv;
        } catch (_) {}

        const applyBody25D = () => {
          if (document.body) document.body.classList.toggle('vk-hdg-25d-on', !!on25D);
        };
        applyBody25D();
        VK_SFX3D.mucGame = () => heSoTiengGame(tt?.src?.['services/audio']);
        VK_SFX3D.setEnabled(!!onAudio);

        // Một chỗ đổi bật / tắt tiếng chiêu; nút trong trận, ô ở nút "Mod" và bảng Skill vẽ lại cùng nhau
        const noiVeAm = new Set();
        const datAm = (bat) => {
          onAudio = !!bat;
          ghiCongTac(mod, 'bat_am_thanh_skill', onAudio, true);
          VK_SFX3D.setEnabled(onAudio);
          for (const cap of [...noiVeAm]) {
            if (cap.el.isConnected === false) noiVeAm.delete(cap);
            else try { cap.ve(); } catch (_) {}
          }
        };

        // Nút ngay hàng nút trong trận để tắt tiếng một chạm
        if (mod && mod.ui && typeof mod.ui.addSlot === 'function') {
          try {
            mod.ui.addSlot('combatActions', {
              id: 'am_skill_tran',
              mount(el) {
                const gameTat = () => heSoTiengGame(tt?.src?.['services/audio']) === 0;
                const chu = () => (onAudio && !gameTat() ? '🔊 Skill' : '🔇 Skill');
                const nut = mod.ui.kit.button({
                  text: chu(),
                  tip: 'Bật / tắt tiếng hiệu ứng chiêu của mod',
                  onClick: () => {
                    if (gameTat()) {
                      nut.update?.({ text: chu() });
                      try { mod.ui.toast?.('Game đang tắt "Tiếng": bật lại ở Cấu hình → Hiển thị & âm thanh.'); } catch (_) {}
                      return;
                    }
                    datAm(!onAudio);
                  },
                });
                el.append(nut);
                noiVeAm.add({ el: nut, ve: () => nut.update?.({ text: chu() }) });
              },
            });
          } catch (err) {
            console.warn('[van_kiep_hoa_do_giam:vfx3d] addSlot âm:', err);
          }
        }

        const resolveVfxUrl = (name) => {
          const rel = `ui/vfx3d/${name}.webp`;
          if (typeof OPT.asset === 'function') {
            try { const u = OPT.asset(rel); if (u) return u; } catch (_) {}
          }
          if (typeof mod?.assetUrl === 'function') {
            try {
              const u = mod.assetUrl(rel);
              if (u) return u;
            } catch (_) {}
          }
          return `/assets/core-graphics/${MOD_ID}/${rel}`;
        };

        // SINGLE PERSISTENT WEBGL CANVAS & STAGE FOR ENTIRE SESSION (100% iOS Safari / Android / PC safe!)
        let sharedCanvas = null;
        let sharedStage = null;
        let currentHost = null;
        let resizeObs = null;
        let playingClearTimer = null;

        function applyPerfMode(stage) {
          if (!stage || !stage.perf) return;
          if (!stage._autoPerf) stage._autoPerf = Object.assign({}, stage.perf);
          if (perfMode === 'eco') {
            Object.assign(stage.perf, { tier: 'eco', dprCap: 1.15, particleScale: 0.42, maxParticles: 650, maxHeroTextures: 10 });
          } else if (perfMode === 'max') {
            Object.assign(stage.perf, { tier: 'high', dprCap: 2.0, particleScale: 1.0, maxParticles: 2600, maxHeroTextures: 48 });
          } else {
            Object.assign(stage.perf, stage._autoPerf);
          }
          stage.maxParticles = Math.min(stage._pSize ? stage._pSize.length : 950, stage.perf.maxParticles);
          stage.resize();
        }

        function ensureOverlayStage(sanKhau) {
          if (!onSkill3D || !sanKhau) return null;
          // Auto-recover if mobile/desktop WebGL context was lost between casts or battles
          if (sharedStage && (sharedStage.disabled || sharedStage._contextLost || (sharedStage.gl && sharedStage.gl.isContextLost()))) {
            try { sharedStage.destroy(); } catch (_) {}
            sharedStage = null;
            if (sharedCanvas && sharedCanvas.parentNode) {
              try { sharedCanvas.parentNode.removeChild(sharedCanvas); } catch (_) {}
            }
            sharedCanvas = null;
            currentHost = null;
          }
          if (!sharedCanvas) {
            sharedCanvas = document.createElement('canvas');
            sharedCanvas.className = 'vk-hdg-vfx3d-canvas';
            sharedCanvas.setAttribute('aria-hidden', 'true');
          }
          if (currentHost !== sanKhau || sharedCanvas.parentNode !== sanKhau) {
            if (resizeObs) { try { resizeObs.disconnect(); } catch (_) {} resizeObs = null; }
            if (currentHost) currentHost.classList.remove('vk-hdg-3d-playing');
            currentHost = sanKhau;
            sanKhau.appendChild(sharedCanvas);
            if (typeof ResizeObserver === 'function') {
              resizeObs = new ResizeObserver(() => { if (sharedStage) sharedStage.resize(); });
              try { resizeObs.observe(sanKhau); } catch (_) {}
            }
          }
          if (!sharedStage) {
            sharedStage = new VK3D.XianxiaStage3D(sharedCanvas, {
              overlayMode: true,
              interactive: false,
              preserveDrawingBuffer: false,
              resolveVfxUrl,
            });
            if (sharedStage.disabled) {
              try { if (sharedCanvas.parentNode) sharedCanvas.parentNode.removeChild(sharedCanvas); } catch (_) {}
              sharedStage = null;
              sharedCanvas = null;
              return null;
            }
            applyPerfMode(sharedStage);
          } else {
            sharedStage.resize();
          }
          return sharedStage;
        }

        function detachOverlay() {
          if (playingClearTimer) { clearTimeout(playingClearTimer); playingClearTimer = null; }
          if (currentHost) { currentHost.classList.remove('vk-hdg-3d-playing'); currentHost = null; }
          if (resizeObs) { try { resizeObs.disconnect(); } catch (_) {} resizeObs = null; }
          if (sharedStage) {
            sharedStage.activeSkill = null;
            sharedStage.particles.length = 0;
            sharedStage.domainTint.active = 0;
            sharedStage.domainTint.flash = 0;
            sharedStage._stopLoop();
          }
          if (sharedCanvas && sharedCanvas.parentNode) sharedCanvas.parentNode.removeChild(sharedCanvas);
        }

        window.addEventListener('resize', () => { if (sharedStage && currentHost) sharedStage.resize(); }, { passive: true });
        window.addEventListener('orientationchange', () => { setTimeout(() => { if (sharedStage && currentHost) sharedStage.resize(); }, 120); }, { passive: true });

        // EXACT PINHOLE SCREEN-TO-WORLD PROJECTION: maps real .san-nguoi DOM centers & feet to EXACT WebGL world coords!
        // Guarantees 100% pixel-accurate direct hits on BOTH PC ultrawide AND narrow Mobile portrait screens (ZERO middle-gap bug)!
        function computeStagePoints(sanKhau, stage, casterSide, isSelfTarget) {
          const sr = sanKhau.getBoundingClientRect();
          const sw = Math.max(120, sr.width || 600);
          const sh = Math.max(100, sr.height || 260);
          const aspect = sw / sh;

          const measureUnit = (sel, fallbackNx) => {
            const el = sanKhau.querySelector(sel);
            if (!el) return { nx: fallbackNx, ny: 0.48, h: sh * 0.60, feetNy: 0.80 };
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return { nx: fallbackNx, ny: 0.48, h: sh * 0.60, feetNy: 0.80 };
            return {
              nx: Math.max(0.08, Math.min(0.92, ((r.left + r.width * 0.5) - sr.left) / sw)),
              ny: Math.max(0.20, Math.min(0.78, ((r.top + r.height * 0.48) - sr.top) / sh)),
              h: r.height,
              feetNy: Math.max(0.62, Math.min(0.95, (r.bottom - sr.top) / sh)),
            };
          };

          const L = measureUnit('.san-nguoi.left .san-anh, .san-nguoi.left', 0.20);
          const R = measureUnit('.san-nguoi.right .san-anh, .san-nguoi.right', 0.80);

          // Tie camera vertical frustum directly to real character pixel height so skills are ALWAYS proportional to the fighters!
          const avgCharH = (L.h + R.h) * 0.5;
          const charRatio = Math.max(0.36, Math.min(0.85, avgCharH / sh));
          const visibleFullH = 3.05 / charRatio;
          const halfH = visibleFullH * 0.5;
          const dist = halfH / Math.tan(0.33); // exact match to M4.perspective fov = 0.66 rad!
          const halfW = halfH * aspect;
          const avgFeetNy = (L.feetNy + R.feetNy) * 0.5;
          const targetY = 0.04 + (avgFeetNy - 0.5) * visibleFullH;

          if (stage) stage.overlayCam = { dist, targetY };

          const toWorld = (pt) => [
            (pt.nx * 2.0 - 1.0) * halfW,
            targetY + (1.0 - pt.ny * 2.0) * halfH,
            0.0,
          ];
          const fromPt = casterSide === 'right' ? R : L;
          const toPt = isSelfTarget ? fromPt : (casterSide === 'right' ? L : R);
          return {
            fromPos: toWorld(fromPt),
            toPos: toWorld(toPt),
            focusXNorm: toPt.nx,
          };
        }

        function readCombatTimeScale(sanKhau) {
          try {
            const raw = getComputedStyle(sanKhau || document.documentElement).getPropertyValue('--combat-time-scale').trim();
            const v = parseFloat(raw);
            if (v > 0.1 && v < 4) return Math.max(0.65, Math.min(2.2, 1.0 / v));
          } catch (_) {}
          return 1.0;
        }

        function findActiveStageEl() {
          const all = document.querySelectorAll('.san-khau');
          for (let i = all.length - 1; i >= 0; i--) {
            if (!all[i].classList.contains('san-khau-mo')) return all[i];
          }
          return null;
        }

        function sync25DChars(sanKhau) {
          if (!on25D || !sanKhau) return;
          const imgs = sanKhau.querySelectorAll('.san-nguoi .san-anh img.chan-dung:not(.chan-dung-cu)');
          for (let i = 0; i < imgs.length; i++) {
            const im = imgs[i];
            const hint = `${im.dataset.tbdEnemyArt || ''} ${im.getAttribute('src') || ''}`;
            const kind = FLY_RE.test(hint) ? 'fly' : BEAST_RE.test(hint) ? 'beast' : 'calm';
            if (im.dataset.vk25d !== kind) im.dataset.vk25d = kind;
            if (!im.style.getPropertyValue('--vk25d-delay')) {
              im.style.setProperty('--vk25d-delay', `${(-i * 1.35).toFixed(2)}s`);
            }
          }
        }

        // Deduplicated Skill Cast Trigger (Synced to live .fx-cast banner + enriched by tt.on('afterSkill')!)
        const recentAfterSkills = [];
        const castElIds = new WeakMap();
        let nextCastElId = 1;
        let castAnimSeq = 0;
        let lastVisibleCastToken = '';
        let lastCastSig = '';
        let lastCastAt = 0;
        let lastTurnKey = '';

        function currentCombatTurnKey() {
          try {
            const tran = tt?.state?.()?.run?.tran;
            if (!tran) return '';
            const fxId = tran.fx?.id ?? '';
            const hiep = tran.hiep ?? '';
            return `${hiep}:${fxId}`;
          } catch (_) {
            return '';
          }
        }

        function isCastElVisible(el) {
          if (!el || !el.isConnected) return false;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.01) return false;
          const r = el.getBoundingClientRect();
          return r.width > 1 && r.height > 1;
        }

        function matchRecentAfterSkill(ten, casterSide) {
          const now = Date.now();
          for (let i = recentAfterSkills.length - 1; i >= 0; i--) {
            const e = recentAfterSkills[i];
            if (now - e.ts > 8000) { recentAfterSkills.splice(0, i + 1); break; }
            if (e.ten === ten && (!casterSide || e.casterSide === casterSide)) return e;
          }
          for (let i = recentAfterSkills.length - 1; i >= 0; i--) {
            if (recentAfterSkills[i].ten === ten) return recentAfterSkills[i];
          }
          return null;
        }

        const normSkillTxt = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

        // Lookup live ChieuTran / natal / fire metadata from tt.state().run.tran so Dị hỏa, Huyết tế & Bản mệnh always resolve!
        function enrichSkillFromCombat(info) {
          const out = {
            id: info.id || '',
            ten: String(info.ten || info.name || '').trim(),
            dang: info.dang || info.kind || '',
            pham_cap: info.pham_cap,
            he: Array.isArray(info.he) ? info.he : [],
            baseItemId: '',
            itemName: '',
            tags: [],
            specialKind: '',
          };
          const normName = normSkillTxt(out.ten);
          const normTrim = normSkillTxt(out.ten.replace(/^[^:·–\-]+[:·–\-]\s*/, '').replace(/\s*[·\-–(（\[].*$/, ''));
          try {
            const run = tt?.state?.()?.run;
            const tran = run?.tran;
            const nv = run?.nhanVat;
            const items = tt?.content?.items || {};
            const side = info.casterSide === 'right' ? 'right' : 'left';

            const leftUnits = [tran?.ta, ...(tran?.dongMinh || []), ...(tran?.familiars || [])].filter(Boolean);
            const rightUnits = [...(tran?.dich || []), ...(tran?.pvpFamiliars || [])].filter(Boolean);
            const orderedUnits = side === 'right' ? [...rightUnits, ...leftUnits] : [...leftUnits, ...rightUnits];

            let matchedSkill = null;
            let matchedUnit = null;
            for (let uIdx = 0; uIdx < orderedUnits.length && !matchedSkill; uIdx++) {
              const u = orderedUnits[uIdx];
              const list = Array.isArray(u?.chieu) ? u.chieu : [];
              for (let i = 0; i < list.length; i++) {
                const c = list[i];
                if (!c) continue;
                const cNorm = normSkillTxt(c.ten);
                if ((out.id && c.id === out.id) || (normName && cNorm === normName) || (normTrim && cNorm === normTrim)) {
                  matchedSkill = c;
                  matchedUnit = u;
                  break;
                }
              }
            }

            // Also check latest tran.fx.frames for dynamic skills (bloodRite / fireFusion / enemy natal)
            let fxSkill = null;
            const frames = tran?.fx?.frames;
            if (Array.isArray(frames)) {
              for (let i = frames.length - 1; i >= 0; i--) {
                const fs = frames[i]?.skill;
                if (!fs) continue;
                const fNorm = normSkillTxt(fs.ten);
                if ((out.id && fs.id === out.id) || (normName && fNorm === normName) || (normTrim && fNorm === normTrim)) {
                  fxSkill = fs;
                  break;
                }
              }
            }

            if (matchedSkill) {
              if (!out.id && matchedSkill.id) out.id = matchedSkill.id;
              if (!out.dang && matchedSkill.dang) out.dang = matchedSkill.dang;
              if (!out.he.length && Array.isArray(matchedSkill.he)) out.he = matchedSkill.he.slice();
              if (out.pham_cap == null && typeof matchedSkill.grade === 'number') out.pham_cap = matchedSkill.grade;
            }
            if (fxSkill) {
              if (!out.id && fxSkill.id) out.id = fxSkill.id;
              if (!out.dang && fxSkill.dang) out.dang = fxSkill.dang;
              if (!out.he.length && Array.isArray(fxSkill.he)) out.he = fxSkill.he.slice();
            }

            // Detect special skill families: Dị hỏa (fireFusion), Huyết tế pháp bảo (bloodYears/bloodRite), Bản mệnh (natal/foeNatal)
            const isFireFusion = Boolean(matchedSkill?.fireFusion)
              || /(dung hoa|dung diem|di hoa|hoa lien|liet nhat phan son)/.test(normName)
              || (side === 'left' && nv?.fire?.id && items[nv.fire.id]?.ten_dung_hoa && normSkillTxt(items[nv.fire.id].ten_dung_hoa) === normName);

            const isBloodSacrifice = Boolean(matchedSkill?.bloodYears > 0 || matchedSkill?.bloodRite || fxSkill?.bloodRite)
              || /\b(te huyet|huyet te)\b/.test(normName);

            const isNatal = Boolean(matchedSkill?.natal || matchedSkill?.foeNatal)
              || /\bban menh\b/.test(normName);

            if (isFireFusion) {
              out.specialKind = 'fire_fusion';
              if (side === 'left' && nv?.fire) {
                const fItem = items[nv.fire.id];
                const fGrade = Number(nv.fire.grade || fItem?.pham_cap || 6);
                if (out.pham_cap == null || fGrade > out.pham_cap) out.pham_cap = fGrade;
                if (!out.he.length) {
                  const fHes = [...(Array.isArray(fItem?.he) ? fItem.he : ['hoa']), nv.fire.extraHe].filter(Boolean);
                  out.he = fHes;
                }
                if (fItem?.ten) out.itemName = fItem.ten;
              }
              if (!out.he.length) out.he = ['hoa'];
              if (!out.dang) out.dang = 'cong';
            } else if (isBloodSacrifice || isNatal) {
              out.specialKind = isBloodSacrifice ? 'blood_sacrifice' : 'natal';
              // Pull underlying natal weapon metadata (player or enemy)
              let natalItemId = '';
              let natalGrade = 0;
              if (side === 'left' && nv?.natal) {
                natalItemId = nv.natal.item || '';
                natalGrade = Number(nv.natal.grade || nv.natal.base || 0);
              } else if (matchedUnit?.natal?.kind === 'item') {
                natalItemId = matchedUnit.natal.item || '';
                natalGrade = Number(matchedUnit.natal.grade || 0);
              }
              if (natalItemId) {
                const cleanBase = typeof tt?.itemBase === 'function' ? tt.itemBase(natalItemId) : natalItemId.replace(/~.*$/, '');
                out.baseItemId = cleanBase;
                const nItem = items[cleanBase] || items[natalItemId];
                if (nItem) {
                  if (nItem.ten) out.itemName = nItem.ten;
                  if (Array.isArray(nItem.tag)) out.tags = nItem.tag.slice();
                  if (!out.he.length && Array.isArray(nItem.he)) out.he = nItem.he.slice();
                  if (!natalGrade && typeof nItem.pham_cap === 'number') natalGrade = nItem.pham_cap;
                }
              }
              if (natalGrade > 0 && (out.pham_cap == null || natalGrade > out.pham_cap)) out.pham_cap = natalGrade;
            } else if (out.id) {
              // Standard item skill (including crafted/variant items with ~ suffix): pull real pham_cap & item tags from content
              const baseId = typeof tt?.itemBase === 'function' ? tt.itemBase(out.id) : out.id.replace(/~.*$/, '');
              const itemDef = items[baseId] || items[out.id];
              if (itemDef) {
                out.baseItemId = baseId;
                if (itemDef.ten) out.itemName = itemDef.ten;
                if (Array.isArray(itemDef.tag)) out.tags = itemDef.tag.slice();
                if (!out.he.length && Array.isArray(itemDef.he)) out.he = itemDef.he.slice();
                if (out.pham_cap == null && typeof itemDef.pham_cap === 'number') out.pham_cap = itemDef.pham_cap;
              }
            }
          } catch (_) {}
          return out;
        }

        function tryPlayGameSkill(info, sanKhau) {
          if (!info || (!onSkill3D && !onAudio)) return false;
          const name = String(info.ten || info.name || '').trim();
          if (!name) return false;

          const rich = enrichSkillFromCombat(info);
          const cleanName = name.replace(/\s*[·\-–(（\[].*$/, '').trim();
          const resolved = VK_SKILLS3D.resolveSkillForGame(rich)
            || (cleanName && cleanName !== name ? VK_SKILLS3D.resolveSkillForGame(Object.assign({}, rich, { ten: cleanName })) : null);
          if (!resolved || !resolved.skill) return false; // Strictly skip Phàm / Hoàng / Huyền skills!

          const now = Date.now();
          const turnKey = currentCombatTurnKey();
          const sig = `${resolved.skill.id}|${info.casterSide || 'left'}`;
          // Only dedupe duplicate DOM/event triggers within the same cast; never block a new turn or re-cast
          if (sig === lastCastSig && turnKey === lastTurnKey && now - lastCastAt < 220) return false;
          lastCastSig = sig;
          lastTurnKey = turnKey;
          lastCastAt = now;

          const sk = resolved.skill;
          const isSelfTarget = sk.dang === 'thu' || sk.dang === 'hoi_phuc'
            || info.dang === 'thu' || info.dang === 'hoi_phuc';
          const casterSide = info.casterSide === 'right' ? 'right' : 'left';

          // Always sync SFX enablement
          VK_SFX3D.setEnabled(!!onAudio);

          if (!onSkill3D) {
            // Audio-only fallback if user disabled 3D visuals but kept role-matched SFX ON
            if (onAudio) {
              const cfg = { name: sk.name, scope: sk.scope, arch: sk.arch, hePrimary: sk.he, strikeMode: sk.strikeMode, climaxMode: sk.climaxMode, grade: sk.grade, seed: 7, dang: sk.dang };
              VK_SFX3D.playBeat1Cast(cfg);
              setTimeout(() => VK_SFX3D.playBeat2Strike(cfg), 180);
              if (!isSelfTarget) setTimeout(() => VK_SFX3D.playPreImpactVacuum(cfg), Math.max(240, Math.round(sk.duration * sk.hitAt * 1000) - 190));
              setTimeout(() => VK_SFX3D.playBeat3Impact(cfg), Math.round(sk.duration * sk.hitAt * 1000));
            }
            return true;
          }

          if (!sanKhau) sanKhau = findActiveStageEl();
          if (!sanKhau) return false;
          const stage = ensureOverlayStage(sanKhau);
          if (!stage) return false;

          stage.opts.timeScale = readCombatTimeScale(sanKhau);
          const pts = computeStagePoints(sanKhau, stage, casterSide, isSelfTarget);

          sanKhau.classList.add('vk-hdg-3d-playing');
          if (playingClearTimer) clearTimeout(playingClearTimer);
          const clearMs = Math.round((sk.duration * 1000) / Math.max(0.5, stage.opts.timeScale)) + 160;
          playingClearTimer = setTimeout(() => {
            if (sanKhau && (!sharedStage || !sharedStage.activeSkill)) sanKhau.classList.remove('vk-hdg-3d-playing');
          }, clearMs);

          stage.playSkill(sk, {
            grade: resolved.grade || sk.grade,
            casterSide,
            isSelfTarget,
            fromPos: pts.fromPos,
            toPos: pts.toPos,
            focusXNorm: pts.focusXNorm,
            onComplete: () => {
              if (sanKhau && (!sharedStage || !sharedStage.activeSkill)) sanKhau.classList.remove('vk-hdg-3d-playing');
            },
          });
          return true;
        }

        function scanActiveCast(sanKhau) {
          if (!sanKhau) { lastVisibleCastToken = ''; return; }
          const castEl = sanKhau.querySelector('.fx-cast');
          if (!castEl || !isCastElVisible(castEl)) {
            // Banner cleared or hidden -> reset token so the next cast of the SAME skill always triggers
            lastVisibleCastToken = '';
            return;
          }
          const tenEl = castEl.querySelector('.fx-cast-ten');
          const ten = tenEl ? String(tenEl.textContent || '').trim() : '';
          if (!ten) { lastVisibleCastToken = ''; return; }

          let dang = '';
          if (castEl.classList.contains('dang-thu')) dang = 'thu';
          else if (castEl.classList.contains('dang-hoi_phuc')) dang = 'hoi_phuc';
          else if (castEl.classList.contains('dang-khong_che')) dang = 'khong_che';
          else if (castEl.classList.contains('dang-cong')) dang = 'cong';

          let casterSide = '';
          const actingR = sanKhau.querySelector('.san-nguoi.right.ra-tay');
          const actingL = sanKhau.querySelector('.san-nguoi.left.ra-tay');
          if (actingR && !actingL) casterSide = 'right';
          else if (actingL && !actingR) casterSide = 'left';

          if (!casterSide) {
            const turnR = document.querySelector('.luot-anh.side-dich.ra-tay');
            const turnL = document.querySelector('.luot-anh.side-ta.ra-tay');
            if (turnR && !turnL) casterSide = 'right';
            else if (turnL && !turnR) casterSide = 'left';
          }
          if (!casterSide && dang !== 'thu' && dang !== 'hoi_phuc') {
            if (sanKhau.querySelector('.san-nguoi.left.trung-don')) casterSide = 'right';
            else if (sanKhau.querySelector('.san-nguoi.right.trung-don')) casterSide = 'left';
          }

          const matched = matchRecentAfterSkill(ten, casterSide);
          const skillId = matched ? (matched.id || '') : '';
          if (!casterSide && matched?.casterSide) casterSide = matched.casterSide;
          if (!casterSide) {
            const flip = parseFloat(castEl.style.getPropertyValue('--fx-flip') || '1');
            casterSide = flip < 0 ? 'right' : 'left';
          }

          let elId = castElIds.get(castEl);
          if (!elId) { elId = nextCastElId++; castElIds.set(castEl, elId); }
          // Include turn/fx id, DOM node id, animation restart seq, skill name and side so reused nodes still re-trigger
          const token = `${currentCombatTurnKey()}|${elId}|${castAnimSeq}|${ten}|${casterSide}`;
          if (token === lastVisibleCastToken) return;
          lastVisibleCastToken = token;

          tryPlayGameSkill({ id: skillId, ten, dang, casterSide }, sanKhau);
        }

        let scanScheduled = false;
        function scheduleScan() {
          if (scanScheduled) return;
          scanScheduled = true;
          const run = () => {
            scanScheduled = false;
            const sanKhau = findActiveStageEl();
            if (!sanKhau) {
              lastVisibleCastToken = '';
              if (currentHost) detachOverlay();
              return;
            }
            sync25DChars(sanKhau);
            if (onSkill3D || onAudio) scanActiveCast(sanKhau);
          };
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
          else setTimeout(run, 16);
        }

        // Catch CSS banner animation restarts on reused .fx-cast DOM nodes
        document.addEventListener('animationstart', (ev) => {
          const t = ev.target;
          if (t && t.closest && t.closest('.fx-cast')) {
            castAnimSeq++;
            scheduleScan();
          }
        }, true);

        // Observe DOM cleanly for .san-khau & .fx-cast updates (including reused node class/style/text changes)
        if (typeof MutationObserver !== 'undefined' && document.body) {
          const obs = new MutationObserver((muts) => {
            for (let i = 0; i < muts.length; i++) {
              const m = muts[i];
              const rawT = m.target;
              const el = rawT && rawT.nodeType === 1 ? rawT : rawT?.parentElement;
              if (!el) continue;
              if (m.type === 'characterData') {
                if (el.closest && el.closest('.fx-cast')) { scheduleScan(); return; }
                continue;
              }
              if (m.type === 'attributes') {
                if (el.closest && (el.closest('.fx-cast') || el.classList?.contains('san-khau') || el.classList?.contains('san-nguoi'))) {
                  scheduleScan();
                  return;
                }
                continue;
              }
              if (el === document.body || (el.closest && el.closest('.san-khau'))) {
                scheduleScan();
                return;
              }
            }
            if (!currentHost && document.querySelector('.san-khau:not(.san-khau-mo)')) scheduleScan();
          });
          obs.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'style'],
            characterData: true,
          });
        }

        // Official game event hooks (afterSkill + combatEnd + state subscribe)
        if (typeof tt?.on === 'function') {
          try {
            tt.on('afterSkill', (ev) => {
              if (!ev || !ev.skill) return;
              const attMa = String(ev.attacker?.ma || '');
              const casterSide = attMa.startsWith('d') ? 'right' : 'left';
              const entry = {
                id: ev.skill.id || '',
                ten: ev.skill.ten || '',
                dang: ev.skill.kind || '',
                casterSide,
                ts: Date.now(),
              };
              recentAfterSkills.push(entry);
              if (recentAfterSkills.length > 16) recentAfterSkills.shift();
              scheduleScan();
              // Fallback when game has noCast (no visible .fx-cast banner)
              setTimeout(() => {
                const sanKhau = findActiveStageEl();
                if (!sanKhau) return;
                const ce = sanKhau.querySelector('.fx-cast');
                if (!isCastElVisible(ce) && lastCastAt < entry.ts - 40) {
                  tryPlayGameSkill(entry, sanKhau);
                }
              }, 70);
            });
            tt.on('combatEnd', () => {
              lastVisibleCastToken = '';
              recentAfterSkills.length = 0;
              setTimeout(() => { if (!findActiveStageEl()) detachOverlay(); }, 450);
            });
          } catch (_) {}
        }
        if (typeof tt?.subscribe === 'function') {
          try { tt.subscribe(scheduleScan); } catch (_) {}
        }
        scheduleScan();

        // === Nút bật / tắt âm thanh Skill 3D nhanh (nằm trong nút nổi "Mod", ghim ra màn hình được) ===
        if (mod && mod.ui && typeof mod.ui.addDock === 'function') {
          try {
            const dockAm = mod.ui.addDock({
              id: 'am_skill',
              title: 'Âm Skill',
              mount(el) {
                const kit = mod.ui.kit;
                const nhan = () => (onAudio ? 'Đang bật' : 'Đã tắt');
                const box = document.createElement('div');
                box.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:130px';
                const tt2 = document.createElement('span');
                tt2.style.cssText = 'font-size:12px';
                const nut = kit.button({
                  text: onAudio ? 'Tắt' : 'Bật', kind: 'flat', size: 'xs',
                  onClick: () => datAm(!onAudio),
                });
                const capNhat = () => {
                  tt2.textContent = nhan();
                  try { nut.update ? nut.update({ text: onAudio ? 'Tắt' : 'Bật' }) : (nut.textContent = onAudio ? 'Tắt' : 'Bật'); } catch (_) {}
                  try { dockAm.setValue(nhan()); } catch (_) {}
                };
                box.append(tt2, nut);
                el.append(box);
                capNhat();
                noiVeAm.add({ el: box, ve: capNhat });
              },
            });
            try { dockAm.setValue(onAudio ? 'Đang bật' : 'Đã tắt'); } catch (_) {}
          } catch (err) {
            console.warn('[van_kiep_hoa_do_giam:vfx3d] addDock âm:', err);
          }
        }

        // === IN-GAME MOD SETTINGS PANEL ("Kỹ Năng 3D & 2.5D") ===
        if (mod && mod.ui && typeof mod.ui.addPanel === 'function') {
          try {
            mod.ui.addPanel({
              id: 'skill_3d_va_25d',
              title: 'Skill 3D & Nhân Vật 2.5D',
              mount(el) {
                el.innerHTML = '';
                const wrap = document.createElement('div');
                wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;font-size:12px;line-height:1.45';

                const tacGia = document.createElement('div');
                tacGia.style.cssText = 'font-weight:600';
                tacGia.textContent = 'Hiệu ứng Skill 3D: Diệt Thiên Đạo · Tích hợp vào Họa Đồ Giám: Thái Bình Dương';
                wrap.appendChild(tacGia);

                const desc = document.createElement('div');
                desc.style.cssText = 'opacity:0.88';
                desc.textContent = '576 kỹ năng 3D Điện Ảnh (Địa phẩm → Nghịch Thiên) · 590 nhân vật 2.5D động nhẹ · Âm thanh phân vai (Công uy vũ · Thủ điềm tĩnh · Hồi/Buff nhẹ nhàng). Tối ưu tự động cho mọi máy PC & Mobile.';
                wrap.appendChild(desc);

                const addToggle = (label, getVal, setVal) => {
                  const row = document.createElement('label');
                  row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--vien-hud,#c8beaa);border-radius:7px;cursor:pointer';
                  const sp = document.createElement('span'); sp.textContent = label;
                  const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = getVal();
                  cb.onchange = () => setVal(cb.checked);
                  row.append(sp, cb);
                  wrap.appendChild(row);
                  return cb;
                };

                addToggle('Nhân vật 2.5D động nhẹ trong trận', () => on25D, (v) => {
                  on25D = v; ghiCongTac(mod, 'bat_nhan_vat_25d', v, true); applyBody25D(); scheduleScan();
                });
                addToggle('Hiệu ứng Skill 3D (Địa → Nghịch Thiên)', () => onSkill3D, (v) => {
                  onSkill3D = v; ghiCongTac(mod, 'bat_skill_3d', v, true); if (!v) detachOverlay(); else scheduleScan();
                });
                const oAm = addToggle('Âm thanh Skill 3D (Công / Thủ / Hồi)', () => onAudio, datAm);
                noiVeAm.add({ el: oAm, ve: () => { oAm.checked = onAudio; } });

                // Volume slider
                const volRow = document.createElement('div');
                volRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--vien-hud,#c8beaa);border-radius:7px';
                const volLbl = document.createElement('span');
                volLbl.textContent = `Âm lượng SFX (${Math.round(VK_SFX3D.volume * 100)}%)`;
                const volRange = document.createElement('input');
                volRange.type = 'range'; volRange.min = '0.1'; volRange.max = '1'; volRange.step = '0.05';
                volRange.value = String(VK_SFX3D.volume);
                volRange.style.cssText = 'width:110px;cursor:pointer';
                volRange.oninput = () => {
                  const nv = parseFloat(volRange.value);
                  VK_SFX3D.setVolume(nv);
                  volLbl.textContent = `Âm lượng SFX (${Math.round(nv * 100)}%)`;
                };
                volRow.append(volLbl, volRange);
                wrap.appendChild(volRow);

                // Performance mode selector (Auto / Eco for low-end / Max)
                const perfRow = document.createElement('div');
                perfRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--vien-hud,#c8beaa);border-radius:7px';
                const perfLbl = document.createElement('span'); perfLbl.textContent = 'Đồ họa & Hiệu năng';
                const perfSel = document.createElement('select');
                perfSel.style.cssText = 'font-size:11.5px;padding:3px 6px;border-radius:5px';
                [['auto', 'Tự động (PC & Mobile)'], ['eco', 'Tiết kiệm (Máy yếu)'], ['max', 'Tối đa (PC mạnh)']].forEach(([val, txt]) => {
                  const o = document.createElement('option'); o.value = val; o.textContent = txt;
                  if (val === perfMode) o.selected = true;
                  perfSel.appendChild(o);
                });
                perfSel.onchange = () => {
                  perfMode = perfSel.value;
                  try { localStorage.setItem(PERF_STORAGE_KEY, perfMode); } catch (_) {}
                  if (sharedStage) applyPerfMode(sharedStage);
                };
                perfRow.append(perfLbl, perfSel);
                wrap.appendChild(perfRow);

                el.appendChild(wrap);
              },
            });
          } catch (err) {
            console.warn('[van_kiep_hoa_do_giam:vfx3d] addPanel:', err);
          }
        }
      },
    });
  })();
  return _phanCon;
}
