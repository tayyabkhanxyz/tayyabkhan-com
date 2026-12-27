/* a small tayyab on the footer rule, on every page but the homepage (that one
   belongs to the tortoise and the hare). same rules as fable.js: 2px pixels,
   ascii maps, the page's own ink. each page has one short scene on a loop.
   '#' ink, 'f' face (a lighter tone, so the cap and glasses read), 'r' red. */
(function () {
  'use strict';
  var maps = {
    stand: [
      '..####..',
      '..######',
      '..ffff..',
      '..f#f#..',
      '..ffff..',
      '...ff...',
      '.######.',
      '.#.##.#.',
      '.#.##.#.',
      '.f.##.f.',
      '...##...',
      '..#..#..',
      '..#..#..',
      '..##.##.'
    ],
    walkA: [
      '..####..',
      '..######',
      '..ffff..',
      '..f#f#..',
      '..ffff..',
      '...ff...',
      '.######.',
      '.#.##.#.',
      '#..##.#.',
      'f..##..f',
      '...###..',
      '..#..#..',
      '.#....#.',
      '.##...##'
    ],
    walkB: [
      '..####..',
      '..######',
      '..ffff..',
      '..f#f#..',
      '..ffff..',
      '...ff...',
      '.#####..',
      '.#####..',
      '..####..',
      '..f##f..',
      '...##...',
      '...##...',
      '...##...',
      '...###..'
    ],
    down: [
      '........',
      '...####.',
      '..######',
      '...ffff.',
      '...f#f#.',
      '...fff..',
      '..####..',
      '.######.',
      '.#.##.#.',
      '.f.##.f.',
      '...##...',
      '..#..#..',
      '..#..#..',
      '..##.##.'
    ],
    talkA: [
      '..####..',
      '..######',
      '..ffff..',
      '..f#f#..',
      '..fff...',
      '...ff...',
      '.#######',
      '.#.##..f',
      '.#.##...',
      '.f.##...',
      '...##...',
      '..#..#..',
      '..#..#..',
      '..##.##.'
    ],
    talkB: [
      '..####..',
      '..######',
      '..ffff..',
      '..f#f#..',
      '..ffff..',
      '...ff...',
      '.######.',
      '.#.##.#.',
      '.#.##.#f',
      '.f.##...',
      '...##...',
      '..#..#..',
      '..#..#..',
      '..##.##.'
    ],
    cheer: [
      'f.####.f',
      '#.######',
      '#.ffff.#',
      '#.f#f#.#',
      '#.ffff.#',
      '.#.ff.#.',
      '.######.',
      '...##...',
      '...##...',
      '...##...',
      '...##...',
      '..#..#..',
      '..#..#..',
      '..##.##.'
    ],
    press: [
      '..####....',
      '..######..',
      '..ffff....',
      '..f#f#....',
      '..ffff....',
      '...ff.....',
      '.########f',
      '.#.##.....',
      '.#.##.....',
      '.f.##.....',
      '...##.....',
      '..#..#....',
      '..#..#....',
      '..##.##...'
    ],
    shoot: [
      '..####....',
      '..######..',
      '..ff####..',
      '..ff#####.',
      '..ff####..',
      '...ff.f...',
      '.#######..',
      '.#.##.....',
      '.#.##.....',
      '...##.....',
      '...##.....',
      '..#..#....',
      '..#..#....',
      '..##.##...'
    ],
    hold: [
      '..........',
      '...####...',
      '..######..',
      '...ffff...',
      '...f#f#...',
      '...fff....',
      '.######...',
      '.#.##.###.',
      '.#.##f####',
      '...##.###.',
      '...##.....',
      '..#..#....',
      '..#..#....',
      '..##.##...'
    ],
    cupA: [
      '..####.....',
      '..######...',
      '..ffff.....',
      '..f#f#.....',
      '..ffff.....',
      '...ff......',
      '.######..f.',
      '.#.##.#.###',
      '.#.##.f####',
      '.f.##...###',
      '...###.....',
      '..#..#.....',
      '.#....#....',
      '.##...##...'
    ],
    cupB: [
      '..####.....',
      '..######...',
      '..ffff.....',
      '..f#f#.....',
      '..ffff.....',
      '...ff....f.',
      '.######....',
      '.#.##.#.###',
      '.#.##.f####',
      '.f.##...###',
      '...##......',
      '...##......',
      '...##......',
      '...###.....'
    ],
    sip: [
      '..####....',
      '..######..',
      '..ffff.###',
      '..f#f#####',
      '..ffff.###',
      '...ff.f...',
      '.######...',
      '.#.##.....',
      '.#.##.....',
      '.f.##.....',
      '...##.....',
      '..#..#....',
      '..#..#....',
      '..##.##...'
    ],
    sit: [
      '..####....',
      '..######..',
      '..ffff....',
      '..f#f#....',
      '..ffff....',
      '...ff.....',
      '.######...',
      '.#.##.#...',
      '.#.##.f...',
      '.f.#######'
    ],
    peek: [
      '..........',
      '....####..',
      '....######',
      '....ffff..',
      '....f#f#..',
      '....fff...',
      '..#####...',
      '.######...',
      '.#.##.#...',
      '.f.##..f..',
      '...##.....',
      '..#..#....',
      '..#..#....',
      '..##.##...'
    ],
    mailbox: [
      '.######..',
      '########.',
      '##....##.',
      '########.',
      '########.',
      '...##....',
      '...##....',
      '...##....',
      '...##....',
      '...##....',
      '...##....',
      '...##....'
    ],
    flagUp: [
      'rr',
      'rr',
      'r.',
      'r.'
    ],
    tripod: [
      '######..',
      '########',
      '########',
      '######..',
      '..##....',
      '..##....',
      '.####...',
      '.#..#...',
      '.#..#...',
      '#....#..',
      '#....#..',
      '#....#..'
    ],
    dot: [
      'r'
    ],
    bird: [
      '..##.',
      '####.',
      '.####',
      '..#..'
    ],
    birdA: [
      '#...#.',
      '##.##.',
      '.#####',
      '..##..'
    ],
    birdB: [
      '......',
      '.#####',
      '#####.',
      '#...#.'
    ],
    burst: [
      '#..#..#',
      '.#...#.',
      '...#...',
      '#.###.#',
      '...#...',
      '.#...#.',
      '#..#..#'
    ]
  };

  function svg(m, flip) {
    var out = '', w = m[0].length;
    m.forEach(function (row, y) {
      for (var x = 0; x < w; x++) {
        var c = row[flip ? w - 1 - x : x]; if (c === '.') continue;
        out += '<rect x="' + x + '" y="' + y + '" width="1" height="1"' + (c === 'f' ? ' opacity=".5"' : c === 'r' ? ' fill="var(--mail)"' : '') + '/>';
      }
    });
    return '<svg viewBox="0 0 ' + w + ' ' + m.length + '" width="' + w * 2 + '" height="' + m.length * 2 + '" shape-rendering="crispEdges" fill="currentColor">' + out + '</svg>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var box = document.querySelector('.fable[data-scene]');
    if (!box) return;
    var W = function () { return box.clientWidth; };
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---- time. everything waits on this, and it stops when nobody is looking ---- */
    var jobs = [], seen = true, last = performance.now();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { rootMargin: '60px' }).observe(box.parentNode);
    function step(now) {
      var dt = Math.min(now - last, 100); last = now;
      if (seen && !document.hidden) jobs.slice().forEach(function (j) { if (j.run(dt)) { jobs.splice(jobs.indexOf(j), 1); j.ok(); } });
      requestAnimationFrame(step);
    }
    function job(run) { return new Promise(function (ok) { jobs.push({ run: run, ok: ok }); }); }
    function wait(ms) { return job(function (dt) { return (ms -= dt) <= 0; }); }
    function over(ms, fn) { var t = 0; return job(function (dt) { t = Math.min(1, t + dt / ms); fn(t); return t === 1; }); }

    /* ---- things that stand on the line. x is the middle of the thing ---- */
    function Thing(pose, x, y) {
      var el = document.createElement('span'); el.className = 'pin'; box.appendChild(el);
      var o = { el: el, x: x || 0, y: y || 0, left: false, pose: '', off: 0 };
      o.draw = function () { el.style.transform = 'translate(' + Math.round(o.x - o.off) + 'px,' + Math.round(-o.y) + 'px)'; return o; };
      // his body is always the first eight columns; an arm or a cup may stick out past it
      o.as = function (p) {
        var k = p + o.left; if (k === o.pose) return o.draw();
        var m = maps[p], n = m[0].length; o.pose = k; el.innerHTML = svg(m, o.left);
        o.off = n < 8 ? n : o.left ? n * 2 - 8 : 8; return o.draw();
      };
      o.show = function (v) { el.style.opacity = v ? '' : '0'; return o; };
      return o.as(pose);
    }
    // walking: two frames, and the feet keep time with the ground
    function walk(o, to, speed, a, b) {
      var gone = 0; speed = speed || 42; o.left = to < o.x;
      return job(function (dt) {
        var d = to - o.x, s = speed * dt / 1000; gone += s;
        o.x = Math.abs(d) <= s ? to : o.x + (d > 0 ? s : -s);
        o.as(Math.floor(gone / 7) % 2 ? (b || 'walkB') : (a || 'walkA'));
        return o.x === to;
      }).then(function () { o.as(a ? a : 'stand'); });
    }
    function hop(o, high, ms) { var y = o.y; return over(ms || 260, function (t) { o.y = y + Math.sin(t * Math.PI) * high; o.draw(); }); }
    var some = function (a, b) { return a + Math.random() * (b - a); };

    var scenes = {

      /* editing: he walks the timeline and stamps out the silent bits */
      edit: async function () {
        var me = Thing('stand', 0, 14).show(false);
        for (;;) {
          // hollow clips. the good ones have sound in them, the bad ones a flat line
          var clips = [], x = 0, quiet = W() < 480 ? [1, 3] : [2, 4, 7], n = 0;
          while (x < W() - 24) {
            var u = Math.min(quiet.indexOf(n) >= 0 ? 17 : 22 + Math.floor(Math.random() * 14), Math.floor((W() - x) / 2)), dull = quiet.indexOf(n) >= 0;
            var m = ['', '', '', '', '', ''];
            for (var i = 0; i < u; i++) { var edge = i === 0 || i === u - 1, h = edge || i % 2 || i < 2 || i > u - 3 ? 0 : dull ? 1 : 1 + Math.floor(Math.random() * 4); for (var r = 0; r < 6; r++) m[r] += edge || r === 0 || r === 5 ? '#' : r >= 5 - h ? 'f' : '.'; }
            var c = document.createElement('span'); c.className = 'pin clip'; c.innerHTML = svg(m); box.appendChild(c);
            clips.push({ el: c, x: x, w: u * 2, dull: dull }); x += u * 2 + 2; n++;
          }
          var place = function () { clips.forEach(function (c) { c.el.style.transform = 'translateX(' + Math.round(c.x) + 'px)'; }); }; place();
          me.x = 12; me.y = 12; me.left = false; me.as('stand').show(true); await wait(900);
          for (;;) {
            var bad = clips.filter(function (c) { return c.dull; })[0]; if (!bad) break;
            await walk(me, bad.x - 9, 46); await wait(200); me.as('down'); await wait(800);
            // up, onto it, and it is gone
            var x0 = me.x, mid = bad.x + bad.w / 2; me.as('cheer');
            await over(380, function (t) { me.x = x0 + (mid - x0) * t; me.y = 12 + Math.sin(t * Math.PI) * 18; me.draw(); });
            me.as('stand'); bad.dull = false; bad.el.style.opacity = '0';
            await over(170, function (t) { me.y = 12 * (1 - t * t); me.draw(); bad.el.style.transform = 'translate(' + bad.x + 'px,' + t * 22 + 'px)'; });
            await wait(420);
            // everything after it slides back to close the gap, and he goes up with it
            var k = clips.indexOf(bad), rest = clips.slice(k + 1), from = rest.map(function (c) { return c.x; }), gap = bad.w + 2; clips.splice(k, 1); bad.el.remove();
            me.as('cheer');
            await over(420, function (t) { var e = 1 - Math.pow(1 - t, 3); rest.forEach(function (c, i) { c.x = from[i] - gap * e; }); place(); me.y = Math.min(12, t * 40) + Math.sin(t * Math.PI) * 14; me.draw(); });
            me.y = 12; me.as('stand'); await wait(500);
          }
          var end = clips[clips.length - 1]; await walk(me, end.x + end.w - 10, 46);
          await wait(250); me.as('cheer'); await hop(me, 8); await hop(me, 8); me.as('stand'); await wait(1600);
          me.show(false); clips.forEach(function (c) { c.el.style.opacity = '0'; }); await wait(500);
          clips.forEach(function (c) { c.el.remove(); }); await wait(300);
        }
      },

      /* photography: street photography, mostly waiting */
      photography: async function () {
        var bird = Thing('bird', W() * .64), me = Thing('stand', 10), pop = Thing('burst', 0, 18).show(false); pop.el.classList.add('burst');
        var peck = setInterval(function () { if (!bird.away) { bird.y = bird.y ? 0 : 2; bird.draw(); } }, 640);
        var fly = async function (to) {
          bird.away = true; var x = bird.x, d = to - x; bird.left = d < 0;
          await over(1500, function (t) { bird.x = x + d * t; bird.y = Math.sin(Math.min(1, t * 1.02) * Math.PI) * 46; bird.as(Math.floor(t * 14) % 2 ? 'birdA' : 'birdB'); });
          bird.y = 0; bird.as('bird'); bird.away = false;
        };
        for (;;) {
          var dir = bird.x > me.x ? 1 : -1, near = bird.x - dir * 62;
          await walk(me, me.x + (near - me.x) * .72, 40); await wait(350);
          await walk(me, near, 15, 'hold', 'hold'); me.as('hold'); await wait(700);
          me.as('shoot'); await wait(some(700, 1300));
          var early = Math.random() < .35, next = bird.x > W() / 2 ? some(W() * .12, W() * .3) : some(W() * .66, W() * .9), gone;
          if (early) { gone = fly(next); await wait(260); }
          pop.x = me.x + dir * 19; pop.draw().show(true); await wait(110); pop.show(false);
          if (!early) { await wait(90); gone = fly(next); }
          await wait(600); me.as('hold'); await wait(early ? 1100 : 1500);
          if (early) { me.left = !me.left; me.as('down'); await wait(900); } else { me.as('cheer'); await hop(me, 6); await wait(500); }
          await gone; me.as('stand'); await wait(500);
        }
      },

      /* my videos: a great take, if it had been recording */
      youtube: async function () {
        var at = Math.round(W() * .36), cam = Thing('tripod', at), dot = Thing('dot', at - 3, 26).show(false), me = Thing('stand', at + 92); dot.el.classList.add('rec');
        var talk = async function (n) { for (var i = 0; i < n; i++) { me.as(i % 3 === 1 ? 'talkA' : i % 3 === 2 ? 'talkB' : 'stand'); await wait(some(180, 360)); } me.as('stand'); };
        var spot = at + 92, by = at + 24;
        for (;;) {
          me.left = true; me.as('stand'); await wait(700); await talk(16); await wait(300); me.as('cheer'); await wait(700); me.as('stand'); await wait(300);
          await walk(me, by, 44); me.left = true; me.as('stand'); await wait(500);
          me.as('down'); await wait(1900);                       // it was not recording
          me.as('press'); await wait(260); dot.show(true); await wait(420); me.as('stand'); await wait(300);
          await walk(me, spot, 44); me.left = true; me.as('stand'); await wait(500); await talk(13); await wait(250);
          me.as('cheer'); await hop(me, 7); me.as('stand'); await wait(300);
          await walk(me, by, 44); me.left = true; me.as('press'); await wait(260); dot.show(false); await wait(400); me.as('stand'); await wait(500);
          await walk(me, spot, 44);
        }
      },

      /* about: oh, he also loves coffee */
      about: async function () {
        var me = Thing('cupA', 10);
        for (;;) {
          me.x = 10; me.left = false; me.as('cupA'); me.show(true); await wait(900);
          var speeds = [24, 44, 96, 260];
          for (var i = 0; i < 4; i++) {
            await walk(me, i === 3 ? W() - 18 : 10 + (W() - 40) * [.2, .42, .68][i], speeds[i], 'cupA', 'cupB');
            if (i === 3) break;
            me.as('cupB'); await wait(300); me.as('sip'); await wait(850); me.as('cupB'); await wait(200);
            if (i) { var x = me.x, amt = i; await over(300 + i * 350, function (t) { me.x = x + (Math.floor(t * 40) % 2 ? amt : -amt); me.draw(); }); me.x = x; }
          }
          me.as('cupB'); await wait(1200); me.show(false); await wait(1100);
        }
      },

      /* contact: he is waiting for you to write. typing gets his attention */
      contact: async function () {
        var box_ = W() - 34, post = Thing('mailbox', box_), flag = Thing('flagUp', box_ + 11, 18).show(false), me = Thing('sit', box_ - 78), typed = -1e6, sent = false;
        flag.el.classList.add('red');
        var form = document.getElementById('contact');
        if (form) form.addEventListener('input', function () { typed = performance.now(); });
        document.addEventListener('letter', function () { sent = true; });
        var idle = async function (ms) {          // wait, unless something happens
          var t = 0; await job(function (dt) { t += dt; return t > ms || sent || performance.now() - typed < 900; });
          return !sent && performance.now() - typed >= 900;
        };
        for (;;) {
          if (sent) {
            sent = false; flag.show(true); me.left = false; me.as('cheer'); for (var i = 0; i < 4; i++) await hop(me, 12, 300);
            await walk(me, box_ - 18, 90); me.as('press'); await wait(900); me.as('cheer'); await hop(me, 10); await hop(me, 10); me.as('stand'); await wait(4000); flag.show(false); continue;
          }
          if (performance.now() - typed < 900) {  // someone is writing
            me.left = true; me.as('stand'); await wait(160);
            while (performance.now() - typed < 1600 && !sent) { me.as('cheer'); await hop(me, 5, 240); me.as('stand'); await wait(140); }
            if (!sent) { await wait(500); me.left = false; me.as('stand'); }
            continue;
          }
          me.left = false; me.as('sit'); if (!await idle(some(3200, 5200))) continue;
          me.as('stand'); if (!await idle(500)) continue;
          await walk(me, box_ - 20, 38); me.as('peek'); if (!await idle(1300)) continue;
          me.as('down'); if (!await idle(1100)) continue;                // nothing yet
          await walk(me, box_ - 78, 34);
        }
      }
    };

    var play = scenes[box.dataset.scene]; if (!play) return;
    if (still) { var one = Thing(box.dataset.scene === 'about' ? 'cupB' : 'stand', W() * .3); one.draw(); return; }
    requestAnimationFrame(function (t) { last = t; requestAnimationFrame(step); }); play();
  });
})();
