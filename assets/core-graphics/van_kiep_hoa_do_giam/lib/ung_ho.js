// Bảng "Ủng hộ tác giả": thông tin chuyển khoản, nút sao chép số tài khoản.
export const NGAN_HANG = 'Vietcombank';
export const SO_TAI_KHOAN = '0381000398787';

export function dangKyBangUngHo(tt, mod) {
  const kit = tt.ui.kit;
  mod.ui.addPanel({
    id: 'ung_ho',
    title: 'Ủng hộ tác giả',
    mount(el) {
      const hop = document.createElement('div');
      hop.style.cssText = 'display:flex;flex-direction:column;gap:8px;font-size:calc(13px * var(--co-chu, 1));line-height:1.6';
      const loi = document.createElement('div');
      loi.textContent = 'Mod miễn phí. Nếu bạn thấy hay và muốn mời tác giả (Thái Bình Dương) một ly cà phê thì chuyển khoản theo thông tin dưới đây, không bắt buộc. Cảm ơn bạn đã chơi!';
      const tk = document.createElement('div');
      tk.style.cssText = 'padding:8px 10px;border:1px solid var(--vien-hud, #cbb994);border-radius:4px;white-space:pre-line';
      tk.textContent = `Ngân hàng: ${NGAN_HANG}\nSố tài khoản: ${SO_TAI_KHOAN}`;
      const sao = async () => {
        try { await navigator.clipboard.writeText(SO_TAI_KHOAN); tt.ui.toast('Đã sao chép số tài khoản'); }
        catch {
          const t = document.createElement('textarea'); t.value = SO_TAI_KHOAN; document.body.append(t); t.select();
          try { document.execCommand('copy'); tt.ui.toast('Đã sao chép số tài khoản'); } catch { tt.ui.toast(`Số tài khoản: ${SO_TAI_KHOAN}`); }
          t.remove();
        }
      };
      hop.append(loi, tk, kit.actionBar({ buttons: [{ text: 'Sao chép số tài khoản', kind: 'primary', onClick: sao }] }));
      el.append(hop);
    },
  });
}
