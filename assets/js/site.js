/* tayyabkhan.com */
(function () {
  'use strict';

  var root = document.documentElement;

  /* every page opens dark, whatever the phone or the computer is set to. the button
     changes it for this visit (the line in each page's head reads it back), and the next one starts dark again */
  function isDark() { return root.getAttribute('data-theme') !== 'light'; }

  /* ---- film grain ----
     noise, softened a little so it clumps the way silver does. bright and dark specks,
     clear in between. one square, made here once; site.css lays it over everything. */
  (function () {
    var n = 440, c = document.createElement('canvas'), x = c.getContext('2d'), a = new Float32Array(n * n), i, j, d;
    if (!x) return;
    c.width = c.height = n; d = x.createImageData(n, n);
    for (i = 0; i < n * n; i++) a[i] = Math.random() + Math.random() + Math.random() + Math.random() - 2;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var u = ((i + n - 1) % n) * n, m = i * n, w = ((i + 1) % n) * n, l = (j + n - 1) % n, r = (j + 1) % n;
      var v = (a[m + j] * 4 + (a[u + j] + a[w + j] + a[m + l] + a[m + r]) * 2 + a[u + l] + a[u + r] + a[w + l] + a[w + r]) / 16, k = (m + j) * 4;
      d.data[k] = d.data[k + 1] = d.data[k + 2] = v > 0 ? 255 : 0; d.data[k + 3] = Math.min(255, Math.abs(v) * 230);
    }
    x.putImageData(d, 0, 0); root.style.setProperty('--film', 'url(' + c.toDataURL() + ')');
  })();

  document.addEventListener('DOMContentLoaded', function () {

    /* ---- theme ---- */
    var tog = document.querySelector('.tog');
    if (tog) {
      var paint = function () { tog.setAttribute('aria-pressed', isDark() ? 'true' : 'false'); };
      paint();
      tog.addEventListener('click', function () {
        var next = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { sessionStorage.setItem('theme', next); } catch (e) {}
        paint();
      });
    }

    /* ---- lahore, in the corner ---- */
    var clock = document.getElementById('clock');
    if (clock) {
      clock.innerHTML = '<b><i class="dot"></i><span></span></b><span></span>';    // made once, so the dot keeps its own time
      var parts = clock.querySelectorAll('span');
      var tick = function () {
        var now = new Date();
        var lhr = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 5 * 3600000);
        var h = lhr.getHours();
        var hhmm = String(h).padStart(2, '0') + ':' + String(lhr.getMinutes()).padStart(2, '0');
        var says =
          h < 5  ? 'still working' :
          h < 9  ? 'slow morning' :
          h < 12 ? 'first coffee' :
          h < 17 ? 'mid-timeline' :
          h < 20 ? 'golden hour' :
          h < 23 ? 'actually working now' :
                   'third coffee, bad idea';
        if (parts[0].textContent !== hhmm + ' LHE') parts[0].textContent = hhmm + ' LHE';
        if (parts[1].textContent !== says) parts[1].textContent = says;
      };
      tick();
      setInterval(tick, 15000);
    }

    /* ---- the flower keeps lahore's hours ----
       it opens over the hour after sunrise, turns with the sun all day, closes over
       the hour before sunset and swings back east overnight, which is what a young
       sunflower does. the first time you arrive it plays the day so far. hover and
       it turns to look at you. 86 pictures: 0-30 opening, 30-47 turning, 47-77
       closing, 77-85 night. */
    var flower = document.querySelector('.flower');
    if (flower) {
      var N = 86, FACING = 38, at = 0, run, moving = false, held = false;
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

      var stage = function () {
        var now = new Date(), day = Math.floor((now - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5), rad = Math.PI / 180;
        var tilt = -23.44 * Math.cos(rad * 360 / 365 * (day + 10)), b = rad * 360 / 364 * (day - 81);
        var off = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);          // sundial minutes
        var noon = 12 + (4 * (75 - 74.34) - off) / 60;                                       // lahore, utc+5
        var half = Math.acos((Math.sin(rad * -.83) - Math.sin(rad * 31.55) * Math.sin(rad * tilt)) / (Math.cos(rad * 31.55) * Math.cos(rad * tilt))) / rad / 15;
        var rise = noon - half, set = noon + half, h = (now.getUTCHours() + 5 + now.getUTCMinutes() / 60) % 24;
        return Math.round(
          h >= rise && h < rise + 1 ? 30 * (h - rise) :
          h >= rise + 1 && h < set - 1 ? 30 + 17 * (h - rise - 1) / (set - rise - 2) :
          h >= set - 1 && h < set ? 47 + 30 * (h - set + 1) :
          77 + 9 * ((h - set + 24) % 24) / (24 - set + rise)) % N;
      };
      var put = function (f) {
        at = f; f = ((Math.round(f) % N) + N) % N;
        flower.style.setProperty('--fx', (f % 11) * 10 + '%');
        flower.style.setProperty('--fy', Math.floor(f / 11) / 7 * 100 + '%');
      };
      var go = function (to, ms) {                       // through every picture in between
        cancelAnimationFrame(run);
        var from = at, t0;
        if (calm || to === from) { moving = false; return put(to); }
        moving = true;
        run = requestAnimationFrame(function step(t) {
          t0 = t0 || t; var k = Math.min(1, (t - t0) / ms);
          put(from + (to - from) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)));
          if (k < 1) run = requestAnimationFrame(step); else { moving = false; put(((to % N) + N) % N); }
        });
      };
      var turn = function (to) {                         // the short way round the clock
        var here = Math.round(at), d = ((to - here) % N + N * 1.5) % N - N / 2;
        go(here + d, 320 + Math.abs(d) * 16);
      };

      /* the breeze. it bends the picture: the head sways on its stem and each petal moves
         a little on its own, more towards the tip, with a stronger breath now and then. */
      var wake = function (im) {
        var cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
        if (!g) return;
        var pr = g.createProgram(), add = function (type, src) { var s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); };
        add(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}');
        add(g.FRAGMENT_SHADER, 'precision highp float;varying vec2 p;uniform sampler2D s;uniform vec2 c0,c1;uniform float t,m;' +
          'vec4 pic(vec2 q,vec2 c){vec2 u=vec2(q.x,-q.y)*.5+.5;if(min(u.x,u.y)<.004||max(u.x,u.y)>.996)return vec4(0.);return texture2D(s,(c+u)/vec2(11.,8.));}' +
          'void main(){' +
          'float k=1.5*(.62+.38*sin(t*.31)*sin(t*.173+1.)+.45*pow(max(0.,sin(t*.23+.6)),8.));' +
          'vec2 q=p*1.07-k*vec2(.013*sin(t*.61)+.006*sin(t*1.37+2.),.007*sin(t*.83+1.));' +
          'float r=length(q),a=atan(q.y,q.x),w=k*smoothstep(.32,1.05,r)*(.65+.35*sin(t*.9-q.x*1.6));' +
          'float d=k*(.021*sin(t*.61+.5)+.010*sin(t*1.13))+w*(.030*sin(a*3.+t*1.25)+.022*sin(a*7.-t*1.9+r*3.)+.012*sin(a*13.+t*2.9));' +
          'q=mat2(cos(d),sin(d),-sin(d),cos(d))*q*(1.+w*(.026*sin(a*5.+t*1.55)+.015*sin(a*11.-t*2.35)));' +
          'gl_FragColor=mix(pic(q,c0),pic(q,c1),m);}');
        g.linkProgram(pr);
        if (!g.getProgramParameter(pr, g.LINK_STATUS)) return;
        g.useProgram(pr);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        var a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
        g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
        [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x, g.CLAMP_TO_EDGE); });
        [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x, g.LINEAR); });
        g.clearColor(0, 0, 0, 0);
        var u = {}; ['t', 'm', 'c0', 'c1'].forEach(function (x) { u[x] = g.getUniformLocation(pr, x); });
        var last = 0, seen = true, lost = false;
        var draw = function (now) {
          var W = Math.round(cv.clientWidth * Math.min(2.5, Math.max(2, window.devicePixelRatio || 1)));
          if (W && cv.width !== W) { cv.width = cv.height = W; g.viewport(0, 0, W, W); }
          var f = ((at % N) + N) % N, i = Math.floor(f), j = (i + 1) % N;
          g.uniform2f(u.c0, i % 11, Math.floor(i / 11)); g.uniform2f(u.c1, j % 11, Math.floor(j / 11));
          g.uniform1f(u.m, f - i); g.uniform1f(u.t, now / 1000 % 3600 + 40);
          g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
        };
        cv.addEventListener('webglcontextlost', function () { lost = true; flower.classList.remove('live'); cv.remove(); });
        if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(flower);
        flower.appendChild(cv); draw(performance.now()); flower.classList.add('live');
        requestAnimationFrame(function loop(now) {
          if (lost) return;
          if (seen && (moving || now - last > 30)) { last = now; draw(now); }      // 30 a second is plenty for a breeze
          requestAnimationFrame(loop);
        });
      };

      var been = true, mark = flower.parentNode, sheet = new Image();
      try { been = sessionStorage.getItem('bloomed'); sessionStorage.setItem('bloomed', '1'); } catch (e) {}
      put(been || calm ? stage() : 0);
      sheet.onload = function () {
        if (!calm) wake(sheet);
        if (!been && !calm) setTimeout(function () { var s = stage(); if (!held) go(s, 600 + s * 24); }, 500);
      };
      sheet.src = '/assets/img/sun-day.webp?v=50894186';
      mark.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; turn(FACING); } });
      mark.addEventListener('pointerleave', function () { if (held) { held = false; turn(stage()); } });
      setInterval(function () { if (!held && !moving) turn(stage()); }, 60000);
    }

    /* ---- the coffee ----
       same rules as the tortoise and the hare: 2px pixels, ascii maps, the page's own ink.
       '#' ink, 'f' half, 'e' a quarter. the steam is four frames, css takes turns with them. */
    var cup = document.querySelector('.cup');
    if (cup) {
      var CUP = ['##########...', '#ffffffff###.', '##########..#', '##########..#', '.###########.', '..######.....', '.............', '.##########..'];
      var px = function (x, y, c) { return '<rect x="' + x + '" y="' + y + '" width="1" height="1"' + (c === 'f' ? ' opacity=".5"' : c === 'e' ? ' opacity=".25"' : '') + '/>'; };
      var ink = '', f, y;
      CUP.forEach(function (row, y) { row.split('').forEach(function (c, x) { if (c !== '.') ink += px(x, y + 6, c); }); });
      for (f = 0; f < 4; f++) {
        ink += '<g class="steam">';
        for (y = 0; y < 5; y++) {                          // two wisps, one step up every frame, thinner as they go
          ink += px(2 + [0, 0, 1, 1][(y + f) % 4], y, y > 2 ? '#' : y ? 'f' : 'e');
          if (y) ink += px(6 + [0, 0, 1, 1][(y + f + 2) % 4], y, y > 3 ? '#' : y > 1 ? 'f' : 'e');
        }
        ink += '</g>';
      }
      cup.innerHTML = '<svg viewBox="0 0 13 14" width="26" height="28" shape-rendering="crispEdges" fill="currentColor">' + ink + '</svg>';
    }

    /* ---- live subscriber count ---- */
    var subs = document.getElementById('subs');
    if (subs) {
      var n = subs.querySelector('.num');
      // full count, grouped -- no K/M abbreviation
      var fmt = function (v) { return Number(v).toLocaleString('en-US'); };
      var pull = function () {
        fetch('/api/subscribers')
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (d) {
            if (!d || d.subscribers == null) throw 0;
            n.textContent = fmt(d.subscribers);
            subs.setAttribute('data-live', 'true');
          })
          .catch(function () { subs.setAttribute('data-live', 'false'); });
      };
      pull();
      setInterval(pull, 60000);
    }

    /* ---- how old he is, to the second ---- */
    var ageEl = document.getElementById('age');
    if (ageEl) {
      // 9 August 2006. Local time; month is 0-indexed. Time of day unknown,
      // so the clock counts from midnight.
      var BORN = new Date(2006, 7, 9, 0, 0, 0);

      var plural = function (n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); };

      var tickAge = function () {
        var now = new Date();

        // walk the calendar so months and days are real, not averaged
        var y = now.getFullYear() - BORN.getFullYear();
        var mo = now.getMonth() - BORN.getMonth();
        var d = now.getDate() - BORN.getDate();
        var h = now.getHours() - BORN.getHours();
        var mi = now.getMinutes() - BORN.getMinutes();
        var sec = now.getSeconds() - BORN.getSeconds();

        if (sec < 0) { sec += 60; mi--; }
        if (mi < 0) { mi += 60; h--; }
        if (h < 0) { h += 24; d--; }
        if (d < 0) {
          // borrow the length of the month that just ended
          var prev = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
          d += prev; mo--;
        }
        if (mo < 0) { mo += 12; y--; }

        // a camcorder timestamp rather than a sentence: it sits under the
        // square on /about, where a spelled-out age wrapped to five lines.
        var pad2 = function (n) { return String(n).padStart(2, '0'); };
        ageEl.textContent =
          y + 'y ' + pad2(mo) + 'm ' + pad2(d) + 'd  ' +
          pad2(h) + ':' + pad2(mi) + ':' + pad2(sec);
      };

      tickAge();
      setInterval(tickAge, 1000);
    }

    /* ---- contact form ---- */
    var form = document.getElementById('contact');
    if (form) {
      /* what the server turns down (functions/api/contact.js), said here first, next to the field it is about */
      var WRONG = {
        name: function (v) { return v && !v.trim() ? 'just your name.' : ''; },
        email: function (v) { return v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) ? 'that email doesn’t look finished.' : ''; },
        message: function (v) { v = v.trim(); return form.elements.message.value && !v ? 'say something first.' : v.length > 5000 ? 'that’s ' + v.length.toLocaleString('en-US') + ' characters. it can take 5,000.' : ''; }
      };
      Object.keys(WRONG).forEach(function (k) {
        var f = form.elements[k], look = function () { f.setCustomValidity(WRONG[k](f.value)); };
        look(); f.addEventListener('input', look); f.addEventListener('change', look);
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = form.querySelector('.form-msg'), b = form.querySelector('.submit');
        b.disabled = true; msg.textContent = 'sending…';
        fetch('/api/contact', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        }).then(function (r) {
          if (!r.ok) throw new Error();
          form.reset();
          msg.textContent = 'got it. i’ll reply in a couple of days — sooner if the coffee works.';
          document.dispatchEvent(new Event('letter'));   // the one by the mailbox would like to know
        }).catch(function () {
          msg.innerHTML = 'that didn’t send. email me at ' +
            '<a href="mailto:tayyabkhanwork@gmail.com">tayyabkhanwork@gmail.com</a>.';
        }).finally(function () { b.disabled = false; });
      });
    }
  });

  try {
    console.log('%cyou opened the console. respect.', 'font:600 13px ui-monospace,monospace');
    console.log('%cbuilt by hand in lahore · tayyabkhanwork@gmail.com', 'font:12px ui-monospace,monospace');
  } catch (e) {}
})();

/* ---- the /about square ----
   it is decorative and silent, so it autoplays. but a looping face is
   exactly the kind of motion the reduced-motion setting exists for --
   for those visitors it holds on the poster frame and reads as a photo,
   which is what it was meant to look like anyway. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var v = document.querySelector('.me-vid');
    if (!v) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (calm && calm.matches) { v.removeAttribute('autoplay'); v.pause(); return; }
    // autoplay is refused while the document is hidden -- so a visitor who
    // opens the link in a background tab would otherwise find a frozen frame
    // waiting for them. retry whenever the page can actually be seen.
    var nudge = function () {
      if (!v.paused || document.hidden) return;
      var t = v.play();
      if (t && t.catch) t.catch(function () {});
    };
    v.addEventListener('canplay', nudge);
    document.addEventListener('visibilitychange', nudge);
    window.addEventListener('pageshow', nudge);
  });
})();
