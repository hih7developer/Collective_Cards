(() => {
  const section = document.querySelector('.fb');
  if (!section) return;
  const canvas = section.querySelector('.fb-book');
  const content = section.querySelector('.fb-content');
  const stage = section.querySelector('.fb-stage');
  const art = section.querySelector('.fb-art');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');

  /* ---------- Settings you can change ---------- */
  const WAIT = 1500;   // ms a page stays open before turning
  const TURN = 1400;   // ms one page turn takes
  const TYPE = 22;     // ms per typed letter

  /* ---------- Booklet ---------- */
  const load = src => Object.assign(new Image(), { src, onload: () => draw() });
  const fallbackBook = load('image/card.png');
  const pages = [0, 1, 2].map(i => ({
    left: load(`image/book/p${i}-left.jpg`),
    right: load(`image/book/p${i}-right.jpg`)
  }));

  // page corners: top-left, top-right, bottom-right, bottom-left
  const LEFT = [[229, 2], [465, 252], [285, 625], [5, 360]];
  const RIGHT = [[465, 252], [810, 344], [650, 737], [285, 625]];

  // maps page coords (0..1) onto a tilted quad
  function projector([p0, p1, p2, p3]) {
    const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0];
    const dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1];
    const den = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
    return (u, v) => {
      const w = g * u + h * v + 1;
      return [
        ((p1[0] - p0[0] + g * p1[0]) * u + (p3[0] - p0[0] + h * p3[0]) * v + p0[0]) / w,
        ((p1[1] - p0[1] + g * p1[1]) * u + (p3[1] - p0[1] + h * p3[1]) * v + p0[1]) / w
      ];
    };
  }
  const L = projector(LEFT), R = projector(RIGHT);

  function triangle(img, s, d) {
    const [[x0, y0], [x1, y1], [x2, y2]] = s;
    const [[u0, v0], [u1, v1], [u2, v2]] = d;
    const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / det;
    const c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / det;
    const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / det;
    const dd = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / det;
    const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3;
    ctx.save();
    ctx.beginPath();
    d.forEach(([x, y], i) => { // grow slightly to hide seams
      const len = Math.hypot(x - cx, y - cy) || 1;
      ctx[i ? 'lineTo' : 'moveTo'](x + (x - cx) / len, y + (y - cy) / len);
    });
    ctx.closePath();
    ctx.clip();
    ctx.transform(a, b, c, dd, u0 - a * x0 - c * y0, v0 - b * x0 - dd * y0);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  // draws the part of a page between u0 and u1; point(u, v) gives screen position
  function strip(img, point, u0, u1, flip) {
    if (!img.complete || !img.naturalWidth) return;
    const W = img.naturalWidth, H = img.naturalHeight, rows = 8;
    for (let j = 0; j < rows; j++) {
      const v0 = j / rows, v1 = (j + 1) / rows;
      const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      const s = uv.map(([u, v]) => [(flip ? 1 - u : u) * W, v * H]);
      const d = uv.map(([u, v]) => point(u, v));
      triangle(img, [s[0], s[1], s[2]], [d[0], d[1], d[2]]);
      triangle(img, [s[0], s[2], s[3]], [d[0], d[2], d[3]]);
    }
  }

  function flat(img, proj) {
    const N = 6;
    for (let i = 0; i < N; i++) strip(img, proj, i / N, (i + 1) / N, false);
  }

  let spread = 0, dir = 1, turn = null; // turn = { from, t }

  function draw() {
    const size = canvas.clientWidth;
    if (!size) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(size * dpr), h = Math.round(size * 900 / 810 * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(w / 850, 0, 0, w / 850, 0, 0);

    const leftPage = pages[turn ? turn.from : spread].left;
    const rightPage = pages[turn ? turn.from + 1 : spread].right;
    if (!leftPage.complete || !leftPage.naturalWidth || !rightPage.complete || !rightPage.naturalWidth) {
      if (fallbackBook.complete && fallbackBook.naturalWidth) {
        ctx.drawImage(fallbackBook, 0, 0, 850, 900);
        if (turn) {
          const progress = dir > 0 ? turn.t : 1 - turn.t;
          const rightPageCorners = [R(0, 0), R(1, 0), R(1, 1), R(0, 1)];
          ctx.beginPath();
          rightPageCorners.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
          ctx.closePath();
          ctx.fillStyle = '#fbf7f0';
          ctx.fill();

          const angle = u => Math.PI * progress - 0.6 * u * Math.sin(Math.PI * progress);
          const point = (u, v) => {
            const theta = angle(u), cosine = Math.cos(theta);
            const spine = R(0, v);
            const target = cosine >= 0 ? R(u, v) : L(1 - u, v);
            return [
              spine[0] + (target[0] - spine[0]) * Math.abs(cosine),
              spine[1] + (target[1] - spine[1]) * Math.abs(cosine) - Math.sin(theta) * u * 150
            ];
          };
          const count = 14;
          for (let i = 0; i < count; i++) {
            const u0 = i / count, u1 = (i + 1) / count;
            const back = Math.cos(angle((u0 + u1) / 2)) < 0;
            const uv = [[u0, 0], [u1, 0], [u1, 1], [u0, 1]];
            const source = uv.map(([u, v]) => R(back ? 1 - u : u, v));
            const target = uv.map(([u, v]) => point(u, v));
            triangle(fallbackBook, [source[0], source[1], source[2]], [target[0], target[1], target[2]]);
            triangle(fallbackBook, [source[0], source[2], source[3]], [target[0], target[2], target[3]]);
          }
        }
      }
      return;
    }

    ctx.translate(20, 130); // room for the lifting page and shadow

    // paper thickness and drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(80,45,35,.28)';
    ctx.shadowBlur = 30 * w / 810;
    ctx.shadowOffsetY = 18 * w / 810;
    ctx.fillStyle = '#e9d5cd';
    ctx.beginPath();
    [LEFT[0], LEFT[1], RIGHT[1], RIGHT[2], RIGHT[3], LEFT[3]]
      .forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y + 6));
    ctx.fill();
    ctx.restore();

    const leftImg = leftPage;
    const rightImg = rightPage;
    flat(leftImg, L);
    flat(rightImg, R);

    if (!turn) return;
    const t = turn.t, N = 14, a = Math.PI * t;
    const front = pages[turn.from].right, back = pages[turn.from + 1].left;
    const angle = u => a - 0.6 * u * Math.sin(a); // outer edge trails: paper curl
    const point = (u, v) => {
      const th = angle(u), c = Math.cos(th);
      const spine = R(0, v);
      const target = c >= 0 ? R(u, v) : L(1 - u, v);
      return [
        spine[0] + (target[0] - spine[0]) * Math.abs(c),
        spine[1] + (target[1] - spine[1]) * Math.abs(c) - Math.sin(th) * u * 150
      ];
    };
    const sides = { front: [], back: [] };
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N;
      const isBack = Math.cos(angle((u0 + u1) / 2)) < 0;
      strip(isBack ? back : front, point, u0, u1, isBack);
      sides[isBack ? 'back' : 'front'].push(u0, u1);
    }
    // one soft shadow per visible side (no stripes between strips)
    Object.values(sides).forEach(us => {
      if (!us.length) return;
      const list = [...new Set(us)];
      ctx.beginPath();
      list.forEach((u, i) => ctx[i ? 'lineTo' : 'moveTo'](...point(u, 0)));
      [...list].reverse().forEach(u => ctx.lineTo(...point(u, 1)));
      ctx.fillStyle = `rgba(70,45,35,${Math.sin(a) * 0.16})`;
      ctx.fill();
    });
  }

  /* ---------- Auto page turning ---------- */
  let timer = 0;

  function schedule() {
    clearTimeout(timer);
    if (!document.hidden && !reduced.matches) timer = setTimeout(flip, WAIT);
  }

  function flip() {
    if (turn) return;
    clearTimeout(timer);
    if (spread === pages.length - 1) dir = -1;
    if (spread === 0) dir = 1;
    const from = dir > 0 ? spread : spread - 1;
    if (reduced.matches) { spread += dir; draw(); return; }
    const start = performance.now();
    turn = { from, t: dir > 0 ? 0 : 1 };
    const step = now => {
      const k = Math.min(1, Math.max(0, (now - start) / TURN));
      const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      turn.t = dir > 0 ? e : 1 - e;
      draw();
      if (k < 1) return requestAnimationFrame(step);
      spread += dir;
      turn = null;
      draw();
      schedule();
    };
    requestAnimationFrame(step);
  }

  canvas.addEventListener('click', flip);
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
  });
  document.addEventListener('visibilitychange', schedule);
  schedule();

  /* ---------- Typing ---------- */
  const chars = [];
  section.querySelectorAll('[data-type]').forEach(el => {
    el.setAttribute('aria-label', el.textContent);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) return frag.append(word);
        const box = document.createElement('span');
        box.style.cssText = 'display:inline-block;color:inherit';
        box.setAttribute('aria-hidden', 'true');
        [...word].forEach(letter => {
          const s = document.createElement('span');
          s.className = 'fb-ch';
          s.style.cssText = 'display:inline;color:inherit';
          s.textContent = letter;
          box.append(s);
          chars.push(s);
        });
        frag.append(box);
      });
      node.replaceWith(frag);
    });
  });
  const steps = section.querySelectorAll('.fb-step');
  let typed = false;

  function finishTyping() {
    chars.forEach(c => { c.classList.add('on'); c.classList.remove('caret'); });
    steps.forEach(s => s.classList.add('on'));
  }

  function type() {
    if (typed) return;
    typed = true;
    if (reduced.matches) return finishTyping();
    let i = 0;
    const next = () => {
      chars[i - 1]?.classList.remove('caret');
      if (i < chars.length) {
        chars[i++].classList.add('on', 'caret');
        setTimeout(next, TYPE);
      } else {
        steps.forEach((s, n) => setTimeout(() => s.classList.add('on'), n * 160));
      }
    };
    next();
  }

  content.addEventListener('focusin', finishTyping);
  const intro = wide.matches ? 1050 : 0;
  if (wide.matches) {
    const centre = stage.clientWidth / 2 - art.offsetLeft - art.offsetWidth / 2;
    art.animate([
      { transform: `translate(${centre}px, -80px) rotate(-10deg) scale(.65)`, opacity: 0 },
      { transform: `translateX(${centre}px) scale(1.08)`, opacity: 1, offset: .45 },
      { transform: 'none', opacity: 1 }
    ], { duration: intro, easing: 'ease-in-out' });
  }
  setTimeout(type, intro);
  new ResizeObserver(draw).observe(canvas);
  draw();
})();
