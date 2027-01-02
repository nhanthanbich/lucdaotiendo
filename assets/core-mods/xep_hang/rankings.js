export const RANKING_BOARDS = Object.freeze([
  { id: 'thien_kieu', title: 'Thiên Kiêu', isCultivator: true },
  { id: 'tiem_long', title: 'Tiềm Long', isCultivator: true },
  { id: 'nhan_hoang', title: 'Nhân Hoàng', isCultivator: true },
  { id: 'tien_de', title: 'Tiên Đế', isCultivator: true },
  { id: 'di_hoa', title: 'Dị Hỏa' },
  { id: 'yeu_thu', title: 'Yêu Thú' },
  { id: 'phap_khi', title: 'Pháp Khí' },
  { id: 'cong_phap', title: 'Công Pháp' },
  { id: 'ngu_linh', title: 'Ngự Linh' },
  { id: 'tong_mon', title: 'Tông Môn' },
]);

const MAX_ENTRIES = 100;
const MORTAL_MAX_REALM = 5;
const MORTAL_MAX_GRADE = 8;
const TALENT_RANKS = new Set(['thien_kieu', 'thien_tai']);
const TALENT_SCORE = Object.freeze({
  thien_kieu: 5,
  thien_tai: 4,
  kha: 3,
  pham: 2,
  kem: 1,
  vo: 0,
});
const ROOT_SCORE = Object.freeze({
  tien: 6,
  hon_don: 6,
  thien: 5,
  bien_di: 4,
  ngu_hanh: 3,
  song: 2,
  tap: 1,
  phe: 0,
  vo: 0,
});
const NGU_LINH_LABELS = Object.freeze({
  linh_thu: 'Linh thú',
  thu: 'Ngự thú',
  hon: 'Quỷ hồn',
  thi: 'Thi khôi',
  khoi_loi: 'Khôi lỗi',
  trung: 'Cổ trùng',
});

function valuesOf(value) {
  if (value instanceof Map) return [...value.values()];
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') return Object.values(value);
  return [];
}

function npcEntriesOf(npcMap) {
  if (!npcMap) return [];
  if (npcMap instanceof Map) return [...npcMap.entries()];
  if (Array.isArray(npcMap)) return npcMap.map((npc, index) => [npc?.id ?? String(index), npc]);
  if (typeof npcMap === 'object') return Object.entries(npcMap);
  return [];
}

function number(value, fallback = 0) {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
}

function compareText(a, b) {
  return String(a ?? '').localeCompare(String(b ?? ''), 'vi', {
    numeric: true,
    sensitivity: 'base',
  });
}

function talentScore(row) {
  const rank = row?.phamChat ?? row?.pham_chat;
  return TALENT_SCORE[rank] ?? (row?.isTalent ? 4 : 2);
}

function rootScore(row) {
  const pham = row?.linhCan?.pham ?? row?.linh_can?.pham;
  return ROOT_SCORE[pham] ?? 0;
}

function statTotal(row) {
  const stats = row?.chiSo ?? row?.chi_so;
  if (!stats || typeof stats !== 'object') return 0;
  let sum = 0;
  for (const val of Object.values(stats)) {
    const n = Number(val);
    if (Number.isFinite(n)) sum += n;
  }
  return sum;
}

function compareRealm(a, b) {
  return number(b.canhGioi ?? b.canh_gioi) - number(a.canhGioi ?? a.canh_gioi)
    || number(b.tieuCanhGioi ?? b.tieu_canh_gioi) - number(a.tieuCanhGioi ?? a.tieu_canh_gioi)
    || number(b.tuVi ?? b.tu_vi) - number(a.tuVi ?? a.tu_vi)
    || talentScore(b) - talentScore(a)
    || rootScore(b) - rootScore(a)
    || statTotal(b) - statTotal(a)
    || number(a.age, Infinity) - number(b.age, Infinity)
    || compareText(a.ten, b.ten)
    || compareText(a.id, b.id);
}

function compareGrade(a, b) {
  return number(b.pham_cap) - number(a.pham_cap)
    || number(b.canh_gioi) - number(a.canh_gioi)
    || compareText(a.ten, b.ten)
    || compareText(a.id, b.id);
}

function alive(npc) {
  return npc?.song !== false;
}

function ageOf(npc, year) {
  if (Number.isFinite(npc?.namSinh)) return Math.max(0, year - npc.namSinh);
  if (Number.isFinite(npc?.nam_sinh)) return Math.max(0, year - npc.nam_sinh);
  return Number.isFinite(npc?.tuoi) ? Math.max(0, npc.tuoi) : Infinity;
}

function isImmortalRealm(realm) {
  return number(realm, 0) > MORTAL_MAX_REALM;
}

export function hasPlayerEnteredTienGioi(run, tienGioiIds = new Set()) {
  const player = run?.nhanVat;
  if (!player) return false;
  if (isImmortalRealm(player.canhGioi ?? player.canh_gioi)) return true;
  if (player.tienGioi === true || tienGioiIds.has(player.id ?? 'player')) return true;
  const tpl = run?.realmTrip?.template ?? run?.realmTrip?.templateId ?? '';
  if (typeof tpl === 'string' && (tpl.includes('tien_vuc') || tpl.includes('tinh_tho'))) return true;
  if (run?.modData?.hong_tran_tien?.tienVucEntered === true) return true;
  return false;
}

function characterRows(run, npcTemplates, year, tienGioiIds) {
  const rows = npcEntriesOf(run?.npc)
    .map(([key, npc]) => ({ key, npc }))
    .filter(({ key, npc }) => alive(npc) && (npc?.id || key) && npc?.ten)
    .map(({ key, npc }) => {
      const id = npc.id ?? key;
      const template = npcTemplates.get(npc.goc);
      const realm = number(npc.canhGioi ?? npc.canh_gioi, 0);
      return {
        ...npc,
        age: ageOf(npc, year),
        id,
        image: npc.avatar ?? npc.anh ?? npc.hinh_anh,
        isTalent: TALENT_RANKS.has(npc.phamChat ?? npc.pham_chat)
          || TALENT_RANKS.has(template?.loai)
          || TALENT_RANKS.has(template?.pham_chat),
        isTienGioi: tienGioiIds.has(id) || npc.tienGioi === true || isImmortalRealm(realm),
      };
    });

  const player = run?.nhanVat;
  if (player?.ten && player.song !== false) {
    const pid = player.id ?? 'player';
    const realm = number(player.canhGioi ?? player.canh_gioi, 0);
    rows.push({
      ...player,
      id: pid,
      age: ageOf(player, year),
      image: player.avatar ?? player.anh ?? player.hinh_anh,
      isTalent: TALENT_RANKS.has(player.phamChat ?? player.pham_chat),
      isTienGioi: player.tienGioi === true || tienGioiIds.has(pid) || isImmortalRealm(realm),
    });
  }
  return rows;
}

function ranked(entries, score) {
  return [...entries]
    .sort(score)
    .slice(0, MAX_ENTRIES)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function toItemRow(item) {
  return {
    id: item.id,
    ten: item.ten,
    pham_cap: item.pham_cap,
    canh_gioi: item.canh_gioi,
    image: item.image ?? item.anh ?? item.hinh_anh,
  };
}

function toEnemyRow(enemy) {
  return {
    id: enemy.id,
    ten: enemy.ten,
    canh_gioi: enemy.canh_gioi ?? enemy.canhGioi ?? 0,
    tieu_canh_gioi: enemy.tieu_canh_gioi ?? enemy.tieuCanhGioi ?? 0,
    image: enemy.image ?? enemy.anh ?? enemy.hinh_anh,
    hinh_thai: enemy.hoa_hinh || enemy.hinh_thai || enemy.tag?.includes('hoa_hinh')
      ? 'Hóa hình'
      : 'Chưa hóa hình',
  };
}

function toNguLinhRow(enemy) {
  const rawKinds = Array.isArray(enemy.ngu_linh?.loai)
    ? enemy.ngu_linh.loai
    : enemy.ngu_linh?.loai
      ? [enemy.ngu_linh.loai]
      : [];
  const kindLabel = rawKinds.map((k) => NGU_LINH_LABELS[k] ?? k).filter(Boolean).join(' · ') || 'Ngự linh';
  return {
    id: enemy.id,
    ten: enemy.ten,
    canh_gioi: enemy.canh_gioi ?? enemy.canhGioi ?? 0,
    tieu_canh_gioi: enemy.tieu_canh_gioi ?? enemy.tieuCanhGioi ?? 0,
    image: enemy.image ?? enemy.anh ?? enemy.hinh_anh,
    ngu_linh_loai: kindLabel,
  };
}

export function buildRankingBoards({
  run,
  items = [],
  enemies = [],
  npcTemplates = [],
  tienGioiNpcIds = [],
  factions = [],
}) {
  const year = number(run?.nam);
  const npcTemplateMap = new Map(valuesOf(npcTemplates).map((template) => [template.id, template]));
  const tienGioiIds = new Set(tienGioiNpcIds);
  const inTienGioi = hasPlayerEnteredTienGioi(run, tienGioiIds);
  const people = characterRows(run, npcTemplateMap, year, tienGioiIds);
  const visiblePeople = inTienGioi ? people : people.filter((person) => !person.isTienGioi);

  const itemRows = valuesOf(items).filter((item) => (
    item?.id && item?.ten && (inTienGioi || number(item.pham_cap, 1) <= MORTAL_MAX_GRADE)
  ));
  const enemyRows = valuesOf(enemies).filter((enemy) => (
    enemy?.id && enemy?.ten && (inTienGioi || !isImmortalRealm(enemy.canh_gioi))
  ));
  const livingBeasts = visiblePeople.filter((person) => (
    person.race || person.loai === 'yeu_thu' || person.hoa_hinh
  ));

  return Object.fromEntries([
    ['thien_kieu', ranked(visiblePeople.filter((person) => person.isTalent), compareRealm)],
    ['tiem_long', ranked(visiblePeople.filter((person) => person.age < 100), compareRealm)],
    ['nhan_hoang', ranked(visiblePeople.filter((person) => !person.isTienGioi), compareRealm)],
    ['tien_de', inTienGioi ? ranked(people.filter((person) => person.isTienGioi), compareRealm) : []],
    ['di_hoa', ranked(itemRows.filter((item) => item.loai === 'di_hoa').map(toItemRow), compareGrade)],
    ['yeu_thu', ranked(
      [
        ...enemyRows.filter((enemy) => enemy.loai === 'yeu_thu').map(toEnemyRow),
        ...livingBeasts.map(toEnemyRow),
      ],
      compareRealm,
    )],
    ['phap_khi', ranked(itemRows.filter((item) => item.loai === 'phap_khi').map(toItemRow), compareGrade)],
    ['cong_phap', ranked(itemRows.filter((item) => item.loai === 'cong_phap').map(toItemRow), compareGrade)],
    ['ngu_linh', ranked(
      enemyRows.filter((enemy) => enemy.ngu_linh).map(toNguLinhRow),
      compareRealm,
    )],
    ['tong_mon', ranked(
      valuesOf(factions).filter((faction) => faction?.id && faction?.ten),
      (a, b) => number(b.power) - number(a.power)
        || number(b.territory) - number(a.territory)
        || number(b.members) - number(a.members)
        || compareText(a.ten, b.ten),
    )],
  ]);
}
