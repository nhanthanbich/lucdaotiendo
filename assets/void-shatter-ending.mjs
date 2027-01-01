// Triggered when the player reaches the highest realm and clicks "Phá toái hư không".
export const voidShatterLines = Object.freeze([
  'Đỉnh phong đại đạo đã ở dưới chân. Một chưởng khẽ vung, hư không trước mắt bỗng rạn nứt như mặt gương.',
  'Từ khe nứt tối thẫm kia, không phải linh khí cuồng bạo, mà là tiếng quạt máy rè rè… và mùi nắng quen thuộc của căn phòng năm nào.',
  'Ngàn vạn năm tu hành, bao lần sinh tử, bao người từng gặp rồi lại ly biệt… hóa ra tất cả chỉ để đi hết một vòng tìm đường về.',
  'Ngươi khẽ ngoảnh lại nhìn trời đất mênh mông lần cuối, thu hết đạo quả vào lòng, rồi bước thẳng vào vết rách hư không.',
  'Ánh sáng vỡ òa. Khi mở mắt ra… trần nhà quen thuộc đang ở ngay trước mặt. Mình về nhà rồi.'
]);

let pending;
export function showVoidShatterEnding() {
  if (pending) return pending;
  const dialog = document.createElement('dialog');
  dialog.lang = 'vi';
  dialog.setAttribute('aria-label', 'Phá toái hư không');
  dialog.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#151b36 0%,#070a14 58%,#020308 100%);color:#fff8df;transition:background .8s ease';
  dialog.innerHTML = `<style>
    .vse-wrap{position:relative;min-height:100%;display:grid;place-content:center;justify-items:center;gap:1.5rem;text-align:center;padding:24px;box-sizing:border-box}
    .vse-rift{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.75;transition:transform .7s ease,opacity .7s ease}
    .vse-rift path{fill:none;stroke-linecap:round;stroke-linejoin:round;transition:stroke-width .6s ease,opacity .6s ease}
    .vse-glow{position:absolute;width:min(68vw,460px);height:min(68vw,460px);border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,232,175,.14) 0%,rgba(143,193,255,.08) 42%,transparent 72%);transform:scale(.55);opacity:.4;transition:transform .8s ease,opacity .8s ease}
    .vse-eyebrow{position:relative;z-index:1;color:#e5cb8e;letter-spacing:.26em;font-size:13px;text-transform:uppercase}
    .vse-line{position:relative;z-index:1;width:min(86vw,36rem);margin:0;font:clamp(18px,3vw,23px)/1.8 Georgia,serif;color:#fff8df;text-shadow:0 2px 18px rgba(0,0,0,.75)}
    .vse-btn{position:relative;z-index:1;cursor:pointer;border:1px solid #e5cb8e;border-radius:2rem;padding:.75rem 2.1rem;background:rgba(16,28,50,.85);color:#fff8df;font:15px/1.2 Georgia,serif;letter-spacing:.04em;transition:background .25s ease,transform .2s ease}
    .vse-btn:hover{background:rgba(42,60,96,.95);transform:translateY(-1px)}
    .vse-step-4 .vse-glow{transform:scale(1.35);opacity:.95;background:radial-gradient(circle,rgba(255,246,214,.42) 0%,rgba(229,203,142,.18) 46%,transparent 74%)}
    .vse-step-4 .vse-rift{transform:scale(1.18);opacity:.95}
    @media (prefers-reduced-motion:reduce){.vse-rift,.vse-glow,.vse-btn,dialog{transition:none!important}}
  </style>
  <section class="vse-wrap vse-step-0">
    <div class="vse-glow" aria-hidden="true"></div>
    <svg class="vse-rift" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M510 40 L488 150 L525 235 L472 320 L518 415 L490 560" stroke="rgba(229,203,142,0.75)" stroke-width="2.5"/>
      <path d="M488 150 L430 195 M525 235 L585 210 M472 320 L410 355 M518 415 L575 450" stroke="rgba(164,208,255,0.45)" stroke-width="1.5"/>
    </svg>
    <span class="vse-eyebrow">PHÁ TOÁI HƯ KHÔNG</span>
    <p class="vse-line" aria-live="polite"></p>
    <button type="button" class="vse-btn" autofocus>Tiếp tục</button>
  </section>`;

  const wrap = dialog.querySelector('.vse-wrap');
  const line = dialog.querySelector('.vse-line');
  const next = dialog.querySelector('.vse-btn');
  const glow = dialog.querySelector('.vse-glow');
  const mainCrack = dialog.querySelector('.vse-rift path');
  let step = 0;

  const syncVisual = () => {
    wrap.className = `vse-wrap vse-step-${step}`;
    if (step < voidShatterLines.length - 1) {
      const ratio = step / (voidShatterLines.length - 1);
      glow.style.transform = `scale(${(0.55 + ratio * 0.55).toFixed(2)})`;
      glow.style.opacity = (0.4 + ratio * 0.4).toFixed(2);
      mainCrack.setAttribute('stroke-width', (2.5 + step * 1.4).toFixed(1));
    } else {
      glow.style.transform = '';
      glow.style.opacity = '';
      mainCrack.setAttribute('stroke-width', '9');
      dialog.style.background = 'radial-gradient(ellipse at 50% 45%,#3a3122 0%,#141726 58%,#060811 100%)';
    }
  };

  line.textContent = voidShatterLines[step];
  syncVisual();
  dialog.oncancel = event => event.preventDefault();
  next.onclick = () => {
    if (++step >= voidShatterLines.length) return dialog.close();
    line.textContent = voidShatterLines[step];
    syncVisual();
    if (step === voidShatterLines.length - 1) next.textContent = 'Trở về nhà';
  };

  document.body.append(dialog);
  try { dialog.showModal(); } catch (error) { dialog.remove(); throw error; }
  pending = new Promise(resolve => {
    dialog.onclose = () => {
      dialog.remove();
      pending = undefined;
      resolve(true);
    };
  });
  return pending;
}
