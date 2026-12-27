/* the picture, on the pages that have one big one: the case study, about, contact, 404.
   it is whatever you are reading. scroll and it follows, point at something and it goes there.

   anything with one of these on it can be shown:
     data-board  one of the boards in the page. a heading shows all of it, data-k points at one thing on it.
     data-set    photos, cutting from one to the next */
(function () {
  'use strict';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };

  document.addEventListener('DOMContentLoaded', function () {
    var stage = document.querySelector('.stage');
    if (!stage) return;
    var frame = stage.querySelector('.frame'), view = frame.querySelector('.view'), now = view.firstElementChild;
    var items = all('.it');
    var active = null, board = null, ask = 0, timer = 0, made = {}, tabbed = -999;
    if (now) now.classList.add('on');
    if (!items.length) return;

    /* ---- photos. each one is made once and kept, and the old one holds until the new one is really there ---- */
    function pic(v) {
      if (made[v]) return made[v];
      var e = document.createElement('img'), p = made[v] = { el: e }; e.alt = ''; e.src = v;
      p.ready = e.decode ? e.decode().catch(function () {}) : new Promise(function (ok) { e.onload = ok; });
      view.appendChild(e);
      return p;
    }
    function cut(p) { var mine = ++ask; p.ready.then(function () { if (mine === ask) put(p.el); }); }
    function put(el) { if (el === now) return; now.classList.remove('on'); el.classList.add('on'); now = el; }

    /* ---- the boards ---- */
    function light(b, k, whole) {
      b.classList.toggle('one', !!k); b.classList.toggle('all', !!whole);
      all('[data-k]', b).forEach(function (t) { t.classList.toggle('lit', t.dataset.k === k); });
    }
    function go(v) { if (!v.src) v.src = v.dataset.src; var q = v.play(); if (q && q.catch) q.catch(function () {}); }
    function roll(b, on) {                                          // a board's clips run while it is up
      all('video', b).forEach(function (v) { if (on && !calm) go(v); else v.pause(); });
      if (!on && b === reel) loud(false);
    }
    all('.board video').forEach(function (v) { v.muted = true; v.addEventListener('timeupdate', function () { if (v.currentTime > 0) v.parentNode.classList.add('going'); }); });

    /* ---- show whatever this is ---- */
    function show(it) {
      if (it === active) return;
      if (active) active.classList.remove('on');
      active = it; it.classList.add('on'); clearInterval(timer);
      var d = it.dataset, b = d.board ? view.querySelector('.' + d.board) : null;
      if (board !== b) { if (board) { light(board, ''); roll(board, false); } board = b; if (b) roll(b, true); }
      if (b) { ask++; light(b, d.k || '', it.tagName === 'H2'); put(b); }
      if (d.set) {
        var k = d.set.split('|'), i = 0, next = function () { cut(pic(k[i++ % k.length])); };
        next(); if (!calm) timer = setInterval(function () { if (!document.hidden) next(); }, +d.ms || 700);
      }
      frame.classList.toggle('can', !!it.href || b === reel);
    }
    /* ---- the sample edit. it plays by itself with the sound off, and the button turns it on ---- */
    var reel = view.querySelector('.film'), film = reel && reel.querySelector('video'), from = 0;
    function loud(on) {
      film.muted = !on; from = scrollY;
      reel.classList.toggle('loud', on); reel.querySelector('.sound span').textContent = on ? 'turn sound off' : 'turn sound on';
      if (on) go(film);
    }
    if (reel) {
      var bar = reel.querySelector('.run');
      reel.querySelector('.sound').addEventListener('click', function (e) { e.stopPropagation(); loud(film.muted); });
      reel.addEventListener('click', function () { if (film.muted) loud(true); else if (film.paused) go(film); else film.pause(); });
      bar.addEventListener('click', function (e) { e.stopPropagation(); var b = bar.getBoundingClientRect(); if (film.duration) film.currentTime = (e.clientX - b.left) / b.width * film.duration; });
      film.addEventListener('timeupdate', function () { if (film.duration) bar.firstChild.style.width = film.currentTime / film.duration * 100 + '%'; });
      film.addEventListener('ended', function () { loud(false); film.currentTime = 0; go(film); });
      addEventListener('keydown', function (e) {
        if (board !== reel || film.muted) return;
        if (e.key === 'Escape') loud(false);
        if (e.key === ' ' && !/^(button|a)$/i.test((e.target || {}).tagName || '')) { e.preventDefault(); if (film.paused) go(film); else film.pause(); }
      });
    }

    /* ---- pointing, clicking. a thing on a board and its name in the list are the same thing ---- */
    var mx = -99, my = -99, slid = -999;
    function points(el, it) {
      el.addEventListener('pointermove', function (e) {                       // a real move, not the page sliding under a resting mouse. while you scroll, scrolling decides
        if (e.pointerType !== 'mouse') return;
        if (mx < 0 || performance.now() - slid < 250) { mx = e.clientX; my = e.clientY; return; }
        if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) < 5) return;
        mx = e.clientX; my = e.clientY; show(it);
      });
      el.addEventListener('click', function () { if (it.dataset.board) show(it); });
    }
    items.forEach(function (it) {
      points(it, it);
      if (it.tagName === 'A' && !it.href) {                                   // the names in the lists. the tab key stops at each one
        it.tabIndex = 0; it.setAttribute('role', 'button');
        it.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(it); } });
      }
      it.addEventListener('focus', function () { if (it.matches(':focus-visible')) { tabbed = performance.now(); show(it); } });
      if (it.dataset.board === 'film') it.addEventListener('click', function () { loud(true); });
    });
    all('.wall3>[data-k]').forEach(function (t) { points(t, items.filter(function (x) { return x.dataset.k === t.dataset.k && t.parentNode.classList.contains(x.dataset.board); })[0]); });
    all('.pieces').concat(all('section').filter(function (x) { return x.querySelector('[data-board=pieces]'); })).forEach(function (x) {
      x.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') read(); });           // stop pointing and it goes back to where you have scrolled to
    });
    view.addEventListener('click', function () { if (active && active.href) active.click(); });

    /* ---- scrolling. there is a line you are reading on, and it moves down the screen as
       you move down the page, so the first thing and the last thing both get their turn ---- */
    function spot(it) { var q = it.getBoundingClientRect(); return [q.top - (it.tagName === 'H2' ? 60 : 0), q.bottom]; }      // a heading owns the space above it
    function read() {
      if (items.length < 2 || (film && !film.muted && Math.abs(scrollY - from) < 140)) return;     // a small slip of the finger doesn't cut the sound
      var vh = innerHeight, y = scrollY;
      var max = document.documentElement.scrollHeight - vh, low = innerWidth <= 760 ? stage.getBoundingClientRect().bottom + 30 : 130;
      var mid = function (el) { var b = el.getBoundingClientRect(); return b.top + b.height / 2 + y; };
      var a = Math.max(low, Math.min(vh - 60, mid(items[0]))), b = Math.max(low, Math.min(vh - 60, mid(items[items.length - 1]) - max));
      var line = max > 0 ? a + (b - a) * Math.min(1, y / max) : a, best = null, gap = 1e9;
      items.forEach(function (it) { var q = spot(it), g = line < q[0] ? q[0] - line : line > q[1] ? line - q[1] : 0; if (g < gap) { gap = g; best = it; } });
      show(best);
    }

    /* ---- begin ---- */
    read();
    // when the tab key moves the page along, that is not you scrolling
    addEventListener('scroll', function () { slid = performance.now(); if (slid - tabbed > 400) read(); }, { passive: true }); addEventListener('resize', read);
    addEventListener('load', function () {                         // then fetch the rest, a few at a time
      var q = [];
      var warm = function (v, how) { q.push(function () { if (!v.src) v.src = v.dataset.src; v.preload = how; return new Promise(function (ok) { v.addEventListener('loadedmetadata', ok); v.addEventListener('error', ok); }); }); };
      all('.pieces video').forEach(function (v) { warm(v, 'auto'); });
      items.forEach(function (it) { if (it.dataset.set) it.dataset.set.split('|').forEach(function (v) { q.push(function () { return pic(v).ready; }); }); });
      if (film) warm(film, 'metadata');
      var lane = function () { var k = q.shift(); if (k) Promise.race([k(), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(lane); };
      lane(); lane(); lane();
    });
  });
})();
