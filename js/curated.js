(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- Curated: papers fly in, text types ---------- */
  const cur = document.querySelector('.cur');
  if (cur && !still && 'IntersectionObserver' in window) {
    const chars = [];
    cur.querySelectorAll('[data-ty]').forEach(el => {
      // screen readers get the whole sentence, not single letters
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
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
            s.className = 'ty-ch wait';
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

    cur.classList.add('anim');
    const threshold = 0.2;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= threshold)) return;
      observer.disconnect();
      cur.classList.add('go');
      let i = 0;
      const type = () => {
        chars[i - 1]?.classList.remove('caret');
        if (i === chars.length) return cur.classList.add('typed');
        chars[i].classList.remove('wait');
        chars[i++].classList.add('caret');
        setTimeout(type, 18); // typing speed
      };
      setTimeout(type, 700);
    }, { threshold });
    observer.observe(cur);
  }

  /* ---------- Steps: stacked, then spread 1 > 2 > 3 ---------- */
  const section = document.querySelector('.steps');
  if (!section || still) return;
  const row = section.querySelector('.steps-row');
  const steps = [...section.querySelectorAll('.step')];
  const wide = matchMedia('(min-width: 1000px) and (min-height: 560px)');
  section.classList.add('anim');
  function spreadSteps() {
    steps.forEach((step, i) => {
      const x = wide.matches ? row.clientWidth / 2 - step.offsetLeft - step.offsetWidth / 2 : 0;
      step.animate([
        { transform: `translate(${x}px, ${(i + 1) * 12}px) rotate(${(i - 1) * 3}deg)` },
        { transform: 'none' }
      ], { delay: i * 260, duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
      setTimeout(() => step.classList.add('on'), i * 260);
      setTimeout(() => step.classList.add('linked'), 650 + i * 260);
    });
  }
  spreadSteps();
  section.addEventListener('pointermove', () => {
    if (!steps.some(step => step.getAnimations().length)) spreadSteps();
  }, { once: true });
})();
