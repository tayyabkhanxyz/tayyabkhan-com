/* the hare and the tortoise on the footer rule. homepage only.

   the tortoise never stops. the hare sleeps, wakes when it is about to be overtaken, hops ahead
   and sleeps again, until the finish, where it oversleeps once too often and the tortoise settles
   it with a glove.

   everything is an ascii map of 2px pixels in the page's own ink, drawn small and faint on purpose:
   it is there to be found, not to be looked at first. it runs at five and a half frames a second and
   only ever moves by whole pixels, like an old handheld game. */
(function () {
  'use strict';
  var maps = {
    walkA: [
      '...###......',
      '..#.#.#..##.',
      '.##.#.##.###',
      '.##########.',
      '..##..##....'
    ],
    walkB: [
      '...###...##.',
      '..#.#.#..###',
      '.##.#.##.#..',
      '.##########.',
      '...##..##...'
    ],
    stand: [
      '...##..',
      '...###.',
      '...#...',
      '.####..',
      '##.####',
      '##.##..',
      '.####..',
      '..#.#..'
    ],
    punch: [
      '...##.....',
      '...###....',
      '...#......',
      '.####...##',
      '##.#######',
      '##.##...##',
      '.####.....',
      '..#.#.....'
    ],
    sleepA: [
      '.###.....',
      '...#####.',
      '.###.####',
      '#####..##',
      '.########'
    ],
    sleepB: [
      '.........',
      '.###.....',
      '...#####.',
      '.####..##',
      '#########'
    ],
    alert: [
      '...#.#.',
      '...#.#.',
      '...####',
      '...#.##',
      '.####..',
      '#####..',
      '.#.##..'
    ],
    runA: [
      '..###....',
      '....####.',
      '.######.#',
      '########.',
      '#.....##.'
    ],
    runB: [
      '..###....',
      '....####.',
      '.######.#',
      '.#######.',
      '..##.#...'
    ],
    fallA: [
      '.##.....#',
      '.########',
      '#.######.',
      '.####....',
      '....###..'
    ],
    fallB: [
      '##...',
      '.##..',
      '.##.#',
      '.##.#',
      '.####',
      '.###.',
      '####.',
      '##.#.',
      '..#..'
    ],
    flagStart: [
      '####.',
      '#####',
      '####.',
      '#....',
      '#....',
      '#....'
    ],
    flagEnd: [
      '#.#.#.',
      '##.#.#',
      '#.#.#.',
      '#.....',
      '#.....',
      '#.....'
    ],
    flagWave: [
      '##.#.#',
      '#.#.#.',
      '##.#.#',
      '#.....',
      '#.....',
      '#.....'
    ],
    star: [
      '#.#.#',
      '.....',
      '#...#',
      '.....',
      '#.#.#'
    ],
    bang: [
      '#',
      '#',
      '.',
      '#'
    ],
    zed: [
      '###',
      '..#',
      '.#.',
      '###'
    ]
  };
  var P = 2;

  function svg(name, flip) {
    var out = '', m = maps[name], w = Math.max.apply(null, m.map(function (r) { return r.length; }));
    m.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) if (row[x] !== '.')
        out += '<rect x="' + (flip ? w - 1 - x : x) + '" y="' + y + '" width="1" height="1"' + '/>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + m.length + '" width="' + w * P + '" height="' + m.length * P + '" shape-rendering="crispEdges" fill="currentColor">' + out + '</svg>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var box = document.querySelector('.fable:not([data-scene])');
    if (!box) return;

    function pin(el) {
      if (typeof el === 'string') { var made = document.createElement('span'); made.className = 'pin ' + el; box.appendChild(made); el = made; }
      var was = '', at = '';
      return {
        el: el,
        draw: function (name, x, y, flip) {
          var key = name + (flip ? '<' : ''), to = 'translate(' + Math.round(x / P) * P + 'px,' + -Math.round((y || 0) / P) * P + 'px)';
          if (key !== was) { was = key; el.innerHTML = svg(name, flip); }
          if (to !== at) { at = to; el.style.transform = to; }
          el.style.visibility = '';
        },
        hide: function () { el.style.visibility = 'hidden'; }
      };
    }
    var tort = pin(box.querySelector('.tortoise')), hare = pin(box.querySelector('.hare')), zzz = box.querySelector('.zzz');
    var star = pin('star'), bang = pin('bang'), flag = box.querySelector('.flag-end'), wind = null;
    box.querySelector('.flag-start').innerHTML = svg('flagStart');
    zzz.innerHTML = svg('zed') + svg('zed');

    // places are a percentage of the track, so the race takes as long on a phone as on a desk.
    // distances between the two of them are pixels, because they are as big on both.
    var TICK = 180, TORT = 2.4, HARE = 11, FROM = 18;                        // percent a second, and where the start is
    var track = function () { return Math.max(box.clientWidth - 74, 60); };       // up to the finishing pole
    var px = function (n) { return n / track() * 100; };
    var near = function () { return Math.max(7, px(34)); };      // this close and the hare hears it
    var arm = function () { return px(28); };                    // an arm's length past the hare
    var bed = function () { return Math.min(86, 100 - px(28) - arm()); };         // where the hare sleeps through it
    var home = function () { return 100 + px(32); };             // clear of the flag

    // the confrontation, in order. each beat holds for so many frames
    var NEXT = { wake: ['turn', 5], turn: ['rear', 2], rear: ['hit', 3], hit: ['fly', 2], fly: ['nod', 14], nod: ['off', 4], off: ['walk', 2] };
    var t, h, mode, since, runTo, foot = 0, stood = 0;
    function reset(joining) {
      // the first time round the race is already on: the hare wakes within three seconds and
      // the glove comes out at about twenty. after that, full laps.
      h = joining ? bed() - 38 + near() + arm() : 42; t = joining ? h - near() - 6.5 : 0; mode = 'race'; runTo = 0; since = 0;
    }
    function wake(far) { if (mode === 'race' && h < bed()) runTo = Math.min(bed(), Math.max(h, t + near()) + far); }
    hare.el.addEventListener('click', function () { wake(14); });

    // n is the frame we are on
    function paint(n) {
      var w = track(), tx = Math.round((FROM + t / 100 * w) / P) * P, hx = FROM + h / 100 * w, on = n - since;
      var asleep = mode === 'race' && !runTo;
      if (Math.abs(tx - stood) >= 4) { foot ^= 1; stood = tx; }                                  // the feet keep time with the ground

      if (mode === 'turn') tort.draw('walkA', tx, 0, true);
      else if (mode === 'rear') tort.draw('stand', tx + (on > 1 ? 4 : 0), 0, true);               // it leans back first
      else if (mode === 'hit' || (mode === 'fly' && on < 3)) tort.draw('punch', tx - 8, 0, true);
      else if (mode === 'fly' || mode === 'nod') tort.draw('stand', tx, mode === 'nod' && on % 2 ? P : 0, true);
      else tort.draw(foot ? 'walkB' : 'walkA', tx, 0);

      if (runTo) hare.draw(n % 2 ? 'runA' : 'runB', hx, n % 2 ? 4 : 0);
      else if (asleep) hare.draw(Math.floor(n / 6) % 2 ? 'sleepB' : 'sleepA', hx, 0);
      else if (mode === 'wake' || mode === 'turn' || mode === 'rear') hare.draw('alert', hx, 0);
      else if (mode === 'hit') hare.draw('alert', hx - 4, 0);
      else if (mode === 'fly' && on < 7) hare.draw(['fallB', 'fallA', 'runA'][on % 3], hx - 14 - on * 14, [10, 16, 10, 0, 6, 2, 0][on]);     // over it goes, one small bounce
      else if (mode === 'fly' && on % 2) hare.draw('fallA', hx - 98, 0);                          // and it blinks out, the way they used to
      else hare.hide();

      if (mode === 'hit') star.draw('star', hx + 10, 4); else star.hide();
      if (mode === 'wake') bang.draw('bang', hx + 18, 14); else bang.hide();
      zzz.style.visibility = asleep ? '' : 'hidden';
      if (asleep) zzz.style.transform = 'translateX(' + Math.round((hx + 16) / P) * P + 'px)';
      var blow = mode === 'walk' || mode === 'won' ? tx > box.clientWidth - 150 && Math.floor(n / 2) % 2 : 0;
      if (blow !== wind) { wind = blow; flag.innerHTML = svg(blow ? 'flagWave' : 'flagEnd'); }
    }

    function step(n) {
      var dt = TICK / 1000;
      if (mode === 'race') {
        t += TORT * dt;
        if (runTo) { h += HARE * dt; if (h >= runTo) { h = runTo; runTo = 0; } }
        else if (t > h - near()) wake(8 + Math.random() * 6);
        if (!runTo && h >= bed() && t >= h + arm()) { t = h + arm(); mode = 'wake'; since = n; }
      } else if (mode === 'walk') {
        t += TORT * dt;
        if (t >= home()) { t = home(); mode = 'won'; since = n; }
      } else if (mode === 'won') {
        if (n - since > 16) reset();
      } else if (n - since >= NEXT[mode][1]) { mode = NEXT[mode][0]; since = n; }
    }

    var n = 0, seen = true;
    reset(true); paint(0);
    addEventListener('resize', function () { paint(n); });                      // the track is a different length now, even when nobody is looking
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // one slow clock, and only this one. it rests when the race is out of sight
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { rootMargin: '40px' }).observe(box.parentNode);
    setInterval(function () { if (seen && !document.hidden) { n++; step(n); paint(n); } }, TICK);
  });
})();
