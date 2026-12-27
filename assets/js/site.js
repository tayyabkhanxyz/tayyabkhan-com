/* tayyabkhan.com */
(function () {
  'use strict';

  var root = document.documentElement;
  try { var saved = localStorage.getItem('theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}

  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : !matchMedia('(prefers-color-scheme: light)').matches;
  }

  document.addEventListener('DOMContentLoaded', function () {

    /* ---- theme ---- */
    var tog = document.querySelector('.tog');
    if (tog) {
      var paint = function () { tog.setAttribute('aria-pressed', isDark() ? 'true' : 'false'); };
      paint();
      tog.addEventListener('click', function () {
        var next = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        paint();
      });
    }

    /* ---- lahore, in the corner ---- */
    var clock = document.getElementById('clock');
    if (clock) {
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
        clock.innerHTML = '<b><i class="dot"></i>' + hhmm + ' LHE</b>' + says;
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
      sheet.src = '/assets/img/sun-day.webp';
      mark.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; turn(FACING); } });
      mark.addEventListener('pointerleave', function () { if (held) { held = false; turn(stage()); } });
      setInterval(function () { if (!held && !moving) turn(stage()); }, 60000);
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

    /* ---- client reviews ----
       Native controls give Safari's picture-in-picture and fullscreen buttons,
       and fullscreen letterboxes a 9:16 clip badly. So the player is built
       here instead, and the captions are parsed and rendered into the quote
       slot rather than burned over the speaker's face. */
    var esc = function (t) {
      return t.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
    };

    // one line of transcript, every word wrapped so it can light up on cue.
    // whole words arrive from the data now, punctuation included.
    var buildLine = function (line) {
      return line.w.map(function (word, i) {
        var w = word.w;
        var num = /\d/.test(w) ? ' num' : '';
        return (i ? ' ' : '') + '<w class="' + num.trim() + '" data-t="' + word.t + '">' + esc(w) + '</w>';
      }).join('');
    };

    // renamed from `clock`: it shared a function scope with the header
    // clock element above, and overwrote it -- which froze the clock.
    var fmtTime = function (n) {
      if (!isFinite(n)) return '0:00';
      var m = Math.floor(n / 60), s = Math.floor(n % 60);
      return m + ':' + String(s).padStart(2, '0');
    };

    var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
    var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>';

    document.querySelectorAll('.player').forEach(function (box) {
      var card = box.closest('.rev');
      var live = card && card.querySelector('.live');

      box.addEventListener('click', function (e) {
        var v = box.querySelector('video');

        if (!v) {
          v = document.createElement('video');
          v.src = box.dataset.src;
          v.playsInline = true;
          v.preload = 'metadata';
          v.disablePictureInPicture = true;
          v.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');

          // stop anything else that is already running
          document.querySelectorAll('.player video').forEach(function (o) { o.pause(); });
          document.querySelectorAll('.rev').forEach(function (r) { r.classList.remove('playing'); });

          box.innerHTML = '';
          box.appendChild(v);

          var ctl = document.createElement('div');
          ctl.className = 'vctl';
          ctl.innerHTML = '<button class="pp" type="button" aria-label="Pause">' + PAUSE +
                          '</button><div class="bar"><i></i></div><span class="vtime">0:00</span>';
          box.appendChild(ctl);

          var fill = ctl.querySelector('.bar i');
          var bar = ctl.querySelector('.bar');
          var pp = ctl.querySelector('.pp');
          var time = ctl.querySelector('.vtime');

          ctl.addEventListener('click', function (ev) { ev.stopPropagation(); });
          pp.addEventListener('click', function () { v.paused ? v.play() : v.pause(); });
          bar.addEventListener('click', function (ev) {
            var r = bar.getBoundingClientRect();
            if (v.duration) v.currentTime = ((ev.clientX - r.left) / r.width) * v.duration;
          });

          v.addEventListener('play', function () {
            pp.innerHTML = PAUSE; pp.setAttribute('aria-label', 'Pause');
            box.classList.remove('paused'); if (card) card.classList.add('playing');
          });
          v.addEventListener('pause', function () {
            pp.innerHTML = PLAY; pp.setAttribute('aria-label', 'Play');
            box.classList.add('paused');
          });
          v.addEventListener('ended', function () {
            stopLoop();
            if (card) card.classList.remove('playing');
            if (live) live.innerHTML = '';
          });

          var cues = [];
          if (box.dataset.words) {
            fetch(box.dataset.words).then(function (r) { return r.ok ? r.json() : []; })
              .then(function (d) { cues = d || []; }).catch(function () {});
          }

          var shown = -1;
          var raf = null;
          // timeupdate only fires about 4x a second, so a word could land up to
          // ~260ms late. Drive it from the frame loop instead.
          var LEAD = 0.05;   // seconds of head start, covers render + paint

          var paint = function () {
            if (v.duration) {
              fill.style.width = (v.currentTime / v.duration) * 100 + '%';
              time.textContent = fmtTime(v.currentTime);
            }
            if (live && cues.length) {
              var at = v.currentTime + LEAD;
              var i = cues.findIndex(function (c) { return at >= c.a && at < c.b; });
              if (i < 0 && shown >= 0 && at > cues[shown].b) i = shown;   // hold the last line
              if (i !== shown) {
                shown = i;
                live.innerHTML = i < 0 ? '' : buildLine(cues[i]);
              }
              if (i >= 0) {
                live.querySelectorAll('w').forEach(function (el) {
                  var said = at >= parseFloat(el.dataset.t);
                  if (said !== el.classList.contains('said')) el.classList.toggle('said', said);
                });
              }
            }
            if (!v.paused && !v.ended) raf = requestAnimationFrame(paint);
            else { clearInterval(tick); tick = null; }
          };

          // rAF is smooth but stops dead whenever the document is hidden, and a
          // frozen caption is worse than a late one. A timer runs alongside it
          // as a floor; paint() is idempotent so running twice costs nothing.
          var tick = null;
          var startLoop = function () {
            cancelAnimationFrame(raf); raf = requestAnimationFrame(paint);
            clearInterval(tick); tick = setInterval(paint, 50);
          };
          var stopLoop = function () {
            cancelAnimationFrame(raf); clearInterval(tick); tick = null; paint();
          };

          v.addEventListener('play', startLoop);
          v.addEventListener('pause', stopLoop);
          v.addEventListener('seeked', paint);
          v.addEventListener('timeupdate', function () { if (v.paused) paint(); });

          v.play();
          return;
        }

        v.paused ? v.play() : v.pause();
      });
    });

    /* ---- case study card: hover plays a reel of what's inside ----
       with a mouse it plays while hovered and rewinds on leave; on a phone,
       where nothing hovers, it plays while most of the card is on screen. */
    var cases = Array.prototype.slice.call(document.querySelectorAll('.case'));
    var stillPref = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cases.forEach(function (card) {
      var v = card.querySelector('.reel');
      if (!v || stillPref) return;
      var load = function () { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); } };
      var start = function () { load(); card.classList.add('playing'); var q = v.play(); if (q && q.catch) q.catch(function () {}); };
      var stop = function () { card.classList.remove('playing'); v.pause(); };
      var hovers = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (hovers) {
        card.addEventListener('pointerenter', start);
        card.addEventListener('focus', start);
        card.addEventListener('pointerleave', function () { stop(); setTimeout(function () { if (!card.classList.contains('playing')) v.currentTime = 0; }, 400); });
        card.addEventListener('blur', stop);
      } else {
        var check = function () {
          var r = card.getBoundingClientRect(), vh = window.innerHeight;
          var seen = r.height > 0 && Math.min(r.bottom, vh) - Math.max(r.top, 0) > r.height * 0.6;
          if (seen && !card.classList.contains('playing')) start();
          else if (!seen && card.classList.contains('playing')) stop();
        };
        window.addEventListener('scroll', check, { passive: true });
        window.addEventListener('resize', check);
        check();
      }
    });

    /* ---- photography lightbox ---- */
    var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
    if (shots.length) {
      var lb = document.createElement('div');
      lb.id = 'lb';
      lb.innerHTML = '<button class="ctl x" aria-label="close">close</button>' +
                     '<button class="ctl p" aria-label="previous">‹</button><img alt="">' +
                     '<button class="ctl n" aria-label="next">›</button>';
      document.body.appendChild(lb);
      var lbImg = lb.querySelector('img'), at = 0;
      function show(i) {
        at = (i + shots.length) % shots.length;
        lbImg.src = shots[at].getAttribute('data-full');
        var th = shots[at].querySelector('img'); lbImg.alt = th ? th.alt : '';
        lb.classList.add('on');
        document.body.style.overflow = 'hidden';
      }
      function hide() { lb.classList.remove('on'); document.body.style.overflow = ''; }
      shots.forEach(function (s, i) { s.addEventListener('click', function (e) { e.preventDefault(); show(i); }); });
      lb.querySelector('.x').addEventListener('click', hide);
      lb.querySelector('.p').addEventListener('click', function (e) { e.stopPropagation(); show(at - 1); });
      lb.querySelector('.n').addEventListener('click', function (e) { e.stopPropagation(); show(at + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) hide(); });

      // swiping is what a thumb reaches for first, and the arrows are 28px
      // wide. horizontal beats vertical so a scroll is never read as a swipe.
      var tx = 0, ty = 0;
      lb.addEventListener('touchstart', function (e) {
        tx = e.changedTouches[0].clientX;
        ty = e.changedTouches[0].clientY;
      }, { passive: true });
      lb.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - tx;
        var dy = e.changedTouches[0].clientY - ty;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
        show(at + (dx < 0 ? 1 : -1));
      }, { passive: true });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('on')) return;
        if (e.key === 'Escape') hide();
        if (e.key === 'ArrowRight') show(at + 1);
        if (e.key === 'ArrowLeft') show(at - 1);
      });
    }

    /* ---- contact form ---- */
    var form = document.getElementById('contact');
    if (form) {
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
