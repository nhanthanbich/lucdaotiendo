export const RANKING_BOARDS = Object.freeze([
  { id: 'thien_kieu', title: 'Thiên Kiêu' },
  { id: 'tiem_long', title: 'Tiềm Long' },
  { id: 'nhan_hoang', title: 'Nhân Hoàng' },
  { id: 'tien_de', title: 'Tiên Đế' },
  { id: 'di_hoa', title: 'Dị Hỏa' },
  { id: 'yeu_thu', title: 'Yêu Thú' },
  { id: 'phap_khi', title: 'Pháp Khí' },
  { id: 'cong_phap', title: 'Công Pháp' },
  { id: 'ngu_linh', title: 'Ngự Linh' },
  { id: 'tong_mon', title: 'Tông Môn' },
]);

const MAX_ENTRIES = 100;
const TALENT_RANKS = new Set(['thien_kieu', 'thien_tai']);

function valuesOf(value) {
  if (value instanceof Map) return [...value.values()];
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') return Object.values(value);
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

function compareRealm(a, b) {
  return number(b.canhGioi ?? b.canh_gioi) - number(a.canhGioi ?? a.canh_gioi)
    || number(b.tieuCanhGioi ?? b.tieu_canh_gioi) - number(a.tieuCanhGioi ?? a.tieu_canh_gioi)
    || number(b.tuVi ?? b.tu_vi) - number(a.tuVi ?? a.tu_vi)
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

function npcEntriesOf(npcMap) {
  if (!npcMap) return [];
  if (npcMap instanceof Map) return [...npcMap.entries()];
  if (Array.isArray(npcMap)) return npcMap.map((npc, index) => [npc?.id ?? String(index), npc]);
  if (typeof npcMap === 'object') return Object.entries(npcMap);
  return [];
}

function characterRows(run, npcTemplates, year, tienGioiIds) {
  const rows = npcEntriesOf(run?.npc)
    .map(([key, npc]) => ({ key, npc }))
    .filter(({ key, npc }) => alive(npc) && (npc?.id || key) && npc?.ten)
    .map(({ key, npc }) => {
      const id = npc.id ?? key;
      const template = npcTemplates.get(npc.goc);
      return {
        ...npc,
        age: ageOf(npc, year),
        id,
        image: npc.avatar ?? npc.anh ?? npc.hinh_anh,
        isTalent: TALENT_RANKS.has(npc.phamChat ?? npc.pham_chat)
          || TALENT_RANKS.has(template?.loai)
          || TALENT_RANKS.has(template?.pham_chat),
        isTienGioi: tienGioiIds.has(id) || npc.tienGioi === true,
      };
    });

  const player = run?.nhanVat;
  if (player?.ten && player.song !== false) {
    rows.push({
      ...player,
      id: player.id ?? 'player',
      age: ageOf(player, year),
      image: player.avatar ?? player.anh ?? player.hinh_anh,
      isTalent: false,
      isTienGioi: player.tienGioi === true || tienGioiIds.has(player.id ?? 'player'),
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
    canh_gioi: enemy.canh_gioi,
    tieu_canh_gioi: enemy.tieu_canh_gioi,
    image: enemy.image ?? enemy.anh ?? enemy.hinh_anh,
    hinh_thai: enemy.hoa_hinh || enemy.hinh_thai || enemy.tag?.includes('hoa_hinh')
      ? 'Hóa hình'
      : 'Chưa hóa hình',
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
  const people = characterRows(run, npcTemplateMap, year, tienGioiIds);
  const itemRows = valuesOf(items).filter((item) => item?.id && item?.ten);
  const enemyRows = valuesOf(enemies).filter((enemy) => enemy?.id && enemy?.ten);
  const livingBeasts = people.filter((person) => (
    person.race || person.loai === 'yeu_thu' || person.hoa_hinh
  ));

  return Object.fromEntries([
    ['thien_kieu', ranked(people.filter((person) => person.isTalent), compareRealm)],
    ['tiem_long', ranked(people.filter((person) => person.age < 100), compareRealm)],
    ['nhan_hoang', ranked(people.filter((person) => !person.isTienGioi), compareRealm)],
    ['tien_de', ranked(people.filter((person) => person.isTienGioi), compareRealm)],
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
    ['ngu_linh', ranked(itemRows.filter((item) => item.loai === 'yeu_tai').map(toItemRow), compareGrade)],
    ['tong_mon', ranked(
      valuesOf(factions).filter((faction) => faction?.id && faction?.ten),
      (a, b) => number(b.power) - number(a.power)
        || number(b.territory) - number(a.territory)
        || number(b.members) - number(a.members)
        || compareText(a.ten, b.ten),
    )],
  ]);
}
