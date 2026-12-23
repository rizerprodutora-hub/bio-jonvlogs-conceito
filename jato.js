/* Jato do Jon em 3D, no traço do desenho oficial do canal dele (contorno preto, 3 tons, amarelo).
   WebGL puro, sem biblioteca. Nariz = +X.
   criarJato(canvas, caminhoLogo) -> { pose, quadro(), rastro(on), tamanho(), ok } */
(function () {
  const AM = [1, .8, 0], BR = [.97, .97, .97], CZ = [.56, .56, .57], PR = [.05, .05, .05];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };

  function geometria() {
    const v = []; // pos3 nor3 fora3 uv2 cor3 tex1
    const put = (p, n, f, uv, c, t) => v.push(...p, ...n, ...f, ...uv, ...c, t);
    // corpo torneado ao longo de X. perfil: [x, raio]
    function torno(perfil, cor, { cy = 0, cz = 0, tex = 0, seg = 28, dobra } = {}) {
      const P = (i, j) => {
        const [x, r] = perfil[i], a = Math.PI / 2 + (j / seg) * Math.PI * 2;
        const p = [x, -r * Math.sin(a) + cy, r * Math.cos(a) + cz];
        if (dobra) p[1] += dobra(x);
        const q = perfil[Math.min(i + 1, perfil.length - 1)], o = perfil[Math.max(i - 1, 0)];
        const n = norm([-(q[1] - o[1]), -Math.sin(a) * (q[0] - o[0]), Math.cos(a) * (q[0] - o[0])]);
        return [p, n, [j / seg, (x + 5) / 10 * .9]];
      };
      for (let i = 0; i < perfil.length - 1; i++) for (let j = 0; j < seg; j++) {
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        [[a, b, c], [a, c, d]].forEach((t) => {
          const fn = cruz(sub(t[1][0], t[0][0]), sub(t[2][0], t[0][0]));
          if (dot(fn, t[0][1]) < 0) t = [t[0], t[2], t[1]];
          t.forEach((k) => put(k[0], k[1], k[1], k[2], cor, tex));
        });
      }
    }
    // placa fechada: 4 pontos de cima e 4 de baixo
    function placa(cima, baixo, cor) {
      const T = [...cima, ...baixo], c = [0, 1, 2].map((k) => T.reduce((s, p) => s + p[k], 0) / 8);
      const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
      const fora = T.map((p) => norm(sub(p, c)));
      F.forEach((f) => {
        let n = norm(cruz(sub(T[f[1]], T[f[0]]), sub(T[f[2]], T[f[0]])));
        let o = f; if (dot(n, sub(T[f[0]], c)) < 0) { n = n.map((x) => -x); o = [f[3], f[2], f[1], f[0]]; }
        [[0, 1, 2], [0, 2, 3]].forEach((t) => t.forEach((k) => put(T[o[k]], n, fora[o[k]], [0, 0], cor, 0)));
      });
    }
    // asa entre duas seções (a = raiz, b = ponta): {bf: bordo de ataque, bs: bordo de fuga, y, z}
    const asa = (a, b, e, cor) => placa(
      [[a.bf, a.y + e, a.z], [b.bf, b.y + e * .6, b.z], [b.bs, b.y + e * .5, b.z], [a.bs, a.y + e * .6, a.z]],
      [[a.bf, a.y - e, a.z], [b.bf, b.y - e * .6, b.z], [b.bs, b.y - e * .5, b.z], [a.bs, a.y - e * .6, a.z]], cor);
    const leme = (a, b, e, cor) => placa(
      [[a.bf, a.y, e], [b.bf, b.y, e * .6], [b.bs, b.y, e * .5], [a.bs, a.y, e * .7]],
      [[a.bf, a.y, -e], [b.bf, b.y, -e * .6], [b.bs, b.y, -e * .5], [a.bs, a.y, -e * .7]], cor);
    const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map((c) => [c, a[c] + (b[c] - a[c]) * k]));

    torno([[-5, .03], [-4.6, .16], [-3.8, .36], [-2.8, .56], [-1.8, .66], [0, .68], [2.2, .68], [3, .64], [3.6, .55], [4.2, .4], [4.65, .24], [4.92, .09], [5, .005]],
      BR, { tex: 1, seg: 40, dobra: (x) => (x > 2.6 ? -Math.pow(x - 2.6, 2) * .045 : x < -2 ? Math.pow(-2 - x, 2) * .035 : 0) });
    [1, -1].forEach((s) => {
      const r = { bf: 1.5, bs: -1.5, y: -.42, z: .3 * s }, p = { bf: -1.55, bs: -2.4, y: -.08, z: 4.7 * s };
      const m = mix(r, p, .86);
      asa(r, m, .1, BR); asa(m, p, .07, AM);
      const h = { bf: -4.05, bs: -4.75, y: 1.35, z: .04 * s }, hp = { bf: -4.75, bs: -5.2, y: 1.42, z: 1.75 * s };
      asa(h, hp, .05, BR);
      // ponta da asa virada pra cima, com o JV do jato de verdade
      const w0 = 4.7 * s, w1 = 5.0 * s, wl = [[-1.5, -.1], [-2.3, 1.15], [-2.85, 1.15], [-2.4, -.1]];
      placa(wl.map(([x, y]) => [x, y, y > 0 ? w1 + .035 : w0 + .05]), wl.map(([x, y]) => [x, y, y > 0 ? w1 - .035 : w0 - .05]), BR);
      [1, -1].forEach((l) => { const zz = (y) => w0 + (y + .1) / 1.25 * (w1 - w0) + .065 * l, e = l > 0 ? -2.62 : -1.98, d = l > 0 ? -1.98 : -2.62, Q = [[e, .3, .75, .905], [d, .3, 1, .905], [d, .84, 1, .995], [e, .84, .75, .995]]; [0, 1, 2, 0, 2, 3].forEach((i) => put([Q[i][0], Q[i][1], zz(Q[i][1])], [0, 0, l], [0, 0, .001], [Q[i][2], Q[i][3]], BR, 1)); });
      torno([[-3.35, .24], [-3.1, .33], [-2.4, .4], [-1.75, .38], [-1.55, .33]], CZ, { cy: .42, cz: 1.06 * s, seg: 20 });
      torno([[-1.62, .29], [-1.6, .001]], PR, { cy: .42, cz: 1.06 * s, seg: 20 });
      torno([[-3.32, .001], [-3.3, .2]], PR, { cy: .42, cz: 1.06 * s, seg: 20 });
      asa({ bf: -1.9, bs: -2.9, y: .4, z: .4 * s }, { bf: -1.95, bs: -2.9, y: .42, z: .8 * s }, .08, CZ);
    });
    const a = { bf: -2.7, bs: -4.75, y: .45 }, b = { bf: -4.35, bs: -5.25, y: 2.5 }, m = mix(a, b, .74);
    leme(a, m, .08, BR); leme(m, b, .06, PR);
    // matrícula na cauda, dos dois lados, como no jato de verdade
    [1, -1].forEach((s) => {
      const z = .1 * s, e = s > 0 ? -4.86 : -3.3, d = s > 0 ? -3.3 : -4.86, n = [0, 0, s], f = [0, 0, .001];
      const Q = [[[e, .86, z], [0, .905]], [[d, .86, z], [.72, .905]], [[d, 1.2, z], [.72, .995]], [[e, 1.2, z], [0, .995]]];
      [0, 1, 2, 0, 2, 3].forEach((i) => put(Q[i][0], n, f, Q[i][1], BR, 1));
    });
    return new Float32Array(v);
  }

  // JV do jato de verdade, 630 x 512
  const JV = 'M8 422L88 420L8 512ZM138 17L218 10L208 415Q190 478 125 507ZM305 10L388 0L492 363L448 492ZM535 0H625L597 76Z';
  // pintura da fuselagem: logo oficial, janelas e para-brisa amarelos
  function pintura(d) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 2048;
    const g = c.getContext('2d'), X = 204.8, U = 262;
    g.fillStyle = '#f7f7f7'; g.fillRect(0, 0, 1024, 2048);
    g.fillStyle = '#8f8f91'; g.fillRect(0, 0, 150, 2048); g.fillRect(874, 0, 150, 2048);
    g.fillStyle = '#ffcc00'; g.fillRect(150, 0, 16, 2048); g.fillRect(858, 0, 16, 2048);
    const lado = (s, fn) => { // origem: x do avião = 0, altura = topo; x pra direita de quem olha
      g.save(); g.translate(512, 1024); g.rotate(s > 0 ? -Math.PI / 2 : Math.PI / 2); g.scale(X, U); fn(s); g.restore();
    };
    [1, -1].forEach((s) => lado(s, () => {
      for (let i = 0; i < 5; i++) {
        const x = (.88 + i * .34) * s;
        g.beginPath(); g.ellipse(x, .78, .13, .15, 0, 0, 7); g.fillStyle = '#ffcc00'; g.fill(); g.lineWidth = .035; g.strokeStyle = '#0d0d0d'; g.stroke();
      }
      g.lineWidth = .02; g.strokeStyle = '#0d0d0d'; g.strokeRect(s > 0 ? 2.86 : -3.24, .5, .38, .8);
      g.save(); g.translate(s > 0 ? 2.42 : -2.8, .62); g.scale(.38 / 630, .27 / 512); g.fillStyle = '#0a1a3c'; g.fill(new Path2D(JV)); g.fill(new Path2D('M-60 640L720 560V610L-60 662Z')); g.restore();
      const w = 2.08, k = w / 3073; g.save(); g.translate(s > 0 ? -1.42 : -.66, .5); g.scale(k, k); g.fillStyle = '#0d0d0d'; g.fill(new Path2D(d), 'evenodd'); g.restore();
    }));
    // para-brisa
    const pb = (l) => { g.beginPath(); g.moveTo(512 + l * 14, 1024 - 3.98 * X); g.lineTo(512 + l * 150, 1024 - 3.75 * X); g.lineTo(512 + l * 215, 1024 - 3.36 * X); g.lineTo(512 + l * 14, 1024 - 3.42 * X); g.closePath(); g.fillStyle = '#ffcc00'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#0d0d0d'; g.stroke(); };
    pb(1); pb(-1);
    const t = document.createElement('canvas'); t.width = 1024; t.height = 2048; const h = t.getContext('2d');
    h.fillStyle = '#f7f7f7'; h.fillRect(0, 0, 1024, 2048); h.drawImage(c, 0, 0, 1024, 2048, 0, 204.8, 1024, 1843.2);
    h.fillStyle = '#0d0d0d'; h.font = 'italic 800 190px Overpass, Arial, sans-serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText('PP-JVL', 368, 106, 690);
    h.save(); h.fillStyle = '#0a1a3c'; h.translate(784, 26); h.scale(.35, .31); h.fill(new Path2D(JV)); h.restore();
    return t;
  }

  const VS = `attribute vec3 p,n,f,c;attribute vec2 u;attribute float t;uniform mat4 M,V;uniform mediump float B;uniform float A;varying vec3 vn,vc;varying vec2 vu;varying float vt;
  void main(){vec4 q=V*M*vec4(p,1.);if(B>0.){vec2 d=(V*M*vec4(f,0.)).xy;d.x*=A;d=normalize(d+1e-5);d.x/=A;q.xy+=d*B*q.w;}vn=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n;vc=c;vu=u;vt=t;gl_Position=q;}`;
  const FS = `precision mediump float;uniform sampler2D T;uniform float B;varying vec3 vn,vc;varying vec2 vu;varying float vt;
  void main(){if(B>0.){gl_FragColor=vec4(.05,.05,.05,1.);return;}vec3 k=vt>.5?texture2D(T,vu).rgb:vc;float l=dot(normalize(vn),normalize(vec3(-.35,.85,.5)));
  k*=l>.32?1.:l>-.25?.82:.62;gl_FragColor=vec4(k,1.);}`;
  const VR = `attribute vec2 p;void main(){gl_Position=vec4(p,.999,1.);}`, FR = `precision mediump float;void main(){gl_FragColor=vec4(1.,.8,0.,1.);}`;

  window.criarJato = function (cv, logo) {
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return { ok: false };
    const prog = (v, f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p;
    };
    const P = prog(VS, FS), R = prog(VR, FR), geo = geometria(), N = geo.length / 15;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, geo, gl.STATIC_DRAW);
    const rb = gl.createBuffer();
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pintura(logo)); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const L = Object.fromEntries(['M', 'V', 'B', 'A'].map((k) => [k, gl.getUniformLocation(P, k)]));
    const D = 20, TG = Math.tan(17.5 * Math.PI / 180);
    let W = 1, H = 1, as = 1;
    const api = { ok: true, pose: { x: 5, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: .4, larg: .012 }, pts: [], rastroOn: false };
    api.tamanho = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth || 1; H = cv.clientHeight || 1; as = W / H; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); };
    api.limpar = () => { api.pts.length = 0; };
    // x e y da pose são posição na tela (-1 a 1) naquela profundidade
    api.quadro = () => {
      const o = api.pose, h = (D - o.z) * TG;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const [ca, sa, cb, sb, cc, sc] = [Math.cos(o.yaw), Math.sin(o.yaw), Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.roll), Math.sin(o.roll)];
      // T * Ry(yaw) * Rz(pitch) * Rx(roll) * escala
      const m = [[ca * cb, sb, -sa * cb], [-ca * sb * cc + sa * sc, cb * cc, sa * sb * cc + ca * sc], [ca * sb * sc + sa * cc, -cb * sc, -sa * sb * sc + ca * cc]];
      const wx = o.x * h * as, wy = o.y * h;
      const M = [...m[0].map((v) => v * o.s), 0, ...m[1].map((v) => v * o.s), 0, ...m[2].map((v) => v * o.s), 0, wx, wy, o.z, 1];
      const nr = .2, fr = 400, V = [1 / (as * TG), 0, 0, 0, 0, 1 / TG, 0, 0, 0, 0, -(fr + nr) / (fr - nr), -1, 0, 0, D * (fr + nr) / (fr - nr) - 2 * fr * nr / (fr - nr), D];
      if (api.rastroOn) { // ponto na cauda
        const cx = wx - m[0][0] * o.s * 4.6, cy = wy - m[0][1] * o.s * 4.6, cz = o.z - m[0][2] * o.s * 4.6, k = (D - cz) * TG;
        api.pts.push([cx / (k * as), cy / k, performance.now()]);
      }
      while (api.pts.length && performance.now() - api.pts[0][2] > 600) api.pts.shift();
      const q = api.pts;
      if (q.length > 2) {
        const a = [];
        for (let i = 0; i < q.length; i++) {
          const n = q[Math.min(i + 1, q.length - 1)], b = q[Math.max(i - 1, 0)];
          let dx = (n[0] - b[0]) * as, dy = n[1] - b[1]; const l = Math.hypot(dx, dy) || 1, w = o.larg * (i / (q.length - 1));
          a.push(q[i][0] - dy / l * w / as, q[i][1] + dx / l * w, q[i][0] + dy / l * w / as, q[i][1] - dx / l * w);
        }
        gl.useProgram(R); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW);
        for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
        const l = gl.getAttribLocation(R, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, a.length / 2);
        gl.disableVertexAttribArray(l);
      }
      gl.useProgram(P); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      let off = 0;[['p', 3], ['n', 3], ['f', 3], ['u', 2], ['c', 3], ['t', 1]].forEach(([k, n]) => { const l = gl.getAttribLocation(P, k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 60, off * 4); } off += n; });
      gl.uniformMatrix4fv(L.M, false, M); gl.uniformMatrix4fv(L.V, false, V); gl.uniform1f(L.A, as);
      gl.uniform1f(L.B, Math.min(.012, 4.4 / H)); gl.cullFace(gl.FRONT); gl.drawArrays(gl.TRIANGLES, 0, N);
      gl.uniform1f(L.B, 0); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, 0, N);
    };
    api.tamanho();
    return api;
  };
})();
