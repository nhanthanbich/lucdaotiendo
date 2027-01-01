const MOD_ID = 'phan_quyet';
const BASE_ID = 'item.phan_quyet_cong_phap';
const FIRE_SEED_ID = 'item.phan_quyet_hoa_chung';
const TRONG_XICH_ID = 'item.phan_quyet_trong_xich';
const XICH_SUPPRESS_YEARS = 25;
const XICH_MASTER_YEARS = 60;

const XICH_STYLE_EFFECTS = {
  burn: { kind: 'burn', turns: 2, chance: 0.85, ratio: 0.25 },
  frost: { kind: 'frost', turns: 2, chance: 0.80, ratio: 0.20 },
  soul: { kind: 'soul', turns: 2, chance: 0.80, ratio: 0.22 },
  exorcise: { kind: 'exorcise', turns: 2, chance: 0.80, ratio: 0.22 },
  cleanse: { kind: 'cleanse', turns: 2, chance: 0.80, ratio: 0.20 },
  breach: { kind: 'breach', turns: 2, chance: 0.85, ratio: 0.25 },
};

const TIER_NAMES = [
  '',
  'Phàm phẩm',
  'Hoàng phẩm',
  'Huyền phẩm',
  'Địa phẩm',
  'Thiên phẩm',
  'Tiên phẩm',
  'Thần phẩm',
  'Nghịch Thiên phẩm',
];

const TIER_COLORS = [
  '',
  '#a89f91', // Phàm phẩm
  '#65a30d', // Hoàng phẩm
  '#4f7cac', // Huyền phẩm
  '#8b5cf6', // Địa phẩm
  '#d97706', // Thiên phẩm
  '#db2777', // Tiên phẩm
  '#dc2626', // Thần phẩm
  '#ff2a6d', // Nghịch Thiên
];

const ELEMENT_FLAME_COLORS = {
  hoa: '#ff4500',
  bang: '#38bdf8',
  loi: '#a855f7',
  moc: '#22c55e',
  thuy: '#0ea5e9',
  kim: '#facc15',
  tho: '#d97706',
  am: '#7e22ce',
  phong: '#2dd4bf',
  vo_sac: '#e2e8f0',
};

const ELEMENT_NAMES = {
  hoa: 'Hỏa',
  bang: 'Băng',
  loi: 'Lôi',
  moc: 'Mộc',
  thuy: 'Thủy',
  kim: 'Kim',
  tho: 'Thổ',
  am: 'Âm',
  phong: 'Phong',
  vo_sac: 'Vô sắc',
};

const FIRE_STYLE_NAMES = {
  burn: 'Thiêu cháy',
  soul: 'Đốt hồn',
  exorcise: 'Khắc tà',
  cleanse: 'Tịnh hóa',
  frost: 'Hàn diễm',
  breach: 'Phá cấm',
};

const EXTRA_PALETTE = ['#ff5722', '#00e5ff', '#d500f9', '#76ff03', '#ffea00', '#ff1744', '#1de9b6', '#f50057', '#651fff', '#ff9100', '#00b0ff', '#c6ff00'];

const TIER_FLAME_THEMES = {
  1: ['#f8fafc', '#cbd5e1', '#64748b'], // Phàm phẩm: Trắng bạc
  2: ['#ecfccb', '#4ade80', '#15803d'], // Hoàng phẩm: Xanh lục
  3: ['#e0f2fe', '#38bdf8', '#1d4ed8'], // Huyền phẩm: Xanh lam
  4: ['#f3e8ff', '#a855f7', '#581c87'], // Địa phẩm: Tím
  5: ['#fef08a', '#f59e0b', '#b45309'], // Thiên phẩm: Vàng cam
  6: ['#fce7f3', '#ec4899', '#9d174d'], // Tiên phẩm: Hồng sen
  7: ['#fee2e2', '#ef4444', '#991b1b'], // Thần phẩm: Đỏ thẫm
  8: ['#fef08a', '#38bdf8', '#a855f7', '#ec4899', '#22c55e', '#ff2a6d'], // Nghịch Thiên: Thất sắc Hỏa Liên
};

function getFlameColors(tt, data) {
  const tier = data?.tier ?? 1;
  const theme = TIER_FLAME_THEMES[tier] || TIER_FLAME_THEMES[1];
  if (tier < 8) return theme;
  // Bậc 8 Nghịch Thiên: kết hợp dải thất sắc với màu các dị hỏa đã dung hợp
  const absorbed = data?.absorbed ?? [];
  const mixed = [...theme];
  absorbed.forEach((fid, idx) => {
    const def = tt.content.items.get(fid);
    const he = def?.he?.[0];
    const col = (he && ELEMENT_FLAME_COLORS[he]) || EXTRA_PALETTE[idx % EXTRA_PALETTE.length];
    if (!mixed.includes(col)) mixed.push(col);
  });
  return mixed;
}

function buildAnimatedFlameSvgUrl(colors, tier = 1) {
  const coreCol = colors[0] || '#ffffff';
  const midCol = colors[1] || '#fb923c';
  const outerCol = colors[colors.length - 1] || '#ef4444';

  const stops = colors.map((c, i) => {
    const pct = colors.length === 1 ? 0 : Math.round((i / (colors.length - 1)) * 100);
    return `<stop offset="${pct}%" stop-color="${c}"/>`;
  }).join('');

  const sparks = Array.from({ length: Math.min(8, 3 + tier) }, (_, i) => {
    const c = colors[i % colors.length];
    const x = 30 + ((i * 11) % 68);
    const dur = (1.2 + (i % 3) * 0.4).toFixed(2);
    const begin = (i * 0.22).toFixed(2);
    return `<circle cx="${x}" cy="92" r="${1.5 + (i % 2) * 0.9}" fill="${c}">` +
      `<animate attributeName="cy" values="92;16" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0;1;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `</circle>`;
  }).join('');

  // Vòng pháp trận dưới chân ngọn lửa (mọi bậc đều có, bậc cao càng rực)
  const runeRing =
    `<g opacity="${(0.45 + tier * 0.06).toFixed(2)}">` +
    `<ellipse cx="64" cy="108" rx="${28 + tier * 2}" ry="${7 + tier * 0.4}" fill="none" stroke="${midCol}" stroke-width="1.6" stroke-dasharray="6 4">` +
    `<animate attributeName="stroke-dashoffset" values="0;40" dur="3s" repeatCount="indefinite"/>` +
    `</ellipse>` +
    `<ellipse cx="64" cy="108" rx="${20 + tier * 1.5}" ry="4.5" fill="${midCol}" opacity="0.25"/>` +
    `</g>`;

  // Vòng hào quang phía sau (như hình mẫu)
  const haloRing =
    `<circle cx="64" cy="64" r="46" fill="none" stroke="${midCol}" stroke-width="${tier >= 5 ? 1.8 : 1.1}" stroke-dasharray="${tier >= 7 ? '12 5 3 5' : '8 6'}" opacity="${(0.3 + tier * 0.06).toFixed(2)}">` +
    `<animateTransform attributeName="transform" type="rotate" from="0 64 64" to="360 64 64" dur="${Math.max(4, 11 - tier)}s" repeatCount="indefinite"/>` +
    `</circle>`;

  // Dải khí xoáy ngang quanh ngọn lửa từ bậc 2 trở lên
  const swirl = tier >= 2
    ? `<g opacity="${(0.45 + tier * 0.05).toFixed(2)}">` +
      `<path d="M22 86 Q64 106 106 82" fill="none" stroke="${coreCol}" stroke-width="2" stroke-linecap="round">` +
      `<animate attributeName="opacity" values="0.35;0.9;0.35" dur="2.1s" repeatCount="indefinite"/>` +
      `</path>` +
      `<path d="M28 74 Q64 94 100 72" fill="none" stroke="${midCol}" stroke-width="1.6" stroke-linecap="round">` +
      `<animate attributeName="opacity" values="0.85;0.3;0.85" dur="1.7s" repeatCount="indefinite"/>` +
      `</path>` +
      `</g>`
    : '';

  // Đài Hỏa Liên ở gốc cho bậc 8 (Nghịch Thiên)
  const lotusBase = tier >= 8
    ? `<g transform="translate(64,100)">` +
      `<animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.05 1.03;1 1" dur="2.2s" repeatCount="indefinite"/>` +
      `<path d="M0 6 C-12 -6,-26 -4,-30 6 C-20 12,-8 12,0 6 Z" fill="#f59e0b" opacity="0.9"/>` +
      `<path d="M0 6 C12 -6,26 -4,30 6 C20 12,8 12,0 6 Z" fill="#ec4899" opacity="0.9"/>` +
      `<path d="M0 4 C-8 -12,-18 -14,-20 -2 C-12 6,-4 8,0 4 Z" fill="#fef08a" opacity="0.95"/>` +
      `<path d="M0 4 C8 -12,18 -14,20 -2 C12 6,4 8,0 4 Z" fill="#38bdf8" opacity="0.95"/>` +
      `<path d="M0 4 C-5 -16,0 -22,0 -22 C0 -22,5 -16,0 4 Z" fill="#ffffff" opacity="0.95"/>` +
      `</g>`
    : '';

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">` +
    `<defs>` +
    `<linearGradient id="fg" x1="0%" y1="100%" x2="100%" y2="0%">${stops}` +
    `<animate attributeName="x1" values="0%;45%;0%" dur="2.8s" repeatCount="indefinite"/>` +
    `<animate attributeName="y2" values="0%;35%;0%" dur="2.2s" repeatCount="indefinite"/>` +
    `</linearGradient>` +
    `<radialGradient id="core" cx="50%" cy="68%" r="52%">` +
    `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>` +
    `<stop offset="40%" stop-color="${coreCol}" stop-opacity="0.9"/>` +
    `<stop offset="100%" stop-color="${outerCol}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    haloRing +
    runeRing +
    `<g transform-origin="64 102">` +
    `<animateTransform attributeName="transform" type="scale" values="1 1;1.05 0.96;0.96 1.05;1 1" dur="1.7s" repeatCount="indefinite"/>` +
    `<path d="M64 10 C50 30, 32 42, 34 66 C26 58, 24 72, 30 88 C36 102, 49 110, 64 110 C79 110, 92 102, 98 88 C104 72, 102 58, 94 66 C96 42, 78 30, 64 10 Z" fill="url(#fg)"/>` +
    `</g>` +
    `<g transform-origin="64 102">` +
    `<animateTransform attributeName="transform" type="skewX" values="-4;4;-2;3;-4" dur="1.3s" repeatCount="indefinite"/>` +
    `<path d="M64 28 C54 46, 42 62, 46 84 C48 98, 56 106, 64 106 C72 106, 80 98, 82 84 C86 62, 74 46, 64 28 Z" fill="url(#core)"/>` +
    `</g>` +
    lotusBase +
    swirl +
    sparks +
    `</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const TIER_STATS = {
  1: { toc_do: 0.10, phi: 1, gia: 15 },
  2: { toc_do: 0.20, phi: 1, gia: 60 },
  3: { toc_do: 0.35, phi: 2, gia: 180 },
  4: { toc_do: 0.55, phi: 5, gia: 540 },
  5: { toc_do: 0.80, phi: 9, gia: 1600 },
  6: { toc_do: 1.20, phi: 16, gia: 4800 },
  7: { toc_do: 1.80, phi: 27, gia: 14000 },
  8: { toc_do: 3.00, phi: 1, gia: 40000 },
};

function defaultTrongXich() {
  return {
    currentId: TRONG_XICH_ID,
    activeForm: 'cong', // 'cong' (HP >= 50%): Diễm Phân Phệ Lãng Xích | 'thu' (HP < 50%): Lục Hợp Du Thân Xích
    syncedTier: 1,
    syncedYears: 0,
    wornYears: 0,
    permCanCot: 0,
    permThanPhap: 0,
    permAcc: 0,
    stageNotified: 0,
  };
}

function defaultData() {
  return {
    absorbed: [],
    totalAbsorbed: 0,
    diaCount: 0,
    thienCount: 0,
    tienCount: 0,
    hasThan: false,
    lowCount: 0,
    tier: 1,
    currentId: BASE_ID,
    currentFireSeedId: FIRE_SEED_ID,
    primaryStyle: 'burn',
    extraHe: '',
    extraStyle: '',
    trongXich: defaultTrongXich(),
  };
}

function getTrongXichData(data) {
  return { ...defaultTrongXich(), ...(data?.trongXich ?? {}) };
}

function getNatalItemId(nv, tt) {
  if (!nv) return '';
  try {
    const out = tt?.core?.['character/natalOutput'];
    const fromOf = out?.natalItemOf?.(nv);
    if (typeof fromOf === 'string' && fromOf) return fromOf;
    if (fromOf && typeof fromOf === 'object') {
      const id = fromOf.id || fromOf.item || fromOf.itemId;
      if (typeof id === 'string' && id) return id;
    }
    const fromItem = out?.natalItem?.(nv);
    if (typeof fromItem === 'string' && fromItem) return fromItem;
    if (fromItem && typeof fromItem === 'object') {
      const id = fromItem.id || fromItem.item || fromItem.itemId;
      if (typeof id === 'string' && id) return id;
    }
  } catch { /* fallback below */ }
  const direct =
    nv.banMenh?.item || nv.banMenh?.id || nv.banMenh?.itemId ||
    nv.natal?.item || nv.natal?.id || nv.natal?.itemId ||
    (typeof nv.banMenh === 'string' ? nv.banMenh : '') ||
    (typeof nv.natal === 'string' ? nv.natal : '');
  return typeof direct === 'string' ? direct : '';
}

function isTrongXichNatal(nv, tt) {
  const natalId = getNatalItemId(nv, tt);
  return Boolean(natalId && safeItemBase(tt, natalId) === TRONG_XICH_ID);
}

function isTrongXichEquipped(nv, tt) {
  if (!nv) return false;
  for (const m of nv.kinhMach?.manh ?? []) {
    if (safeItemBase(tt, m?.item) === TRONG_XICH_ID) return true;
  }
  return false;
}

function isTrongXichActive(nv, tt) {
  return isTrongXichNatal(nv, tt) || isTrongXichEquipped(nv, tt);
}

function getPlayerHpRatio(nv) {
  if (!nv) return 1;
  const maxHp = Number(nv.khiHuyetToiDa ?? nv.maxHp ?? nv.hpMax ?? 0);
  const curHp = Number(nv.khiHuyet ?? nv.hp ?? maxHp);
  if (maxHp > 0 && Number.isFinite(curHp)) return curHp / maxHp;
  return 1;
}

function buildTrongXichVariantPatch(nv, tt, data, form) {
  const xs = computeTrongXichStats(nv, tt, data);
  const isThu = form === 'thu';
  const isNatal = isTrongXichNatal(nv, tt);
  // Luật game gốc: Bản mệnh mới chỉ nhận tối đa Tiên phẩm (6); sau khi đã là Bản Mệnh thì lên thẳng Thần (7) / Nghịch Thiên (8)
  const itemGrade = Math.max(2, Math.min(isNatal ? 8 : 6, xs.fireTier));
  const st = TIER_STATS[itemGrade] ?? TIER_STATS[2];
  const tierLabel = TIER_NAMES[xs.fireTier] || 'Hoàng phẩm';
  const titleBase = xs.fireTier >= 8 ? 'Huyền Trọng Xích · Nghịch Thiên' : `Huyền Trọng Xích [${tierLabel}]`;
  // Giữ phi/hoi/uy/effects trong patch chuẩn validator theo phẩm (y như buildVariantPatch của Phần Quyết);
  // sức mạnh thực tế (damageMult & phí % linh lực & hồi chiêu) được áp động trong modifier meridians
  return {
    ten: isThu ? `${titleBase} (Thủ)` : titleBase,
    pham_cap: itemGrade,
    gia: st.gia * 2,
    he: ['vo_sac'],
    chieu: isThu
      ? {
          ten: 'Lục Hợp Du Thân Xích',
          dang: 'thu',
          phi: st.phi,
          hoi: 0,
          uy: 0.95,
        }
      : {
          ten: 'Diễm Phân Phệ Lãng Xích',
          dang: 'cong',
          scope: 'all',
          phi: st.phi,
          hoi: 0,
          uy: 0.42,
          effects: [{ kind: 'burn', turns: 2, chance: 0.8, ratio: 0.25 }],
        },
  };
}

function syncTrongXichForm(nv, tt, h, data, targetForm) {
  const tx = getTrongXichData(data);
  const form = targetForm === 'thu' ? 'thu' : 'cong';
  const xs = computeTrongXichStats(nv, tt, data);
  const oldId = tx.currentId || TRONG_XICH_ID;
  const newId = h.addItemVariant(TRONG_XICH_ID, buildTrongXichVariantPatch(nv, tt, data, form));
  tx.currentId = newId;
  tx.activeForm = form;
  tx.syncedTier = xs.fireTier;
  tx.syncedYears = Math.floor(tx.wornYears || 0);
  data.trongXich = tx;
  replaceOwnedItemId(nv, tt, TRONG_XICH_ID, new Set([oldId, TRONG_XICH_ID]), newId);
  if (oldId && oldId !== TRONG_XICH_ID && oldId !== newId) {
    try { h.removeItemVariant(oldId); } catch { /* bỏ qua */ }
  }
  return newId;
}

function hasTrongXich(run, tt) {
  const nv = run?.nhanVat;
  if (!nv) return false;
  if (isTrongXichNatal(nv, tt)) return true;
  for (const id of Object.keys(nv.tuiDo ?? {})) {
    if ((nv.tuiDo[id] ?? 0) > 0 && safeItemBase(tt, id) === TRONG_XICH_ID) return true;
  }
  for (const m of nv.kinhMach?.manh ?? []) {
    if (safeItemBase(tt, m?.item) === TRONG_XICH_ID) return true;
  }
  return false;
}

function getXichEffectiveFireTier(nv, tt, data) {
  const pqTier = clampTier(data?.tier ?? 1);
  let fireTier = pqTier;
  if (nv?.fire?.refined && nv.fire.id) {
    const fDef = tt?.content?.items?.get(nv.fire.id);
    const fGrade = clampTier(nv.fire.grade ?? fDef?.pham_cap ?? 1);
    fireTier = Math.max(fireTier, fGrade);
  }
  return clampTier(fireTier);
}

function getXichActiveStyles(nv, tt, data) {
  let primary = data?.primaryStyle || 'burn';
  if (isRefinedOtherFire(nv, tt)) {
    const fDef = tt?.content?.items?.get(nv.fire.id);
    if (fDef?.kieu_di_hoa && XICH_STYLE_EFFECTS[fDef.kieu_di_hoa]) {
      primary = fDef.kieu_di_hoa;
    }
  }
  const styles = [XICH_STYLE_EFFECTS[primary] ? primary : 'burn'];
  if (data?.extraStyle && XICH_STYLE_EFFECTS[data.extraStyle] && data.extraStyle !== styles[0]) {
    styles.push(data.extraStyle);
  }
  return styles;
}

function buildXichEffects(nv, tt, data) {
  const fireTier = getXichEffectiveFireTier(nv, tt, data);
  const styles = getXichActiveStyles(nv, tt, data);
  return styles.map((st, idx) => {
    const base = XICH_STYLE_EFFECTS[st] || XICH_STYLE_EFFECTS.burn;
    return {
      kind: base.kind,
      turns: base.turns + (fireTier >= 6 ? 1 : 0),
      chance: Math.min(1, base.chance + 0.02 * (fireTier - 1) - idx * 0.1),
      ratio: +(base.ratio + 0.03 * (fireTier - 1)).toFixed(2),
    };
  });
}

function computeTrongXichStats(nv, tt, data) {
  const tx = getTrongXichData(data);
  const wornYears = Math.max(0, Number(tx.wornYears) || 0);
  const proficiency = Math.min(100, Math.round((wornYears / XICH_MASTER_YEARS) * 100));
  const realm = Math.max(1, Number(nv?.canhGioi ?? 1));
  const fireTier = getXichEffectiveFireTier(nv, tt, data);
  const realmScale = 1 + 0.15 * (realm - 1);
  const fireScale = 1 + 0.12 * (fireTier - 1);
  const totalScale = realmScale * fireScale;

  let phase = 'suppress';
  let phaseName = 'Áp Chế (Nặng nề)';
  let statDelta = 0;
  let cultSpeedBonus = 0;
  let hpBonus = 0;
  let guardBonus = 0;
  let masteryMult = 1;

  if (wornYears < XICH_SUPPRESS_YEARS) {
    const p = wornYears / XICH_SUPPRESS_YEARS; // 0 -> 1
    phase = 'suppress';
    phaseName = 'Áp Chế (Nặng nề)';
    statDelta = -Math.max(1, Math.round(14 * (1 - p) * (1 + 0.10 * (realm - 1))));
    cultSpeedBonus = +(0.15 * (1 - 0.3 * p)).toFixed(2);
    hpBonus = 0;
    guardBonus = 0;
    masteryMult = 0.75 + 0.25 * p;
  } else if (wornYears < XICH_MASTER_YEARS) {
    const p = (wornYears - XICH_SUPPRESS_YEARS) / (XICH_MASTER_YEARS - XICH_SUPPRESS_YEARS); // 0 -> 1
    phase = 'adapt';
    phaseName = 'Thích Nghi';
    statDelta = Math.round((4 + 18 * p) * totalScale);
    cultSpeedBonus = 0.08;
    hpBonus = Math.round((15 + 45 * p) * totalScale);
    guardBonus = Math.round((8 + 22 * p) * totalScale);
    masteryMult = 1.15 + 0.70 * p;
  } else {
    const extra = Math.min(12, Math.floor((wornYears - XICH_MASTER_YEARS) / 10));
    phase = 'master';
    phaseName = 'Thuần Thục · Nhân Xích Hợp Nhất';
    statDelta = Math.round((26 + extra) * totalScale);
    cultSpeedBonus = 0.12;
    hpBonus = Math.round((75 + extra * 5) * totalScale);
    guardBonus = Math.round((36 + extra * 3) * totalScale);
    masteryMult = 2.20 + extra * 0.05;
  }

  // Hệ số sát thương luôn cộng hưởng với Dị Hỏa (số loại + bậc + Nghịch Thiên) × Tu Vi × Căn cốt × Độ thuần thục
  const fireTypes = data?.absorbed?.length ?? 0;
  const firePowerScale = 1 + fireTypes * 0.28 + (fireTier - 1) * 0.45;
  const realmPowerScale = 1 + 0.25 * (realm - 1);
  const canCot = Math.max(10, Number(nv?.chiSo?.can_cot ?? 10));
  const bodyScale = 1 + Math.max(0, canCot - 10) * 0.015;
  const nghichThienMult = fireTier >= 8 ? 2.0 : 1.0;
  const damageMult = +(masteryMult * firePowerScale * realmPowerScale * bodyScale * nghichThienMult).toFixed(2);

  const permCap = realm * 8 + fireTier * 2;
  const styles = getXichActiveStyles(nv, tt, data);
  return {
    wornYears,
    proficiency,
    phase,
    phaseName,
    realm,
    fireTier,
    statDelta,
    cultSpeedBonus,
    hpBonus,
    guardBonus,
    damageMult,
    permCanCot: tx.permCanCot || 0,
    permThanPhap: tx.permThanPhap || 0,
    permCap,
    styles,
  };
}

function applyTrongXichYears(nv, tt, data, yearsDelta, ctx) {
  if (!nv || !(yearsDelta > 0)) return { gainedPerm: 0, milestone: 0 };
  const tx = getTrongXichData(data);
  const oldYears = tx.wornYears;
  tx.wornYears = +(oldYears + yearsDelta).toFixed(2);

  const st = computeTrongXichStats(nv, tt, { ...data, trongXich: tx });
  // Tích lũy chỉ số nền vĩnh viễn: 0.4 điểm mỗi năm đeo Bản Mệnh (có trần theo Tu Vi + Dị Hỏa)
  const rawGain = (tx.permAcc || 0) + yearsDelta * 0.4;
  const whole = Math.floor(rawGain);
  tx.permAcc = +(rawGain - whole).toFixed(4);

  let gainedPerm = 0;
  if (whole > 0) {
    nv.chiSo = nv.chiSo ?? {};
    const addCanCot = Math.max(0, Math.min(whole, st.permCap - (tx.permCanCot || 0)));
    const addThanPhap = Math.max(0, Math.min(whole, st.permCap - (tx.permThanPhap || 0)));
    if (addCanCot > 0) {
      nv.chiSo.can_cot = (nv.chiSo.can_cot ?? 10) + addCanCot;
      tx.permCanCot = (tx.permCanCot || 0) + addCanCot;
      gainedPerm += addCanCot;
    }
    if (addThanPhap > 0) {
      nv.chiSo.than_phap = (nv.chiSo.than_phap ?? 10) + addThanPhap;
      tx.permThanPhap = (tx.permThanPhap || 0) + addThanPhap;
      gainedPerm += addThanPhap;
    }
  }

  let milestone = 0;
  const logs = [];
  if (tx.wornYears >= XICH_MASTER_YEARS && (tx.stageNotified || 0) < 2) {
    tx.stageNotified = 2;
    milestone = 2;
    logs.push('[Huyền Trọng Xích] Đeo đủ 60 năm Bản Mệnh — đạt Thuần Thục 100% (Nhân Xích Hợp Nhất), sức mạnh và thân pháp bộc phát toàn lực!');
  } else if (tx.wornYears >= XICH_SUPPRESS_YEARS && (tx.stageNotified || 0) < 1) {
    tx.stageNotified = 1;
    milestone = 1;
    logs.push('[Huyền Trọng Xích] Đeo đủ 25 năm Bản Mệnh — thoát khỏi giai đoạn Áp Chế, bước vào Thích Nghi và bắt đầu tăng mạnh Căn cốt & Thân pháp!');
  }

  data.trongXich = tx;
  if (logs.length && ctx && tt?.core?.['kernel/effects']?.applyEffects) {
    tt.core['kernel/effects'].applyEffects(logs.map((log) => ({ log })), ctx);
  }
  return { gainedPerm, milestone, wornYears: tx.wornYears };
}

function safeItemBase(tt, id) {
  return typeof id === 'string' && id.length > 0 ? tt.itemBase(id) : '';
}

function isRealDiHoa(tt, id) {
  if (!id) return false;
  const base = safeItemBase(tt, id);
  if (base === FIRE_SEED_ID) return false;
  return tt.content.items.get(id)?.loai === 'di_hoa';
}

function isRefinedFireSeed(nv, tt) {
  return Boolean(nv?.fire?.refined && nv.fire.id && safeItemBase(tt, nv.fire.id) === FIRE_SEED_ID);
}

function isRefinedOtherFire(nv, tt) {
  if (!nv?.fire?.refined || !nv.fire.id) return false;
  if (safeItemBase(tt, nv.fire.id) === FIRE_SEED_ID) return false;
  return (nv.tuiDo?.[nv.fire.id] ?? 0) > 0;
}

function getUnlockedFireTraits(tt, data) {
  const styles = ['burn'];
  const elements = [];
  for (const fid of data?.absorbed ?? []) {
    const def = tt.content?.items?.get(fid);
    if (!def) continue;
    if (def.kieu_di_hoa && !styles.includes(def.kieu_di_hoa)) {
      styles.push(def.kieu_di_hoa);
    }
    for (const he of def.he ?? []) {
      if (he && he !== 'hoa' && he !== 'vo_sac' && !elements.includes(he)) {
        elements.push(he);
      }
    }
  }
  return { styles, elements };
}

function clampTier(t) {
  const n = Math.trunc(Number(t));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(8, n));
}

function getAllRealDiHoaIds(tt) {
  const ids = [];
  for (const [id, def] of tt.content?.items?.entries?.() ?? []) {
    if (def?.loai === 'di_hoa' && !id.includes('~') && safeItemBase(tt, id) !== FIRE_SEED_ID) {
      ids.push(id);
    }
  }
  return ids;
}

function getPlazaSlotCount(tt, data) {
  const gameCount = getAllRealDiHoaIds(tt).length;
  const absorbedCount = data?.absorbed?.length ?? 0;
  return Math.max(16, gameCount, absorbedCount);
}

function computeTier(data) {
  let tier = 1;
  // Hấp thu 1 dị hỏa đầu tiên kích hoạt công pháp lên bậc 2 (Hoàng phẩm)
  if (data.totalAbsorbed >= 1) tier += 1;
  // 2 dị hỏa Địa phẩm tăng 1 bậc
  tier += Math.floor((data.diaCount || 0) / 2);
  // 1 dị hỏa Thiên phẩm tăng 1 bậc
  tier += (data.thienCount || 0) * 1;
  // 1 dị hỏa Tiên phẩm tăng 2 bậc
  tier += (data.tienCount || 0) * 2;
  // Hấp thu dị hỏa Thần phẩm -> max cấp (bậc 7 - Thần phẩm)
  if (data.hasThan) tier = Math.max(tier, 7);
  tier = Math.min(7, tier);
  // Hấp thu đủ 12 loại dị hỏa -> đột phá Nghịch Thiên (bậc 8)
  if ((data.absorbed?.length ?? 0) >= 12) tier = 8;
  return clampTier(tier);
}

let lastMaxSpirit = 1;
let combatRound = 1;
let isReady = false;
let lastCombatResult = 'none';

function getLotusBreakdown(data, maxSpirit = lastMaxSpirit) {
  const tier = data?.tier ?? 1;
  const types = data?.absorbed?.length ?? 0;
  const spiritCost = Math.max(1, Math.round((maxSpirit || 1) * 0.6));
  const fireScale = 1 + types * 0.35 + (tier - 1) * 0.40;
  const spiritScale = 1 + spiritCost * 0.18;
  const realmBreak = tier >= 8 ? 2.2 : 1.0;
  const total = fireScale * spiritScale * realmBreak;
  return { spiritCost, fireScale, spiritScale, realmBreak, total };
}

function calcLotusMultiplier(data, maxSpirit = lastMaxSpirit) {
  return getLotusBreakdown(data, maxSpirit).total;
}

function hasPhanQuyet(run, tt) {
  if (!run?.nhanVat) return false;
  const nv = run.nhanVat;
  for (const id of Object.keys(nv.tuiDo ?? {})) {
    if ((nv.tuiDo[id] ?? 0) > 0 && safeItemBase(tt, id) === BASE_ID) return true;
  }
  for (const m of nv.kinhMach?.manh ?? []) {
    if (safeItemBase(tt, m?.item) === BASE_ID) return true;
  }
  return false;
}

function buildVariantPatch(data) {
  const tier = data.tier;
  const st = TIER_STATS[tier] ?? TIER_STATS[1];
  const count = data.absorbed.length;
  const tierLabel = TIER_NAMES[tier] || 'Phàm phẩm';
  return {
    ten: tier >= 8 ? 'Phần Quyết · Nghịch Thiên' : `Phần Quyết [${tierLabel}]`,
    pham_cap: tier,
    linh_luc: 0.1,
    gia: st.gia,
    chieu: {
      ten: 'Hủy Diệt Hỏa Liên',
      dang: 'cong',
      scope: 'all',
      phi: st.phi,
      hoi: 0,
      uy: 0.40,
      effects: [{ kind: 'burn', turns: 2, chance: 0.8, ratio: 0.25 }],
    },
    mo_ta:
      `Công pháp dung hợp dị hỏa (${tierLabel}, đã hấp thu ${count}/12 loại dị hỏa). ` +
      `Tăng ${Math.round(st.toc_do * 100)}% tốc độ tu luyện. ` +
      `Chiêu Hủy Diệt Hỏa Liên gây sát thương x${calcLotusMultiplier(data).toFixed(2)} lên toàn bộ kẻ địch.`,
  };
}

function buildFireSeedPatch(data) {
  const tier = data.tier;
  const st = TIER_STATS[tier] ?? TIER_STATS[1];
  const tierLabel = TIER_NAMES[tier] || 'Phàm phẩm';
  const styleKey = data.primaryStyle || 'burn';
  const styleName = FIRE_STYLE_NAMES[styleKey] || styleKey;
  const extraHeName = data.extraHe ? (ELEMENT_NAMES[data.extraHe] || data.extraHe) : '';
  const extraStyleName = data.extraStyle ? (FIRE_STYLE_NAMES[data.extraStyle] || data.extraStyle) : '';
  const extraParts = [];
  if (extraHeName) extraParts.push(`Hệ phụ: ${extraHeName}`);
  if (extraStyleName) extraParts.push(`Hiệu ứng phụ: ${extraStyleName}`);
  return {
    ten: tier >= 8 ? 'Phần Quyết · Nghịch Thiên Hỏa Chủng' : `Phần Quyết · Hỏa Chủng [${tierLabel}]`,
    pham_cap: tier,
    kieu_di_hoa: styleKey,
    di_hoa: 5 * tier,
    gia: st.gia,
    mo_ta:
      `Hỏa chủng của công pháp Phần Quyết (${tierLabel}, đã dung hợp ${data.absorbed.length}/12 dị hỏa). ` +
      `Cộng ${5 * tier} điểm luyện chế · Hiệu ứng chính: ${styleName}` +
      (extraParts.length ? ` · ${extraParts.join(' · ')}.` : '.') +
      (data.totalAbsorbed === 0
        ? ' Hãy hấp thu ít nhất 1 Dị Hỏa qua Phần Quyết trước khi Luyện hóa.'
        : ' Đã mở khóa Luyện hóa; sau khi luyện hóa, mọi lần hấp thu tiếp theo sẽ tự động nâng phẩm cấp.'),
  };
}

function replaceOwnedItemId(nv, tt, baseTarget, oldIds, newId) {
  const isTarget = (id) => typeof id === 'string' && (oldIds.has(id) || safeItemBase(tt, id) === baseTarget);

  for (const id of Object.keys(nv.tuiDo ?? {})) {
    if (isTarget(id) && id !== newId) {
      const qty = nv.tuiDo[id] ?? 0;
      if (qty > 0) {
        nv.tuiDo[newId] = (nv.tuiDo[newId] ?? 0) + qty;
      }
      delete nv.tuiDo[id];
    }
  }

  if (Array.isArray(nv.xepTui)) {
    let placed = false;
    for (let i = 0; i < nv.xepTui.length; i += 1) {
      const slotId = nv.xepTui[i];
      if (isTarget(slotId)) {
        if (!placed) {
          nv.xepTui[i] = newId;
          placed = true;
        } else {
          nv.xepTui[i] = null;
        }
      }
    }
  }

  const km = nv.kinhMach;
  if (km && (baseTarget === BASE_ID || baseTarget === TRONG_XICH_ID)) {
    for (const m of km.manh ?? []) {
      if (m && isTarget(m.item)) m.item = newId;
    }
    if (Array.isArray(km.daLinhNgo) && baseTarget === BASE_ID) {
      let replaced = false;
      km.daLinhNgo = km.daLinhNgo.map((id) => {
        if (isTarget(id)) {
          replaced = true;
          return newId;
        }
        return id;
      });
      if (!replaced) km.daLinhNgo.push(newId);
    }
    for (const recName of ['mastery', 'wornYears']) {
      const rec = km[recName];
      if (rec && typeof rec === 'object') {
        for (const id of Object.keys(rec)) {
          if (isTarget(id) && id !== newId) {
            rec[newId] = Math.max(rec[newId] ?? 0, rec[id]);
            delete rec[id];
          }
        }
      }
    }
    for (const lo of km.loadouts ?? []) {
      for (const m of lo?.pieces ?? []) {
        if (m && isTarget(m.item)) m.item = newId;
      }
    }
  }
  // Cập nhật tham chiếu Bản Mệnh nếu Huyền Trọng Xích đang là Pháp Bảo Bản Mệnh
  if (baseTarget === TRONG_XICH_ID) {
    for (const key of ['banMenh', 'natal']) {
      const bm = nv[key];
      if (bm && typeof bm === 'object') {
        if (isTarget(bm.item)) bm.item = newId;
        if (isTarget(bm.id)) bm.id = newId;
        if (isTarget(bm.itemId)) bm.itemId = newId;
      }
    }
  }
}

function syncRefinedFireState(nv, tt, data, newSeedId, options = {}) {
  const { convertFromOther = false, expGain = 0, applyTraits = false } = options;
  const fireCore = tt.core?.['character/fire'];
  let gainedFireTiers = 0;

  const hasSeedFire = Boolean(nv.fire && safeItemBase(tt, nv.fire.id) === FIRE_SEED_ID);
  if (!hasSeedFire && !convertFromOther) return { synced: false, gainedFireTiers: 0 };

  if (!nv.fire) {
    nv.fire = { id: newSeedId, refined: true, tier: 1, exp: 0 };
  }

  nv.fire.id = newSeedId;
  if (convertFromOther) nv.fire.refined = true;
  nv.fire.tier = Math.max(1, Number(nv.fire.tier) || 1);
  nv.fire.exp = Math.max(0, Number(nv.fire.exp) || 0);
  // Đồng bộ phẩm cấp theo bậc tiến hóa Phần Quyết để không bao giờ bị kẹt Phàm phẩm
  nv.fire.grade = Math.max(Number(nv.fire.grade) || 0, data.tier || 1);

  // Chỉ ghi đè extraHe/extraStyle nếu người chơi đã chủ động chọn trong Quảng Trường Dị Hỏa
  // (không xóa extraHe/extraStyle nếu họ nhận từ cơ chế Thôn phệ gốc của game)
  if (applyTraits) {
    if (data.extraHe) nv.fire.extraHe = data.extraHe;
    else delete nv.fire.extraHe;

    if (data.extraStyle && data.extraStyle !== (data.primaryStyle || 'burn')) {
      nv.fire.extraStyle = data.extraStyle;
    } else {
      delete nv.fire.extraStyle;
    }
  } else {
    if (data.extraHe) nv.fire.extraHe = data.extraHe;
    if (data.extraStyle && data.extraStyle !== (data.primaryStyle || 'burn')) {
      nv.fire.extraStyle = data.extraStyle;
    }
  }

  if (expGain > 0 && nv.fire.refined && fireCore?.addFireExp) {
    try {
      const seedDef = tt.content?.items?.get(newSeedId);
      const elems = fireCore.fireElementsOf && seedDef
        ? fireCore.fireElementsOf(seedDef, nv.fire)
        : (nv.fire.extraHe ? ['hoa', nv.fire.extraHe] : ['hoa']);
      const cap = fireCore.fireTierCap
        ? fireCore.fireTierCap(nv.fire.grade, elems.length)
        : Math.max(1, nv.fire.grade);
      gainedFireTiers = fireCore.addFireExp(nv.fire, expGain, cap) || 0;
    } catch { /* bỏ qua nếu engine thay đổi */ }
  }

  return { synced: true, gainedFireTiers };
}

function syncFireSeedSlot(nv, tt, h, data, options = {}) {
  const { forceEquip = false, convertFromOther = false, expGain = 0, applyTraits = false } = options;
  const oldSeedId = data.currentFireSeedId || FIRE_SEED_ID;
  const needVariant = data.tier > 1 || data.totalAbsorbed > 0 || (data.primaryStyle && data.primaryStyle !== 'burn');
  const newSeedId = needVariant
    ? h.addItemVariant(FIRE_SEED_ID, buildFireSeedPatch(data))
    : FIRE_SEED_ID;
  data.currentFireSeedId = newSeedId;

  // Xóa hỏa chủng cũ trong túi và đặt đúng 1 hỏa chủng mới
  for (const id of Object.keys(nv.tuiDo ?? {})) {
    if (safeItemBase(tt, id) === FIRE_SEED_ID && id !== newSeedId) delete nv.tuiDo[id];
  }
  nv.tuiDo[newSeedId] = 1;

  if (Array.isArray(nv.xepTui)) {
    let placed = false;
    for (let i = 0; i < nv.xepTui.length; i += 1) {
      const slotId = nv.xepTui[i];
      if (typeof slotId === 'string' && safeItemBase(tt, slotId) === FIRE_SEED_ID) {
        if (!placed) {
          nv.xepTui[i] = newSeedId;
          placed = true;
        } else {
          nv.xepTui[i] = null;
        }
      }
    }
  }

  nv.trangBi = nv.trangBi ?? {};
  const otherRefined = isRefinedOtherFire(nv, tt);
  const currentEquipped = nv.trangBi.di_hoa;
  const equippedIsSeed = Boolean(currentEquipped && safeItemBase(tt, currentEquipped) === FIRE_SEED_ID);

  // Tôn trọng Con đường 1 (Dị Hỏa thường đã luyện hóa): không tự ý ghi đè ô di_hoa nếu không chuyển hóa
  if (!otherRefined || convertFromOther) {
    if (convertFromOther || forceEquip || equippedIsSeed || !currentEquipped) {
      nv.trangBi.di_hoa = newSeedId;
    }
  }

  // Đồng bộ nv.fire (id, grade, refined, tier, exp, extraHe, extraStyle)
  const fireSync = syncRefinedFireState(nv, tt, data, newSeedId, { convertFromOther, expGain, applyTraits });

  if (oldSeedId && oldSeedId !== FIRE_SEED_ID && oldSeedId !== newSeedId) {
    try { h.removeItemVariant(oldSeedId); } catch { /* bỏ qua nếu còn ở nơi khác */ }
  }

  return { newSeedId, ...fireSync };
}

(window.tuTienMods ??= []).push({
  id: MOD_ID,
  boot(tt, mod) {
    const safeRun = () => (isReady ? tt.state().run : undefined);

    // Cộng tốc độ tu luyện & chỉnh chiêu Hủy Diệt Hỏa Liên: cần tối thiểu 60% linh lực tối đa, hồi 5 lượt
    const clampMeridian = (v) => {
      if (!v) return v;
      const bodyHp = Math.max(0, Number.isFinite(v.bodyHp) ? v.bodyHp : 0);
      const linhLuc = Math.max(0, Number.isFinite(v.linhLuc) ? v.linhLuc : 0);
      const linhLucToiDa = Math.max(0, Number.isFinite(v.linhLucToiDa) ? v.linhLucToiDa : 0);
      if (bodyHp === v.bodyHp && linhLuc === v.linhLuc && linhLucToiDa === v.linhLucToiDa) return v;
      return { ...v, bodyHp, linhLuc, linhLucToiDa };
    };

    // Điều chỉnh chỉ số Căn cốt (Sức mạnh) & Thân pháp (Tốc độ) khi đeo Huyền Trọng Xích (Kinh mạch hoặc Bản Mệnh)
    mod.modify('statFactor', ({ stat, value }) => {
      if (!isReady || (stat !== 'can_cot' && stat !== 'than_phap')) return value;
      const run = safeRun();
      const nv = run?.nhanVat;
      if (!isTrongXichActive(nv, tt)) return value;
      const data = run?.modData?.[MOD_ID] ?? defaultData();
      const xs = computeTrongXichStats(nv, tt, data);
      return value + xs.statDelta;
    });

    mod.modify('meridians', ({ owner, value }) => {
      const safeVal = clampMeridian(value);
      if (owner !== 'player' || !safeVal || !isReady) return safeVal;
      lastMaxSpirit = Math.max(1, safeVal.linhLucToiDa ?? 1);
      const run = safeRun();
      const nv = run?.nhanVat;
      const data = run?.modData?.[MOD_ID] ?? defaultData();

      let newChieu = safeVal.chieu ?? [];
      let extraTocDo = 0;
      let extraHp = 0;
      let extraGuard = 0;

      // 1) Phần Quyết công pháp
      const lotusSkill = newChieu.find((c) => safeItemBase(tt, c?.item) === BASE_ID);
      if (lotusSkill) {
        const itemDef = tt.content?.items?.get(lotusSkill.item);
        const tier = itemDef?.pham_cap ?? 1;
        extraTocDo += (TIER_STATS[tier] ?? TIER_STATS[1]).toc_do;
        const lotusCost = Math.max(1, Math.round(lastMaxSpirit * 0.6));
        newChieu = newChieu.map((c) => {
          if (safeItemBase(tt, c?.item) !== BASE_ID) return c;
          return {
            ...c,
            uy: (c.uy ?? 0.40) * 2.0,
            phi: lotusCost,
            hoi: 5,
          };
        });
      }

      // 2) Huyền Trọng Xích (1 cây duy nhất 2×4 ô: HP >= 50% Diễm Phân Phệ Lãng Xích | HP < 50% Lục Hợp Du Thân Xích)
      const hasXichSkill = newChieu.some((c) => safeItemBase(tt, c?.item) === TRONG_XICH_ID);
      const xichActive = hasXichSkill || isTrongXichActive(nv, tt);
      if (xichActive) {
        const xs = computeTrongXichStats(nv, tt, data);
        extraTocDo += xs.cultSpeedBonus;
        extraHp += xs.hpBonus;
        extraGuard += xs.guardBonus;
        // Linh lực hợp lý theo linh lực tối đa: Công tốn 30% (tối thiểu 2), Thủ tốn 20% (tối thiểu 1), hồi 2 lượt
        const xichAtkCost = Math.max(2, Math.round(lastMaxSpirit * 0.30));
        const xichDefCost = Math.max(1, Math.round(lastMaxSpirit * 0.20));
        const shieldUy = +(0.95 * (1 + 0.20 * (xs.fireTier - 1) + 0.15 * (xs.realm - 1)) * (xs.phase === 'master' ? 1.8 : xs.phase === 'adapt' ? 1.35 : 1.0)).toFixed(2);
        newChieu = newChieu.map((c) => {
          if (safeItemBase(tt, c?.item) !== TRONG_XICH_ID) return c;
          if (c.dang === 'thu' || c.ten === 'Lục Hợp Du Thân Xích') {
            return {
              ...c,
              uy: shieldUy,
              phi: xichDefCost,
              hoi: 2,
            };
          }
          return {
            ...c,
            uy: +(0.42 * xs.damageMult).toFixed(2),
            phi: xichAtkCost,
            hoi: 2,
          };
        });
      }

      if (!lotusSkill && !xichActive) return safeVal;
      return {
        ...safeVal,
        chieu: newChieu,
        biDong: {
          ...(safeVal.biDong ?? {}),
          toc_do: (safeVal.biDong?.toc_do ?? 0) + extraTocDo,
          khi_huyet: (safeVal.biDong?.khi_huyet ?? 0) + extraHp,
          ho_the: (safeVal.biDong?.ho_the ?? 0) + extraGuard,
        },
      };
    });

    // Cộng dame theo hướng Nghịch Thiên (nhân theo số linh lực & số dị hỏa; từ lượt 5+ bộc phát x1.8) + Huyền Trọng Xích
    mod.modify('damage', ({ attacker, skill, value, isPreview }) => {
      if (attacker?.ma !== 'ta' || !skill) return value;
      const run = safeRun();
      const nv = run?.nhanVat;
      const data = run?.modData?.[MOD_ID];
      if (skill.id && safeItemBase(tt, skill.id) === BASE_ID) {
        const turnMult = !isPreview && combatRound >= 5 ? 1.8 : 1.0;
        return value * calcLotusMultiplier(data, lastMaxSpirit) * turnMult;
      }
      const isXichSkill =
        (skill.id && safeItemBase(tt, skill.id) === TRONG_XICH_ID) ||
        (skill.item && safeItemBase(tt, skill.item) === TRONG_XICH_ID) ||
        skill.ten === 'Diễm Phân Phệ Lãng Xích';
      if (isXichSkill) {
        // Hệ số chính (damageMult) đã cộng trực tiếp vào uy trong meridians để khớp hiển thị;
        // nếu đang tế luyện làm Pháp Bảo Bản Mệnh thì thưởng thêm +25% uy lực thực chiến
        return isTrongXichNatal(nv, tt) ? value * 1.25 : value;
      }
      if ((data?.totalAbsorbed ?? 0) >= 1 && Array.isArray(skill.elements) && skill.elements.includes('hoa')) {
        return value * (1 + 0.05 * (data?.tier ?? 1));
      }
      return value;
    });

    // Tỉ lệ thiêu đốt 100% cho Hủy Diệt Hỏa Liên
    mod.modify('effectChance', ({ attacker, skill, effect, value }) => {
      if (attacker?.ma === 'ta' && skill?.id && safeItemBase(tt, skill.id) === BASE_ID && effect === 'burn') {
        return 1;
      }
      return value;
    });

    // Hiển thị thông tin tiến hóa & trạng thái Luyện hóa trên tooltip vật phẩm
    mod.modify('itemTooltip', ({ item, value }) => {
      const base = safeItemBase(tt, item);
      if (base === TRONG_XICH_ID) {
        const run = safeRun();
        const nv = run?.nhanVat;
        const data = run?.modData?.[MOD_ID] ?? defaultData();
        const xs = computeTrongXichStats(nv, tt, data);
        const isNatal = isTrongXichNatal(nv, tt);
        const isEquipped = isTrongXichEquipped(nv, tt);
        const styleText = xs.styles.map((s) => FIRE_STYLE_NAMES[s] || s).join(' + ');
        const sign = xs.statDelta >= 0 ? '+' : '';
        const statusLine = isNatal
          ? `⚔️ Trạng thái: Pháp Bảo Bản Mệnh (${xs.phaseName})`
          : isEquipped
            ? `⚔️ Trạng thái: Đang lắp Kinh Mạch (${xs.phaseName})`
            : '📦 Chưa trang bị (lắp lên Kinh Mạch hoặc tế luyện Pháp Bảo Bản Mệnh để kích hoạt)';
        const extra = [
          statusLine,
          `⏳ Độ thuần thục: ${xs.proficiency}% (${xs.wornYears}/${XICH_MASTER_YEARS} năm · mốc 25 năm thoát Áp Chế)`,
          `📊 Khi đeo: Căn cốt ${sign}${xs.statDelta} · Thân pháp ${sign}${xs.statDelta} · Tốc độ tu luyện +${Math.round(xs.cultSpeedBonus * 100)}%` +
            (xs.hpBonus > 0 ? ` · Khí huyết +${xs.hpBonus} · Hộ thể +${xs.guardBonus}` : ''),
          `🧬 Chỉ số nền vĩnh viễn đã rèn: +${xs.permCanCot} Căn cốt · +${xs.permThanPhap} Thân pháp (Trần theo Tu Vi: ${xs.permCap})`,
          `🔥 Cộng hưởng Dị Hỏa (${TIER_NAMES[xs.fireTier] || 'Phàm phẩm'}) & Tu Vi: Hệ Vô sắc · Hiệu ứng [${styleText}] · Công x${xs.damageMult.toFixed(2)}`,
          '🌀 2 Chiêu thức (2×4 ô): Diễm Phân Phệ Lãng Xích (Công · sóng kình toàn thể) & Lục Hợp Du Thân Xích (Thủ · quấn thân hộ thuẫn toàn diện)',
        ];
        return [...value, ...extra];
      }
      if (base !== BASE_ID && base !== FIRE_SEED_ID) return value;
      const run = safeRun();
      const nv = run?.nhanVat;
      const data = run?.modData?.[MOD_ID] ?? defaultData();
      const st = TIER_STATS[data.tier] ?? TIER_STATS[1];
      const tui = nv?.tuiDo ?? {};
      const hasFire = Object.keys(tui).some((id) => (tui[id] ?? 0) > 0 && isRealDiHoa(tt, id));
      const bd = getLotusBreakdown(data, lastMaxSpirit);
      const styleLabel = FIRE_STYLE_NAMES[data.primaryStyle || 'burn'] || 'Thiêu cháy';
      const extraHeLabel = data.extraHe ? (ELEMENT_NAMES[data.extraHe] || data.extraHe) : 'Chưa chọn';
      const extraStyleLabel = data.extraStyle ? (FIRE_STYLE_NAMES[data.extraStyle] || data.extraStyle) : 'Chưa chọn';
      let refineLine = '';
      if (data.totalAbsorbed === 0) {
        refineLine = '🔒 Luyện hóa Hỏa Chủng: Đang khóa (hãy hấp thu ít nhất 1 Dị Hỏa qua Phần Quyết trước)';
      } else if (isRefinedFireSeed(nv, tt)) {
        const fg = TIER_NAMES[nv.fire?.grade ?? data.tier] || TIER_NAMES[data.tier];
        refineLine = `🔥 Đã luyện hóa Hỏa Chủng (${fg} · Tầng ${nv.fire?.tier ?? 1}) — hấp thu thêm tự nâng phẩm cấp`;
      } else if (isRefinedOtherFire(nv, tt)) {
        const otherDef = tt.content?.items?.get(nv.fire.id);
        refineLine = `⚖️ Con đường 1 đang chạy (${otherDef?.ten || nv.fire.id}) — có thể chuyển hóa sang Phần Quyết trong Quảng Trường Dị Hỏa`;
      } else {
        refineLine = `✅ Đã mở khóa Luyện hóa Hỏa Chủng (${TIER_NAMES[data.tier] || 'Hoàng phẩm'})`;
      }
      const extra = [
        `Tốc độ tu luyện (khi lắp kinh mạch): +${Math.round(st.toc_do * 100)}%`,
        `Dị hỏa đã dung hợp: ${data.absorbed.length}/12 loại (Tổng ${data.totalAbsorbed} lần)`,
        `Hỏa Chủng: Hiệu ứng chính ${styleLabel} · Hệ phụ ${extraHeLabel} · Hiệu ứng phụ ${extraStyleLabel}`,
        refineLine,
        `Hủy Diệt Hỏa Liên: tốn 60% linh lực (${bd.spiritCost} linh lực) · hồi 5 lượt · tụ 5+ lượt x1.8`,
        `Chi tiết dame: Dị Hỏa x${bd.fireScale.toFixed(2)} × Linh Lực x${bd.spiritScale.toFixed(2)}${bd.realmBreak > 1 ? ` × Nghịch Thiên x${bd.realmBreak.toFixed(1)}` : ''} = x${bd.total.toFixed(1)}`,
      ];
      if (hasFire) {
        extra.push('🔥 Hấp thu dị hỏa: Có dị hỏa trong túi đồ!');
      }
      return [...value, ...extra];
    });

    // Đổi màu viền/quầng ô vật theo bậc Phần Quyết & Huyền Trọng Xích
    mod.modify('itemTile', ({ item, value }) => {
      try {
        const base = safeItemBase(tt, item);
        if (base !== BASE_ID && base !== FIRE_SEED_ID && base !== TRONG_XICH_ID) return value;
        const run = safeRun();
        const data = run?.modData?.[MOD_ID];
        const rawTier = base === TRONG_XICH_ID
          ? getXichEffectiveFireTier(run?.nhanVat, tt, data ?? defaultData())
          : (data?.tier ?? (isReady ? tt.content?.items?.get(item)?.pham_cap : 1) ?? 1);
        const tier = clampTier(rawTier);
        return { pham: tier, color: TIER_COLORS[tier] || undefined };
      } catch {
        return value;
      }
    });

    // Mỗi nhịp thời gian: nếu đang đeo Huyền Trọng Xích (Kinh mạch hoặc Bản Mệnh) thì tăng số năm thuần thục & tích lũy chỉ số vĩnh viễn
    mod.addTickHook((ctx, years, h) => {
      const nv = ctx?.run?.nhanVat;
      if (!nv || !(years > 0) || !isTrongXichActive(nv, tt)) return;
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      applyTrongXichYears(nv, tt, data, years, ctx);
      h.setData(data);
    });

    // Hàm bốc ngẫu nhiên Dị Hỏa theo cảnh giới, ưu tiên loại chưa hấp thu
    const rewardDiHoa = (ctx, h, sourceTitle) => {
      const nv = ctx.run.nhanVat;
      const realm = nv?.canhGioi ?? 1;
      const minGrade = realm >= 5 ? 4 : 3;
      const maxGrade = realm >= 5 ? 6 : realm >= 3 ? 5 : 4;

      const allFires = [];
      for (const [id, def] of tt.content.items.entries()) {
        if (def?.loai === 'di_hoa' && !id.includes('~') && id !== FIRE_SEED_ID) {
          allFires.push([id, def]);
        }
      }
      let pool = allFires.filter(([, def]) => {
        const g = def.pham_cap ?? 1;
        return g >= minGrade && g <= maxGrade;
      });
      if (pool.length === 0) {
        pool = allFires.filter(([, def]) => (def.pham_cap ?? 1) <= maxGrade);
      }
      if (pool.length === 0) pool = allFires;
      if (pool.length === 0) return;

      const absorbed = ctx.run.modData?.[MOD_ID]?.absorbed ?? [];
      const unabsorbed = pool.filter(([id]) => !absorbed.includes(id));
      const pickFrom = unabsorbed.length > 0 ? unabsorbed : pool;
      const idx = Math.floor(h.random() * pickFrom.length);
      const [pickedId, pickedDef] = pickFrom[idx];
      const gradeName = TIER_NAMES[pickedDef.pham_cap ?? 1] ?? '';

      tt.core['kernel/effects'].applyEffects(
        [
          { add_item: pickedId },
          { log: `[${sourceTitle}] Ngươi đoạt được dị hỏa: ${pickedDef.ten} (${gradeName})!` },
        ],
        ctx,
      );
    };

    mod.addEffect('phan_quyet_quay_muc', (vong, ctx, _eff, h) => {
      const round = Number(vong) || 1;
      const r = h.random();
      let rank = 'thuong';
      if (round <= 1) {
        rank = r < 0.65 ? 'thuong' : r < 0.95 ? 'tinh_anh' : 'boss';
      } else if (round === 2) {
        rank = r < 0.35 ? 'thuong' : r < 0.85 ? 'tinh_anh' : 'boss';
      } else if (round === 3) {
        rank = r < 0.15 ? 'thuong' : r < 0.70 ? 'tinh_anh' : 'boss';
      } else {
        rank = r < 0.10 ? 'thuong' : r < 0.50 ? 'tinh_anh' : 'boss';
      }
      if (ctx.run.active) {
        ctx.run.active.nodeFlags = ctx.run.active.nodeFlags ?? {};
        ctx.run.active.nodeFlags.phan_quyet_muc = rank;
      }
    });

    mod.addCondition('phan_quyet_la_muc', (expected, ctx) => {
      return ctx.run.active?.nodeFlags?.phan_quyet_muc === expected;
    });

    mod.addCondition('phan_quyet_da_co', (expected, ctx) => {
      return hasPhanQuyet(ctx.run, tt) === Boolean(expected);
    });

    mod.addCondition('phan_quyet_thang_tran', (expected, ctx) => {
      return Boolean(ctx.run.active?.nodeFlags?.won) === Boolean(expected);
    });

    mod.addEffect('phan_quyet_thuong_hoa_mach', (_val, ctx, _eff, h) => {
      if (!ctx.run.active?.nodeFlags?.won) {
        tt.core['kernel/effects'].applyEffects(
          [{ log: '[Địa Hỏa Bạo Động] Không thể trấn áp Hỏa Linh Cuồng Bạo, ngươi đành rút lui.' }],
          ctx,
        );
        return;
      }
      rewardDiHoa(ctx, h, 'Địa Hỏa Bạo Động');
      tt.core['kernel/effects'].applyEffects(
        [
          { cong_hien: 60 },
          { log: '[Địa Hỏa Bạo Động] Tông môn cảm kích công lao trấn áp hỏa mạch: +60 cống hiến, uy danh vang dội!' },
        ],
        ctx,
      );
    });

    mod.addEffect('phan_quyet_thuong_di_hoa', (_val, ctx, _eff, h) => {
      if (!ctx.run.active?.nodeFlags?.won) {
        tt.core['kernel/effects'].applyEffects(
          [{ log: '[Lôi Đài Tranh Hỏa] Thất bại trên lôi đài, ngươi không đoạt được Dị Hỏa.' }],
          ctx,
        );
        return;
      }
      rewardDiHoa(ctx, h, 'Lôi Đài Tranh Hỏa');
    });

    mod.addCondition('phan_quyet_dan_qua', (expected, ctx) => {
      return Boolean(ctx.run.active?.nodeFlags?.pq_dan_qua) === Boolean(expected);
    });

    mod.addEffect('phan_quyet_dau_dan_buoc', (arg, ctx, _eff, h) => {
      const nv = ctx.run.nhanVat;
      const ngoTinh = nv?.chiSo?.ngo_tinh ?? 10;
      const thanThuc = nv?.chiSo?.than_thuc ?? 10;
      const bacNghe = nv?.nghe?.luyen_dan?.bac ?? 0;
      const loId = nv?.trangBi?.luyen_dan;
      const phamLo = loId ? (tt.content.items.get(loId)?.pham_cap ?? 0) : 0;
      const pqTier = ctx.run.modData?.[MOD_ID]?.tier ?? 0;
      const flags = (ctx.run.active ??= {}).nodeFlags ??= {};

      const vong = Number(arg?.vong) || 1;
      if (vong === 1) {
        const hoa = arg?.hoa || 'trung';
        const hoaBonus = hoa === 'van' ? 0.20 : hoa === 'trung' ? 0.10 : -0.05;
        const scoreAdd = hoa === 'van' ? 1 : hoa === 'trung' ? 2 : 4;
        const chance = Math.min(0.95, Math.max(0.25, 0.50 + (ngoTinh + thanThuc) * 0.004 + hoaBonus));
        const ok = h.random() < chance;
        flags.pq_dan_qua = ok;
        flags.pq_dan_score = ok ? scoreAdd : 0;
        const tenHoa = hoa === 'van' ? 'Văn hỏa' : hoa === 'trung' ? 'Trung hỏa' : 'Vũ hỏa';
        tt.core['kernel/effects'].applyEffects(
          [{ log: `[Đấu Đan Đoạt Hỏa · Vòng 1] Dùng ${tenHoa} (${Math.round(chance * 100)}%): ${ok ? 'Thành công qua Sơ Khảo!' : 'Thất bại ở Sơ Khảo.'}` }],
          ctx,
        );
        return;
      }

      if (vong === 2) {
        const troLuc = arg?.tro_luc ? 0.18 : 0;
        const chance = Math.min(0.95, Math.max(0.25, 0.28 + bacNghe * 0.12 + phamLo * 0.06 + pqTier * 0.05 + troLuc));
        const ok = h.random() < chance;
        flags.pq_dan_qua = ok;
        if (ok) {
          flags.pq_dan_score = (Number(flags.pq_dan_score) || 0) + 2 + Math.floor(bacNghe / 2);
          tt.core['kernel/effects'].applyEffects(
            [
              { kinh_nghiem_nghe: { luyen_dan: 5 } },
              { log: `[Đấu Đan Đoạt Hỏa · Bán Kết] Ngưng đan thành công (${Math.round(chance * 100)}%), +5 kinh nghiệm Luyện Đan!` },
            ],
            ctx,
          );
        } else {
          tt.core['kernel/effects'].applyEffects(
            [{ log: `[Đấu Đan Đoạt Hỏa · Bán Kết] Thành phẩm kém một bậc (${Math.round(chance * 100)}%), dừng bước tại Bán Kết.` }],
            ctx,
          );
        }
        return;
      }

      // Vòng 3: Chung Kết
      const score = Number(flags.pq_dan_score) || 0;
      const chance = Math.min(
        0.92,
        Math.max(0.25, 0.30 + score * 0.05 + bacNghe * 0.08 + pqTier * 0.04 + (ngoTinh + thanThuc) * 0.003),
      );
      if (h.random() < chance) {
        tt.core['kernel/effects'].applyEffects([{ kinh_nghiem_nghe: { luyen_dan: 8 } }], ctx);
        rewardDiHoa(ctx, h, 'Đấu Đan Đoạt Hỏa');
      } else {
        tt.core['kernel/effects'].applyEffects(
          [{ log: `[Đấu Đan Đoạt Hỏa · Chung Kết] Kém đối thủ một phân hỏa hầu (${Math.round(chance * 100)}%), lỡ mất Dị Hỏa lần này.` }],
          ctx,
        );
      }
    });

    // Hành động nhận nhanh Phần Quyết (tôn trọng Con đường 1 nếu đang luyện hóa dị hỏa thường)
    mod.addAction('nhan_phan_quyet', (ctx, _args, h) => {
      if (hasPhanQuyet(ctx.run, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Ngươi đã sở hữu Phần Quyết rồi.');
      }
      const nv = ctx.run.nhanVat;
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      const targetId = data.currentId || BASE_ID;
      nv.tuiDo[targetId] = (nv.tuiDo[targetId] ?? 0) + 1;
      syncFireSeedSlot(nv, tt, h, data, { forceEquip: !isRefinedOtherFire(nv, tt) });
      h.setData(data);
      return 'khong_tick';
    });

    // Hành động trang bị / đồng bộ lại Hỏa Chủng vào ô Dị Hỏa (tự sửa lỗi nv.fire từ save cũ)
    mod.addAction('deo_hoa_chung', (ctx, _args, h) => {
      if (!hasPhanQuyet(ctx.run, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Chưa có Phần Quyết.');
      }
      const nv = ctx.run.nhanVat;
      if (isRefinedOtherFire(nv, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi(
          'Ngươi đang đi Con đường Dị Hỏa thường (đã luyện hóa lửa khác). Hãy Tán lửa trước hoặc bấm "Chuyển hóa sang Phần Quyết" trong Quảng Trường Dị Hỏa!',
        );
      }
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      syncFireSeedSlot(nv, tt, h, data, { forceEquip: true });
      h.setData(data);
      return 'khong_tick';
    });

    // Chuyển từ Con đường 1 (đang luyện hóa dị hỏa thường) sang Con đường 2 (Phần Quyết · Hỏa Chủng)
    mod.addAction('chuyen_hoa_phan_quyet', (ctx, _args, h) => {
      if (!hasPhanQuyet(ctx.run, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Cần có Phần Quyết để chuyển hóa.');
      }
      const nv = ctx.run.nhanVat;
      if (!isRefinedOtherFire(nv, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Hiện không có Dị Hỏa thường nào đang được luyện hóa.');
      }

      const activeId = nv.fire.id;
      const fireDef = tt.content.items.get(activeId);
      const baseFireId = safeItemBase(tt, activeId);
      const prev = h.data() ?? defaultData();
      const data = {
        ...defaultData(),
        ...prev,
        absorbed: [...(prev.absorbed ?? [])],
      };

      const oldTier = data.tier;
      let absorbedNow = false;
      const grade = fireDef?.pham_cap ?? tt.content.items.get(baseFireId)?.pham_cap ?? 1;

      if (baseFireId && !data.absorbed.includes(baseFireId) && isRealDiHoa(tt, activeId)) {
        nv.tuiDo[activeId] = Math.max(0, (nv.tuiDo[activeId] ?? 0) - 1);
        if (nv.tuiDo[activeId] <= 0) delete nv.tuiDo[activeId];

        data.absorbed.push(baseFireId);
        data.totalAbsorbed += 1;
        if (grade >= 7) data.hasThan = true;
        else if (grade === 6) data.tienCount += 1;
        else if (grade === 5) data.thienCount += 1;
        else if (grade === 4) data.diaCount += 1;
        else data.lowCount += 1;
        data.tier = computeTier(data);
        absorbedNow = true;
      }

      if (data.totalAbsorbed <= 0) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Hãy hấp thu ít nhất 1 Dị Hỏa vào Phần Quyết trước khi chuyển hóa!');
      }

      // Cập nhật công pháp Phần Quyết nếu bậc thay đổi
      if (absorbedNow) {
        const oldId = data.currentId || BASE_ID;
        const newId = h.addItemVariant(BASE_ID, buildVariantPatch(data));
        data.currentId = newId;
        replaceOwnedItemId(nv, tt, BASE_ID, new Set([oldId, BASE_ID]), newId);
        if (oldId && oldId !== BASE_ID && oldId !== newId) {
          try { h.removeItemVariant(oldId); } catch { /* bỏ qua */ }
        }
      }

      const expGain = absorbedNow ? grade * 20 : 0;
      const fireSync = syncFireSeedSlot(nv, tt, h, data, {
        forceEquip: true,
        convertFromOther: true,
        expGain,
      });

      h.setData(data);
      return {
        oldTier,
        newTier: data.tier,
        fireName: fireDef?.ten || activeId,
        absorbedNow,
        gainedFireTiers: fireSync.gainedFireTiers || 0,
      };
    });

    // Tùy chọn Hiệu ứng chính (kieu_di_hoa), Hệ phụ (extraHe) và Hiệu ứng phụ (extraStyle) từ các dị hỏa đã hấp thu
    mod.addAction('chon_thuoc_tinh_hoa', (ctx, args, h) => {
      if (!hasPhanQuyet(ctx.run, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Chưa sở hữu Phần Quyết.');
      }
      const nv = ctx.run.nhanVat;
      const prev = h.data() ?? defaultData();
      const data = {
        ...defaultData(),
        ...prev,
        absorbed: [...(prev.absorbed ?? [])],
      };

      const unlocked = getUnlockedFireTraits(tt, data);

      if (typeof args?.primaryStyle === 'string') {
        if (!unlocked.styles.includes(args.primaryStyle)) {
          throw new tt.core['kernel/context'].LoiNguoiChoi('Chưa hấp thu dị hỏa có hiệu ứng này.');
        }
        data.primaryStyle = args.primaryStyle;
        if (data.extraStyle === data.primaryStyle) data.extraStyle = '';
      }

      if (typeof args?.extraHe === 'string') {
        if (args.extraHe !== '' && !unlocked.elements.includes(args.extraHe)) {
          throw new tt.core['kernel/context'].LoiNguoiChoi('Chưa hấp thu dị hỏa mang hệ này.');
        }
        data.extraHe = args.extraHe;
      }

      if (typeof args?.extraStyle === 'string') {
        if (args.extraStyle !== '' && !unlocked.styles.includes(args.extraStyle)) {
          throw new tt.core['kernel/context'].LoiNguoiChoi('Chưa hấp thu dị hỏa có hiệu ứng này.');
        }
        data.extraStyle = args.extraStyle === data.primaryStyle ? '' : args.extraStyle;
      }

      syncFireSeedSlot(nv, tt, h, data, { forceEquip: false, applyTraits: true });
      h.setData(data);
      return 'khong_tick';
    });

    // Hành động dung hợp / hấp thu dị hỏa (Hỗ trợ 2 con đường + đồng bộ nv.fire + thưởng EXP nuôi lửa)
    mod.addAction('dung_hop', (ctx, args, h) => {
      const fireId = args?.fireId;
      if (!fireId) throw new tt.core['kernel/context'].LoiNguoiChoi('Chưa chọn dị hỏa.');

      const nv = ctx.run.nhanVat;
      if (!hasPhanQuyet(ctx.run, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Cần có Phần Quyết trong túi hoặc kinh mạch để dung hợp.');
      }
      if ((nv.tuiDo?.[fireId] ?? 0) <= 0) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Không tìm thấy dị hỏa này trong túi đồ.');
      }
      if (!isRealDiHoa(tt, fireId)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Vật phẩm này không phải dị hỏa có thể hấp thu.');
      }

      const fireDef = tt.content.items.get(fireId);

      // Mỗi loại dị hỏa chỉ được hấp thu 1 lần
      const prev = h.data() ?? defaultData();
      const data = {
        ...defaultData(),
        ...prev,
        absorbed: [...(prev.absorbed ?? [])],
      };

      const baseFireId = safeItemBase(tt, fireId);
      if (!baseFireId || data.absorbed.includes(baseFireId)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Loại dị hỏa này đã được hấp thu rồi!');
      }

      const wasActiveRefinedFire = Boolean(
        nv.fire?.refined && nv.fire.id === fireId && (nv.tuiDo[fireId] ?? 0) <= 1,
      );
      const oldTotal = data.totalAbsorbed;

      // Tiêu hao 1 viên dị hỏa
      nv.tuiDo[fireId] -= 1;
      if (nv.tuiDo[fireId] <= 0) delete nv.tuiDo[fireId];

      data.absorbed.push(baseFireId);
      const isNewType = true;

      data.totalAbsorbed += 1;
      const grade = fireDef?.pham_cap ?? tt.content.items.get(baseFireId)?.pham_cap ?? 1;
      if (grade >= 7) data.hasThan = true;
      else if (grade === 6) data.tienCount += 1;
      else if (grade === 5) data.thienCount += 1;
      else if (grade === 4) data.diaCount += 1;
      else data.lowCount += 1;

      const oldTier = data.tier;
      data.tier = computeTier(data);

      // Tạo biến thể mới cho công pháp Phần Quyết
      const oldId = data.currentId || BASE_ID;
      const newId = h.addItemVariant(BASE_ID, buildVariantPatch(data));
      data.currentId = newId;
      replaceOwnedItemId(nv, tt, BASE_ID, new Set([oldId, BASE_ID]), newId);

      if (oldId && oldId !== BASE_ID && oldId !== newId) {
        try { h.removeItemVariant(oldId); } catch { /* bỏ qua nếu còn ở nơi khác */ }
      }

      // Đồng bộ Hỏa Chủng ở túi đồ, ô Dị Hỏa và nv.fire (nếu đang luyện hóa Hỏa Chủng hoặc vừa nuốt ngọn lửa đang luyện)
      const expGain = grade * 20;
      const fireSync = syncFireSeedSlot(nv, tt, h, data, {
        forceEquip: !isRefinedOtherFire(nv, tt) || wasActiveRefinedFire,
        convertFromOther: wasActiveRefinedFire,
        expGain,
      });

      h.setData(data);
      return {
        oldTier,
        newTier: data.tier,
        fireName: fireDef.ten,
        isNewType,
        convertedFromOther: wasActiveRefinedFire,
        unlockedRefine: oldTotal === 0 && data.totalAbsorbed >= 1 && !fireSync.synced,
        expGain: fireSync.synced ? expGain : 0,
        gainedFireTiers: fireSync.gainedFireTiers || 0,
      };
    });

    // [Test] Nhận đủ mọi loại dị hỏa có trong game vào túi đồ
    mod.addAction('test_nhan_di_hoa', (ctx, _args, h) => {
      const nv = ctx.run.nhanVat;
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      if (!hasPhanQuyet(ctx.run, tt)) {
        const targetId = data.currentId || BASE_ID;
        nv.tuiDo[targetId] = (nv.tuiDo[targetId] ?? 0) + 1;
        syncFireSeedSlot(nv, tt, h, data, { forceEquip: !isRefinedOtherFire(nv, tt) });
      }

      let count = 0;
      for (const [id, def] of tt.content.items.entries()) {
        if (def?.loai === 'di_hoa' && !id.includes('~') && id !== FIRE_SEED_ID) {
          nv.tuiDo[id] = (nv.tuiDo[id] ?? 0) + 2;
          count += 1;
        }
      }
      h.setData(data);
      return { count };
    });

    // [Test] Đột phá nhanh lên bậc 8 Nghịch Thiên
    mod.addAction('test_max_nghich_thien', (ctx, _args, h) => {
      const nv = ctx.run.nhanVat;
      const prev = h.data() ?? defaultData();
      const data = {
        ...defaultData(),
        ...prev,
        absorbed: [...(prev.absorbed ?? [])],
      };

      if (!hasPhanQuyet(ctx.run, tt)) {
        const targetId = data.currentId || BASE_ID;
        nv.tuiDo[targetId] = (nv.tuiDo[targetId] ?? 0) + 1;
      }

      for (const [id, def] of tt.content.items.entries()) {
        if (def?.loai === 'di_hoa' && !id.includes('~') && id !== FIRE_SEED_ID) {
          if (!data.absorbed.includes(id)) data.absorbed.push(id);
        }
      }
      while (data.absorbed.length < 12) {
        data.absorbed.push(`test_di_hoa_${data.absorbed.length + 1}`);
      }
      data.totalAbsorbed = Math.max(data.totalAbsorbed, data.absorbed.length);
      data.hasThan = true;
      data.tier = 8;

      const oldId = data.currentId || BASE_ID;
      const newId = h.addItemVariant(BASE_ID, buildVariantPatch(data));
      data.currentId = newId;
      replaceOwnedItemId(nv, tt, BASE_ID, new Set([oldId, BASE_ID]), newId);
      if (oldId && oldId !== BASE_ID && oldId !== newId) {
        try { h.removeItemVariant(oldId); } catch { /* bỏ qua */ }
      }
      syncFireSeedSlot(nv, tt, h, data, { forceEquip: !isRefinedOtherFire(nv, tt) });
      if (hasTrongXich(ctx.run, tt)) {
        syncTrongXichForm(nv, tt, h, data, getPlayerHpRatio(nv) < 0.5 ? 'thu' : 'cong');
      }
      h.setData(data);
      return 'khong_tick';
    });

    // Nhận nhanh Huyền Trọng Xích (2×4 ô, tự đổi Diễm Phân / Lục Hợp theo mốc 50% máu)
    mod.addAction('nhan_trong_xich', (ctx, _args, h) => {
      if (hasTrongXich(ctx.run, tt)) {
        throw new tt.core['kernel/context'].LoiNguoiChoi('Ngươi đã sở hữu Huyền Trọng Xích rồi.');
      }
      const nv = ctx.run.nhanVat;
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      const tx = getTrongXichData(data);
      const targetId = tx.currentId || TRONG_XICH_ID;
      nv.tuiDo[targetId] = (nv.tuiDo[targetId] ?? 0) + 1;
      data.trongXich = tx;
      syncTrongXichForm(nv, tt, h, data, getPlayerHpRatio(nv) < 0.5 ? 'thu' : 'cong');
      h.setData(data);
      return 'khong_tick';
    });

    // Tự đồng bộ chiêu & phẩm cấp Huyền Trọng Xích theo Dị Hỏa, Tu Vi, Thuần Thục và mốc 50% máu
    mod.addAction('sync_xich_hp', (ctx, args, h) => {
      const nv = ctx.run.nhanVat;
      if (!hasTrongXich(ctx.run, tt)) return 'khong_tick';
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      const form = args?.form === 'thu' || args?.form === 'cong'
        ? args.form
        : (getPlayerHpRatio(nv) < 0.5 ? 'thu' : 'cong');
      syncTrongXichForm(nv, tt, h, data, form);
      h.setData(data);
      return 'khong_tick';
    });

    // [Test] Cộng nhanh +15 năm thuần thục Huyền Trọng Xích (kèm tích lũy chỉ số vĩnh viễn)
    mod.addAction('test_xich_them_nam', (ctx, args, h) => {
      const nv = ctx.run.nhanVat;
      const data = { ...defaultData(), ...(h.data() ?? {}) };
      if (!hasTrongXich(ctx.run, tt)) {
        const tx = getTrongXichData(data);
        nv.tuiDo[tx.currentId || TRONG_XICH_ID] = (nv.tuiDo[tx.currentId || TRONG_XICH_ID] ?? 0) + 1;
      }
      const addYears = Math.max(1, Number(args?.years) || 15);
      applyTrongXichYears(nv, tt, data, addYears, ctx);
      syncTrongXichForm(nv, tt, h, data, getPlayerHpRatio(nv) < 0.5 ? 'thu' : 'cong');
      h.setData(data);
      return 'khong_tick';
    });
  },

  ready(tt, mod) {
    isReady = true;
    tt.on('combatStart', () => {
      combatRound = 1;
      lastCombatResult = 'none';
    });
    tt.on('combatEnd', (e) => {
      lastCombatResult = e?.result || 'lose';
    });
    tt.on('afterSkill', (e) => {
      if (typeof e?.round === 'number') combatRound = e.round;
    });
    const getData = () => {
      const merged = { ...defaultData(), ...(tt.state().run?.modData?.[MOD_ID] ?? {}) };
      merged.tier = clampTier(merged.tier);
      return merged;
    };

    // Chân dung cho Boss Hỏa Linh Cuồng Bạo (cảnh giới 1-5)
    const bossImgUrl = mod.assetUrl('img/dich/phan_quyet_hoa_ma.png');
    for (let r = 1; r <= 5; r += 1) {
      tt.assets.set('enemy', `enemy.phan_quyet_hoa_ma_${r}`, bossImgUrl);
    }

    let lastFlameSig = '';
    const flameDataUrlCache = {};
    let lastXichSig = '';
    const xichDataUrlCache = {};
    const buildCroppedAnimatedSvg = (pngDataUrl, tier) => {
      const col = TIER_COLORS[tier] || '#fb923c';
      const sparks = Array.from({ length: 5 }, (_, i) => {
        const x = 24 + i * 20;
        const dur = (1.3 + (i % 3) * 0.4).toFixed(2);
        const begin = (i * 0.25).toFixed(2);
        return `<circle cx="${x}" cy="108" r="1.8" fill="${col}">` +
          `<animate attributeName="cy" values="108;16" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;0.95;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
          `</circle>`;
      }).join('');
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">` +
        `<circle cx="64" cy="64" r="56" fill="none" stroke="${col}" stroke-width="1.6" stroke-dasharray="10 6" opacity="0.55">` +
        `<animateTransform attributeName="transform" type="rotate" from="0 64 64" to="360 64 64" dur="${Math.max(5, 12 - tier)}s" repeatCount="indefinite"/>` +
        `</circle>` +
        `<g transform-origin="64 80">` +
        `<animateTransform attributeName="transform" type="scale" values="1 1;1.04 0.97;0.98 1.03;1 1" dur="1.9s" repeatCount="indefinite"/>` +
        `<image href="${pngDataUrl}" x="4" y="4" width="120" height="120" preserveAspectRatio="xMidYMid meet"/>` +
        `</g>` +
        sparks +
        `</svg>`;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    };

    const applyFlameUrl = (d, url) => {
      tt.assets.set('item', FIRE_SEED_ID, url);
      if (d.currentFireSeedId && d.currentFireSeedId !== FIRE_SEED_ID) {
        tt.assets.set('item', d.currentFireSeedId, url);
      }
    };

    const updateFlameAsset = () => {
      const d = getData();
      const tier = Math.max(1, Math.min(8, d.tier || 1));
      const sig = `${tier}|${d.currentFireSeedId}`;
      if (sig === lastFlameSig) return;
      lastFlameSig = sig;

      const fileUrl = mod.assetUrl(`img/vat/phan_quyet_lua_${tier}.png`);
      if (flameDataUrlCache[tier]) {
        applyFlameUrl(d, buildCroppedAnimatedSvg(flameDataUrlCache[tier], tier));
        return;
      }

      // Đặt ảnh cắt tĩnh ngay lập tức, sau đó nâng lên bản SVG có animation khi nạp xong base64
      applyFlameUrl(d, fileUrl);
      fetch(fileUrl)
        .then((r) => (r.ok ? r.blob() : null))
        .then((blob) => {
          if (!blob) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              flameDataUrlCache[tier] = reader.result;
              if (getData().tier === tier) {
                applyFlameUrl(getData(), buildCroppedAnimatedSvg(reader.result, tier));
              }
            }
          };
          reader.readAsDataURL(blob);
        })
        .catch(() => { /* giữ nguyên ảnh tĩnh fileUrl */ });
    };
    const buildXichAnimatedSvg = (pngDataUrl, tier) => {
      const col = TIER_COLORS[tier] || '#fb923c';
      const sparks = Array.from({ length: 6 }, (_, i) => {
        const x = 22 + i * 16;
        const dur = (1.3 + (i % 3) * 0.4).toFixed(2);
        const begin = (i * 0.22).toFixed(2);
        return `<circle cx="${x}" cy="236" r="2.2" fill="${col}">` +
          `<animate attributeName="cy" values="236;20" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;0.95;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
          `</circle>`;
      }).join('');
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 256">` +
        `<g transform-origin="64 128">` +
        `<animateTransform attributeName="transform" type="scale" values="1 1;1.02 0.99;0.99 1.02;1 1" dur="2.2s" repeatCount="indefinite"/>` +
        `<image href="${pngDataUrl}" x="0" y="0" width="128" height="256" preserveAspectRatio="xMidYMid meet"/>` +
        `</g>` +
        sparks +
        `</svg>`;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    };

    const updateXichAsset = () => {
      const nv = tt.state().run?.nhanVat;
      const d = getData();
      const tier = getXichEffectiveFireTier(nv, tt, d);
      const tx = getTrongXichData(d);
      const sig = `xich|${tier}|${tx.currentId}`;
      if (sig === lastXichSig) return;
      lastXichSig = sig;

      const applyXichUrl = (url) => {
        tt.assets.set('item', TRONG_XICH_ID, url);
        const curId = getTrongXichData(getData()).currentId;
        if (curId && curId !== TRONG_XICH_ID) {
          tt.assets.set('item', curId, url);
        }
      };

      const fileUrl = mod.assetUrl(`img/vat/phan_quyet_xich_${tier}.png`);
      if (xichDataUrlCache[tier]) {
        applyXichUrl(buildXichAnimatedSvg(xichDataUrlCache[tier], tier));
        return;
      }

      applyXichUrl(fileUrl);
      fetch(fileUrl)
        .then((r) => (r.ok ? r.blob() : null))
        .then((blob) => {
          if (!blob) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              xichDataUrlCache[tier] = reader.result;
              const curTier = getXichEffectiveFireTier(tt.state().run?.nhanVat, tt, getData());
              if (curTier === tier) {
                applyXichUrl(buildXichAnimatedSvg(reader.result, tier));
              }
            }
          };
          reader.readAsDataURL(blob);
        })
        .catch(() => { /* giữ nguyên ảnh tĩnh fileUrl */ });
    };
    updateFlameAsset();
    updateXichAsset();

    const formatAbsorbToast = (res, fallbackName) => {
      const name = res?.fireName || fallbackName || 'dị hỏa';
      const parts = [];
      if (res && res.newTier > res.oldTier) {
        parts.push(`Phần Quyết tiến hóa lên ${TIER_NAMES[res.newTier]}!`);
      } else {
        parts.push(`Đã hấp thu ${name}!`);
      }
      if (res?.convertedFromOther) {
        parts.push('Đã chuyển hóa ngọn lửa đang luyện sang Phần Quyết · Hỏa Chủng!');
      } else if (res?.unlockedRefine) {
        parts.push('Đã mở khóa Luyện hóa Hỏa Chủng!');
      }
      if (res?.gainedFireTiers > 0) {
        parts.push(`Hỏa Chủng tăng +${res.gainedFireTiers} tầng!`);
      } else if (res?.expGain > 0) {
        parts.push(`+${res.expGain} EXP nuôi lửa`);
      }
      return parts.join(' ');
    };

    const getPathSummary = (run, d) => {
      const nv = run?.nhanVat;
      if (!nv) return 'Chưa vào kiếp tu luyện';
      if (isRefinedFireSeed(nv, tt)) {
        const fg = TIER_NAMES[nv.fire?.grade ?? d.tier] || TIER_NAMES[d.tier] || 'Phàm phẩm';
        return `Con đường Phần Quyết · Đã luyện hóa (${fg} · Tầng ${nv.fire?.tier ?? 1} · EXP ${Math.round(nv.fire?.exp ?? 0)})`;
      }
      if (isRefinedOtherFire(nv, tt)) {
        const otherDef = tt.content?.items?.get(nv.fire.id);
        return `Con đường Dị Hỏa thường · Đang luyện: ${otherDef?.ten || nv.fire.id} (Tầng ${nv.fire?.tier ?? 1})`;
      }
      if ((d.totalAbsorbed ?? 0) === 0) {
        return 'Con đường Phần Quyết · Chưa mở Luyện hóa (hấp thu ≥1 Dị Hỏa trước)';
      }
      return `Con đường Phần Quyết · Đã mở khóa Luyện hóa (${TIER_NAMES[d.tier] || 'Hoàng phẩm'})`;
    };

    const openDiHoaPlaza = (ttApi) => {
      const kit = ttApi.ui.kit;
      kit.modal({
        title: 'Quảng Trường Dị Hỏa · Phần Quyết 3.0.0',
        size: 'md',
        buttons: [{ text: 'Đóng', kind: 'nho' }],
        mount(box) {
          box.dataset.pqModal = '1';
          box.style.maxHeight = 'min(66vh, 520px)';
          box.style.overflowY = 'auto';
          box.style.overflowX = 'hidden';
          box.style.paddingRight = '6px';
          box.style.boxSizing = 'border-box';
          const drawPlaza = () => {
            const prevScroll = box.scrollTop;
            box.replaceChildren();
            const run = ttApi.state().run;
            const nv = run?.nhanVat;
            const d = getData();
            const st = TIER_STATS[d.tier] ?? TIER_STATS[1];
            const slotCount = getPlazaSlotCount(ttApi, d);

            box.append(kit.row({ label: 'Công pháp Phần Quyết', value: `${TIER_NAMES[d.tier] || 'Phàm phẩm'} (${d.absorbed.length}/${slotCount}${d.absorbed.length < 12 ? ' · 12 loại Nghịch Thiên' : ''})` }));
            box.append(kit.row({ label: 'Con đường Dị Hỏa', value: getPathSummary(run, d) }));
            box.append(kit.row({ label: 'Tốc độ tu luyện', value: `+${Math.round(st.toc_do * 100)}%` }));
            box.append(kit.row({ label: 'Hủy Diệt Hỏa Liên', value: `x${calcLotusMultiplier(d, lastMaxSpirit).toFixed(1)}` }));

            // Hành động chuyển đổi / đồng bộ giữa 2 con đường
            if (nv && hasPhanQuyet(run, ttApi)) {
              const pathBar = document.createElement('div');
              pathBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;';
              if (isRefinedOtherFire(nv, ttApi)) {
                const otherDef = ttApi.content?.items?.get(nv.fire.id);
                pathBar.append(kit.button({
                  text: `Chuyển hóa ${otherDef?.ten || 'lửa đang luyện'} sang Phần Quyết`,
                  kind: 'chinh',
                  onClick: async () => {
                    try {
                      const res = await ttApi.game.modAction(MOD_ID, 'chuyen_hoa_phan_quyet', {});
                      ttApi.ui.toast(
                        `Đã chuyển hóa sang Phần Quyết · Hỏa Chủng (${TIER_NAMES[res?.newTier || d.tier]}) và kế thừa tiến độ luyện hóa!`,
                      );
                    } catch (err) {
                      ttApi.ui.toast(err?.message || 'Không thể chuyển hóa.');
                    }
                  },
                }));
              } else {
                const needSync =
                  safeItemBase(ttApi, nv.trangBi?.di_hoa) !== FIRE_SEED_ID ||
                  (isRefinedFireSeed(nv, ttApi) &&
                    (nv.fire.id !== d.currentFireSeedId || (nv.fire.grade ?? 0) < d.tier));
                if (needSync) {
                  pathBar.append(kit.button({
                    text: 'Trám & Đồng bộ Hỏa Chủng',
                    kind: 'nho',
                    onClick: async () => {
                      try {
                        await ttApi.game.modAction(MOD_ID, 'deo_hoa_chung', {});
                        ttApi.ui.toast('Đã đồng bộ Phần Quyết · Hỏa Chủng vào ô Dị Hỏa!');
                      } catch (err) {
                        ttApi.ui.toast(err?.message || 'Không thể đồng bộ.');
                      }
                    },
                  }));
                }
              }
              if (pathBar.childNodes.length > 0) box.append(pathBar);
            }

            box.append(kit.section({ title: `Dị hỏa đã hấp thu (${d.absorbed.length}/${slotCount})` }));
            const grid = document.createElement('div');
            grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin:4px 0;';

            for (let i = 0; i < slotCount; i += 1) {
              const fid = d.absorbed[i];
              const card = document.createElement('div');
              card.style.cssText = 'display:flex;align-items:center;gap:5px;padding:4px 6px;border:1px solid rgba(180,140,90,0.35);border-radius:6px;';
              if (fid) {
                const fdef = ttApi.content.items.get(fid);
                if (fdef) {
                  card.append(kit.itemIcon({ id: fid, size: 28 }));
                } else {
                  card.append(kit.icon('fire'));
                }
                const lbl = document.createElement('div');
                lbl.style.cssText = 'font-size:12px;line-height:1.2;';
                lbl.textContent = `${fdef?.ten ?? fid} (${TIER_NAMES[fdef?.pham_cap ?? 1] ?? 'Dị hỏa'})`;
                card.append(lbl);
              } else {
                const emptyLbl = document.createElement('span');
                emptyLbl.style.cssText = 'opacity:0.45;font-size:12px;';
                emptyLbl.textContent = `Ô trống #${i + 1}`;
                card.append(emptyLbl);
              }
              grid.append(card);
            }
            box.append(grid);

            // Tùy biến Hiệu ứng chính (kieu_di_hoa), Hệ phụ (extraHe) & Hiệu ứng phụ (extraStyle) từ dị hỏa đã hấp thu
            if (d.absorbed.length > 0 && hasPhanQuyet(run, ttApi)) {
              const unlocked = getUnlockedFireTraits(ttApi, d);
              box.append(kit.section({ title: 'Tùy biến Hỏa Chủng (Hiệu ứng & Hệ phụ)' }));

              const addChoiceRow = (labelText, items, activeKey, onPick) => {
                const wrap = document.createElement('div');
                wrap.style.cssText = 'margin:6px 0;';
                const cap = document.createElement('div');
                cap.style.cssText = 'font-size:12px;opacity:0.8;margin-bottom:4px;';
                cap.textContent = labelText;
                const btnRow = document.createElement('div');
                btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;';
                for (const it of items) {
                  const isActive = it.key === activeKey;
                  btnRow.append(kit.button({
                    text: isActive ? `✓ ${it.label}` : it.label,
                    kind: isActive ? 'chinh' : 'nho',
                    onClick: () => onPick(it.key),
                  }));
                }
                wrap.append(cap, btnRow);
                box.append(wrap);
              };

              addChoiceRow(
                'Hiệu ứng chính:',
                unlocked.styles.map((k) => ({ key: k, label: FIRE_STYLE_NAMES[k] || k })),
                d.primaryStyle || 'burn',
                async (primaryStyle) => {
                  try {
                    await ttApi.game.modAction(MOD_ID, 'chon_thuoc_tinh_hoa', { primaryStyle });
                    ttApi.ui.toast(`Đã đổi hiệu ứng chính sang ${FIRE_STYLE_NAMES[primaryStyle] || primaryStyle}!`);
                  } catch (err) {
                    ttApi.ui.toast(err?.message || 'Không thể đổi hiệu ứng.');
                  }
                },
              );

              if (unlocked.elements.length > 0) {
                addChoiceRow(
                  'Hệ phụ dung hợp (mở chiêu Dung Diễm & tăng trần tầng lửa):',
                  [
                    { key: '', label: 'Không' },
                    ...unlocked.elements.map((k) => ({ key: k, label: ELEMENT_NAMES[k] || k })),
                  ],
                  d.extraHe || '',
                  async (extraHe) => {
                    try {
                      await ttApi.game.modAction(MOD_ID, 'chon_thuoc_tinh_hoa', { extraHe });
                      ttApi.ui.toast(
                        extraHe
                          ? `Đã chọn hệ phụ ${ELEMENT_NAMES[extraHe] || extraHe} cho Hỏa Chủng!`
                          : 'Đã bỏ hệ phụ của Hỏa Chủng.',
                      );
                    } catch (err) {
                      ttApi.ui.toast(err?.message || 'Không thể đổi hệ phụ.');
                    }
                  },
                );
              }

              const extraStyles = unlocked.styles.filter((k) => k !== (d.primaryStyle || 'burn'));
              if (extraStyles.length > 0) {
                addChoiceRow(
                  'Hiệu ứng phụ (kích hoạt thêm trên chiêu Dung Diễm):',
                  [
                    { key: '', label: 'Không' },
                    ...extraStyles.map((k) => ({ key: k, label: FIRE_STYLE_NAMES[k] || k })),
                  ],
                  d.extraStyle || '',
                  async (extraStyle) => {
                    try {
                      await ttApi.game.modAction(MOD_ID, 'chon_thuoc_tinh_hoa', { extraStyle });
                      ttApi.ui.toast(
                        extraStyle
                          ? `Đã chọn hiệu ứng phụ ${FIRE_STYLE_NAMES[extraStyle] || extraStyle}!`
                          : 'Đã bỏ hiệu ứng phụ.',
                      );
                    } catch (err) {
                      ttApi.ui.toast(err?.message || 'Không thể đổi hiệu ứng phụ.');
                    }
                  },
                );
              }
            }

            const tui = nv?.tuiDo ?? {};
            const newFires = Object.keys(tui).filter(
              (id) => (tui[id] ?? 0) > 0 && isRealDiHoa(ttApi, id) && !d.absorbed.includes(safeItemBase(ttApi, id)),
            );
            if (newFires.length > 0) {
              box.append(kit.section({ title: `Dị hỏa mới trong túi (${newFires.length} loại · bấm để hấp thu)` }));
              const row = document.createElement('div');
              row.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:6px;padding-bottom:6px;';
              for (const fireId of newFires) {
                const fdef = ttApi.content.items.get(fireId);
                const isActiveOther = nv?.fire?.refined && nv.fire.id === fireId && (tui[fireId] ?? 0) <= 1;
                const absorbBtn = kit.button({
                  text: isActiveOther ? `Nuốt & Chuyển hóa: ${fdef?.ten ?? fireId}` : `Hấp thu: ${fdef?.ten ?? fireId}`,
                  kind: 'chinh',
                  onClick: async () => {
                    try {
                      const res = await ttApi.game.modAction(MOD_ID, 'dung_hop', { fireId });
                      ttApi.ui.toast(formatAbsorbToast(res, fdef?.ten));
                    } catch (err) {
                      ttApi.ui.toast(err?.message || 'Không thể hấp thu dị hỏa.');
                    }
                  },
                });
                absorbBtn.style.width = '100%';
                row.append(absorbBtn);
              }
              box.append(row);
            }
            box.scrollTop = prevScroll;
          };
          drawPlaza();
          return ttApi.subscribe(drawPlaza);
        },
      });
    };

    const dock = mod.ui.addDock({
      id: 'trang_thai',
      title: 'Phần Quyết',
      mount(el) {
        const draw = () => {
          const d = getData();
          const slotCount = getPlazaSlotCount(tt, d);
          el.textContent = `${TIER_NAMES[d.tier] || 'Phàm phẩm'} · ${d.absorbed.length}/${slotCount} Dị Hỏa`;
        };
        draw();
        return tt.subscribe(draw);
      },
    });

    // Tự động đồng bộ 1 lần nếu nv.fire của Hỏa Chủng bị lệch, và tự đổi chiêu Huyền Trọng Xích theo mốc 50% máu
    let lastAutoSyncSig = '';
    let lastXichHpSyncSig = '';
    tt.subscribe((s) => {
      updateFlameAsset();
      updateXichAsset();
      const d = s.run?.modData?.[MOD_ID];
      const slotCount = getPlazaSlotCount(tt, d);
      dock.setValue(d ? `${d.absorbed?.length ?? 0}/${slotCount}` : `0/${slotCount}`);

      const nv = s.run?.nhanVat;
      if (nv && hasTrongXich(s.run, tt)) {
        const wantForm = getPlayerHpRatio(nv) < 0.5 ? 'thu' : 'cong';
        const tx = getTrongXichData(d);
        const curTier = getXichEffectiveFireTier(nv, tt, d ?? defaultData());
        const isNatalNow = isTrongXichNatal(nv, tt);
        const needSync =
          tx.activeForm !== wantForm ||
          (tx.syncedTier || 1) !== curTier ||
          tx.currentId === TRONG_XICH_ID ||
          (isNatalNow && curTier >= 7 && (tt.content?.items?.get(tx.currentId)?.pham_cap ?? 2) < curTier);
        if (needSync) {
          const hpSig = `${wantForm}|${curTier}|${isNatalNow ? 1 : 0}|${tx.currentId}|${Math.floor(tx.wornYears || 0)}`;
          if (hpSig !== lastXichHpSyncSig) {
            lastXichHpSyncSig = hpSig;
            Promise.resolve()
              .then(() => tt.game.modAction(MOD_ID, 'sync_xich_hp', { form: wantForm }))
              .catch(() => { /* đang trong trận hoặc bận: thử lại ở lần state kế tiếp */ });
          }
        }
      }
      if (nv && d && isRefinedFireSeed(nv, tt) && (d.totalAbsorbed ?? 0) > 0) {
        const expectedExtraStyle = d.extraStyle && d.extraStyle !== (d.primaryStyle || 'burn') ? d.extraStyle : '';
        const mismatch =
          nv.fire.id !== d.currentFireSeedId ||
          (nv.fire.grade ?? 0) < (d.tier ?? 1) ||
          (Boolean(d.extraHe) && nv.fire.extraHe !== d.extraHe) ||
          (Boolean(expectedExtraStyle) && nv.fire.extraStyle !== expectedExtraStyle);
        if (mismatch) {
          const syncSig = `${nv.fire.id}|${nv.fire.grade}|${d.currentFireSeedId}|${d.tier}|${d.extraHe}|${expectedExtraStyle}`;
          if (syncSig !== lastAutoSyncSig) {
            lastAutoSyncSig = syncSig;
            Promise.resolve()
              .then(() => tt.game.modAction(MOD_ID, 'deo_hoa_chung', {}))
              .catch(() => { /* bỏ qua nếu đang bận */ });
          }
        }
      }
    });

    mod.ui.addPanel({
      id: 'bang_phan_quyet',
      title: 'Phần Quyết — Dung Hợp Dị Hỏa & Huyền Trọng Xích (v3.0.0)',
      mount(el) {
        const kit = tt.ui.kit;
        const render = () => {
          el.replaceChildren();
          const run = tt.state().run;
          if (!run) {
            el.append('Hãy vào một kiếp tu luyện để sử dụng Phần Quyết.');
            return;
          }
          const nv = run.nhanVat;
          const d = getData();
          const owned = hasPhanQuyet(run, tt);
          const st = TIER_STATS[d.tier] ?? TIER_STATS[1];
          const slotCount = getPlazaSlotCount(tt, d);

          el.append(kit.section({ title: 'Trạng thái công pháp' }));
          el.append(kit.row({ label: 'Phẩm cấp hiện tại', value: TIER_NAMES[d.tier] || 'Phàm phẩm' }));
          el.append(kit.row({ label: 'Dị hỏa đã dung hợp', value: `${d.absorbed.length} / ${slotCount} loại (${d.totalAbsorbed} lần)` }));
          el.append(kit.row({ label: 'Con đường hiện tại', value: getPathSummary(run, d) }));
          el.append(kit.row({ label: 'Tăng tốc tu luyện', value: `+${Math.round(st.toc_do * 100)}%` }));
          el.append(kit.row({ label: 'Hủy Diệt Hỏa Liên', value: `Sát thương x${calcLotusMultiplier(d).toFixed(2)}` }));

          if (!owned) {
            el.append(kit.section({ title: 'Chưa sở hữu Phần Quyết' }));
            if (mod.options.nut_nhan_nhanh) {
              el.append(kit.button({
                text: 'Lĩnh ngộ Phần Quyết (Phàm phẩm)',
                kind: 'chinh',
                onClick: async () => {
                  try {
                    await tt.game.modAction(MOD_ID, 'nhan_phan_quyet', {});
                    tt.ui.toast('Đã nhận Phần Quyết! Hãy hấp thu ít nhất 1 Dị Hỏa rồi mới Luyện hóa Hỏa Chủng.');
                  } catch (err) {
                    tt.ui.toast(err?.message || 'Không thể nhận Phần Quyết.');
                  }
                },
              }));
            } else {
              el.append('Hãy tìm kỳ ngộ "Tàn quyển Phần Quyết" ở hoang dã hoặc bật tùy chọn nhận nhanh.');
            }
          } else {
            const actionRow = document.createElement('div');
            actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;';
            actionRow.append(kit.button({
              text: `Quảng Trường Dị Hỏa (${d.absorbed.length}/${slotCount})`,
              kind: 'chinh',
              onClick: () => openDiHoaPlaza(tt),
            }));

            const equippedFire = nv?.trangBi?.di_hoa;
            if (isRefinedOtherFire(nv, tt)) {
              const otherDef = tt.content?.items?.get(nv.fire.id);
              actionRow.append(kit.button({
                text: `Chuyển hóa ${otherDef?.ten || 'lửa đang luyện'} sang Phần Quyết`,
                kind: 'nho',
                onClick: async () => {
                  try {
                    const res = await tt.game.modAction(MOD_ID, 'chuyen_hoa_phan_quyet', {});
                    tt.ui.toast(
                      `Đã chuyển hóa sang Phần Quyết · Hỏa Chủng (${TIER_NAMES[res?.newTier || d.tier]})!`,
                    );
                  } catch (err) {
                    tt.ui.toast(err?.message || 'Không thể chuyển hóa.');
                  }
                },
              }));
            } else if (!equippedFire || safeItemBase(tt, equippedFire) !== FIRE_SEED_ID || (isRefinedFireSeed(nv, tt) && (nv.fire.grade ?? 0) < d.tier)) {
              actionRow.append(kit.button({
                text: 'Trám & Đồng bộ Hỏa Chủng',
                kind: 'nho',
                onClick: async () => {
                  try {
                    await tt.game.modAction(MOD_ID, 'deo_hoa_chung', {});
                    tt.ui.toast('Đã trám và đồng bộ Phần Quyết · Hỏa Chủng vào ô Dị Hỏa!');
                  } catch (err) {
                    tt.ui.toast(err?.message || 'Không thể trang bị.');
                  }
                },
              }));
            }
            el.append(actionRow);

            el.append(kit.section({ title: 'Dị hỏa trong túi đồ' }));
            const tui = nv?.tuiDo ?? {};
            const fires = Object.keys(tui)
              .filter((id) => (tui[id] ?? 0) > 0 && isRealDiHoa(tt, id));

            if (fires.length === 0) {
              el.append('Chưa có dị hỏa nào trong túi đồ.');
            } else {
              for (const fireId of fires) {
                const def = tt.content.items.get(fireId);
                const gradeName = TIER_NAMES[def.pham_cap ?? 1] ?? 'Phàm phẩm';
                const already = d.absorbed.includes(safeItemBase(tt, fireId));
                const isActiveOther = nv?.fire?.refined && nv.fire.id === fireId && (tui[fireId] ?? 0) <= 1;
                const row = document.createElement('div');
                row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0;';
                const info = document.createElement('span');
                info.textContent = `${def.ten} (${gradeName}) ×${tui[fireId]}${already ? ' [Đã hấp thu]' : isActiveOther ? ' [Đang luyện]' : ' [Mới]'}`;
                const btn = kit.button({
                  text: already ? 'Đã hấp thu' : isActiveOther ? 'Nuốt & Chuyển hóa' : 'Hấp thu dị hỏa',
                  kind: already ? 'nho' : 'chinh',
                  disabled: already,
                  onClick: async () => {
                    try {
                      const res = await tt.game.modAction(MOD_ID, 'dung_hop', { fireId });
                      tt.ui.toast(formatAbsorbToast(res, def.ten));
                    } catch (err) {
                      tt.ui.toast(err?.message || 'Không thể hấp thu dị hỏa.');
                    }
                  },
                });
                row.append(info, btn);
                el.append(row);
              }
            }
          }

          if (d.absorbed.length > 0) {
            el.append(kit.section({ title: `Dị hỏa đã hấp thu (${d.absorbed.length}/${slotCount})` }));
            for (const fid of d.absorbed) {
              const fdef = tt.content.items.get(fid);
              const line = document.createElement('div');
              line.textContent = `• ${fdef?.ten ?? fid}${fdef ? ` (${TIER_NAMES[fdef.pham_cap ?? 1] ?? ''})` : ''}`;
              el.append(line);
            }
          }

          // Khu vực Huyền Trọng Xích
          const ownedXich = hasTrongXich(run, tt);
          const natalXich = isTrongXichNatal(nv, tt);
          const equippedXich = isTrongXichEquipped(nv, tt);
          const xs = computeTrongXichStats(nv, tt, d);
          const xSign = xs.statDelta >= 0 ? '+' : '';
          const xStylesText = xs.styles.map((s) => FIRE_STYLE_NAMES[s] || s).join(' + ');
          el.append(kit.section({ title: 'Huyền Trọng Xích (Trang bị / Bản Mệnh)' }));
          el.append(kit.row({
            label: 'Trạng thái',
            value: natalXich
              ? `Pháp Bảo Bản Mệnh · ${xs.phaseName}`
              : equippedXich
                ? `Đang lắp Kinh Mạch · ${xs.phaseName}`
                : ownedXich
                  ? 'Đã có trong túi (lắp Kinh Mạch hoặc tế luyện Bản Mệnh)'
                  : 'Chưa sở hữu',
          }));
          el.append(kit.row({
            label: 'Độ thuần thục',
            value: `${xs.proficiency}% (${xs.wornYears}/${XICH_MASTER_YEARS} năm · mốc 25 năm hết Áp Chế)`,
          }));
          el.append(kit.row({
            label: 'Hiệu ứng khi đeo',
            value: `Căn cốt ${xSign}${xs.statDelta} · Thân pháp ${xSign}${xs.statDelta} · Tu luyện +${Math.round(xs.cultSpeedBonus * 100)}%`,
          }));
          el.append(kit.row({
            label: 'Chỉ số nền vĩnh viễn',
            value: `+${xs.permCanCot} Căn cốt · +${xs.permThanPhap} Thân pháp (Trần Tu Vi: ${xs.permCap})`,
          }));
          el.append(kit.row({
            label: 'Cộng hưởng Dị Hỏa',
            value: `Hệ Vô sắc (2×4 ô) · [${xStylesText}] · Công x${xs.damageMult.toFixed(2)}`,
          }));
          const hpPct = Math.round(getPlayerHpRatio(nv) * 100);
          el.append(kit.row({
            label: 'Tự chuyển chiêu (50% HP)',
            value: hpPct < 50
              ? `Máu ${hpPct}% (<50%) → Lục Hợp Du Thân Xích (Thủ toàn diện)`
              : `Máu ${hpPct}% (≥50%) → Diễm Phân Phệ Lãng Xích (Công toàn thể)`,
          }));
          const xichBtnRow = document.createElement('div');
          xichBtnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;';
          if (!ownedXich && mod.options.nut_nhan_nhanh) {
            xichBtnRow.append(kit.button({
              text: 'Nhận Huyền Trọng Xích (2×4 ô)',
              kind: 'chinh',
              onClick: async () => {
                try {
                  await tt.game.modAction(MOD_ID, 'nhan_trong_xich', {});
                  tt.ui.toast('Đã nhận Huyền Trọng Xích (2×4 ô) vào túi đồ!');
                } catch (err) {
                  tt.ui.toast(err?.message || 'Không thể nhận Huyền Trọng Xích.');
                }
              },
            }));
          }
          if (xichBtnRow.childNodes.length > 0) el.append(xichBtnRow);

          if (mod.options.che_do_test) {
            el.append(kit.section({ title: 'Test Mod' }));
            const testRow = document.createElement('div');
            testRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;';
            testRow.append(
              kit.button({
                text: 'Nhận đủ loại Dị Hỏa',
                kind: 'chinh',
                onClick: async () => {
                  try {
                    const res = await tt.game.modAction(MOD_ID, 'test_nhan_di_hoa', {});
                    tt.ui.toast(`Đã thêm ${res?.count ?? 0} loại dị hỏa (×2 mỗi loại) vào túi đồ!`);
                  } catch (err) {
                    tt.ui.toast(err?.message || 'Không thể thêm dị hỏa.');
                  }
                },
              }),
              kit.button({
                text: 'Max Nghịch Thiên ngay',
                kind: 'nho',
                onClick: async () => {
                  try {
                    await tt.game.modAction(MOD_ID, 'test_max_nghich_thien', {});
                    tt.ui.toast('Phần Quyết đã đột phá Nghịch Thiên (12/12)!');
                  } catch (err) {
                    tt.ui.toast(err?.message || 'Không thể đột phá.');
                  }
                },
              }),
              kit.button({
                text: '+15 năm thuần thục Xích',
                kind: 'nho',
                onClick: async () => {
                  try {
                    await tt.game.modAction(MOD_ID, 'test_xich_them_nam', { years: 15 });
                    const txNow = getTrongXichData(getData());
                    tt.ui.toast(`Huyền Trọng Xích đã đạt ${txNow.wornYears} năm thuần thục (+${txNow.permCanCot} Căn cốt · +${txNow.permThanPhap} Thân pháp)!`);
                  } catch (err) {
                    tt.ui.toast(err?.message || 'Không thể tăng năm thuần thục.');
                  }
                },
              }),
            );
            el.append(testRow);
          }
        };

        render();
        return tt.subscribe(render);
      },
    });

    mod.ui.addSlot('characterTab', {
      id: 'tom_tat',
      title: 'Phần Quyết',
      mount(el) {
        const draw = () => {
          el.replaceChildren();
          const run = tt.state().run;
          const d = getData();
          const slotCount = getPlazaSlotCount(tt, d);
          const tui = run?.nhanVat?.tuiDo ?? {};
          const hasFire = Object.keys(tui).some((id) => (tui[id] ?? 0) > 0 && isRealDiHoa(tt, id));
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;';
          const txt = document.createElement('span');
          txt.textContent = `${TIER_NAMES[d.tier] || 'Phàm phẩm'} (${d.absorbed.length}/${slotCount} Dị hỏa)`;
          wrap.append(
            txt,
            mod.ui.kit.button({
              text: 'Quảng Trường Dị Hỏa',
              kind: 'chinh',
              onClick: () => openDiHoaPlaza(tt),
            }),
            mod.ui.kit.button({
              text: hasFire ? 'Hấp thu dị hỏa' : 'Bảng Phần Quyết',
              kind: 'nho',
              onClick: () => mod.ui.openPanel('bang_phan_quyet'),
            }),
          );
          el.append(wrap);
        };
        draw();
        return tt.subscribe(draw);
      },
    });

    // Hiện nút "Quảng Trường Dị Hỏa" & nút "Hấp thu dị hỏa" ngay trong giao diện thẻ vật phẩm của game
    mod.ui.addSlot('itemTooltip', {
      id: 'hap_thu_di_hoa',
      mount(el, ttApi, itemId) {
        const kit = ttApi.ui.kit;
        const draw = () => {
          el.replaceChildren();
          const run = ttApi.state().run;
          if (!run || !itemId || !hasPhanQuyet(run, ttApi)) return;
          const def = ttApi.content.items.get(itemId);
          if (!def) return;
          const d = getData();

          if (isRealDiHoa(ttApi, itemId) && (run.nhanVat?.tuiDo?.[itemId] ?? 0) > 0) {
            const already = d.absorbed.includes(safeItemBase(ttApi, itemId));
            el.append(kit.button({
              text: already ? 'Đã hấp thu vào Phần Quyết' : 'Hấp thu vào Phần Quyết',
              kind: already ? 'nho' : 'chinh',
              disabled: already,
              onClick: async () => {
                try {
                  const res = await ttApi.game.modAction(MOD_ID, 'dung_hop', { fireId: itemId });
                  ttApi.ui.toast(formatAbsorbToast(res, def.ten));
                } catch (err) {
                  ttApi.ui.toast(err?.message || 'Không thể hấp thu dị hỏa.');
                }
              },
            }));
            return;
          }

          const base = safeItemBase(ttApi, itemId);
          if (base === BASE_ID || base === FIRE_SEED_ID) {
            const tui = run.nhanVat?.tuiDo ?? {};
            const fires = Object.keys(tui).filter(
              (id) => (tui[id] ?? 0) > 0 && isRealDiHoa(ttApi, id) && !d.absorbed.includes(safeItemBase(ttApi, id)),
            );
            const wrap = document.createElement('div');
            wrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin-top:4px;';
            wrap.append(kit.button({
              text: `Quảng Trường Dị Hỏa (${d.absorbed.length}/${getPlazaSlotCount(ttApi, d)})`,
              kind: 'chinh',
              onClick: () => openDiHoaPlaza(ttApi),
            }));
            if (base === FIRE_SEED_ID && (d.totalAbsorbed ?? 0) === 0) {
              const hint = document.createElement('div');
              hint.style.cssText = 'font-size:12px;opacity:0.8;color:#f59e0b;';
              hint.textContent = '🔒 Hãy hấp thu ít nhất 1 Dị Hỏa vào Phần Quyết rồi mới Luyện hóa Hỏa Chủng.';
              wrap.append(hint);
            }
            for (const fireId of fires) {
              const fdef = ttApi.content.items.get(fireId);
              wrap.append(kit.button({
                text: `Phần Quyết · Hấp thu: ${fdef?.ten ?? fireId}`,
                kind: 'nho',
                onClick: async () => {
                  try {
                    const res = await ttApi.game.modAction(MOD_ID, 'dung_hop', { fireId });
                    ttApi.ui.toast(formatAbsorbToast(res, fdef?.ten));
                  } catch (err) {
                    ttApi.ui.toast(err?.message || 'Không thể hấp thu dị hỏa.');
                  }
                },
              }));
            }
            el.append(wrap);
          }
        };

        draw();
        return ttApi.subscribe(draw);
      },
    });

    // 1) Gắn nút "Quảng Trường Dị Hỏa" chống bị thanh Thôn phệ / Luyện hóa mới đè mất
    // 2) Chặn nút "Luyện hóa" trên Phần Quyết · Hỏa Chủng khi chưa hấp thu dị hỏa nào (0/12 Phàm phẩm)
    const ACTION_LABELS = new Set(['Tháo', 'Đeo', 'Luyện hóa', 'Thôn phệ', 'Tán lửa', 'Nuôi lửa']);
    let injectQueued = false;

    const findCompactCard = (startEl, predicate) => {
      if (startEl?.closest?.('[data-pq-modal]')) return null;
      let p = startEl;
      for (let i = 0; i < 6 && p && p !== document.body; i += 1, p = p.parentElement) {
        const txt = p.textContent || '';
        if (txt.length > 1400) break;
        if (predicate(txt, p)) return p;
      }
      return null;
    };

    const syncToolbarAndGuards = () => {
      injectQueued = false;
      if (!document?.body) return;
      const run = tt.state().run;
      const d = getData();
      const lockRefine = Boolean(run && hasPhanQuyet(run, tt) && (d.totalAbsorbed ?? 0) === 0);

      const buttons = document.querySelectorAll('button');
      for (const btn of buttons) {
        const label = (btn.textContent || '').trim();
        if (!label) continue;

        // A) Chặn nút "Luyện hóa" trên thẻ Phần Quyết · Hỏa Chủng khi chưa hấp thu dị hỏa nào
        if (label === 'Luyện hóa' || label.startsWith('Luyện hóa')) {
          const isFireSeedCard = Boolean(findCompactCard(btn, (txt) => txt.includes('Hỏa Chủng')));
          if (isFireSeedCard) {
            if (!btn.dataset.pqRefineGuard) {
              btn.dataset.pqRefineGuard = '1';
              btn.addEventListener(
                'click',
                (ev) => {
                  const curRun = tt.state().run;
                  const curData = getData();
                  if (curRun && hasPhanQuyet(curRun, tt) && (curData.totalAbsorbed ?? 0) === 0) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    ev.stopImmediatePropagation();
                    tt.ui.toast('Hỏa Chủng đang là Phàm phẩm! Hãy hấp thu ít nhất 1 Dị Hỏa trong Quảng Trường Dị Hỏa trước rồi mới Luyện hóa.');
                    openDiHoaPlaza(tt);
                  }
                },
                true,
              );
            }
            if (lockRefine) {
              btn.dataset.pqRefineLocked = '1';
              btn.style.opacity = '0.55';
              btn.title = 'Hãy hấp thu ít nhất 1 Dị Hỏa vào Phần Quyết trước rồi mới Luyện hóa!';
            } else if (btn.dataset.pqRefineLocked) {
              delete btn.dataset.pqRefineLocked;
              btn.style.opacity = '';
              btn.title = '';
            }
          }
        }

        // B) Chèn nút "Quảng Trường Dị Hỏa" vào thanh nút của thẻ Phần Quyết / Hỏa Chủng (kể cả khi đã có Luyện hóa / Thôn phệ)
        if (!ACTION_LABELS.has(label) && !label.startsWith('Luyện hóa') && !label.startsWith('Thôn phệ')) {
          continue;
        }
        const bar = btn.parentElement;
        if (!bar || bar.querySelector('[data-pq-fuse]')) continue;

        const isPhanQuyetCard = Boolean(
          findCompactCard(bar, (txt) => txt.includes('Phần Quyết')),
        );
        if (!isPhanQuyetCard) continue;

        const siblingLabels = Array.from(bar.querySelectorAll('button')).map((b) => (b.textContent || '').trim());
        const isActionBar = siblingLabels.some(
          (t) =>
            t.includes('Vứt') ||
            t.includes('Khóa') ||
            t.includes('Luyện hóa') ||
            t.includes('Thôn phệ') ||
            t.includes('Tán lửa') ||
            t === 'Tháo' ||
            t === 'Đeo',
        );
        if (!isActionBar) continue;

        const fuseBtn = tt.ui.kit.button({
          text: 'Quảng Trường Dị Hỏa',
          kind: 'chinh',
          onClick: () => openDiHoaPlaza(tt),
        });
        fuseBtn.dataset.pqFuse = '1';
        bar.append(fuseBtn);
      }
    };

    const observer = new MutationObserver(() => {
      if (injectQueued) return;
      injectQueued = true;
      requestAnimationFrame(syncToolbarAndGuards);
    });
    if (document?.body) {
      observer.observe(document.body, { childList: true, subtree: true });
      syncToolbarAndGuards();
    }
    tt.subscribe(() => {
      if (!injectQueued) {
        injectQueued = true;
        requestAnimationFrame(syncToolbarAndGuards);
      }
    });
  },
});
