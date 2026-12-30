/* The opening: an inland letter arrives, the sheet inside is Singh Dwar, and you walk through the gate into the book.
   ?open=letter or ?open=gate plays one half on its own, ?open=both replays the whole thing. Plays once per visit; ?nointro or ?p= skips it. */
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const T = ms => (still.matches ? 0 : ms);

  window.slipcase = slipcase = function (then) {
    const mode = (location.search.match(/[?&]open=(letter|gate|both)/) || [])[1];
    let seen = false; try { seen = sessionStorage.getItem('opened'); } catch (e) {}
    if (!mode && (seen || /[?&](p|nointro)\b/.test(location.search))) { then(); return; }

    const s = document.createElement('div');
    s.className = 'opening' + (mode === 'gate' ? ' at-gate' : '') + (mode === 'letter' ? ' op-letter-only' : '');
    s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'A letter to the batch of 1981'); s.tabIndex = -1;
    s.innerHTML =
      '<div class="op-post">' +
        '<div class="op-letter" aria-hidden="true">' +
          '<div class="op-strip"><span>Tear along the line to open</span></div>' +
          '<div class="op-face">' +
            '<span class="op-kind">INLAND LETTER</span>' +
            '<span class="op-stamp"><i></i><b>INDIA</b></span>' +
            '<span class="op-mark">VARANASI<br>5 FEB<br>2027</span>' +
            '<span class="op-to">To, the Batch of 1981<br>Institute of Technology, BHU<br>Varanasi 221005</span>' +
            '<span class="op-from">From: your old friends</span>' +
          '</div>' +
        '</div>' +
        '<div class="op-under"><p>A letter has come for you</p><button type="button" class="op-cta op-tear">Open the letter</button></div>' +
      '</div>' +
      '<div class="op-gatepage">' +
        '<h2>IT-BHU ’81</h2>' +
        '<p class="op-note">Fifty years on. Come and walk through the gate again.</p>' +
        '<div class="op-gatebox"><img src="opening/gate.jpg" alt="Singh Dwar, the main gate of the university, in watercolour"></div>' +
        '<button type="button" class="op-cta op-walk">Walk in through the gate</button>' +
        '<p class="op-when">Varanasi, 5 to 8 February 2027</p>' +
      '</div>' +
      '<button type="button" class="op-skip">Skip to the book</button>';

    const others = [...document.body.children].filter(n => !n.inert && n.tagName !== 'SCRIPT');
    document.body.appendChild(s);
    others.forEach(n => { n.inert = true; });
    document.documentElement.style.overflow = 'hidden';
    scrollTo(0, 0);
    s.focus({ preventScroll: true });

    const q = sel => s.querySelector(sel);
    const letter = q('.op-letter'), page = q('.op-gatepage'), img = q('.op-gatebox img');
    let done = false, started = false;
    const finish = fade => {
      if (done) return; done = true;
      try { sessionStorage.setItem('opened', '1'); } catch (e) {}
      others.forEach(n => { n.inert = false; });
      document.documentElement.style.overflow = '';
      then();
      s.classList.add('gone');
      setTimeout(() => s.remove(), T(fade));
    };
    q('.op-skip').onclick = () => finish(400);

    /* 1. tear the strip, slide the sheet out, let it fill the screen */
    const tear = () => {
      if (started) return; started = true;
      const r = letter.getBoundingClientRect();
      const k = Math.min(r.width * .9 / innerWidth, r.height * 1.05 / innerHeight);
      const dx = r.left + r.width / 2 - innerWidth / 2, dy = r.top + r.height / 2 - innerHeight / 2;
      page.style.transition = 'none';
      page.style.transform = 'translate(' + dx + 'px,' + (dy + r.height * .06) + 'px) scale(' + k + ')';
      s.classList.add('torn');
      setTimeout(() => {
        page.style.transition = '';
        s.classList.add('pulled');
        page.style.transform = 'translate(' + dx + 'px,' + (dy - r.height * .46) + 'px) scale(' + k + ')';
      }, T(520));
      setTimeout(() => {
        s.classList.add('spread');
        page.style.transform = 'none';
        if (mode === 'letter') setTimeout(() => finish(900), T(1100));
        else setTimeout(() => q('.op-walk').focus({ preventScroll: true }), T(900));
      }, T(1350));
    };
    letter.onclick = tear; q('.op-tear').onclick = tear;

    /* 2. walk through the arch: the gate grows around you and the book is on the other side */
    const walk = () => {
      if (s.classList.contains('walking')) return;
      const r = img.getBoundingClientRect();
      const lift = innerHeight * .5 - (r.top + r.height * .72);
      s.classList.add('walking');
      img.style.transform = 'translate(0,' + lift + 'px) scale(9)';
      setTimeout(() => finish(800), T(1050));
    };
    q('.op-walk').onclick = walk; q('.op-gatebox').onclick = walk;
    s.addEventListener('keydown', e => { if (e.key === 'Escape') finish(300); });
  };
})();
