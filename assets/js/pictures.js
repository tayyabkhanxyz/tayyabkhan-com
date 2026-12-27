/* the pages made of pictures: video editing, photography, my videos.

   click any picture and it opens as big as the screen goes. a video plays there, a photo just
   sits there. arrows or a swipe take you to the next one, esc or the back button brings you back.

     data-yt      a youtube video, by id          .shot        a photo
     data-film    somebody talking. they go to the left, and their words light up on the right as they say them
     data-loop    a silent clip. it runs while you can see it */
(function () {
  'use strict';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var make = function (tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; };
  var TRI = '<svg viewBox="0 0 9 10" aria-hidden="true"><path d="M.5.4v9.2L8.6 5z"/></svg>';

  document.addEventListener('DOMContentLoaded', function () {

    /* ---- a thumbnail youtube never made in full size: take the smaller one ---- */
    all('img[src*="vi_webp"]').forEach(function (im) {
      var low = function () { im.onerror = null; im.src = im.src.replace('vi_webp', 'vi').replace('maxresdefault.webp', 'hqdefault.jpg'); };
      if (im.complete && !im.naturalWidth && im.src) low(); else im.onerror = low;
    });

    /* ---- a face that won't load is left out, the name stays ---- */
    all('.faces img').forEach(function (im) { var gone = function () { im.style.visibility = 'hidden'; }; if (im.complete && !im.naturalWidth) gone(); else im.onerror = gone; });

    /* ---- the name of the video you are pointing at, under whose it is ---- */
    all('.ch').forEach(function (ch) {
      var t = ch.querySelector('.title');
      all('.vid', ch).forEach(function (v) {
        ['pointerenter', 'focus'].forEach(function (n) { v.addEventListener(n, function () { t.textContent = v.dataset.title; }); });
        ['pointerleave', 'blur'].forEach(function (n) { v.addEventListener(n, function () { t.textContent = ''; }); });
      });
    });

    /* ---- silent clips run while you can see them ---- */
    all('video[data-loop]').forEach(function (v) {
      if (calm) return;
      new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause(); }).observe(v);
    });

    /* ---- big ---- */
    var items = [], big = null, on = 0, busy = false, talk = null, root = document.documentElement;      // items: whatever the arrows go through
    function swap(fn) {                                                         // it grows out of its place, and goes back into it
      if (calm || document.hidden || !document.startViewTransition) { fn(); return Promise.resolve(); }
      root.classList.add('growing');
      var t = document.startViewTransition(fn); t.ready.catch(function () {});
      return t.finished.catch(function () {}).then(function () { root.classList.remove('growing'); });
    }
    function name(i, v) {
      var it = items[i], q = it.querySelector('.quote');
      (it.querySelector('.film') || it).style.viewTransitionName = v; if (q) q.style.viewTransitionName = v && 'words';
    }
    function open(set, i) {
      if (big || busy) return; busy = true; items = set; on = i; name(i, 'frame'); talk = speak(items[i]);
      swap(function () {
        name(i, '');
        big = make('div', 'viewer'); big.setAttribute('role', 'dialog'); big.setAttribute('aria-modal', 'true'); big.tabIndex = -1;
        big.innerHTML = '<button type="button" class="b" aria-label="previous">‹</button><button type="button" class="n" aria-label="next">›</button><p class="about"></p><span class="count"></span><button type="button" class="x">close</button>';
        document.body.appendChild(big); document.querySelector('.wrap').inert = true; root.style.overflow = 'hidden'; root.classList.add('dim');
        big.querySelector('.b').onclick = function () { go(-1); }; big.querySelector('.n').onclick = function () { go(1); }; big.querySelector('.x').onclick = close;
        big.addEventListener('click', function (e) { if (e.target === big || e.target.tagName === 'IMG') close(); });
        swipe(big); fill(); big.focus({ preventScroll: true });
        history.scrollRestoration = 'manual'; history.pushState({ big: 1 }, '');                                      // so that back means back to the page
      }).then(function () { busy = false; play(); });
    }
    function fill() {
      all('.big-one, .speech', big).forEach(function (e) { e.remove(); });
      big.classList.toggle('talk', !!talk);
      if (talk) { big.insertBefore(talk.words, big.firstChild); big.insertBefore(talk.box, talk.words); big.setAttribute('aria-label', talk.who); return; }
      var it = items[on], box = make('div', 'big-one'), im = make('img'), small = it.querySelector('img'), yt = it.dataset.yt;
      im.alt = small.alt; im.src = small.currentSrc || small.src; box.appendChild(im);      // the small one stands in until the big one is here
      box.style.setProperty('--r', yt ? 1.7778 : it.style.getPropertyValue('--r'));
      if (yt) box.classList.add('plays');
      else { var full = new Image(); full.src = it.href; full.onload = function () { im.src = full.src; }; [1, -1].forEach(function (n) { new Image().src = items[(on + n + items.length) % items.length].href; }); }
      big.insertBefore(box, big.firstChild);
      big.setAttribute('aria-label', yt ? it.dataset.title : 'photo, full screen');
      var who = yt && it.closest('.ch').querySelector('.who'), a = big.querySelector('.about'); a.textContent = yt ? it.dataset.title : '';
      if (who) { var s = make('small'); s.textContent = who.firstChild.textContent.trim(); a.append(' ', s); }
      big.querySelector('.count').textContent = yt ? '' : (on + 1) + ' / ' + items.length;
    }
    function play() {                                                           // the video itself, once the picture has landed
      if (big && talk) { var b = talk.box; b.offsetTop; b.classList.add('going'); }
      var it = items[on]; if (!big || !it.dataset.yt) return;
      var f = make('iframe'); f.src = 'https://www.youtube.com/embed/' + it.dataset.yt + '?autoplay=1&rel=0&playsinline=1'; f.title = it.dataset.title;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.onload = function () { f.classList.add('in'); };
      big.querySelector('.big-one').appendChild(f);
    }
    function go(n) { if (!big || busy) return; on = (on + n + items.length) % items.length; hush(); talk = speak(items[on]); fill(); play(); }
    function close() { if (big && !busy) { busy = true; history.back(); } }
    addEventListener('popstate', function () {
      if (!big) return; busy = true; if (talk) talk.v.pause();
      var it = items[on], b = it.getBoundingClientRect(), seen = b.bottom > 60 && b.top < innerHeight - 40;
      if (!seen) it.scrollIntoView({ block: 'center' });
      swap(function () {
        big.remove(); big = null; hush(); document.querySelector('.wrap').inert = false; root.style.overflow = ''; root.classList.remove('dim'); name(on, 'frame');
        it.focus({ preventScroll: true });
      }).then(function () { name(on, ''); busy = false; history.scrollRestoration = 'auto'; });
    });
    if (history.state && history.state.big) history.replaceState(null, '');      // reloaded with something open

    function swipe(el) {
      var x = 0, y = 0, one = true;
      el.addEventListener('touchstart', function (e) { one = e.touches.length === 1; x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
      el.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (one && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); }, { passive: true });
    }
    [all('.vid, .shot'), all('.say')].forEach(function (set) {
      set.forEach(function (it, i) {
        it.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(set, i); });
      });
    });
    addEventListener('keydown', function (e) {
      if (!big) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
      if (talk && (e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); talk.press(); }
    });

    /* ---- what they say ---- */
    all('.say .go').forEach(function (g) { g.innerHTML = TRI + 'play'; });
    function hush() { if (!talk) return; clearInterval(talk.tick); talk.v.pause(); talk.v.removeAttribute('src'); talk.v.load(); talk = null; }
    function speak(it) {                                                        // it starts inside the click, the only place an iphone allows sound from
      if (!it.dataset.film) return null;
      var v = make('video'), box = make('div', 'big-one'), run = make('span', 'run'), words = make('div', 'speech'), pane = make('div', 'pane'), roll = make('div', 'roll'), by = make('p', 'by'), time = make('span'), still = make('img');
      var who = it.querySelector('small').textContent, lines = [], now = -1, y = null;
      v.src = it.dataset.film; v.poster = it.querySelector('img').src; v.playsInline = true; v.disablePictureInPicture = true; v.tabIndex = 0; v.setAttribute('aria-label', 'play or pause');
      still.src = v.poster; still.alt = '';                                      // the still holds while it grows. the first moment of a phone video is a blur
      run.innerHTML = '<i></i>'; box.append(v, still, run); by.append(who, time); pane.append(roll); words.append(pane, by);
      var press = function () { if (v.paused) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause(); };
      v.addEventListener('click', press);
      run.addEventListener('click', function (e) { var b = run.getBoundingClientRect(); if (v.duration) v.currentTime = (e.clientX - b.left) / b.width * v.duration; });
      press();
      fetch(it.dataset.words).then(function (r) { return r.ok ? r.json() : []; }).then(function (cues) {      // one paragraph a sentence
        var line = null;
        cues.forEach(function (c) {
          c.w.forEach(function (w) {
            if (!line) { line = { p: make('p'), w: [] }; lines.push(line); roll.append(line.p); }
            var x = make('w', /\d/.test(w.w) ? 'num' : ''); x.textContent = w.w; line.p.append(line.w.length ? ' ' : '', x); line.w.push({ x: x, t: w.t });
            if (/[.?!]$/.test(w.w)) line = null;
          });
        });
        paint();
      }).catch(function () {});
      function paint() {
        var d = v.duration || 0, at = v.currentTime + .05, left = Math.max(0, Math.ceil(d - v.currentTime));
        run.firstChild.style.width = (d ? v.currentTime / d * 100 : 0) + '%';
        var t = v.ended ? 'play again' : v.paused && v.currentTime ? 'paused' : d ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : '';
        if (time.textContent !== t) time.textContent = t;
        box.classList.toggle('done', v.ended);                                  // one of them ends on black. the still comes back instead
        if (!lines.length || !pane.clientHeight) return;
        var i = 0; lines.forEach(function (l, n) { if (l.w[0].t <= at) i = n; });
        if (i !== now) { if (lines[now]) lines[now].p.className = ''; lines[now = i].p.className = 'on'; }
        var word = lines[i].w[0].x;
        lines[i].w.forEach(function (w) { var said = at >= w.t; if (said) word = w.x; w.x.classList.toggle('on', said); });
        var p = lines[i].p, el = p.offsetHeight < pane.clientHeight * .7 ? p : word;            // the sentence sits in the middle. if it is too long for that, the word does
        var to = Math.round(pane.clientHeight / 2 - el.offsetTop - el.offsetHeight / 2);
        if (to !== y) { if (y === null) roll.style.transition = 'none'; roll.style.transform = 'translateY(' + to + 'px)'; if (y === null) { roll.offsetTop; roll.style.transition = ''; } y = to; }
      }
      return { v: v, box: box, words: words, who: who, press: press, tick: setInterval(paint, 50) };                 // a timer, so a hidden tab can't freeze the words
    }
  });
})();
