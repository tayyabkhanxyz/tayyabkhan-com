/* home, about, contact: the end of a roll, where the light got in. it sits behind everything, down the right side.
   film goes red first, then orange, then nearly white, and that is how the colour is worked out here.
   it flares once when you arrive, then settles and only drifts. twelve frames a second, like the rest. */
(function () {
  'use strict';
  var c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FRAG = [
    'precision highp float; uniform vec2 S; uniform float T, F, D; uniform vec3 B; uniform vec4 Y;',
    'float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }',
    'float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }',
    'float b(vec2 p){ return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+19.)*.17; }',
    'void main(){',
    '  float U=min(S.y,S.x/1.35)*(Y.w>0.?1.:Y.x), y=1.-gl_FragCoord.y/S.y, t=T*.06;',
    '  vec2 q=vec2(S.x-gl_FragCoord.x, S.y-gl_FragCoord.y)/U;',                               // in from the right edge, down from the top
    '  bool phone=Y.w>0.; float m=phone ? smoothstep(Y.x,Y.y,y)*smoothstep(Y.w,Y.z,y) : 1.;',       // on a phone it stays in the gap beside the picture
    '  float c=phone ? m : mix(smoothstep(-.02,.3,y)*smoothstep(1.06,.74,y),1.,min(F*2.,1.));',      // thin beside the clock and the coffee
    '  float w=b(vec2(q.y*1.5+3.+t, t*1.7));',                                                 // its slow shape
    '  float r=n(vec2(q.y*9.+t*2., 4.+t))*.6+n(vec2(q.y*26., t*3.))*.4;',                      // the ragged edge
    '  float a=(.07+c*(.03+.36*w*w)+.03*r)*(1.+F*3.2);',
    '  float e=exp(-pow(q.x/a,1.35)*2.3)*(.62+F*1.5)*m;',
    '  e*=.82+.36*n(vec2(q.y*15.+q.x*1.5, q.x*2.2-t*4.));',                                    // light running along the film
    '  float g=h(gl_FragCoord.xy+fract(T*7.13)*91.7)-.5;',
    '  e=pow(e, D>.5 ? 1.45 : 1.7)*(1.+g*.34);',                                               // the grain is in the light, not on top of it
    '  vec3 k;',
    '  if(D>.5) k=1.-(1.-B)*exp(-e*vec3(4.2,.72,.24));',
    '  else { k=B*exp(-e*vec3(.05,1.7,3.1)); k=mix(k, vec3(1.,.8,.62), smoothstep(1.2,4.,e)); }',
    '  gl_FragColor=vec4(k+g*.012*step(.002,e),1.);',
    '}'].join('\n');

  var u = {};
  function make() {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['S', 'T', 'F', 'D', 'B', 'Y'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
    return true;
  }
  if (!make()) return;
  c.id = 'burn'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);

  function draw(T, F) {
    if (!c.clientWidth) return;
    var m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number), W = Math.round(c.clientWidth * .75), H = Math.round(c.clientHeight * .75);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; gl.viewport(0, 0, W, H); fit(); }
    gl.uniform2f(u.S, W, H); gl.uniform1f(u.T, T); gl.uniform1f(u.F, F);
    gl.uniform1f(u.D, m[0] < 128 ? 1 : 0); gl.uniform3f(u.B, m[0] / 255, m[1] / 255, m[2] / 255);
    gl.uniform4f(u.Y, gap[0], gap[1], gap[2], gap[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /* on a phone: where the empty space beside the picture starts and stops, as parts of the page.
     about and contact have no space there, so no burn (site.css hides it) */
  var gap = [1, 0, 0, 0], pic = document.querySelector('.me img'), text = document.querySelector('.lead p');
  function fit() {
    if (innerWidth <= 760 && !pic) return;
    if (innerWidth > 760) { gap = [innerHeight < 500 ? .36 : Math.max(.5, Math.min(1, innerWidth / 1280)), 0, 0, 0]; return; }      // and a smaller burn on a smaller window
    var top = c.getBoundingClientRect().top, H = c.clientHeight, a = pic.getBoundingClientRect(), b = text.getBoundingClientRect();
    gap = [(a.top - top - 30) / H, (a.top - top + 80) / H, (a.bottom - top - 90) / H, (b.top - top - 4) / H];
  }

  /* it flares when you arrive or reload, not every time you come back from another page */
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
  var fresh = nav === 'reload' || (nav !== 'back_forward' && document.referrer.indexOf(location.origin + '/') !== 0);
  var start = 0, last = -1, lost = false, born = 0;
  /* one strip of film: it carries on from page to page, and is a different piece each time you arrive */
  try { born = +sessionStorage.getItem('burn'); } catch (e) {}
  if (fresh || !born) { born = Date.now() - Math.random() * 6e4; try { sessionStorage.setItem('burn', born); } catch (e) {} }
  function at() { return (Date.now() - born) / 1000 % 3600; }
  var off = at();
  function flare(s) { return fresh && s < 4 ? .6 * Math.exp(-1.5 * s) * (1 + .12 * Math.sin(s * 9)) * (1 - s / 4) : 0; }
  function tick(now) {
    if (!start) start = now;
    var s = (now - start) / 1000, f = Math.floor(s * 12);
    if (f !== last && !lost) { last = f; draw(at(), flare(s)); }
    requestAnimationFrame(tick);
  }
  c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; c.style.visibility = 'hidden'; });
  c.addEventListener('webglcontextrestored', function () { if (make()) { c.width = 0; lost = false; c.style.visibility = ''; if (calm) draw(off, 0); } });
  addEventListener('load', fit); addEventListener('resize', fit);
  if (!calm) { draw(off, flare(0)); requestAnimationFrame(tick); return; }
  var still = function () { if (!lost) draw(off, 0); };
  still(); addEventListener('resize', still); addEventListener('load', still);
  new MutationObserver(still).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
