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
    BANG999: {
      items: [
        ['item.van_tai_han_tinh', 1],
        ['item.thien_bang_cung', 1],
        ['item.bang_phach_dan', 10],
        ['item.tinh_phach_dan', 10],
        ['item.han_tuy_dan', 10],
        ['item.huyen_bang_diem', 1],
        ['item.cuu_thien_huyen_bang_hoa', 1],
        ['item.thai_hu_chu', 1],
        ['item.hon_nguyen_dan_dinh', 1],
        ['item.tu_bao_bon', 1],
        ['item.luan_hoi_chan_kinh', 1],
        ['item.luyen_hon_quyet', 1],
        ['item.bach_quy_chan_kinh', 1],
        ['item.han_phach_chu', 1],
        ['item.quy_khoc_thuat', 1],
      ],
      stones: 222222,
    },
  };
  const CSS = `
.hud-khung .hud-cau-hinh-qua-tang-trigger{display:inline-block;margin-top:7px;padding:0;border:0;background:transparent;color:var(--muc-nhat);font:inherit;font-size:calc(11px * var(--co-chu,1));opacity:.68;cursor:pointer}
.hud-khung .hud-cau-hinh-qua-tang-trigger:hover{color:var(--chu-do);opacity:1;text-decoration:underline}
.hud-khung.ui-modal-sm.hud-cau-hinh-qua-tang-dialog{position:fixed;inset:0;margin:auto;width:min(380px,calc(100vw - 28px));max-width:calc(100vw - 28px);max-height:calc(100dvh - 32px);overflow:auto;color:var(--muc);background:var(--nen-hud,var(--ui-paper,#f7f1e1))}
.hud-cau-hinh-qua-tang-dialog::backdrop{background:rgba(24,18,12,.62)}
.hud-cau-hinh-qua-tang-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;border-bottom:1px solid var(--vien-muc)}
.hud-khung .hud-cau-hinh-qua-tang-title{margin:0;color:var(--chu-do);font-size:1.1em;font-weight:700}
.hud-khung .hud-cau-hinh-qua-tang-close{margin:0;padding:0 4px;border:0;background:transparent;box-shadow:none;color:var(--muc-nhat);font-size:18px;line-height:1;cursor:pointer}
.hud-cau-hinh-qua-tang-form{display:flex;gap:8px;margin-top:14px}
.hud-khung .hud-cau-hinh-qua-tang-form input{min-width:0;flex:1;padding:7px 9px;border:1px solid var(--vien-muc);border-radius:1px;background:var(--giay,var(--ui-paper));color:var(--muc);font:inherit;text-transform:uppercase}
.hud-khung .hud-cau-hinh-qua-tang-form input:focus{outline:1px solid var(--chu-do);border-color:var(--chu-do)}
.hud-khung .hud-cau-hinh-qua-tang-form .nut-chinh{margin:0;padding:5px 14px;letter-spacing:normal}
.hud-cau-hinh-qua-tang-status{margin-top:9px;color:var(--muc-nhat);font-size:.9em}
.hud-cau-hinh-qua-tang-status[data-kind="error"]{color:#a21f18}
.hud-cau-hinh-qua-tang-status[data-kind="success"]{color:#17633a}
`;

  const style = document.createElement('style');
  style.id = 'core-gift-codes-style';
  style.textContent = CSS;
  document.head.append(style);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'hud-cau-hinh-qua-tang-trigger';
  trigger.textContent = 'Mã quà';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'core-gift-codes-dialog');
  trigger.setAttribute('aria-label', 'Mở ô nhập mã quà tặng');

  const dialog = document.createElement('dialog');
  dialog.id = 'core-gift-codes-dialog';
  dialog.className = 'hud-khung ui-modal-sm hud-cau-hinh-qua-tang-dialog';
  dialog.setAttribute('aria-labelledby', 'core-gift-codes-title');
  const header = document.createElement('div');
  header.className = 'hud-cau-hinh-qua-tang-head';
  const title = document.createElement('h2');
  title.id = 'core-gift-codes-title';
  title.className = 'hud-cau-hinh-qua-tang-title';
  title.textContent = 'Đổi quà';
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'hud-cau-hinh-qua-tang-close';
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', 'Đóng');
  header.append(title, closeButton);

  const form = document.createElement('form');
  form.className = 'hud-cau-hinh-qua-tang-form';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 40;
  input.autocomplete = 'off';
  input.autocapitalize = 'characters';
  input.spellcheck = false;
  input.placeholder = 'Nhập mã';
  input.setAttribute('aria-label', 'Mã quà tặng');
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'nut-chinh';
  button.textContent = 'Đổi';
  const status = document.createElement('div');
  status.className = 'hud-cau-hinh-qua-tang-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;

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
    if (!gift) return { ok: false, message: 'Mã không hợp lệ.' };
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
      message: 'Đổi quà thành công.',
    };
  }

  function submit() {
    const code = normalize(input.value);
    status.hidden = false;
    if (!code) {
      status.dataset.kind = 'error';
      status.textContent = 'Hãy nhập mã.';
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

  form.append(input, button);
  dialog.append(header, form, status);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => trigger.focus());
  trigger.addEventListener('click', () => {
    status.hidden = true;
    status.textContent = '';
    status.removeAttribute('data-kind');
    input.value = '';
    if (!dialog.isConnected) document.body.append(dialog);
    dialog.showModal();
    input.focus();
  });

  function attachTrigger() {
    if (trigger.isConnected) return;
    const region = document.querySelector('.hud-cau-hinh-thong-tin');
    if (region) region.append(trigger);
  }

  const observer = new MutationObserver(attachTrigger);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  attachTrigger();
})();
