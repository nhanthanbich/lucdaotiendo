import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRankingBoards, RANKING_BOARDS } from '../assets/core-mods/xep_hang/rankings.js';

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

test('person boards filter by age, talent, life, and persisted Tiên Giới IDs', () => {
  const boards = buildRankingBoards({
    run: {
      nam: 100,
      npc: {
        young: { id: 'young', ten: 'Thiếu niên', namSinh: 50, canhGioi: 2, song: true },
        talented: { id: 'talented', ten: 'Thiên tài', namSinh: 20, canhGioi: 4, phamChat: 'thien_tai', song: true },
        immortal: { id: 'immortal', ten: 'Tiên nhân', namSinh: -500, canhGioi: 16, song: true },
        dead: { id: 'dead', ten: 'Đã mất', namSinh: 10, canhGioi: 15, song: false },
      },
      nhanVat: { id: 'player', ten: 'Người chơi', namSinh: 70, canhGioi: 1, song: true },
    },
    npcTemplates: [{ id: 'npc.talent', loai: 'thien_kieu' }],
    tienGioiNpcIds: ['immortal'],
  });

  assert.deepEqual(boards.tiem_long.map((entry) => entry.id), ['talented', 'young', 'player']);
  assert.deepEqual(boards.thien_kieu.map((entry) => entry.id), ['talented']);
  assert.deepEqual(boards.nhan_hoang.map((entry) => entry.id), ['talented', 'young', 'player']);
  assert.deepEqual(boards.tien_de.map((entry) => entry.id), ['immortal']);
});

test('Tiên Giới flags classify player and NPC exclusively without modifying the save', () => {
  const npc = Object.freeze({ id: 'ascended', ten: 'Tiên nhân', canhGioi: 16, song: true, tienGioi: true });
  for (const tienGioi of [undefined, false, true]) {
    const nhanVat = Object.freeze({ id: 'hero', ten: 'Người chơi', canhGioi: 12, song: true, ...(tienGioi === undefined ? {} : { tienGioi }) });
    const run = Object.freeze({ nam: 100, npc: Object.freeze({ ascended: npc }), nhanVat });
    const { nhan_hoang, tien_de } = buildRankingBoards({ run });
    assert.deepEqual(nhan_hoang.map(row => row.id), tienGioi ? [] : ['hero']);
    assert.deepEqual(tien_de.map(row => row.id).sort(), tienGioi ? ['ascended', 'hero'] : ['ascended']);
  }
});

test('item and beast boards rank by actual game data and stop at 100', () => {
  const items = Array.from({ length: 105 }, (_, index) => ({
    id: `item.${index}`,
    ten: `Pháp khí ${index}`,
    loai: 'phap_khi',
    pham_cap: index,
  }));
  const boards = buildRankingBoards({
    run: { nam: 0, npc: {} },
    items,
    enemies: [
      { id: 'enemy.beast', ten: 'Yêu thú', loai: 'yeu_thu', canh_gioi: 4 },
      { id: 'enemy.person', ten: 'Tu sĩ', loai: 'tu_si', canh_gioi: 16 },
    ],
  });

  assert.equal(boards.phap_khi.length, 100);
  assert.equal(boards.phap_khi[0].id, 'item.104');
  assert.deepEqual(boards.yeu_thu.map((entry) => entry.id), ['enemy.beast']);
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
