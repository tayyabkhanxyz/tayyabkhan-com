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
    // turned to face you, coffee in one hand
    waveA: [
      'f....####.....',
      '#...######....',
      '.#...ffff.....',
      '.#...#ff#.....',
      '..#..ffff.....',
      '...#..ff....f.',
      '....######....',
      '......##.#.###',
      '......##.f####',
      '......##...###',
      '......##......',
      '.....#..#.....',
      '.....#..#.....',
      '....##..##....'
    ],
    waveB: [
      '..f..####.....',
      '..#.######....',
      '..#..ffff.....',
      '..#..#ff#.....',
      '..#..ffff.....',
      '...#..ff...f..',
      '....######....',
      '......##.#.###',
      '......##.f####',
      '......##...###',
      '......##......',
      '.....#..#.....',
      '.....#..#.....',
      '....##..##....'
    ],
    // sitting on the end of a word, one leg over the edge
    perchA: [
      '..####.....',
      '..######...',
      '..ffff.....',
      '..f#f#.....',
      '..ffff.....',
      '...ff......',
      '.######....',
      '.#.##.#....',
      '.#.##.f....',
      '.f.######..',
      '........#..',
      '........#..',
      '........##.'
    ],
    perchB: [
      '..####.....',
      '..######...',
      '..ffff.....',
      '..f#f#.....',
      '..ffff.....',
      '...ff......',
      '.######....',
      '.#.##.#....',
      '.#.##.f....',
      '.f.######..',
      '........#..',
      '.........#.',
      '.........##'
    ],
    readA: [
      '...........',
      '...####....',
      '..######...',
      '...ffff....',
      '...f#f#....',
      '...fff.....',
      '.######....',
      '.#.##.#....',
      '.#.##.f....',
      '.f.######..',
      '........#..',
      '........#..',
      '........##.'
    ],
    readB: [
      '...........',
      '...####....',
      '..######...',
      '...ffff....',
      '...f#f#....',
      '...fff.....',
      '.######....',
      '.#.##.#....',
      '.#.##.f....',
      '.f.######..',
      '........#..',
      '.........#.',
      '.........##'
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

  // columns in front of his body, and rows that hang below what he is sitting on
  var before = { waveA: 3, waveB: 3 }, under = { perchA: 3, perchB: 3, readA: 3, readB: 3 };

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
    var W = function () { return box.clientWidth; }, peck = 0;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---- time. everything waits on this, and it stops when nobody is looking ---- */
    var jobs = [], seen = true, last = performance.now(), hold = null, away = false;      // hold: everything stops for this. away: he is up on the form, not down here
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { rootMargin: '60px' }).observe(box.parentNode);
    function step(now) {
      var dt = Math.min(now - last, 100); last = now;
      if (hold) hold(dt);
      else if ((seen || away || field()) && !document.hidden) jobs.slice().forEach(function (j) { if (j.run(dt)) { jobs.splice(jobs.indexOf(j), 1); j.ok(); } });
      requestAnimationFrame(step);
    }
    function job(run) { return new Promise(function (ok) { jobs.push({ run: run, ok: ok }); }); }
    function wait(ms) { return job(function (dt) { return (ms -= dt) <= 0; }); }
    function over(ms, fn) { var t = 0; return job(function (dt) { t = Math.min(1, t + dt / ms); fn(t); return t === 1; }); }

    /* ---- things that stand on the line. x is the middle of the thing ---- */
    function Thing(pose, x, y) {
      var el = document.createElement('span'); el.className = 'pin'; box.appendChild(el);
      var o = { el: el, x: x || 0, y: y || 0, left: false, pose: '', name: '', off: 0, drop: 0 };
      o.draw = function () { el.style.transform = 'translate(' + Math.round(o.x - o.off) + 'px,' + Math.round(o.drop - o.y) + 'px)'; return o; };
      // his body is always the first eight columns; an arm or a cup may stick out past it
      o.as = function (p) {
        var k = p + o.left; if (k === o.pose) return o.draw();
        var m = maps[p], n = m[0].length, b = (before[p] || 0) * 2; o.pose = k; o.name = p; el.innerHTML = svg(m, o.left);
        o.off = n < 8 ? n : o.left ? n * 2 - 8 - b : 8 + b; o.drop = (under[p] || 0) * 2; return o.draw();
      };
      o.show = function (v) { el.style.opacity = v ? '' : '0'; return o; };
      return o.as(pose);
    }
    // walking: two frames, and the feet keep time with the ground. 'or' stops him early
    function walk(o, to, speed, a, b, or) {
      var gone = 0; speed = speed || 42; o.left = to < o.x;
      return job(function (dt) {
        var d = to - o.x, s = speed * dt / 1000; gone += s;
        o.x = Math.abs(d) <= s ? to : o.x + (d > 0 ? s : -s);
        o.as(Math.floor(gone / 7) % 2 ? (b || 'walkB') : (a || 'walkA'));
        return o.x === to || !!(or && or());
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
        peck = setInterval(function () { if (!bird.away) { bird.y = bird.y ? 0 : 2; bird.draw(); } }, 640);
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
        var me = him = Thing('cupA', 10);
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

      /* contact: he waits by the mailbox. when you start on a field he runs over, jumps up
         and sits on its name, and reads along while you type */
      contact: async function () {
        var box_ = W() - 34, home = box_ - 78, post = Thing('mailbox', box_), flag = Thing('flagUp', box_ + 11, 18).show(false), me = him = Thing('sit', home);
        flag.el.classList.add('red'); away = false;
        var busy = function () { return sent || !!field(); };
        var idle = async function (ms) {          // wait, unless something happens
          var t = 0; await job(function (dt) { t += dt; return t > ms || busy(); }); return !busy();
        };
        // along the line first, then straight up, so he never crosses the picture
        var climb = async function (f) {
          var p = seat(f), x = me.x, y = me.y; me.el.classList.add('near');
          if (!away) {
            away = true; me.left = p.x < x;
            await over(Math.max(160, Math.min(620, Math.abs(p.x - x) * .6)), function (t) { me.x = x + (p.x - x) * t; me.as(Math.floor(t * 9) % 2 ? 'walkB' : 'walkA'); });
            me.left = false; me.as('down'); await wait(110); me.as('cheer'); x = me.x;
            await over(430, function (t) { p = seat(f); me.x = x + (p.x - x) * t; me.y = p.y * (1 - Math.pow(1 - t, 2)) + Math.sin(t * Math.PI) * 14; me.draw(); });
          } else {
            me.left = false; me.as('cheer');
            await over(360, function (t) { p = seat(f); me.x = x + (p.x - x) * t; me.y = y + (p.y - y) * t + Math.sin(t * Math.PI) * 16; me.draw(); });
          }
        };
        var stay = function (f) {
          var t = 0, left = 0;
          return job(function (dt) {
            var p = seat(f), now = field(); t += dt; left = now ? 0 : left + dt; me.x = p.x; me.y = p.y;
            if (performance.now() - typed < 1100) me.as(Math.floor(t / 190) % 2 ? 'readB' : 'readA');
            else me.as(Math.floor(t / 340) % 7 < 4 && Math.floor(t / 340) % 2 ? 'perchB' : 'perchA');
            return sent || (now && now !== f) || left > 650;
          });
        };
        var down = async function () {
          var y = me.y, x = me.x; me.as('cheer');
          await over(460, function (t) { me.x = x + 12 * t; me.y = y * (1 - t * t) + Math.sin(Math.min(1, t * 2) * Math.PI) * 9; me.draw(); });
          me.y = 0; away = false; me.as('down'); await wait(130); me.as('stand'); me.el.classList.remove('near');
        };
        for (;;) {
          if (sent) {
            if (away) await down();
            sent = false; flag.show(true); me.left = false;
            if (me.x < home - 40) await walk(me, home, Math.max(150, (home - me.x) / .8));
            me.as('cheer'); for (var i = 0; i < 3; i++) await hop(me, 12, 300);
            await walk(me, box_ - 18, 90); me.as('press'); await wait(900); me.as('cheer'); await hop(me, 10); await hop(me, 10); me.as('stand'); await idle(4000); flag.show(false); continue;
          }
          var f = field();
          if (f) { await climb(f); await stay(f); continue; }
          if (away) { await down(); continue; }
          if (Math.abs(me.x - home) > 1) await walk(me, home, me.x < home - 40 ? 130 : 34, null, null, busy);
          if (busy()) continue;
          me.left = false; me.as('sit'); if (!await idle(some(3200, 5200))) continue;
          me.as('stand'); if (!await idle(500)) continue;
          await walk(me, box_ - 20, 38, null, null, busy); if (busy()) continue;
          me.as('peek'); if (!await idle(1300)) continue;
          me.as('down'); await idle(1100);                // nothing yet
        }
      }
    };

    /* ---- the form, as he sees it: the field you are in, and where the end of its name is ---- */
    var him = null, form = document.getElementById('contact'), typed = -1e6, sent = false, done = null, ruler = document.createElement('canvas').getContext('2d');
    function field() { var e = document.activeElement; return form && e && e !== done && e.form === form && e.id && !e.closest('.trap') && form.querySelector('label[for="' + e.id + '"]') ? e : null; }
    function seat(f) {
      var word = form.querySelector('label[for="' + f.id + '"]').firstChild, r = document.createRange(), cs = getComputedStyle(word.parentNode), line = box.getBoundingClientRect(); r.selectNodeContents(word);
      var b = r.getBoundingClientRect(); ruler.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var m = ruler.measureText(word.data.slice(-3)), up = m.fontBoundingBoxAscent || 11, dn = m.fontBoundingBoxDescent || 3;       // the letters he is on, not the space above them
      return { x: b.right - line.left - 7, y: line.bottom - (b.top + b.height * up / (up + dn) - m.actualBoundingBoxAscent) };
    }
    if (form) {
      form.addEventListener('input', function () { typed = performance.now(); done = null; });
      form.addEventListener('focusin', function () { done = null; });
      document.addEventListener('letter', function () { sent = true; done = document.activeElement; });
    }

    var play = scenes[box.dataset.scene]; if (!play) return;
    function begin() {
      clearInterval(peck); jobs.length = 0; hold = null; box.textContent = '';                 // whatever was waiting is let go
      if (still) him = Thing(box.dataset.scene === 'about' ? 'cupB' : 'stand', W() * .3); else play();
    }
    begin(); if (!still) requestAnimationFrame(function (t) { last = t; requestAnimationFrame(step); });

    /* about: point at 'say something' and he stops where he is and waves. then he goes on from there */
    var say = box.dataset.scene === 'about' && document.querySelector('.words .next');
    if (say) {
      var over_ = false, wave = function () {
        over_ = true; if (hold || !him) return;
        var was = him.name, gone = him.el.style.opacity, t = 0; him.show(true).el.classList.add('near');
        if (still) { him.as('waveB'); hold = function () {}; return; }
        hold = function (dt) {
          t += dt; if (t > 130) him.as(Math.floor((t - 130) / 170) % 2 ? 'waveA' : 'waveB');
          if (!over_ && t > 1000) { hold = null; him.as(was).el.style.opacity = gone; him.el.classList.remove('near'); }
        };
      };
      var rest = function () { over_ = false; if (still && hold) { hold = null; him.as('cupB').el.classList.remove('near'); } };
      say.addEventListener('mouseenter', wave); say.addEventListener('mouseleave', rest);
      say.addEventListener('focus', function () { if (say.matches(':focus-visible')) wave(); }); say.addEventListener('blur', rest);
    }
    if (still && form) ['focusin', 'focusout'].forEach(function (n) {
      form.addEventListener(n, function () { setTimeout(function () { var f = field(), p = f && seat(f); him.x = p ? p.x : W() * .3; him.y = p ? p.y : 0; him.as(p ? 'perchA' : 'stand'); }, 0); });
    });

    /* a narrower window, or a phone turned round: the places on the line are somewhere else now, so it starts over */
    var wide = W(), soon = 0;
    addEventListener('resize', function () {
      if (W() === wide) return; wide = W(); clearTimeout(soon); soon = setTimeout(begin, 150);
    });
  });
})();
