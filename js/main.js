/* Carys Does Hair — interactions
   Images: drop files into /images named after their slot (see README).
   Any slot without a matching image keeps its striped placeholder. */

(function () {
  'use strict';

  var EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- image slots ----------
     Tries images/<name>.jpg → .jpeg → .png → .webp; first hit fills the slot. */

  function loadSlot(slotEl, name, onLoaded) {
    var i = 0;
    function tryNext() {
      if (i >= EXTENSIONS.length) return; // no image — placeholder stays
      var img = new Image();
      img.onload = function () {
        img.alt = slotEl.getAttribute('data-alt') || '';
        slotEl.appendChild(img);
        slotEl.setAttribute('data-filled', '');
        if (onLoaded) onLoaded(img.src);
      };
      img.onerror = function () { i++; tryNext(); };
      img.src = 'images/' + name + '.' + EXTENSIONS[i];
    }
    tryNext();
  }

  document.querySelectorAll('.photo-slot[data-slot]').forEach(function (slot) {
    var name = slot.getAttribute('data-slot');
    var hint = slot.getAttribute('data-hint');
    if (hint) {
      var hintEl = document.createElement('div');
      hintEl.className = 'slot-hint';
      hintEl.innerHTML = 'drop ' + hint + '<br>in /images';
      slot.appendChild(hintEl);
    }
    loadSlot(slot, name, function () {
      var h = slot.querySelector('.slot-hint');
      if (h) h.remove();
      if (name === 'hero-before') hide('hint-before');
      if (name === 'hero-after') hide('hint-after');
    });
  });

  function hide(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  /* ---------- hero before/after slider ---------- */

  (function initSlider() {
    var hero = document.getElementById('hero-stage');
    var after = document.getElementById('hero-after');
    var handle = document.getElementById('hero-handle');
    if (!hero || !after || !handle) return;

    var pos = 50;
    var teaseRaf = 0;

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function apply(p) {
      pos = p;
      after.style.clipPath = 'inset(0 0 0 ' + p + '%)';
      handle.style.left = p + '%';
    }
    apply(pos);

    function stopTease() {
      if (teaseRaf) { cancelAnimationFrame(teaseRaf); teaseRaf = 0; }
    }

    var drag = null;
    hero.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button > 0) return;
      stopTease();
      drag = { id: e.pointerId, x: e.clientX, p: pos, on: false };
    });
    handle.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button > 0) return;
      e.stopPropagation();
      e.preventDefault();
      stopTease();
      drag = { id: e.pointerId, x: e.clientX, p: pos, on: true };
      try { hero.setPointerCapture(e.pointerId); } catch (_) {}
    });
    hero.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 5) return; // let vertical scrolls through
        drag.on = true;
        try { hero.setPointerCapture(e.pointerId); } catch (_) {}
      }
      var w = hero.clientWidth || 1;
      apply(clamp(drag.p + (dx / w) * 100, 6, 94));
    });
    function up(e) { if (drag && e.pointerId === drag.id) drag = null; }
    hero.addEventListener('pointerup', up);
    hero.addEventListener('pointercancel', up);

    // auto-tease sweep so visitors know it's interactive
    if (!reduced) {
      var p0 = pos, delay = 800, dur = 2000, start = null;
      var step = function (t) {
        if (start === null) start = t;
        var k = (t - start - delay) / dur;
        if (k >= 1) { apply(p0); teaseRaf = 0; return; }
        if (k > 0) {
          var env = k < 0.2 ? k / 0.2 : k > 0.8 ? (1 - k) / 0.2 : 1;
          apply(p0 + 12 * Math.sin(k * Math.PI * 2) * env);
        }
        teaseRaf = requestAnimationFrame(step);
      };
      teaseRaf = requestAnimationFrame(step);
    }
  })();

  /* ---------- gallery + lightbox ---------- */

  var WORK_COUNT = 8;
  var workSrcs = new Array(WORK_COUNT).fill(null);
  var boxIndex = -1;

  var grid = document.getElementById('work-grid');
  for (var i = 0; i < WORK_COUNT; i++) {
    (function (idx) {
      var n = String(idx + 1).padStart(2, '0');
      var tile = document.createElement('div');
      tile.className = 'work-tile';
      tile.innerHTML = '<span class="tile-num">' + n + '</span>';
      var slot = document.createElement('div');
      slot.className = 'photo-slot';
      slot.setAttribute('data-alt', 'Client work by Carys — ' + n);
      tile.insertBefore(slot, tile.firstChild);
      loadSlot(slot, 'work-' + n, function (src) { workSrcs[idx] = src; });
      tile.addEventListener('click', function () { openBox(idx); });
      grid.appendChild(tile);
    })(i);
  }

  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-cap');

  function openBox(idx) {
    if (!workSrcs[idx]) return; // empty slot — nothing to show
    boxIndex = idx;
    lbImg.src = workSrcs[idx];
    lbCap.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(WORK_COUNT).padStart(2, '0');
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeBox() {
    boxIndex = -1;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function stepBox(d) {
    for (var k = 1; k <= WORK_COUNT; k++) {
      var j = (((boxIndex + d * k) % WORK_COUNT) + WORK_COUNT) % WORK_COUNT;
      if (workSrcs[j]) { openBox(j); return; }
    }
  }

  lightbox.addEventListener('click', closeBox);
  lbImg.addEventListener('click', function (e) { e.stopPropagation(); });
  document.getElementById('lightbox-close').addEventListener('click', closeBox);
  document.getElementById('lightbox-prev').addEventListener('click', function (e) { e.stopPropagation(); stepBox(-1); });
  document.getElementById('lightbox-next').addEventListener('click', function (e) { e.stopPropagation(); stepBox(1); });
  document.querySelector('.lightbox-nav').addEventListener('click', function (e) { e.stopPropagation(); });

  window.addEventListener('keydown', function (e) {
    if (boxIndex < 0) return;
    if (e.key === 'Escape') closeBox();
    else if (e.key === 'ArrowRight') stepBox(1);
    else if (e.key === 'ArrowLeft') stepBox(-1);
  });

  /* ---------- instagram strip ---------- */

  var strip = document.getElementById('ig-strip');
  for (var p = 1; p <= 6; p++) {
    var n2 = String(p).padStart(2, '0');
    var card = document.createElement('a');
    card.className = 'ig-card';
    card.href = 'https://instagram.com/caryskdoeshair';
    card.target = '_blank';
    card.rel = 'noopener';
    card.innerHTML = '<span class="ig-num">ig&nbsp;post&nbsp;·&nbsp;' + n2 + '</span>';
    var slot2 = document.createElement('div');
    slot2.className = 'photo-slot';
    slot2.setAttribute('data-alt', 'Recent work on Instagram — ' + n2);
    card.insertBefore(slot2, card.firstChild);
    loadSlot(slot2, 'ig-' + n2, null);
    strip.appendChild(card);
  }

  /* ---------- scroll reveals ---------- */

  (function initReveal() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('[data-reveal]');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.transition = 'opacity 0.8s cubic-bezier(0.22,0.61,0.36,1), transform 0.8s cubic-bezier(0.22,0.61,0.36,1)';
        el.style.opacity = '1';
        el.style.transform = 'none';
        io.unobserve(el);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.85) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(18px)';
        io.observe(el);
      }
    });
  })();

})();
