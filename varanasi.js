/* Varanasi theme: paints the ghat behind the book and replaces the slipcase with a silk-wrapped opening.
   Loaded after extras.js and before the page engine. */
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };
  const lamp = (x, y, d, t) => { const s = el('span', 'deep'); s.style.cssText = 'left:' + x + '%;bottom:' + y + 'px;--d:-' + d + 's;--t:' + t + 's'; return s; };

  function dress() {
    const hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.ghat')) return;
    const ghat = el('div', 'ghat', '<picture><source media="(max-width:640px) and (orientation:portrait)" srcset="varanasi/aarti-tall.jpg"><img src="varanasi/aarti-wide.jpg" alt=""></picture><div class="water"></div>');
    ghat.setAttribute('aria-hidden', 'true');
    [[6, 34, 2, 12], [15, 92, 7, 15], [27, 22, 4, 11], [70, 26, 9, 14], [82, 88, 1, 13], [92, 40, 5, 16]].forEach(a => ghat.appendChild(lamp(...a)));
    hero.prepend(ghat);
    const toran = el('div', 'toran'); toran.setAttribute('aria-hidden', 'true'); hero.after(toran);
    const memorial = document.getElementById('memList');
    if (memorial) { const row = el('div', 'deepdaan'); row.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 5; i++) { const s = el('span', 'deep'); s.style.cssText = '--d:-' + i * 1.7 + 's;--t:' + (9 + i) + 's'; row.appendChild(s); } memorial.before(row); }
    const paper = () => document.documentElement.classList.toggle('over-paper', hero.getBoundingClientRect().bottom < 110);
    addEventListener('scroll', paper, { passive: true }); paper();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dress); else dress();

  /* the book arrives wrapped like a pothi; lighting the lamp unties and opens it, once per visit */
  window.slipcase = slipcase = function (then) {
    let seen = false; try { seen = sessionStorage.getItem('slip'); } catch (e) {}
    if (seen || /[?&](p|nointro)\b/.test(location.search)) { then(); return; }
    const s = el('div', 'slip',
      '<div class="pothi"><div class="inside"><b>IT-BHU ’81</b><i>Fifty years, one batch.</i></div>' +
      '<div class="flap l"></div><div class="flap r"></div>' +
      '<span class="mauli v"></span><span class="mauli h"></span><span class="knot"><i></i><i></i></span>' +
      '<div class="parchi"><span class="wel" lang="hi">स्वागतम्</span><h2>IT-BHU ’81</h2><p>The Golden Reunion Sketchbook<br>Varanasi, February 2027</p></div></div>' +
      '<button type="button" class="diyabtn"><span class="lamp"><span class="flame"></span><img src="varanasi/diya.png" alt=""></span><span class="say">Light the diya to open</span></button><span class="glow"></span>');
    s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'The sketchbook, wrapped in silk');
    document.body.appendChild(s);
    const b = s.querySelector('button');
    b.focus({ preventScroll: true });
    b.onclick = () => {
      if (s.classList.contains('lit')) return;
      try { sessionStorage.setItem('slip', '1'); } catch (e) {}
      const r = b.querySelector('.lamp').getBoundingClientRect(), g = s.querySelector('.glow');
      g.style.left = r.left + r.width / 2 + 'px'; g.style.top = r.top + 'px'; g.style.position = 'fixed';
      b.querySelector('.say').textContent = 'Swagatam';
      s.classList.add('lit');
      setTimeout(() => { s.remove(); then(); }, still.matches ? 60 : 2300);
    };
  };
})();
