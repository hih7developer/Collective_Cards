(() => {
  const box = document.querySelector('.stories-box');
  if (!box) return;
  const hero = box.querySelector('.hero-person img.person');
  const heroName = box.querySelector('.hero-person figcaption');
  const cards = [...box.querySelectorAll('.person-card')];
  const images = [hero, ...cards.map(c => c.querySelector('img'))];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  images.forEach(img => img.classList.remove('facet'));

  const clamp = n => Math.min(1, Math.max(0, n));
  const rand = i => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };

  /* ---------- low-poly mesh shared by every effect ---------- */
  const COLS = 8, ROWS = 9, pts = [], tris = [];
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    const n = y * (COLS + 1) + x;
    const jx = x && x < COLS ? (rand(n) - 0.5) * 0.6 : 0;
    const jy = y && y < ROWS ? (rand(n + 500) - 0.5) * 0.6 : 0;
    pts.push([(x + jx) / COLS, (y + jy) / ROWS]);
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const a = y * (COLS + 1) + x, b = a + 1, c = a + COLS + 1, d = c + 1;
    tris.push([pts[a], pts[b], pts[d]], [pts[a], pts[d], pts[c]]);
  }

  // where the picture really sits inside the <img> box (contain / cover, bottom aligned)
  function fit(img) {
    const w = img.offsetWidth, h = img.offsetHeight;
    const pick = getComputedStyle(img).objectFit === 'cover' ? Math.max : Math.min;
    const s = pick(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    return { x: (w - iw) / 2, y: h - ih, w: iw, h: ih };
  }

  /* mode: 'in' (shards assemble), 'out' (shards break away), 'ripple' (facets catch light) */
  function facets(img, mode, time) {
    img.fx?.stop();
    if (still || !img.complete || !img.naturalWidth || !img.offsetWidth) {
      img.style.visibility = mode === 'out' ? 'hidden' : '';
      return Promise.resolve();
    }
    const w = img.offsetWidth, h = img.offsetHeight, pad = Math.round(w * 0.3);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.className = 'facet-fx';
    canvas.width = (w + pad * 2) * dpr;
    canvas.height = (h + pad * 2) * dpr;
    Object.assign(canvas.style, {
      left: img.offsetLeft - pad + 'px', top: img.offsetTop - pad + 'px',
      width: w + pad * 2 + 'px', height: h + pad * 2 + 'px'
    });
    img.after(canvas);
    const ctx = canvas.getContext('2d'), r = fit(img);

    return new Promise(done => {
      let frame;
      const finish = () => {
        cancelAnimationFrame(frame);
        canvas.remove();
        img.style.visibility = mode === 'out' ? 'hidden' : '';
        img.fx = null;
        done();
      };
      img.fx = { stop: finish };
      const start = performance.now();
      const draw = now => {
        const k = clamp((now - start) / time);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w + pad * 2, h + pad * 2);
        ctx.translate(pad, pad);
        tris.forEach((t, i) => {
          const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
          const px = r.x + cx * r.w, py = r.y + cy * r.h;
          let dx = 0, dy = 0, turn = 0, size = 1.02, alpha = 1, light = 0;
          if (mode === 'ripple') {
            light = Math.sin(Math.PI * clamp((k * 1.9 - (cx + cy) / 2) / 0.45));
            dy = -7 * light;
            size += 0.08 * light;
          } else {
            const delay = (mode === 'in' ? 1 - cy : cy) * 0.35 + rand(i) * 0.15;
            const q = clamp((k - delay) / 0.5);
            const away = mode === 'in' ? (1 - q) ** 3 : q ** 2;
            dx = ((cx - 0.5) * 1.1 + rand(i + 9) - 0.5) * pad * away * 1.6;
            dy = ((cy - 0.5) + rand(i + 33) - 0.5) * pad * away * 1.6;
            turn = (rand(i + 71) - 0.5) * 4 * away;
            size -= 0.5 * away;
            alpha = 1 - away;
          }
          if (alpha <= 0) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(px + dx, py + dy);
          ctx.rotate(turn);
          ctx.scale(size, size);
          ctx.translate(-px, -py);
          ctx.beginPath();
          t.forEach(([u, v], n) => ctx[n ? 'lineTo' : 'moveTo'](r.x + u * r.w, r.y + v * r.h));
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, r.x, r.y, r.w, r.h);
          if (light > 0.01) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = light * 0.3;
            ctx.drawImage(img, r.x, r.y, r.w, r.h);
          }
          ctx.restore();
        });
        if (k < 1) frame = requestAnimationFrame(draw);
        else finish();
      };
      img.style.visibility = 'hidden';
      draw(start);
    });
  }

  /* ---------- entrance: every portrait assembles from facets ---------- */
  let busy = false;
  if (!still) images.forEach(img => (img.style.visibility = 'hidden'));
  const ready = img => img.decode().catch(() => {});

  if (!still) images.forEach((img, i) =>
    setTimeout(() => ready(img).then(() => facets(img, 'in', 1500)), 500 + i * 250));

  /* ---------- idle and hover ripple ---------- */
  const ripple = img => {
    if (!busy && !still && !img.fx && img.style.visibility !== 'hidden') facets(img, 'ripple', 1100);
  };
  cards.forEach(card => card.addEventListener('pointerenter', () => ripple(card.querySelector('img'))));
  hero.addEventListener('pointerenter', () => ripple(hero));
  setInterval(() => { if (!document.hidden) ripple(hero); }, 6000);

  /* ---------- click a card: it flies left and becomes the big portrait ---------- */
  async function feature(card) {
    if (busy) return;
    busy = true;
    const small = card.querySelector('img');
    const label = card.querySelector('figcaption');
    const next = { src: small.getAttribute('src'), name: label.textContent };
    const prev = { src: hero.getAttribute('src'), name: heroName.textContent };
    small.fx?.stop();
    hero.fx?.stop();

    let flyer;
    if (!still) {
      const from = small.getBoundingClientRect(), a = fit(small);
      const to = hero.getBoundingClientRect();
      const s = Math.min(to.width / small.naturalWidth, to.height / small.naturalHeight);
      const w = small.naturalWidth * s, h = small.naturalHeight * s;
      const x = to.left + (to.width - w) / 2, y = to.bottom - h;
      flyer = new Image();
      flyer.src = next.src;
      flyer.alt = '';
      flyer.className = 'facet-flyer';
      Object.assign(flyer.style, { left: x + scrollX + 'px', top: y + scrollY + 'px', width: w + 'px', height: h + 'px' });
      document.body.append(flyer);
      small.style.visibility = 'hidden';
      heroName.classList.add('swap');
      const sx = a.w / w;
      const move = flyer.animate([
        { transform: `translate(${from.left + a.x - x}px, ${from.top + a.y - y}px) scale(${sx})` },
        { transform: `translate(${(from.left - x) * 0.45}px, ${(from.top - y) * 0.3 - 90}px) scale(${(sx + 1) / 2 + 0.08}) rotate(-5deg)`, offset: 0.5 },
        { transform: 'none' }
      ], { duration: 950, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both' });
      await Promise.all([facets(hero, 'out', 800), move.finished]);
    }

    hero.src = next.src;
    hero.alt = next.name;
    heroName.textContent = next.name;
    small.src = prev.src;
    small.alt = prev.name;
    label.textContent = prev.name;
    card.setAttribute('aria-label', `Show ${prev.name}`);
    await Promise.all([ready(hero), ready(small)]);
    hero.style.visibility = '';
    flyer?.remove();
    heroName.classList.remove('swap');
    await facets(small, 'in', 900);
    busy = false;
    ripple(hero);
  }

  let downX = 0, downY = 0;
  cards.forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Show ${card.querySelector('figcaption').textContent}`);
    card.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
    card.addEventListener('click', e => {
      // ignore the click that ends a sideways drag
      if (e.detail && Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      feature(card);
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); feature(card); }
    });
  });
})();
