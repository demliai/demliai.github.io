// Demli · Dem kâğıdı: WebGL kâğıt dokusu ve sayfada belirdikçe boyanan çay izleri.
// Kaynak: studyo/dem-tarzi/site/js/dem.js (kâğıt ve iz kısmı). Ray ve bölüm gezintisi alınmadı.
// WebGL yoksa düz krem zemin ('kagitsiz') ve bölümler hemen görünür; hareket azsa izler anında tamamlanır.
export function kagitBaslat({ sakin = false } = {}) {
  var cv = document.getElementById('kagit'), gl = cv && cv.getContext('webgl', { antialias: false, alpha: false });
  var bolumler = [].slice.call(document.querySelectorAll('main section'));
  if (!gl) {
    document.documentElement.classList.add('kagitsiz'); if (cv) cv.style.display = 'none';
    bolumler.forEach(function (s) { s.classList.add('in'); });
    return { yenile: function () {} };
  }
  var kirli = true, canli = 6, U = {};
  // ---------- çay izleri ----------
  var izler = [].slice.call(document.querySelectorAll('.iz')).map(function (el, i) {
    return { el: el, sec: el.closest('section'), tur: { leke: 0, halka: 1, damla: 2, golcuk: 3 }[el.dataset.tur] || 0, r: +el.dataset.r || 60, tohum: i * 1.7 + 1, dogum: -1, x: 0, y: 0 };
  });
  function olc() { izler.forEach(function (z) { var b = z.el.getBoundingClientRect(); z.x = b.left + scrollX; z.y = b.top + scrollY; }); kirli = true; }

  var t0 = performance.now(), simdi = function () { return (performance.now() - t0) / 1000; };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      var n = 0; izler.forEach(function (z) { if (z.sec === e.target && z.dogum < 0) { z.dogum = sakin ? -30 : simdi() + .35 + n * .22; n++; } });
      canli = simdi() + 5; kirli = true;
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  bolumler.forEach(function (s) { io.observe(s); });
  // ---------- kâğıt (WebGL) ----------
  var NL = 16;
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes; uniform float uT, uY; uniform vec4 uS[' + NL + ']; uniform vec4 uSt[' + NL + '];',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }',
    'float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }',
    'float eo(float x){ x = clamp(x, 0., 1.); return 1. - pow(1. - x, 3.); }',
    'void main(){',
    '  vec2 q = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); vec2 p = q + vec2(0., uY);',
    '  float mott = fbm(p * .0045 + 2.3), fibre = fbm(p * vec2(.9, .28) + 40.), tooth = vn(p * 1.9);',
    '  vec3 paper = vec3(.957, .921, .842) * (.925 + .11 * mott) * (.965 + .05 * fibre) * (.985 + .03 * tooth);',
    '  vec2 w = vec2(fbm(p * .011 + 3.1), fbm(p * .011 + 9.7)) - .5;',
    '  float gran = .72 + .56 * fbm(p * .55 + 7.), mott2 = fbm(p * .02 + 11.);',
    '  float D = 0., W = 0.;',
    '  for (int i = 0; i < ' + NL + '; i++){',
    '    vec4 s = uS[i]; vec4 st = uSt[i]; if (s.z <= 0.) continue;',
    '    float age = uT - st.x; if (age < 0.) continue;',
    '    vec2 d = p - s.xy; if (s.w > 2.5) d.y /= .26;',
    '    float dist = length(d); if (dist > s.z * 1.7 + 60.) continue;',
    '    vec2 dir = d / (dist + .001); float n = vn(dir * 2.3 + st.y * 7.13), n2 = vn(dir * 5.1 + st.y * 3.7);',
    '    float wet = exp(-age / 1.7), dens = 0.;',
    '    if (s.w > .5 && s.w < 1.5) {',
    '      float R = s.z * (1. + .012 * (n - .5));',
    '      float bw = max(s.z * .055 * (.35 + 1.5 * n2) * (1. + .45 * (1. - exp(-age / 1.1))), 2.2);',
    '      float gap = smoothstep(.16, .40, vn(dir * 1.7 + st.y * 11.3));',
    '      float dd = abs(dist + w.x * 5. - R);',
    '      float ring = (smoothstep(bw * 1.15, bw * .55, dd) * .8 + exp(-pow(dd / (bw * 1.6), 2.)) * .25) * (.35 + .65 * gap);',
    '      float ring2 = exp(-pow((dist - R * .93) / (bw * .35), 2.)) * .35 * smoothstep(.45, .7, n);',
    '      dens = (ring * 1.15 + ring2 + smoothstep(R, R - bw * 2.5, dist) * .05) * smoothstep(0., .05, age);',
    '    } else {',
    '      float g = eo(age / st.w), wl = vn(p * .0065 + st.y * 5.) - .5;',
    '      float R = s.z * g * (.84 + .26 * n + .42 * wl + .22 * w.x + .05 * n2), soft = 5. + R * .02;',
    '      float fill = smoothstep(R, R - soft, dist);',
    '      float edge = exp(-pow((dist - (R - soft * .8)) / (3.5 + R * .011), 2.)) * step(1., R);',
    '      dens = fill * (s.w < .5 ? (.26 + .22 * mott2) : (s.w < 2.5 ? .75 : .42)) + edge * .8;',
    '    }',
    '    D += dens * st.z; W += dens * wet;',
    '  }',
    '  float wetK = clamp(W, 0., 1.);',
    '  vec3 A = mix(vec3(.52, 1.00, 1.42), vec3(.15, 1.18, 2.55), wetK);',
    '  vec3 col = paper * exp(-A * D * gran * (1. + .30 * wetK));',
    '  vec2 uv = q / uRes;',
    '  col *= 1.06 - .16 * length(uv - vec2(.25, .2));',
    '  col *= 1. - .16 * pow(length((uv - .5) * vec2(1.25, 1.35)), 2.4);',
    '  col += (hash(q) - .5) * .012;',
    '  gl_FragColor = vec4(col, 1.);',
    '}'].join('\n');
  if (gl) {
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uT', 'uY', 'uS', 'uSt'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  }
  function boyut() { cv.width = innerWidth; cv.height = innerHeight; if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uRes, cv.width, cv.height); } olc(); }
  var uS = new Float32Array(NL * 4), uSt = new Float32Array(NL * 4);
  function ciz() {
    requestAnimationFrame(ciz);
    var t = simdi();
    if (!gl || (!kirli && t > canli)) return;
    kirli = false;
    var y = scrollY, h = innerHeight; uS.fill(0); uSt.fill(0);
    izler.filter(function (z) { return z.dogum > -100 && z.dogum !== -1 && z.y > y - 500 && z.y < y + h + 500; }).slice(0, NL).forEach(function (z, i) {
      uS.set([z.x, z.y, z.r, z.tur], i * 4); uSt.set([z.dogum, z.tohum, z.tur === 3 ? .5 : 1, z.tur === 2 ? .22 : z.tur === 3 ? .6 : .1], i * 4);
    });
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uY, y); gl.uniform4fv(U.uS, uS); gl.uniform4fv(U.uSt, uSt);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  addEventListener('resize', boyut); boyut();
  document.fonts.ready.then(olc); addEventListener('load', olc);
  requestAnimationFrame(ciz);
  addEventListener('scroll', function () { kirli = true; }, { passive: true });
  return { yenile: olc };
}
