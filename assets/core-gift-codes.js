(function () {
  const normalize = (value) => String(value ?? '').trim().toUpperCase().replace(/\s+/g, '');
  const REDEEMED_FLAG_PREFIX = 'gift_code_redeemed';
  const GIFT_CODES = {
    AM999: {
      items: [
        ['item.trung_phe_hon_nghi', 1],
        ['item.van_doc_ho_lo', 1],
        ['item.trung_chau_thong_thien_luc', 1],
        ['item.thai_hu_chu', 1],
        ['item.huyen_am_hac_hoa', 1],
        ['item.tu_bao_bon', 1],
      ],
      stones: 12345,
    },
  };
  const CSS = `
.hud-cau-hinh-qua-tang{margin-top:14px;padding:12px;border:1px solid #b59a64;border-radius:5px;background:linear-gradient(135deg,rgba(255,251,238,.97),rgba(238,225,195,.94));box-shadow:0 2px 8px rgba(61,43,18,.1)}
.hud-cau-hinh-qua-tang-tieu-de{font-weight:700;color:#7b211a}.hud-cau-hinh-qua-tang-mo-ta{margin-top:3px;color:#675943;font-size:.9em}
.hud-cau-hinh-qua-tang-hang{display:flex;gap:7px;margin-top:8px}.hud-cau-hinh-qua-tang-hang input{min-width:0;flex:1;padding:7px 9px;border:1px solid #a88d60;border-radius:3px;background:#fffdf6;color:#2f2a22;font:inherit;text-transform:uppercase}
.hud-cau-hinh-qua-tang-hang button{padding:7px 12px;border:1px solid #7b211a;border-radius:3px;background:#8c241b;color:#fff6df;font:inherit;font-weight:700;cursor:pointer}
.hud-cau-hinh-qua-tang-trang-thai{min-height:1.2em;margin-top:5px;color:#716348;font-size:.88em}.hud-cau-hinh-qua-tang-trang-thai[data-kind="error"]{color:#a21f18}.hud-cau-hinh-qua-tang-trang-thai[data-kind="success"]{color:#17633a}
@media(max-width:520px){.hud-cau-hinh-qua-tang-hang{flex-direction:column}.hud-cau-hinh-qua-tang-hang button{width:100%}}
`;

  const style = document.createElement('style');
  style.id = 'core-gift-codes-style';
  style.textContent = CSS;
  document.head.append(style);

  const panel = document.createElement('section');
  panel.className = 'hud-cau-hinh-qua-tang';
  panel.setAttribute('aria-label', 'Nhập mã quà tặng');
  const title = document.createElement('div');
  title.className = 'hud-cau-hinh-qua-tang-tieu-de';
  title.textContent = 'Mã quà tặng';
  const description = document.createElement('div');
  description.className = 'hud-cau-hinh-qua-tang-mo-ta';
  description.textContent = 'Mã AM999 nhận 6 vật phẩm và 12.345 linh thạch; mỗi kiếp đổi một lần.';
  const row = document.createElement('div');
  row.className = 'hud-cau-hinh-qua-tang-hang';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 40;
  input.autocomplete = 'off';
  input.autocapitalize = 'characters';
  input.spellcheck = false;
  input.placeholder = 'Nhập mã quà tặng';
  input.setAttribute('aria-label', 'Mã quà tặng');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Đổi mã';
  const status = document.createElement('div');
  status.className = 'hud-cau-hinh-qua-tang-trang-thai';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Mã AM999 đang phát hành.';

  function redeem(code) {
    const game = window.tuTien;
    if (!game || game.phase !== 'ready' || typeof game.state !== 'function') {
      return { ok: false, message: 'Game chưa sẵn sàng để đổi mã.' };
    }

    const state = game.state();
    const currentRun = state?.run;
    if (!currentRun?.seed || !currentRun.nhanVat) {
      return { ok: false, message: 'Hãy bắt đầu một kiếp trước khi đổi mã.' };
    }

    const gift = Object.prototype.hasOwnProperty.call(GIFT_CODES, code) ? GIFT_CODES[code] : null;
    if (!gift) return { ok: false, message: 'Mã quà tặng không hợp lệ.' };
    const redeemedFlag = `${REDEEMED_FLAG_PREFIX}_${code}`;
    if (currentRun.flags?.[redeemedFlag]) {
      return { ok: false, message: 'Mã này đã được đổi trong kiếp hiện tại.' };
    }

    const bag = game.core?.['character/bag'];
    const effects = game.core?.['kernel/effects'];
    const store = game.game?.store;
    if (!bag?.receiveToBag || !effects?.addStones || !store?.setState
      || typeof game.game?.saveAllNow !== 'function' || !game.game?.env || !game.content?.items) {
      throw new Error('Không tìm thấy API túi đồ hoặc linh thạch của game.');
    }
    if (game.game.locked || game.game.stepping) {
      return { ok: false, message: 'Tiến trình đang bận hoặc bị khóa lưu; hãy thử lại sau.' };
    }
    for (const [itemId] of gift.items) {
      if (!game.content.items.has(itemId)) throw new Error(`Không tìm thấy vật phẩm ${itemId}.`);
    }

    const run = structuredClone(currentRun);
    const meta = structuredClone(state.meta ?? {});
    const context = { ...game.game.env, run, meta };
    for (const [itemId, amount] of gift.items) {
      if (!bag.receiveToBag(context, itemId, amount, 'other')) {
        return { ok: false, message: 'Túi đồ không đủ chỗ; mã chưa bị tiêu thụ. Hãy dọn túi rồi thử lại.' };
      }
    }
    effects.addStones(context, gift.stones);

    run.flags = { ...run.flags, [redeemedFlag]: true };
    store.setState({ run, meta });
    if (!game.game.saveAllNow()) {
      throw new Error('Game không lưu được tiến trình nhận thưởng.');
    }

    const updatedRun = game.state()?.run;
    if (!updatedRun?.flags?.[redeemedFlag]
      || gift.items.some(([itemId, amount]) => (updatedRun.nhanVat.tuiDo[itemId] ?? 0) < (currentRun.nhanVat.tuiDo[itemId] ?? 0) + amount)
      || updatedRun.nhanVat.linhThach < currentRun.nhanVat.linhThach + gift.stones) {
      throw new Error('Game không xác nhận đã lưu đầy đủ phần thưởng.');
    }

    return {
      ok: true,
      message: `Đổi ${code} thành công: ${gift.items.length} vật phẩm và ${new Intl.NumberFormat('vi-VN').format(gift.stones)} linh thạch.`,
    };
  }

  function submit() {
    const code = normalize(input.value);
    if (!code) {
      status.dataset.kind = 'error';
      status.textContent = 'Hãy nhập mã quà tặng.';
      return;
    }

    try {
      const result = redeem(code);
      status.dataset.kind = result.ok ? 'success' : 'error';
      status.textContent = result.message;
      if (result.ok) input.value = '';
    } catch (error) {
      console.error('[core-gift-codes] Không đổi được mã:', error);
      status.dataset.kind = 'error';
      status.textContent = 'Có lỗi khi nhận thưởng. Hãy tải lại game rồi thử lại.';
    }
  }

  button.addEventListener('click', submit);
  input.addEventListener('keydown', (event) => { if (event.key === 'Enter') submit(); });
  row.append(input, button);
  panel.append(title, description, row, status);

  function attachPanel() {
    if (panel.isConnected) return;
    const region = document.querySelector('.hud-cau-hinh-thong-tin');
    if (region) region.append(panel);
  }

  const observer = new MutationObserver(attachPanel);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  attachPanel();
})();
