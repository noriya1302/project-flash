// 차오르는 달. 고른 물건이 달이 되고, 어디 있는지 알아갈수록 아래에서부터 차오른다.
// const moon = await createMoon('assets/moon.webp'); box.append(moon.canvas); moon.set(.4);
const SIZE = 320;
const mix = (a, b, t) => a + (b - a) * t;

export async function createMoon(src) {
  const photo = new Image(); photo.src = src; await photo.decode();
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(photo, 0, 0, SIZE, SIZE);
  const face = ctx.getImageData(0, 0, SIZE, SIZE), full = new Uint8ClampedArray(face.data), height = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const x = (i % SIZE + .5) / SIZE * 2 - 1, y = ((i / SIZE | 0) + .5) / SIZE * 2 - 1;
    height[i] = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  }
  // phase: -0.3이면 거의 가려진 달, 0이면 아래만 가늘게, 1이면 보름달
  function set(phase) {
    const d = face.data, edge = phase < 0 ? mix(.625, 1.25, -phase / .3) : mix(.625, -1.3, phase);
    const k = Math.max(-1, Math.min(1, edge)), z = k / Math.sqrt(Math.max(.0004, 1 - k * k)), len = Math.hypot(1, z), over = edge - k;
    for (let i = 0, q = 0; i < SIZE * SIZE; i++, q += 4) {
      if (!full[q + 3]) continue;
      const y = ((i / SIZE | 0) + .5) / SIZE * 2 - 1;
      let t = ((y - height[i] * z) / len - over) / .4 + .35;
      if (z < -60) t = 1;
      t = Math.max(0, Math.min(1, t)); t = t * t * (3 - 2 * t);
      const g = (full[q] + full[q + 1] + full[q + 2]) / 765, w = (.55 + .75 * g) * (1 - t), m = (.4 + .6 * t) * t;
      d[q] = 14 * w + full[q] * m; d[q + 1] = 24 * w + full[q + 1] * m; d[q + 2] = 32 * w + full[q + 2] * m;
    }
    ctx.putImageData(face, 0, 0);
  }
  set(0);
  return { canvas, set };
}
