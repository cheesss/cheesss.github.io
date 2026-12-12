type Point = [number, number, number];
type Pixel = [number, number] | Point;

// The deterministic sample describes an illustrative mug, not an experimental reconstruction.
export function mountMug(figure: HTMLElement) {
  const canvas = figure.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  if (!ctx) return;
  const buttons = Array.from(figure.querySelectorAll('.mode button'));
  figure.querySelector<HTMLElement>('.fallback')!.hidden = true;
  figure.querySelector<HTMLElement>('.stage')!.hidden = false;
  figure.querySelector<HTMLElement>('figcaption')!.hidden = false;
  const twoPi = 2 * Math.PI;
  let angle = 0,
    tactile = true,
    pointer: number | null = null,
    x0 = 0,
    startAngle = 0;
  const blue = '#11496b',
    orange = '#b64013';
  let state = 93468;
  function rand() {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  }
  const cloud: { pt: Point; r: number; alpha: number }[] = [];
  const radius = (y: number) =>
    106 + 4 * (y / 112) - (y < -97 ? 10 * (1 - Math.sqrt(Math.max(0, 1 - ((y + 97) / 15) ** 2))) : 0);
  for (let i = 0; i < 10700; i++) {
    const a = (rand() - 0.5) * 2.86 - 0.16,
      y = rand() * 222 - 111;
    const r = radius(y) + (rand() + rand() - 1) * 4.5;
    cloud.push({
      pt: [Math.sin(a) * r, y, Math.cos(a) * r],
      r: 0.46 + rand() * 0.81,
      alpha: 0.22 + 0.61 * rand(),
    });
  }
  for (let i = 0; i < 1200; i++) {
    const a = twoPi * rand(),
      r = 108 + rand() * 3;
    cloud.push({
      pt: [Math.sin(a) * r, 111 + 2 * rand(), Math.cos(a) * r],
      r: 0.48 + rand() * 0.66,
      alpha: 0.27 + 0.6 * rand(),
    });
  }
  function project([x, y, z]: Point): Point {
    const u = x * Math.cos(angle) - z * Math.sin(angle),
      v = x * Math.sin(angle) + z * Math.cos(angle);
    return [249 + u, 173 - 0.927 * y + v * 0.375, v * 0.927 + y * 0.375];
  }
  function point([x, y]: Pixel, r: number, c: string, alpha = 1) {
    ctx.fillStyle = c;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, twoPi);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  function line(pts: Pixel[], c: string, width = 1, alpha = 1) {
    ctx.beginPath();
    ctx.strokeStyle = c;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function curve(fn: (t: number) => Point, n: number, c: string, w: number, a: number) {
    line(
      Array.from({ length: n + 1 }, (_, i) => project(fn(i / n))),
      c,
      w,
      a,
    );
  }
  function handle(t: number, b = 0): Point {
    const u = (t - 0.5) * Math.PI,
      r = 13,
      x = 99 + (81 + r * Math.cos(b)) * Math.cos(u);
    return [
      x * 0.953 + r * Math.sin(b) * 0.303,
      (71 + r * Math.cos(b)) * Math.sin(u) + 5,
      -x * 0.303 + r * Math.sin(b) * 0.953,
    ];
  }
  function label(p: Point, x: number, y: number, word: string, c: string, side: 'left' | 'right') {
    const right = side === 'right',
      end = right ? x - 8 : x + 8;
    line([p, [end + (right ? -18 : 18), y + 1], [end, y + 1]], c, 1, 0.83);
    ctx.textAlign = right ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    const width = canvas.getBoundingClientRect().width;
    const size = Math.max(14, Math.min(24, Math.ceil((12 * 560) / Math.max(1, width))));
    if (width < 505) {
      if (word === 'RGB-D points') word = 'RGB-D';
      if (word === 'Contact') word = 'Touch';
      if (word === 'Hidden side') word = 'Hidden';
    }
    ctx.font = '530 ' + size + 'px "Inter Variable", sans-serif';
    ctx.fillStyle = c;
    ctx.fillText(word, x, y);
    point(p, 4.4, '#fbfbf8');
    point(p, 2.6, c);
  }
  function draw() {
    const ratio = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    const w = Math.round(Math.max(560, canvas.getBoundingClientRect().width) * ratio);
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = Math.round((w * 347) / 560);
    }
    ctx.setTransform(w / 560, 0, 0, w / 560, 0, 0);
    ctx.clearRect(0, 0, 560, 347);
    for (let i = -6; i <= 6; i++) {
      const d = i * 31;
      for (let j = -6; j <= 6; j++) {
        const e = j * 31;
        point(
          [249 + d * 0.85 - e * 0.53, 279 + 0.25 * d + 0.4 * e],
          0.94,
          '#507898',
          Math.max(0, 0.33 - (d * d + e * e) / 100000),
        );
      }
    }
    const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fade.addColorStop(0, 'rgba(11,67,102,.15)');
    fade.addColorStop(1, 'rgba(11,67,102,0)');
    ctx.save();
    ctx.translate(259, 282);
    ctx.scale(143, 52);
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    const drawHandle = () => {
      for (let i = 0; i < 16; i++)
        curve(
          (t) => handle(t, (twoPi * i) / 16),
          62,
          '#b5471d',
          i % 4 === 0 ? 1.55 : 0.68,
          i % 4 === 0 ? 0.9 : 0.55,
        );
      for (let i = 0; i <= 29; i++) curve((b) => handle(i / 29, twoPi * b), 26, '#bb4e1d', 0.92, 0.74);
      for (const t of [0.29, 0.49, 0.63]) {
        const pt = project(handle(t, 0.22));
        point(pt, 10, '#fca170', 0.34);
        point(pt, 6.1, '#fff');
        point(pt, 4.6, '#e54a10');
      }
    };
    if (tactile) drawHandle();
    const outline = (t: number) => [Math.sin(twoPi * t), Math.cos(twoPi * t)];
    for (let i = 0; i <= 25; i++) {
      const y = -112 + (i * 224) / 25;
      curve(
        (t) => {
          const [x, z] = outline(t);
          return [x * radius(y), y, z * radius(y)];
        },
        92,
        blue,
        i === 0 || i === 25 ? 1.7 : 0.8,
        i === 25 ? 0.95 : 0.46,
      );
    }
    for (let i = 0; i < 50; i++) {
      const [x, z] = outline(i / 50);
      curve(
        (t) => {
          const y = 224 * t - 112;
          return [radius(y) * x, y, radius(y) * z];
        },
        60,
        blue,
        0.78,
        0.41,
      );
    }
    for (const { pt, r, alpha } of cloud) {
      const p = project(pt);
      point(p, r, p[2] > 0 ? '#064b74' : '#1b6386', alpha * (p[2] > -20 ? 1 : 0.66));
    }
    for (const y of [110, 112])
      curve(
        (t) => {
          const [x, z] = outline(t);
          return [x * 104, y, z * 104];
        },
        105,
        blue,
        0.98,
        0.6,
      );
    if (Math.abs(Math.sin(angle / 2)) < 0.25) {
      label(project([-89, 62, 59]), 102, 83, 'RGB-D points', blue, 'left');
      if (tactile) {
        label(project(handle(0.49, 0.22)), 467, 92, 'Contact', orange, 'right');
      } else label(project([79, 24, -75]), 428, 77, 'Hidden side', blue, 'right');
    }
  }
  function mode(active: boolean) {
    tactile = active;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === Number(active))));
    figure.querySelector<HTMLElement>('[aria-live]')!.textContent = active
      ? 'Contact points suggest a possible handle behind the visible surface.'
      : 'The camera sees a curved surface. A handle is not visible from this view.';
    draw();
  }
  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      angle = 0;
      mode(i === 1);
    }),
  );
  figure.querySelectorAll<HTMLButtonElement>('[data-turn]').forEach((button) => {
    button.addEventListener('click', () => {
      angle += Number(button.dataset.turn) * Math.PI / 12;
      draw();
    });
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    x0 = e.clientX;
    startAngle = angle;
  });
  let frame = 0;
  function queueDraw() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
  }
  canvas.addEventListener('pointermove', (e) => {
    if (pointer !== e.pointerId) return;
    angle = startAngle - ((e.clientX - x0) * twoPi) / canvas.getBoundingClientRect().width;
    queueDraw();
  });
  canvas.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === pointer) pointer = null;
  });
  canvas.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
    e.preventDefault();
    angle = e.key === 'Home' ? 0 : angle + ((e.key === 'ArrowLeft' ? 1 : -1) * Math.PI) / 12;
    draw();
  });
  const details = document.querySelector<HTMLDetailsElement>('#research details')!,
    video = document.querySelector<HTMLVideoElement>('.project video')!;
  let prior: { angle: number; tactile: boolean; open: boolean; controls: boolean } | null = null;
  window.addEventListener('beforeprint', () => {
    if (!prior) prior = { angle, tactile, open: details.open, controls: video.controls };
    details.open = true;
    video.controls = false;
    angle = 0;
    mode(true);
  });
  window.addEventListener('afterprint', () => {
    if (!prior) return;
    details.open = prior.open;
    video.controls = prior.controls;
    angle = prior.angle;
    mode(prior.tactile);
    prior = null;
  });
  draw();
  document.fonts.ready.then(draw);
  window.addEventListener('resize', queueDraw);
}
