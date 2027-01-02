import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRankingBoards, hasPlayerEnteredTienGioi, RANKING_BOARDS } from '../assets/core-mods/xep_hang/rankings.js';

test('all agreed boards are present and show only real candidates', () => {
  const boards = buildRankingBoards({ run: { nam: 100, npc: {} } });
  assert.deepEqual(RANKING_BOARDS.map((board) => board.id), [
    'thien_kieu',
    'tiem_long',
    'nhan_hoang',
    'tien_de',
    'di_hoa',
    'yeu_thu',
    'phap_khi',
    'cong_phap',
    'ngu_linh',
    'tong_mon',
  ]);
  assert.ok(Object.values(boards).every((entries) => entries.length === 0));
});

test('mortal player cannot see Tiên Đế board or immortal NPCs/items until crossing Tiên Môn', () => {
  const run = {
    nam: 100,
    npc: {
      young: { id: 'young', ten: 'Thiếu niên', namSinh: 50, canhGioi: 2, song: true },
      talented: { id: 'talented', ten: 'Thiên tài', namSinh: 20, canhGioi: 4, phamChat: 'thien_tai', song: true },
      immortal: { id: 'immortal', ten: 'Chân Tiên', namSinh: -500, canhGioi: 7, song: true },
      dead: { id: 'dead', ten: 'Đã mất', namSinh: 10, canhGioi: 5, song: false },
    },
    nhanVat: { id: 'player', ten: 'Người chơi', namSinh: 70, canhGioi: 1, song: true },
  };
  const items = [
    { id: 'item.mortal', ten: 'Phàm Kiếm', loai: 'phap_khi', pham_cap: 5 },
    { id: 'item.immortal', ten: 'Tiên Kiếm', loai: 'phap_khi', pham_cap: 10 },
  ];

  const mortalBoards = buildRankingBoards({ run, items });
  assert.equal(hasPlayerEnteredTienGioi(run), false);
  assert.deepEqual(mortalBoards.tien_de, []);
  assert.deepEqual(mortalBoards.nhan_hoang.map((e) => e.id), ['talented', 'young', 'player']);
  assert.deepEqual(mortalBoards.phap_khi.map((e) => e.id), ['item.mortal']);

  const ascendedRun = { ...run, nhanVat: { ...run.nhanVat, canhGioi: 6, tienGioi: true } };
  const immortalBoards = buildRankingBoards({ run: ascendedRun, items });
  assert.equal(hasPlayerEnteredTienGioi(ascendedRun), true);
  assert.deepEqual(immortalBoards.tien_de.map((e) => e.id), ['immortal', 'player']);
  assert.deepEqual(immortalBoards.nhan_hoang.map((e) => e.id), ['talented', 'young']);
  assert.deepEqual(immortalBoards.phap_khi.map((e) => e.id), ['item.immortal', 'item.mortal']);
});

test('tie-breaking uses talent, spirit root, stats, and younger age at equal realm', () => {
  const boards = buildRankingBoards({
    run: {
      nam: 200,
      npc: {
        older_normal: { id: 'older_normal', ten: 'Lão Tu', namSinh: 50, canhGioi: 3, phamChat: 'pham', song: true },
        younger_genius: { id: 'younger_genius', ten: 'Thiên Kiêu', namSinh: 150, canhGioi: 3, phamChat: 'thien_kieu', linhCan: { pham: 'thien' }, song: true },
        older_genius: { id: 'older_genius', ten: 'Tiền Bối', namSinh: 100, canhGioi: 3, phamChat: 'thien_kieu', linhCan: { pham: 'thien' }, song: true },
      },
    },
  });
  assert.deepEqual(boards.nhan_hoang.map((e) => e.id), ['younger_genius', 'older_genius', 'older_normal']);
});

test('item, beast, and ngu_linh boards rank by actual game data and stop at 100', () => {
  const items = Array.from({ length: 105 }, (_, index) => ({
    id: `item.${index}`,
    ten: `Pháp khí ${index}`,
    loai: 'phap_khi',
    pham_cap: (index % 8) + 1,
  }));
  const boards = buildRankingBoards({
    run: { nam: 0, npc: {} },
    items,
    enemies: [
      { id: 'enemy.beast', ten: 'Yêu thú', loai: 'yeu_thu', canh_gioi: 4, ngu_linh: { loai: ['linh_thu'] } },
      { id: 'enemy.ghost', ten: 'Oán Linh', loai: 'yeu_thu', canh_gioi: 3, ngu_linh: { loai: ['hon'] } },
      { id: 'enemy.person', ten: 'Tu sĩ', loai: 'tu_si', canh_gioi: 5 },
    ],
  });

  assert.equal(boards.phap_khi.length, 100);
  assert.deepEqual(boards.ngu_linh.map((e) => e.id), ['enemy.beast', 'enemy.ghost']);
  assert.equal(boards.ngu_linh[0].ngu_linh_loai, 'Linh thú');
  assert.equal(boards.ngu_linh[1].ngu_linh_loai, 'Quỷ hồn');
});

test('keyed run.npc entries without inner id property are ranked properly', () => {
  const boards = buildRankingBoards({
    run: {
      nam: 100,
      npc: {
        npc_key_1: { ten: 'Vương Lâm', namSinh: 20, canhGioi: 3, phamChat: 'thien_kieu', song: true },
        npc_key_2: { ten: 'Lý Mộ Uyển', namSinh: 40, canhGioi: 2, song: true },
      },
      nhanVat: { id: 'player', ten: 'Lục Minh', namSinh: 88, canhGioi: 0, song: true },
    },
  });

  assert.deepEqual(boards.thien_kieu.map((entry) => entry.id), ['npc_key_1']);
  assert.deepEqual(boards.tiem_long.map((entry) => entry.id), ['npc_key_1', 'npc_key_2', 'player']);
  assert.deepEqual(boards.nhan_hoang.map((entry) => entry.id), ['npc_key_1', 'npc_key_2', 'player']);
});
