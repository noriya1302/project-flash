// "찾았다!" 엔딩 영상. 찾기 직전 화면에서 preload()를 불러 두면 누르자마자 끊기지 않는다.
// 영상이 끝내 안 나와도 6초 뒤에는 마지막 그림으로 넘어간다.
export function createEnding({ video = 'assets/road.mp4', still = 'assets/road-end.webp' } = {}) {
  const film = document.createElement('video');
  Object.assign(film, { muted: true, playsInline: true, preload: 'none' });
  for (const name of ['muted', 'playsinline']) film.setAttribute(name, '');
  film.setAttribute('aria-hidden', 'true');
  const last = new Image(); last.alt = '';
  for (const el of [film, last]) el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%';
  last.style.cssText += ';object-position:50% 10%;opacity:0;transition:opacity .5s';
  let ready = null;
  const preload = () => ready ||= fetch(video).then(r => r.ok ? r.blob() : Promise.reject(r.status))
    .then(b => { film.src = URL.createObjectURL(b); film.preload = 'auto'; last.src = still; })
    .catch(() => { film.src = video; last.src = still; });
  // box를 꽉 채워 재생하고, 끝나면 돌아온다
  async function play(box) {
    await preload();
    box.append(last);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      box.append(film); film.currentTime = 0;
      await new Promise(done => {
        const guard = setTimeout(done, 6000);
        film.onended = () => { clearTimeout(guard); done(); };
        film.play().catch(() => { clearTimeout(guard); done(); });
      });
    }
    box.append(last); void last.offsetWidth; last.style.opacity = 1;
    setTimeout(() => film.remove(), 700);
  }
  const clear = () => { film.pause(); film.remove(); last.remove(); last.style.opacity = 0; };
  return { preload, play, clear };
}
