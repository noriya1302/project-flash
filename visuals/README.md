# 화면 효과

라이브러리 없이 쓰는 자바스크립트 모듈이다. [`demo.html`](demo.html)에서 모두 볼 수 있다. 모듈이라 파일을 바로 열면 안 되고 서버로 열어야 한다(`npx serve` 또는 `python3 -m http.server`).

| 파일 | 하는 일 | 쓰는 법 |
|---|---|---|
| `sky.js` | 밤하늘과 깜빡이는 별 | `paintSky(canvas, 폭, 높이)`, `addStars(상자)` |
| `beam.js` | 손전등 빛 | `createBeam(canvas)` → `resize(폭, 높이)`, `draw({ from, to, radius, power })` |
| `moon.js` | 차오르는 달 | `await createMoon(그림 주소)` → `set(0~1)` |
| `ending.js` | 엔딩 영상 재생 | `createEnding({ video, still })` → `preload()`, `play(상자)`, `clear()` |
| `shader.js` | `sky.js`와 `beam.js`가 함께 쓰는 부분 | 직접 부르지 않는다 |

- 손전등 그림(`assets/torch.webp`)은 폭 78px로 놓고, 렌즈 한가운데(왼쪽에서 39px, 위에서 8px)를 `from`에 맞춘다.
- 밤하늘은 한 번만 그린다. 화면 크기가 바뀔 때만 다시 그린다.
- `preload()`는 엔딩 바로 앞 화면에서 부른다.
- 그림 효과만 들어 있다. 무엇을 물을지, 어디를 볼지 정하는 기능은 없다.
