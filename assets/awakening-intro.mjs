// Called by the new-character confirmation handler only, never by save loading.
export const awakeningLines = Object.freeze([
  'Đau đầu quá… Mình ngủ quên ngoài trời từ lúc nào vậy?',
  'Khoan đã. Trước khi nhắm mắt, mình còn đang nằm trong phòng. Sao giờ dưới lưng lại toàn cỏ ướt?',
  'Bóng người dưới suối kia… Mình giơ tay, người ấy cũng giơ tay. Đây là mặt mình sao?',
  'Vừa rồi có người đứng trên một thanh kiếm bay qua đỉnh núi… Mình thật sự đã xuyên không rồi ư?',
  'Bình tĩnh nào. Phía chân núi có khói bếp. Cứ xuống đó hỏi xem đây là đâu đã.'
]);

let pending;
export function showAwakening() {
  if (pending) return pending;
  const dialog = document.createElement('dialog');
  dialog.lang = 'vi';
  dialog.setAttribute('aria-label', 'Tỉnh giấc bên suối');
  dialog.style.cssText = 'background:radial-gradient(ellipse at 50% 80%,#194443,#080f1c 78%);color:#fff8df;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0';
  dialog.innerHTML = `<section style="min-height:100%;display:grid;place-content:center;justify-items:center;gap:1.5rem;text-align:center">
    <span style="color:#e5cb8e;letter-spacing:.22em">TỈNH GIẤC BÊN SUỐI</span>
    <p aria-live="polite" style="width:min(84vw,34rem);font:clamp(18px,3vw,24px)/1.75 Georgia,serif;color:inherit"></p>
    <button type="button" autofocus style="cursor:pointer;border:1px solid #e5cb8e;border-radius:2rem;padding:.75rem 2rem;background:#102c32;color:#fff8df;font:inherit">Tiếp tục</button>
  </section>`;
  const line = dialog.querySelector('p');
  const next = dialog.querySelector('button');
  let step = 0;
  line.textContent = awakeningLines[step];
  dialog.oncancel = event => event.preventDefault();
  next.onclick = () => {
    if (++step >= awakeningLines.length) return dialog.close();
    line.textContent = awakeningLines[step];
    if (step === awakeningLines.length - 1) next.textContent = 'Xuống núi';
  };
  document.body.append(dialog);
  try { dialog.showModal(); } catch (error) { dialog.remove(); throw error; }
  pending = new Promise(resolve => {
    dialog.onclose = () => {
      dialog.remove();
      pending = undefined;
      resolve();
    };
  });
  return pending;
}
