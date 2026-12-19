/* Fitnesso v2 — motion engine (no libraries) */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* nav */
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');
  burger && burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', o);
    burger.textContent = o ? 'ZAMKNIJ' : 'MENU';
  });

  /* split titles into letters */
  $('.split').forEach(el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(word => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w';
          [...word].forEach(ch => { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; w.append(c); });
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
  });

  /* reveal on view */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $('.split,.fade').forEach(el => io.observe(el));

  /* statement words */
  $('.statement p.big').forEach(p => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => { if (/^\s*$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.textContent = t; f.append(s); } });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'SPAN') walk(n);
    });
    walk(p);
  });

  /* magnetic buttons + fill origin */
  $('.btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px');
      if (!RM) b.style.transform = `translate(${(x - r.width / 2) * .25}px,${(y - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px');
      b.style.transform = ''; b.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1),border-color .4s,color .4s';
    });
  });

  /* 3D tilt cards */
  $('.tilt').forEach(t => {
    const c = t.querySelector('.card');
    t.addEventListener('pointermove', e => {
      if (RM) return;
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--tx', (px - .5) * 18 + 'deg'); c.style.setProperty('--ty', (.5 - py) * 14 + 'deg');
      c.style.setProperty('--gx', px * 100 + '%'); c.style.setProperty('--gy', py * 100 + '%');
    });
    t.addEventListener('pointerleave', () => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
  });

  /* hero mouse depth */
  const hero = document.querySelector('.hero');
  if (hero && !RM) addEventListener('pointermove', e => {
    hero.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 10 + 'deg');
    hero.style.setProperty('--my', (.5 - e.clientY / innerHeight) * 8 + 'deg');
  });

  /* 3D ring: auto spin + drag + scroll */
  const stage = document.querySelector('.stage'), ring = stage && stage.querySelector('.ring');
  let ang = 0, vel = RM ? 0 : .12, drag = null, hover = false;
  if (stage) {
    stage.addEventListener('pointerenter', () => hover = true);
    stage.addEventListener('pointerleave', () => { hover = false; drag = null; });
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, a: ang, moved: false }; });
    addEventListener('pointerup', () => { drag = null; });
    stage.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
      const na = drag.a + dx * .3; vel = (na - ang) * .5; ang = na;
    });
    stage.addEventListener('click', e => { if (drag && drag.moved) e.preventDefault(); }, true);
    $('a', ring).forEach(a => a.addEventListener('click', e => { if (a.dataset.dragged) e.preventDefault(); }));
  }

  /* scroll-driven values */
  let lastY = scrollY;
  const tick = () => {
    const vh = innerHeight, y = scrollY, dy = y - lastY; lastY = y;
    nav && nav.classList.toggle('solid', y > 60);

    if (hero) {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--p', RM ? 0 : clamp(-r.top / (r.height - vh)).toFixed(4));
    }
    $('.bleed').forEach(b => {
      const r = b.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      const s = (r.top + r.height / 2 - vh / 2) / vh;            // -1..1 around centre
      const v = clamp(1 - r.top / vh);                            // 0 when entering, 1 when top reached
      b.style.setProperty('--s', RM ? 0 : s.toFixed(4));
      b.style.setProperty('--v', RM ? 1 : v.toFixed(4));
      b.style.setProperty('--r', RM ? 0 : clamp(r.top / vh * 1.4).toFixed(4));
    });
    $('.phero').forEach(p => { const r = p.getBoundingClientRect(); p.style.setProperty('--q', RM ? 0 : clamp(-r.top / r.height).toFixed(4)); });
    $('.statement p.big').forEach(p => {
      const sp = $('span', p), r = p.getBoundingClientRect();
      const k = clamp((vh * .85 - r.top) / (r.height + vh * .35));
      const n = Math.round(k * sp.length);
      sp.forEach((s, i) => s.classList.toggle('on', RM || i < n));
    });
    const arts = $('.stack article');
    arts.forEach((a, i) => {
      const nx = arts[i + 1]; if (!nx) { a.style.setProperty('--d', 0); return; }
      const r = nx.getBoundingClientRect(), top = parseFloat(getComputedStyle(a).top);
      a.style.setProperty('--d', RM ? 0 : clamp(1 - (r.top - top) / (vh * .7)).toFixed(3));
    });

    if (ring) {
      if (!drag) { ang += vel; vel += ((hover ? 0 : .12) - vel) * .03; ang += dy * .08; }
      ring.style.setProperty('--a', ang.toFixed(2) + 'deg');
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  /* class filters */
  $('.chip').forEach(ch => ch.addEventListener('click', () => {
    $('.chip').forEach(c => c.setAttribute('aria-pressed', c === ch));
    const f = ch.dataset.f;
    $('.cls').forEach(c => c.classList.toggle('hide', f !== 'all' && !c.dataset.cat.includes(f)));
  }));

  /* year */
  $('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
})();
