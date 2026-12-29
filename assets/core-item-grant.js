(function () {
  const ITEM_IDS = window.tuTienNumericItemIds;
  if (!ITEM_IDS) {
    throw new Error('Không tải được danh mục ID vật phẩm.');
  }

  const CSS = `
.hud-khung .hud-cau-hinh-vat-pham-trigger{display:inline-block;margin:5px 0 0;padding:0 2px;border:0;background:transparent;color:var(--muc-nhat);font:inherit;font-size:10px;line-height:1;opacity:.38;cursor:pointer}
.hud-khung .hud-cau-hinh-vat-pham-trigger:hover{color:var(--chu-do);opacity:.8}
.hud-khung.ui-modal-sm.hud-cau-hinh-vat-pham-dialog{position:fixed;inset:0;margin:auto;width:min(410px,calc(100vw - 28px));max-width:calc(100vw - 28px);max-height:calc(100dvh - 32px);overflow:auto;color:var(--muc);background:var(--nen-hud,var(--ui-paper,#f7f1e1))}
.hud-cau-hinh-vat-pham-dialog::backdrop{background:rgba(24,18,12,.62)}
.hud-cau-hinh-vat-pham-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;border-bottom:1px solid var(--vien-muc)}
.hud-khung .hud-cau-hinh-vat-pham-title{margin:0;color:var(--chu-do);font-size:1.1em;font-weight:700}
.hud-khung .hud-cau-hinh-vat-pham-close{margin:0;padding:0 4px;border:0;background:transparent;box-shadow:none;color:var(--muc-nhat);font-size:18px;line-height:1;cursor:pointer}
.hud-cau-hinh-vat-pham-form{display:grid;grid-template-columns:minmax(0,1fr) 90px auto;gap:8px;margin-top:14px}
.hud-khung .hud-cau-hinh-vat-pham-form input{box-sizing:border-box;min-width:0;width:100%;padding:7px 9px;border:1px solid var(--vien-muc);border-radius:1px;background:var(--giay,var(--ui-paper));color:var(--muc);font:inherit}
.hud-khung .hud-cau-hinh-vat-pham-form input:focus{outline:1px solid var(--chu-do);border-color:var(--chu-do)}
.hud-khung .hud-cau-hinh-vat-pham-form .nut-chinh{margin:0;padding:5px 14px;letter-spacing:normal}
.hud-cau-hinh-vat-pham-status{margin-top:9px;color:var(--muc-nhat);font-size:.9em}
.hud-cau-hinh-vat-pham-status[data-kind="error"]{color:#a21f18}
.hud-cau-hinh-vat-pham-status[data-kind="success"]{color:#17633a}
`;

  const style = document.createElement('style');
  style.id = 'core-item-grant-style';
  style.textContent = CSS;
  document.head.append(style);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'hud-cau-hinh-vat-pham-trigger';
  trigger.textContent = '⋯';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'core-item-grant-dialog');
  trigger.setAttribute('aria-label', 'Mở công cụ vật phẩm');

  const dialog = document.createElement('dialog');
  dialog.id = 'core-item-grant-dialog';
  dialog.className = 'hud-khung ui-modal-sm hud-cau-hinh-vat-pham-dialog';
  dialog.setAttribute('aria-labelledby', 'core-item-grant-title');
  const header = document.createElement('div');
  header.className = 'hud-cau-hinh-vat-pham-head';
  const title = document.createElement('h2');
  title.id = 'core-item-grant-title';
  title.className = 'hud-cau-hinh-vat-pham-title';
  title.textContent = 'Vật phẩm';
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'hud-cau-hinh-vat-pham-close';
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', 'Đóng');
  header.append(title, closeButton);

  const form = document.createElement('form');
  form.className = 'hud-cau-hinh-vat-pham-form';
  const itemIdInput = document.createElement('input');
  itemIdInput.type = 'text';
  itemIdInput.inputMode = 'numeric';
  itemIdInput.maxLength = 5;
  itemIdInput.autocomplete = 'off';
  itemIdInput.spellcheck = false;
  itemIdInput.placeholder = 'ID vật phẩm';
  itemIdInput.setAttribute('aria-label', 'ID số vật phẩm');
  const quantityInput = document.createElement('input');
  quantityInput.type = 'text';
  quantityInput.inputMode = 'numeric';
  quantityInput.maxLength = 16;
  quantityInput.autocomplete = 'off';
  quantityInput.spellcheck = false;
  quantityInput.placeholder = 'Số lượng';
  quantityInput.setAttribute('aria-label', 'Số lượng');
  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.className = 'nut-chinh';
  submitButton.textContent = 'Nhận';
  const status = document.createElement('div');
  status.className = 'hud-cau-hinh-vat-pham-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;

  function grant(itemIdValue, quantityValue) {
    if (!/^\d{5}$/.test(itemIdValue)) {
      return { ok: false, message: 'ID vật phẩm không hợp lệ.' };
    }
    if (!/^\d+$/.test(quantityValue)) {
      return { ok: false, message: 'Số lượng phải là số nguyên dương.' };
    }
    const quantity = Number(quantityValue);
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      return { ok: false, message: 'Số lượng phải là số nguyên dương hợp lệ.' };
    }

    const itemId = ITEM_IDS[itemIdValue];
    if (!itemId) return { ok: false, message: 'Không tìm thấy vật phẩm.' };

    const game = window.tuTien;
    if (!game || game.phase !== 'ready' || typeof game.state !== 'function') {
      return { ok: false, message: 'Game chưa sẵn sàng.' };
    }

    const state = game.state();
    const currentRun = state?.run;
    if (!currentRun?.seed || !currentRun.nhanVat) {
      return { ok: false, message: 'Hãy bắt đầu một kiếp trước.' };
    }

    const bag = game.core?.['character/bag'];
    const store = game.game?.store;
    if (!bag?.receiveToBag || !store?.setState
      || typeof game.game?.saveAllNow !== 'function' || !game.game?.env || !game.content?.items) {
      throw new Error('Không tìm thấy API túi đồ của game.');
    }
    if (game.game.locked || game.game.stepping) {
      return { ok: false, message: 'Tiến trình đang bận; hãy thử lại sau.' };
    }
    if (!game.content.items.has(itemId)) {
      throw new Error(`Không tìm thấy vật phẩm trong nội dung game: ${itemId}.`);
    }

    const previousAmount = currentRun.nhanVat.tuiDo?.[itemId] ?? 0;
    if (!Number.isSafeInteger(previousAmount) || previousAmount < 0
      || quantity > Number.MAX_SAFE_INTEGER - previousAmount) {
      return { ok: false, message: 'Số lượng vượt giới hạn có thể lưu.' };
    }

    const run = structuredClone(currentRun);
    const meta = structuredClone(state.meta ?? {});
    const context = { ...game.game.env, run, meta };
    if (!bag.receiveToBag(context, itemId, quantity, 'other')) {
      return { ok: false, message: 'Túi đồ không đủ chỗ; hãy dọn túi rồi thử lại.' };
    }

    store.setState({ run, meta });
    if (!game.game.saveAllNow()) {
      throw new Error('Game không lưu được tiến trình nhận vật phẩm.');
    }

    const updatedRun = game.state()?.run;
    if ((updatedRun?.nhanVat?.tuiDo?.[itemId] ?? 0) < previousAmount + quantity) {
      throw new Error('Game không xác nhận đã lưu vật phẩm.');
    }
    return { ok: true, message: `Đã nhận ${quantity} vật phẩm.` };
  }

  form.append(itemIdInput, quantityInput, submitButton);
  dialog.append(header, form, status);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.hidden = false;
    try {
      const result = grant(itemIdInput.value.trim(), quantityInput.value.trim());
      status.dataset.kind = result.ok ? 'success' : 'error';
      status.textContent = result.message;
      if (result.ok) {
        itemIdInput.value = '';
        quantityInput.value = '';
      }
    } catch (error) {
      console.error('[core-item-grant] Không nhận được vật phẩm:', error);
      status.dataset.kind = 'error';
      status.textContent = 'Có lỗi khi nhận vật phẩm. Hãy tải lại game rồi thử lại.';
    }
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
    itemIdInput.value = '';
    quantityInput.value = '';
    if (!dialog.isConnected) document.body.append(dialog);
    dialog.showModal();
    itemIdInput.focus();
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
