/* Jon Vlogs: abertura (jato em 3D assina a logo), voo de fundo, estado da live e aviso de idade. */
(function () {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const H = document.documentElement, G = window.gsap;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- live: manual, em dados.json. "LIVE" amarelo é o letreiro; vermelho "AO VIVO" só quando for verdade ----------
  const TXT = { 'sem-status': ['LIVE', 'Ver as lives'], 'ao-vivo': ['AO VIVO', 'Assistir'], offline: ['LIVE', 'Ver as últimas'] };
  fetch('dados.json', { cache: 'no-store' }).then((r) => r.json()).then(({ live, canais }) => {
    const p = $('.placas'), e = TXT[live.estado] ? live.estado : 'sem-status', onde = canais[live.onde] ? live.onde : 'kick';
    p.dataset.live = e; p.href = e === 'offline' ? canais.youtube : canais[onde];
    p.setAttribute('aria-label', { 'sem-status': 'Ver as lives do Jon', 'ao-vivo': 'Jon está ao vivo agora. Assistir', offline: 'Jon está offline. Ver as últimas lives' }[e]);
    $('.neon').textContent = TXT[e][0]; p.querySelector('.placa--am b').textContent = TXT[e][1];
  }).catch(() => {});

  // ---------- último vídeo: toca aqui mesmo ----------
  const cine = $('.cine'), tela = $('.cine__tela'), novo = $('.estreia');
  const outraAba = (e) => e.metaKey || e.ctrlKey || e.shiftKey;
  novo.addEventListener('click', (e) => {
    if (!cine.showModal || outraAba(e)) return; e.preventDefault();
    const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${novo.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = 'Último vídeo do Jon'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    tela.replaceChildren(f); cine.showModal();
  });
  cine.querySelector('button').onclick = () => cine.close();
  cine.addEventListener('close', () => tela.replaceChildren());

  // ---------- marcas: cada uma abre do jeito dela ----------
  const carrega = (d) => d.querySelectorAll('[data-src]').forEach((m) => { m.src = m.dataset.src; m.removeAttribute('data-src'); });
  const dg = $('.idade');
  $('.grama').innerHTML = Array.from({ length: 46 }, (_, i) => { const x = i * 9 - 6, h = 26 + (i * 37 % 70); return `<path d="M${x} 120Q${x + 4} ${120 - h * .5} ${x + (i % 2 ? 15 : -5)} ${120 - h}Q${x + 11} ${120 - h * .45} ${x + 13} 120Z"/>`; }).join('');
  // peças com espessura: empilha cópias atrás da frente
  $$('.solido').forEach((s) => { const f = s.querySelector('img'), n = +s.dataset.n, p = +s.dataset.p; for (let i = n; i > 0; i--) { const c = f.cloneNode(); c.alt = ''; c.style.transform = `translateZ(${(n / 2 - i) * p}px)`; s.insertBefore(c, f); } f.style.transform = `translateZ(${n / 2 * p}px)`; });
  // cada marca com o seu movimento; o nome fica parado enquanto o produto se mexe
  let motos = [], naTela = false;
  function movimentos() {
    motos.forEach((t) => t.kill()); const dk = $('.m-dk'), pal = $('.caixinhas'), cx = $$('.caixinhas .solido'), cor = $$('.cor'), sab = $('.sabor'), hy = $('.m-hy'), fat = $$('.hype img'), mar = $('.hy-mar'), cp = $('.m-cp .solido');
    G.set([...cx, ...fat, mar, cp, sab, ...cor], { clearProps: 'transform,opacity,clipPath' }); hy.classList.remove('cheia');
    const nomes = ['Mate Tropical', 'Watermelon Sugar', 'Moscow Mule', 'Caipi Maracujá'], giro = [12, -12, -10, 10];
    const fora = 'polygon(120% 0%,120% 0%,120% 100%,120% 100%)', cheio = 'polygon(-20% 0%,120% 0%,120% 100%,-40% 100%)', saiu = 'polygon(-40% 0%,-40% 0%,-60% 100%,-60% 100%)';
    const diz = (n) => () => { sab.textContent = n; };
    // Drinkiss: um sabor de cada vez, o cartão veste a cor dele, depois junta tudo
    const so = cx.map((c) => ({ x: pal.offsetWidth * .5 - c.offsetLeft - c.offsetWidth / 2, y: pal.offsetHeight - 12 - c.offsetTop - c.offsetHeight, scale: pal.offsetHeight * .93 / c.offsetHeight }));
    const d = G.timeline({ repeat: -1, paused: true }); G.set(cx, { rotationY: (i) => giro[i] }); G.set(cor, { clipPath: fora });
    d.to(cx, { scale: 0, duration: .32, stagger: .05, ease: 'back.in(1.6)' }, 1.6);
    cx.forEach((c, i) => {
      const t = 2.05 + i * 1.75;
      d.set(cor[i], { clipPath: fora }, t - .1).to(cor[i], { clipPath: cheio, duration: .5, ease: 'power3.inOut' }, t - .1)
        .to(sab, { opacity: 0, x: -8, duration: .15 }, t).call(diz(nomes[i]), null, t + .16).fromTo(sab, { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: .25, immediateRender: false }, t + .18)
        .set(c, { x: so[i].x, y: so[i].y }, t).fromTo(c, { scale: 0, rotationY: -95 }, { scale: so[i].scale, rotationY: giro[i], duration: .7, ease: 'back.out(1.5)', immediateRender: false }, t + .12)
        .to(c, { rotationY: -giro[i], duration: .75, ease: 'sine.inOut' }, t + .85).to(c, { scale: 0, duration: .22, ease: 'power2.in' }, t + 1.55);
    });
    const f = 2.05 + 4 * 1.75; d.set(cor.slice(0, 3), { clipPath: fora }, f - .3).to(cor[3], { clipPath: saiu, duration: .55, ease: 'power3.inOut' }, f)
      .to(sab, { opacity: 0, duration: .15 }, f).call(diz('Drinks prontos'), null, f + .16).to(sab, { opacity: 1, duration: .25 }, f + .18)
      .set(cx, { x: 0, y: 0, rotationY: (i) => giro[i] }, f + .02).fromTo(cx, { scale: 0 }, { scale: 1, duration: .6, stagger: .09, ease: 'back.out(1.8)', immediateRender: false }, f + .1).to({}, { duration: 1.2 });
    // HypeBud: o nome se monta em fatias e a onda laranja sobe
    const h = G.timeline({ repeat: -1, repeatDelay: 1.5, paused: true, delay: .6 });
    h.fromTo(fat, { xPercent: (i) => (i % 2 ? 130 : -130) }, { xPercent: 0, duration: .5, stagger: .09, ease: 'expo.out', immediateRender: false }, 0)
      .to(fat, { x: (i) => [7, -9, 5][i], duration: .05, repeat: 3, yoyo: true, ease: 'none' }, 1.7)
      .to(mar, { y: () => -hy.offsetHeight, duration: .75, ease: 'power3.inOut' }, 1.9).call(() => hy.classList.add('cheia'), null, 2.25)
      .fromTo(fat, { scale: 1 }, { scale: 1.07, duration: .16, repeat: 5, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 2.65)
      .to(mar, { y: 0, duration: .7, ease: 'power3.inOut' }, 3.9).call(() => hy.classList.remove('cheia'), null, 4.2)
      .to(fat, { xPercent: (i) => (i % 2 ? -130 : 130), duration: .35, stagger: .05, ease: 'expo.in' }, 5.6);
    // Capim: o escudo salta, gira como troféu e cai firme no gramado
    const c = G.timeline({ repeat: -1, repeatDelay: 2.4, paused: true, delay: 1.1, defaults: { transformOrigin: '50% 100%' } });
    c.to(cp, { scaleY: .92, duration: .16, ease: 'power2.out' }).to(cp, { scaleY: 1, y: -11, duration: .42, ease: 'power2.out' }).to(cp, { rotationY: '+=360', duration: .95, ease: 'power1.inOut' }, '<')
      .to(cp, { y: 0, duration: .36, ease: 'power2.in' }, '<.5').to(cp, { scaleY: .9, duration: .09 }).to(cp, { scaleY: 1, duration: .7, ease: 'elastic.out(1.1,.4)' });
    motos = [d, h, c]; window.__motos = motos; naTela && motos.forEach((t) => t.play());
  }
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; $('.marcas').classList.toggle('paradas', !naTela); motos.forEach((t) => t.paused(!naTela)); }).observe($('.marcas'));
  if (G && !calmo) { let larg = innerWidth; const liga = () => Promise.all($$('.caixinhas img').map((m) => m.decode().catch(() => {}))).then(movimentos); liga(); addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; movimentos(); } }); }
  let saindo = false;
  function ir(marca, url) {
    const dentro = url.startsWith('#'); if (calmo || !G) { location.href = url; return; }
    if (saindo) return; saindo = true;
    const d = $('.ida-' + marca), logo = d.querySelector('.ida__logo'), t = G.timeline({ onComplete: () => { if (!dentro) { location.href = url; return; } scrollTo(0, $(url).offsetTop + 2); G.to(d, { yPercent: -100, duration: .55, ease: 'power3.inOut', delay: .1, onComplete: () => { G.set(d, { visibility: 'hidden', yPercent: 0 }); saindo = false; } }); } }); window.__ida = t;
    G.set(d, { visibility: 'visible' });
    if (marca === 'jv') idaJV(t, d, logo);
    if (marca === 'drinkiss') t.fromTo(d.querySelectorAll('i'), { scale: 0, rotate: -80, y: '60vh' }, { scale: 1.15, rotate: 30, y: 0, duration: .85, stagger: .13, ease: 'power3.inOut' })
      .fromTo(d.querySelectorAll('.caixas img'), { yPercent: 105 }, { yPercent: 0, duration: .55, stagger: .09, ease: 'back.out(1.1)' }, .75)
      .fromTo(logo, { scale: 2.4, opacity: 0, rotate: -7 }, { scale: 1, opacity: 1, rotate: -4, duration: .4, ease: 'power4.in' }, 1.35).to(logo, { scale: 1.06, duration: .5 });
    if (marca === 'capim') t.fromTo(d, { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(120% at 50% 60%)', duration: .5, ease: 'power3.in' })
      .fromTo('.luzes', { rotate: 0 }, { rotate: 40, duration: 2, ease: 'none' }, 0)
      .fromTo(logo, { scale: 4, opacity: 0, rotate: 14 }, { scale: 1, opacity: 1, rotate: 0, duration: .42, ease: 'power4.in' }, .38)
      .to(d, { x: 9, duration: .045, repeat: 5, yoyo: true }, .8).set(d, { x: 0 })
      .fromTo('.grama', { yPercent: 105 }, { yPercent: 0, duration: .5, ease: 'back.out(1.6)' }, .8)
      .fromTo(d.querySelector('span'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .3 }, 1).to({}, { duration: .55 });
    if (marca === 'hypebud') t.fromTo(d.querySelectorAll('i'), { xPercent: (i) => (i % 2 ? 101 : -101) }, { xPercent: 0, duration: .34, stagger: .05, ease: 'power4.out' })
      .set(d, { backgroundColor: '#0d0d0d' }).to(d.querySelectorAll('i:not(:nth-child(5))'), { xPercent: (i) => (i % 2 ? -101 : 101), duration: .38, stagger: .04, ease: 'power4.in' }, .62)
      .fromTo(logo, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: .3 }, .78)
      .to(logo, { x: 14, skewX: 24, duration: .05, repeat: 5, yoyo: true }, 1.15).set(logo, { x: 0, skewX: 0 })
      .fromTo(d.querySelector('span'), { opacity: 0 }, { opacity: 1, duration: .08, repeat: 3, yoyo: false }, 1.3).to({}, { duration: .45 });
  }
  const idaJV = (t, d, logo) => t.fromTo(d.querySelectorAll('i'), { xPercent: (i) => (i % 2 ? 110 : -110) }, { xPercent: 0, duration: .5, stagger: .08, ease: 'power4.inOut' })
    .fromTo(logo, { scale: 5, opacity: 0, rotate: 16 }, { scale: 1, opacity: 1, rotate: 0, duration: .4, ease: 'power4.in' }, .5).to(d, { x: 8, duration: .045, repeat: 5, yoyo: true }, .9).set(d, { x: 0 }).to(logo, { scale: 1.1, duration: .5 }, .95);
  addEventListener('pageshow', () => { saindo = false; if (G) G.set('.ida', { visibility: 'hidden' }); });
  $$('[data-marca]').forEach((a) => {
    const m = a.dataset.marca; a.addEventListener('pointerenter', () => carrega($('.ida-' + m)), { once: true });
    a.addEventListener('click', (e) => { carrega($('.ida-' + m)); if (m === 'drinkiss' && dg.showModal) { e.preventDefault(); dg.showModal(); return; } if (outraAba(e)) return; e.preventDefault(); ir(m, a.getAttribute('href')); });
  });
  dg.querySelector('button').onclick = () => dg.close();
  dg.querySelector('a').addEventListener('click', (e) => { dg.close(); if (outraAba(e)) return; e.preventDefault(); ir('drinkiss', e.currentTarget.href); });
  dg.addEventListener('click', (e) => { if (e.target === dg) dg.close(); });

  if (calmo || !G) { H.classList.remove('abrindo'); $('.marca').classList.add('acesa'); $('.rever').hidden = true; return; }

  // ---------- jato ----------
  const cv = $('.jato'), topo = $('.topo');
  let J = { ok: false, pose: {}, limpar() {}, tamanho() {}, quadro() {} };
  try { const j = window.criarJato(cv, $$('.letra').map((p) => p.getAttribute('d')).join('')); if (j.ok) J = j; } catch (e) { /* sem 3D a página segue normal */ }
  const P = J.pose, rad = Math.PI / 180;
  let visivel = true, ativo = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(topo);
  G.ticker.add(() => { if (ativo && visivel && J.ok && !document.hidden) J.quadro(); });
  let larg = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== larg || !H.classList.contains('abrindo')) { larg = innerWidth; J.tamanho(); } });

  // posição da logo dentro do topo, em coordenadas de tela do jato (-1 a 1)
  const noPalco = (el, fx, fy) => { const a = el.getBoundingClientRect(), b = topo.getBoundingClientRect(); return [((a.left + a.width * fx - b.left) / b.width) * 2 - 1, 1 - ((a.top + a.height * fy - b.top) / b.height) * 2]; };

  // ---------- voo de fundo: some atrás dele, volta pela frente da logo. Tocou no jato, o Jon pula ----------
  let ronda;
  function voar() {
    if (!J.ok) return;
    ronda && ronda.kill(); ativo = true;
    const pc = innerWidth >= 900, [, yl] = noPalco($('.marca'), .5, pc ? .5 : .8), s = pc ? .3 : .19;
    ronda = G.timeline({ repeat: -1, repeatDelay: 2.5, delay: .6 }); window.__ronda = ronda;
    ronda.call(() => { cv.classList.remove('frente'); J.limpar(); J.rastroOn = true; })
      .set(P, { x: 1.5, y: .02, z: -14, s: s * 1.2, yaw: 172 * rad, pitch: 4 * rad, roll: -14 * rad, larg: .008 })
      .to(P, { x: -1.6, y: .3, duration: 5.5, ease: 'none' })
      .to(P, { roll: 10 * rad, duration: 5.5, ease: 'sine.inOut' }, '<')
      .call(() => { J.rastroOn = false; }).to({}, { duration: 1.4 })
      .call(() => { cv.classList.add('frente'); J.limpar(); J.rastroOn = true; })
      .set(P, { x: -1.7, y: yl - .1, z: 0, s, yaw: 6 * rad, pitch: 3 * rad, roll: 24 * rad, larg: .012 })
      .to(P, { x: 1.7, y: yl + .16, duration: 4.2, ease: 'none' })
      .to(P, { roll: 384 * rad, duration: 1.5, ease: 'power2.inOut' }, '<2.1')
      .call(() => { J.rastroOn = false; }, null, '>1.4').to({}, { duration: 1 });
  }
  const noJato = () => { const b = topo.getBoundingClientRect(); return [b.left + (P.x + 1) / 2 * b.width, b.top + scrollY + (1 - P.y) / 2 * b.height]; };
  topo.addEventListener('click', (e) => {
    if (H.classList.contains('abrindo') || e.target.closest('a')) return;
    const [x, y] = noJato(); if (Math.hypot(e.clientX - x, e.clientY + scrollY - y) < 95) { e.stopImmediatePropagation(); pular(); }
  }, true);

  // ---------- surpresa: ele cai, abre o paraquedas e pousa no último vídeo ----------
  const VELAME = '<svg viewBox="0 0 300 270" aria-hidden="true"><g fill="none" stroke="#0d0d0d" stroke-width="2"><path d="M14 104L128 244M62 92L129 244M110 88L130 244M190 88L170 244M238 92L171 244M286 104L172 244"/><path stroke-width="4.5" stroke-linecap="round" d="M129 243L135 279M171 243L165 279"/></g><g stroke="#0d0d0d" stroke-width="5" stroke-linejoin="round">'
    + [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (k) => Math.PI * (1.08 + .84 * k / 7), p = (k, q) => `${(150 + Math.cos(a(k)) * 145 * (.45 + .55 * q)).toFixed(1)} ${(126 + Math.sin(a(k)) * 118 * q).toFixed(1)}`, m = (k, q) => p(k + .5, q); return `<path fill="${i % 2 ? '#0d0d0d' : '#fc0'}" d="M${p(i, 1)}Q${m(i, 1.07)} ${p(i + 1, 1)}L${p(i + 1, .5)}Q${m(i, .6)} ${p(i, .5)}Z"/>`; }).join('')
    + '</g><path transform="translate(124 9) scale(.066)" fill="#fc0" d="M443 218C405 224 382 231 365 247C354 270 346 295 340 322C362 316 382 308 402 297Z M388 347C352 354 326 366 308 382C282 406 256 432 232 456C256 446 278 438 298 432L198 676C168 672 140 666 112 662C146 700 188 742 238 745C290 612 342 480 388 347Z M495 287C468 303 444 322 424 340L424 535C426 550 430 560 436 568L502 602L676 298C674 268 668 242 660 218C602 308 546 400 490 492Z M316 700C346 672 380 656 440 654L548 653C574 658 585 680 585 712C496 698 408 694 316 700Z"/></svg>';
  let noAr = false;
  function pular() {
    if (noAr || trocando || !J.ok) return; noAr = true;
    const d = document.createElement('div'); d.className = 'pulo'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = VELAME + '<img src="assets/jon-queda.webp" alt="">'; document.body.append(d);
    const [x0, y0] = noJato(), alvo = novo.getBoundingClientRect(), xf = alvo.left + alvo.width * .74, yf = alvo.top + scrollY + 26, x1 = Math.min(Math.max(x0, 90), innerWidth - 90), meio = y0 + (yf - y0) * .3;
    const v = d.querySelector('svg'), b = d.querySelector('img'), t = G.timeline({ onComplete: () => { d.remove(); noAr = false; } }); window.__pulo = t;
    t.set(d, { x: x0, y: y0 }).set(v, { scale: 0 }).fromTo(b, { scale: .15, rotate: -30 }, { scale: 1.25, rotate: 330, duration: 1.15, ease: 'power1.in' }, 0)
      .to(d, { x: x1, duration: 1.15, ease: 'power1.out' }, 0).to(d, { y: meio, duration: 1.15, ease: 'power2.in' }, 0)
      .to(v, { scale: 1, duration: .4, ease: 'back.out(2)' }, 1.15).to(b, { scale: .9, rotate: 360, duration: .4, ease: 'back.out(2)' }, 1.15).to(d, { y: meio - 26, duration: .4, ease: 'power2.out' }, 1.15)
      .to(d, { y: yf, duration: 5.2, ease: 'sine.in' }, 1.55).to(d, { x: xf, duration: 5.2, ease: 'sine.inOut' }, 1.55)
      .fromTo(d, { rotate: -9 }, { rotate: 9, duration: 1.3, ease: 'sine.inOut', repeat: 3, yoyo: true }, 1.55)
      .to(d, { rotate: 0, duration: .2 }, 6.75).to(v, { scaleY: .1, scaleX: 1.2, y: 60, opacity: 0, duration: .45, ease: 'power2.in' }, 6.75)
      .fromTo(novo, { y: 0 }, { y: 7, duration: .1, repeat: 1, yoyo: true, clearProps: 'transform' }, 6.75)
      .to(b, { opacity: 0, duration: .3 }, 8.2);
  }
  const nuvensSoltas = () => $$('.n').forEach((n, i) => G.to(n, { xPercent: i % 2 ? -30 : 30, duration: 24 + i * 6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));

  // ---------- nome em 3D: camadas atrás da logo, letreiro que acende ----------
  const giro = $('.giro'), lados = $('.lados'), marcaEl = $('.marca');
  for (let i = 9; i > 0; i--) { const m = new Image(); m.alt = ''; m.src = i === 9 ? 'assets/jv-fundo.svg' : 'assets/jv-lado.svg'; m.style.transform = `translateZ(${-i * (innerWidth >= 900 ? 5.5 : 3.4)}px)`; lados.append(m); }
  let mx = 0, my = 0, balanco;
  if (matchMedia('(hover:hover)').matches) topo.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function gira() {
    if (balanco) return; const t0 = G.ticker.time; balanco = () => { if (!visivel) return; const t = G.ticker.time - t0, e = Math.min(1, t); G.set(giro, { rotationY: e * (Math.sin(t * .9) * 13 + mx * 16), rotationX: e * (Math.sin(t * .62) * 5 - 5 - my * 10) }); };
    G.ticker.add(balanco);
  }
  let pisca;
  function acende() {
    pisca && pisca.kill(); marcaEl.classList.remove('acesa');
    const l = [$('.luz'), $('.brilho')], on = (v, q) => pisca.set(l[0], { opacity: v }, q).set(l[1], { opacity: v * .85 }, q);
    pisca = G.timeline({ onComplete: () => { G.set(l, { clearProps: 'opacity' }); marcaEl.classList.add('acesa'); gira(); ambiente(); } });
    pisca.to(lados.children, { opacity: 1, duration: .01 }, 0);
    [[1, .05], [0, .1], [.7, .26], [0, .31], [1, .5], [.35, .56], [1, .62], [.6, .8], [1, .84]].forEach(([v, q]) => on(v, q)); pisca.to({}, { duration: .1 });
  }
  function ambiente() { // luz que passa e uma falha de letreiro de vez em quando
    pisca = G.timeline({ repeat: -1, repeatDelay: 2.4 });
    pisca.fromTo('.risca i', { xPercent: -140 }, { xPercent: 620, duration: 1.1, ease: 'power1.inOut' }, 0)
      .to('.brilho', { opacity: .45, duration: 1.2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, .8);
    [[.2, 4], [1, 4.06], [.15, 4.14], [1, 4.24]].forEach(([v, q]) => pisca.set('.luz', { opacity: v }, q).set('.brilho', { opacity: v * .85 }, q));
  }

  // ---------- as fotos dele: cadeira, salto do jato, rosto, rosto ----------
  const elenco = $('.elenco'), fotos = $$('.p'), queda = $('.queda'), corpoQ = queda.querySelector('i'), fio = $('.fio'); let atual = 0, relogio, cena0 = 0, trocando = false, temQueda = false;
  queda.insertAdjacentHTML('afterbegin', VELAME); const velame = queda.querySelector('svg');
  const quadroQ = { f: 0 }, pintaQ = () => { const f = Math.round(quadroQ.f); corpoQ.style.backgroundPosition = `${f % 5 * 25}% ${Math.floor(f / 5) * 100 / 3}%`; };
  function preparaQueda() { if (temQueda) return; const m = new Image(); m.src = 'assets/queda.webp'; m.decode().then(() => { corpoQ.style.backgroundImage = `url(${m.src})`; temQueda = true; }).catch(() => {}); }
  const acaba = (a, b) => { a.classList.remove('ativo'); G.set(a, { clearProps: 'all' }); G.set(b, { clearProps: 'clipPath' }); fotos.forEach((f) => { f.alt = f === b ? 'Jon Vlogs' : ''; }); };
  const fimTroca = (b) => { trocando = false; flutua(b); agenda(); };
  function troca() {
    if (trocando) return; if (noAr || !visivel || document.hidden || H.classList.contains('abrindo')) return agenda();
    trocando = true; const a = fotos[atual], prox = (atual + 1) % fotos.length, b = fotos[prox]; if (b.dataset.src) { b.src = b.dataset.src; b.removeAttribute('data-src'); }
    b.decode().catch(() => {}).then(() => {
      if (H.classList.contains('abrindo')) return; const era = atual; atual = prox;
      cena0 = era === 0 && temQueda ? salto(a, b) : era === 1 ? corte(a, b) : sobe(a, b); window.__troca = cena0;
    });
  }
  const sobe = (a, b, t = G.timeline({ onComplete: () => fimTroca(b) })) => t.to(a, { yPercent: 112, rotate: 5, duration: .55, ease: 'power3.in', overwrite: true })
    .call(() => { acaba(a, b); b.classList.add('ativo'); }).fromTo(b, { yPercent: 112 }, { yPercent: 0, duration: .8, ease: 'back.out(1.2)' });
  // rosto com rosto: uma lâmina amarela passa e troca a foto
  function corte(a, b) {
    const W = elenco.clientWidth, h = elenco.clientHeight, K = .3, o = { x: -30 }; G.killTweensOf(a); b.classList.add('ativo');
    const risca = () => {
      const c = (e, lado) => { const L = e.offsetLeft, T = e.offsetTop, w = e.offsetWidth, q = e.offsetHeight, x0 = o.x - K * T - L, x1 = o.x - K * (T + q) - L; e.style.clipPath = lado ? `polygon(-90px 0,${x0}px 0,${x1}px 100%,-90px 100%)` : `polygon(${x0}px 0,${w + 90}px 0,${w + 90}px 100%,${x1}px 100%)`; };
      c(b, 1); c(a, 0); fio.style.transform = `translate(${o.x + K * h * .12 - 8}px,0) skewX(${-Math.atan(K)}rad)`;
    };
    risca(); G.set(fio, { visibility: 'visible' });
    return G.timeline({ onComplete: () => { acaba(a, b); G.set(fio, { visibility: 'hidden' }); fimTroca(b); } }).to(o, { x: W + K * h + 40, duration: .95, ease: 'power2.inOut', onUpdate: risca })
      .fromTo(b, { scale: 1.09, transformOrigin: '50% 100%' }, { scale: 1, duration: 1.2, ease: 'power3.out' }, .1);
  }
  // o jato passa, ele pula: vem pequeno, fica grande, abre o paraquedas e some nas nuvens
  function salto(a, b) {
    const t = G.timeline({ onComplete: () => fimTroca(b) }), hj = elenco.clientHeight, pc = innerWidth >= 900, y0 = pc ? .1 : .22, L = topo.clientWidth, A = topo.clientHeight;
    t.to(a, { yPercent: 112, rotate: 5, duration: .6, ease: 'power3.in', overwrite: true }, 0).call(() => { acaba(a, b); }, null, .62);
    if (J.ok) {
      ronda && ronda.kill(); G.killTweensOf(P); ativo = true;
      t.call(() => { cv.classList.add('frente'); J.limpar(); J.rastroOn = true; }, null, 0).set(P, { x: -1.7, y: y0, z: 0, s: pc ? .4 : .27, yaw: 8 * rad, pitch: 4 * rad, roll: 14 * rad, larg: .012 }, 0)
        .to(P, { x: 1.8, y: y0 + .12, duration: 2.5, ease: 'none' }, 0).to(P, { roll: -16 * rad, duration: 2.5, ease: 'sine.inOut' }, 0).call(() => { J.rastroOn = false; }, null, 2.4);
    }
    const r = queda.offsetTop + queda.offsetHeight / 2, dx = -.12 * L / 2, dy = (1 - y0) / 2 * A - r;
    t.set(quadroQ, { f: 0 }, 1.14).set(velame, { scale: 0 }, 1.14).set(queda, { visibility: 'visible' }, 1.14)
      .fromTo(queda, { x: dx, y: dy, scale: .05, rotate: -50 }, { x: 0, y: 0, scale: 1, rotate: 0, duration: 1.9, ease: 'power2.in' }, 1.14)
      .to(quadroQ, { f: 17, duration: 1.9, ease: 'none', onUpdate: pintaQ }, 1.14)
      .to(queda, { y: -hj * .05, scale: 1.07, duration: 1.3, ease: 'sine.out' }, 3.04).to(quadroQ, { f: 7, duration: 1.3, ease: 'sine.inOut', onUpdate: pintaQ }, 3.04)
      .to(velame, { scale: 1, duration: .45, ease: 'back.out(1.7)' }, 4.5)
      .to(queda, { scale: .3, y: -hj * .12, duration: .9, ease: 'power2.inOut' }, 4.3)
      .to(queda, { scale: .13, x: L * .16, y: hj * .6, duration: 1.9, ease: 'sine.in' }, 5.2).fromTo(queda, { rotate: 0 }, { rotate: 8, duration: .65, ease: 'sine.inOut', repeat: 2, yoyo: true }, 5.2)
      .set(queda, { visibility: 'hidden' }, 7.1)
      .call(() => { b.classList.add('ativo'); voar(); }, null, 6.35).fromTo(b, { yPercent: 112 }, { yPercent: 0, duration: .9, ease: 'back.out(1.15)' }, 6.35);
    return t;
  }
  const flutua = (b) => { G.to(b, { y: -7, rotate: .6, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }); };
  const agenda = () => { clearTimeout(relogio); relogio = setTimeout(troca, 4600); };
  elenco.addEventListener('click', () => { clearTimeout(relogio); troca(); });
  const vida = () => { nuvensSoltas(); voar(); acende(); flutua(fotos[atual]); preparaQueda(); agenda(); };

  // ---------- abertura ----------
  function abertura() {
    H.classList.add('abrindo'); scrollTo(0, 0); clearTimeout(relogio); G.killTweensOf(fotos); G.set(fotos, { clearProps: 'transform' }); pisca && pisca.kill(); G.set(['.luz', '.brilho'], { clearProps: 'opacity' }); cena0 && cena0.kill(); cena0 = 0; G.set(queda, { clearProps: 'all' }); G.set([fio, ...fotos], { clearProps: 'all' }); fotos.forEach((f, i) => f.classList.toggle('ativo', !i)); atual = 0; trocando = false; G.set(lados.children, { opacity: 0 }); marcaEl.classList.remove('acesa'); G.set(giro, { rotationX: 0, rotationY: 0 }); if (balanco) { G.ticker.remove(balanco); balanco = 0; } ronda && ronda.kill(); G.killTweensOf('.n'); G.set('.n', { clearProps: 'all' });
    J.tamanho(); J.limpar(); J.rastroOn = false; ativo = true;
    const pc = innerWidth >= 900, VW = innerWidth, VH = innerHeight;
    const marca = $('.marca'), jon = $('.elenco'), mar = $('.mar-de-nuvem'), chao = $('.chao'), letras = $$('.traco');
    // a logo nasce no meio da tela e depois vai pro lugar dela
    const r = marca.getBoundingClientRect(), k = pc ? .92 : 1.04, dy = VH * .47 - (r.top + r.height / 2);
    const cheios = $$('.cheio'); G.set(cheios, { opacity: 0 });
    G.set(letras, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 });
    G.set(marca, { visibility: 'visible', y: dy, scale: k, transformOrigin: '50% 50%' });
    const [xa, ya] = noPalco(marca, 0, .98), [xb, yb] = noPalco(marca, .75, .86);

    // nuvens que vêm na direção da câmera
    const fx = document.createElement('div'); fx.className = 'ceu'; fx.style.zIndex = 1;
    const voo = Array.from({ length: pc ? 14 : 12 }, (_, i) => {
      const m = new Image(); m.src = `assets/ceu-${'abcae'[i % 5]}.webp`; m.alt = '';
      const a = i * 2.4 + .5, d = .34 + (i % 3) * .1;
      m.style.cssText = `position:absolute;left:50%;top:46%;width:${pc ? 46 : 90}vw;height:auto;margin:-6vw 0 0 ${pc ? -23 : -45}vw`;
      fx.append(m); return { m, x: Math.cos(a) * d * VW, y: Math.sin(a) * d * VH };
    });
    topo.append(fx);
    G.set('.n', { opacity: 0 });

    const tl = G.timeline({ onComplete: fim }); window.__abertura = tl;
    voo.forEach(({ m, x, y }, i) => tl.fromTo(m, { x: x * .12, y: y * .12, scale: .04 }, { x: x * 7, y: y * 7, scale: 3.4, duration: 1.15, ease: 'power3.in' }, Math.max(0, i * .075 - .3)));

    // 1. o jato vem de longe girando e passa por cima da câmera
    cv.classList.add('frente');
    tl.set(P, { x: .25, y: .3, z: -90, s: 1.1, yaw: -84 * rad, pitch: -4 * rad, roll: 0, larg: .02 }, 0)
      .to(P, { z: 13, duration: 1.2, ease: 'power1.in' }, 0)
      .to(P, { x: pc ? -.12 : -.05, y: .12, duration: 1.0, ease: 'sine.inOut' }, 0)
      .to(P, { roll: 372 * rad, duration: 1.05, ease: 'power1.inOut' }, .1)
      .to(P, { yaw: -64 * rad, duration: .5, ease: 'power2.in' }, .7)
      .to(P, { x: -.9, y: 1.1, duration: .24, ease: 'power2.in' }, .98)
      // 2. a asa amarela varre a tela
      .set('.passa', { visibility: 'visible' }, .98)
      .fromTo('.passa', { xPercent: 0, x: VW * 1.6 }, { x: -VW * .1, duration: .58, ease: 'power2.inOut' }, .98)
      .set('.passa', { visibility: 'hidden' }, 1.56)
      .set(fx, { display: 'none' }, 1.27).set(P, { x: 9, z: 0 }, 1.3)
      .set('.n', { opacity: 1 }, 1.27);

    // 3. a assinatura
    let t = 1.36;
    const fecha = (n, q) => tl.set(cheios.find((c) => c.dataset.n === n), { opacity: 1 }, q);
    ['j', 'pingo', 'onv', 'l', 'ogs'].forEach((n) => { letras.filter((l) => l.dataset.n === n).forEach((l) => {
      const d = n === 'pingo' ? .07 : .13; tl.set(l, { opacity: 1 }, t).to(l, { strokeDashoffset: 0, duration: d, ease: 'power1.inOut' }, t); t += d * .72;
    }); fecha(n, t + .05); });
    // o jato passa e risca o traço de baixo
    const t0 = t + .02, risco = letras.find((l) => l.dataset.n === 'risco'), dur = .5;
    const vx = (xb - xa) / dur, antes = (xa + 1.9) / vx, depois = (2.1 - xb) / vx;
    tl.call(() => { J.limpar(); J.rastroOn = true; }, null, t0 - antes)
      .set(P, { x: xa - vx * antes, y: ya - .012, z: 0, s: pc ? .42 : .26, yaw: 4 * rad, pitch: 5 * rad, roll: 26 * rad, larg: pc ? .02 : .012 }, t0 - antes)
      .to(P, { x: xb + vx * depois, duration: antes + dur + depois, ease: 'none' }, t0 - antes)
      .to(P, { y: yb + (yb - ya) * .6, duration: antes + dur + depois, ease: 'power1.in' }, t0 - antes)
      .to(P, { roll: -20 * rad, pitch: 12 * rad, duration: dur + depois, ease: 'power1.in' }, t0)
      .set(risco, { opacity: 1 }, t0).to(risco, { strokeDashoffset: 0, duration: dur, ease: 'none' }, t0); fecha('risco', t0 + dur);

    // 4. a página sobe das nuvens
    const t1 = t0 + dur + .22;
    tl.call(() => { J.rastroOn = false; }, null, t1 + .1)
      .call(() => { H.classList.remove('abrindo'); J.tamanho(); }, null, t1)
      .set([jon, chao, '.placas', mar], { visibility: 'visible' }, t1)
      .to(marca, { y: 0, scale: 1, duration: .75, ease: 'power3.inOut' }, t1)
      .fromTo(jon, { yPercent: 118 }, { yPercent: 0, duration: .85, ease: 'back.out(1.15)' }, t1 + .16)
      .fromTo(mar, { yPercent: 110 }, { yPercent: 0, duration: .8, ease: 'power3.out' }, t1 + .1)
      .fromTo('.placas .placa--pr', { x: -VW }, { x: 0, duration: .5, ease: 'power4.out' }, t1 + .62)
      .fromTo('.placas .placa--am', { x: VW }, { x: 0, duration: .5, ease: 'power4.out' }, t1 + .62)
      .fromTo(chao, { y: VH * .7 }, { y: 0, duration: .8, ease: 'power3.out' }, t1 + .1);

    const pula = () => { if (tl.time() < t1) tl.time(t1, false); };
    topo.addEventListener('pointerdown', pula, { once: true });
    function fim() {
      topo.removeEventListener('pointerdown', pula); fx.remove();
      G.set([marca, jon, chao, mar, '.placas', '.placas .placa', '.n', ...letras, ...cheios], { clearProps: 'all' });
      try { sessionStorage.setItem('jv-abertura', '1'); } catch (e) { /* aba anônima */ }
      vida();
    }
  }
  $('.rever').onclick = abertura;
  if (H.classList.contains('abrindo')) {
    // espera a foto e a fonte, no máximo 1,5 s
    Promise.race([Promise.all([$('.p-terno').decode().catch(() => {}), document.fonts.ready]), new Promise((r) => setTimeout(r, 1500))]).then(abertura);
  } else vida();

  // ---------- quem é Jon Vlogs: a história anda com o dedo ----------
  const hist = $('.hist'), palco = $('.hist__palco'), cenas = $$('.cena'), tons = Object.fromEntries($$('.tons i').map((i) => [i.dataset.t, i])), nv = $$('.hn img');
  $$('.lida').forEach((p) => { const t = p.textContent; p.setAttribute('aria-label', t); p.setAttribute('role', 'text'); p.innerHTML = t.split(' ').map((w) => `<span aria-hidden="true">${w}</span>`).join(' '); });
  const pal = cenas.map((c) => [...c.querySelectorAll('.lida span')]), figs = cenas.map((c) => c.querySelector('.foto,.par')), gigas = cenas.map((c) => c.querySelector('.giga')), corpo = cenas.map((c) => c.querySelector('.cena__txt'));
  const filmes = cenas.map((c) => c.querySelector('video')), nums = $$('.gente [data-v]'), fala = (v) => (v % 1 ? v.toFixed(1).replace('.', ',') : String(v));
  function toca(v, sim) { if (!v) return; if (sim && v.paused) { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); } v.play().catch(() => {}); } else if (!sim && !v.paused) v.pause(); }
  const lim = (v) => Math.min(1, Math.max(0, v)), suave = (v) => v * v * (3 - 2 * v);
  const cv2 = $('.jato2'), PASSA = [.98, 3.98, 6.0, 8.0, 10.0, 12.98]; let J2, perto = false, u = -1, alt0 = 0;
  new IntersectionObserver(([e]) => {
    perto = e.isIntersecting; if (!perto) filmes.forEach((v) => toca(v, false)); if (!perto || J2) return;
    J2 = { ok: false }; try { J2 = window.criarJato(cv2, $$('.letra').map((p) => p.getAttribute('d')).join('')); } catch (x) { /* segue sem jato */ }
  }, { rootMargin: '30% 0px' }).observe(hist);
  addEventListener('resize', () => { if (J2 && J2.ok && palco.clientHeight !== alt0) { alt0 = palco.clientHeight; J2.tamanho(); u = -1; } });
  const N = cenas.length;
  function conta() {
    if (!perto || document.hidden) return;
    const r = hist.getBoundingClientRect(), alvo = lim(-r.top / (r.height - innerHeight)) * (N - 1), novoU = u < 0 ? alvo : u + (alvo - u) * .16, mexeu = Math.abs(novoU - u) > .0004; u = novoU;
    if (mexeu) {
      palco.style.setProperty('--entrada', lim(1 - u * 1.6));
      cenas.forEach((c, i) => {
        const t = u - i, a = Math.abs(t), vis = a < .62; c.style.visibility = vis ? 'visible' : 'hidden'; toca(filmes[i], vis); if (!vis) return;
        const k = suave(lim((.49 - a) / .2)), s = Math.sign(t) * (1 - k);
        corpo[i].style.opacity = k; corpo[i].style.transform = `translateY(${-s * 70}px)`;
        if (figs[i] && figs[i].classList.contains('fundo') && innerWidth < 900) { figs[i].style.opacity = suave(lim((.6 - a) / .3)); figs[i].style.transform = `scale(${1 + a * .12})`; } else if (figs[i]) { figs[i].style.opacity = k; figs[i].style.transform = `translate(${-s * 34}vw,${-t * 26}px) rotate(${t * -7}deg) scale(${.86 + k * .14})`; }
        if (gigas[i]) gigas[i].style.transform = `translateX(${-50 - t * 60}%)`;
        const q = i === 0 ? 1 : lim((t + .34) / .28) * pal[i].length; pal[i].forEach((w, n) => { w.style.opacity = i === 0 ? 1 : .22 + .78 * lim(q - n); });
      });
      const conta1 = suave(lim((u - N + 1.36) / .34)); nums.forEach((n) => { const v = +n.dataset.v * conta1; n.textContent = fala(conta1 === 1 ? +n.dataset.v : +n.dataset.v % 1 ? Math.floor(v * 10) / 10 : Math.floor(v)); });
      const i = Math.min(N - 2, Math.floor(u)), f = suave(lim((u - i - .25) / .5)), A = cenas[i].dataset.tom, B = cenas[i + 1].dataset.tom;
      Object.entries(tons).forEach(([k, e]) => { e.style.opacity = (A === k ? (B === k ? 1 : 1 - f) : 0) + (A !== k && B === k ? f : 0); });
      const H2 = palco.clientHeight, W2 = palco.clientWidth, noite = Math.max(+tons.noite.style.opacity, +tons.roxo.style.opacity, +tons.mar.style.opacity);
      const c0 = cenas[Math.round(u)].classList, so = 1 - (c0.contains('so') ? .72 * suave(lim((.5 - Math.abs(u - Math.round(u))) / .3)) : 0);
      nv.forEach((m, n) => { const v = .55 + n % 3 * .4, faz = (n * .37 + u * .19 * v) % 1; m.style.transform = `translate(${((n * 53) % 100 / 100 - .36) * W2}px,${(1.15 - faz * 1.7) * H2}px) scale(${.7 + n % 3 * .3})`; m.style.opacity = (.92 - noite * .74) * so; });
    }
    if (J2 && J2.ok) { // o jato vira a página entre uma cena e outra
      const g = PASSA.findIndex((v) => Math.abs(u - v + .5) < .34), o = J2.pose, pc = innerWidth >= 900;
      if (g < 0) { J2.rastroOn = false; o.x = 9; } else {
        const w = (u - PASSA[g] + .5) / .34, l = g % 2 ? -1 : 1; if (o.x > 5) J2.limpar(); J2.rastroOn = Math.abs(w) < .98;
        Object.assign(o, { x: w * 1.75 * l, y: -.12 + w * .3, z: 2, s: pc ? .62 : .36, yaw: (l > 0 ? 8 : 172) * rad, pitch: 7 * rad, roll: (l * 22 + w * 26) * rad, larg: .02 });
      }
      if (g >= 0 || J2.pts.length || mexeu) J2.quadro();
    }
  }
  G.ticker.add(conta);

  // ---------- parou na história? ela passa sozinha, cena por cena, e devolve o controle no primeiro toque ----------
  const ESPERA = 5000, RETOMA = 9000; let parado = performance.now(), espera = ESPERA, passo = null, onde = 0;
  const lendo = cenas.map((c) => Math.min(6500, 2300 + c.textContent.trim().split(/\s+/).length * 230));
  const mexe = () => { parado = performance.now(); if (passo) { passo.kill(); passo = null; espera = RETOMA; } else if (espera !== RETOMA) espera = ESPERA; };
  ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'keydown'].forEach((e) => addEventListener(e, mexe, { passive: true }));
  addEventListener('scroll', () => { if (!passo || Math.abs(scrollY - onde) > 4) mexe(); }, { passive: true });
  document.addEventListener('visibilitychange', mexe);
  setInterval(() => {
    if (passo || document.hidden || saindo || document.querySelector('dialog[open]') || performance.now() - parado < espera) return;
    const r = hist.getBoundingClientRect(), curso = r.height - innerHeight; if (r.top > 4 || r.bottom < innerHeight - 4) return;
    const agora = -r.top / curso * (N - 1), vai = Math.floor(agora + .3) + 1; if (vai > N - 1) return;
    const base = scrollY + r.top, o = { y: scrollY }; onde = o.y;
    passo = G.to(o, { y: base + curso * vai / (N - 1), duration: 2.4, ease: 'sine.inOut', onUpdate: () => { onde = Math.round(o.y); scrollTo(0, onde); }, onComplete: () => { setTimeout(() => { if (passo && !passo.isActive()) { passo = null; parado = performance.now(); espera = lendo[vai]; } }, 80); } });
  }, 250);
})();
