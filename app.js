(() => {
  const C = window.CARTA;
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

  document.title = C.titulo || 'Para você';
  $('#hint').textContent = C.envelopeDica || 'Clique para abrir';
  $('#envTo').textContent = C.para ? `Para ${C.para}` : '';
  if (C.solELua === false) { $('#sol').remove(); $('#lua').remove(); }

  const paper = $('#paper');
  const content = $('#content');
  const scrollDown = () => { paper.scrollTop = paper.scrollHeight; };

  const root = document.documentElement;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const mix = (a, b, k) => a + (b - a) * k;

  // ---------- Céu ----------
  const CEU_MUDA = C.ceuMuda !== false;
  const PARADAS = [
    { p: 0, topo: [58, 33, 96], meio: [180, 74, 106], base: [240, 154, 88], c1: [42, 18, 56], c2: [74, 30, 84] },
    { p: 0.45, topo: [40, 24, 92], meio: [100, 44, 120], base: [196, 92, 122], c1: [26, 12, 44], c2: [44, 20, 70] },
    { p: 1, topo: [10, 7, 24], meio: [21, 12, 48], base: [42, 26, 85], c1: [6, 4, 14], c2: [14, 9, 32] },
  ];
  let ceuAtual = CEU_MUDA ? 0 : 1;
  let ceuAlvo = ceuAtual;
  let digitados = 0;
  const ceuEl = $('#ceu');
  const solEl = $('#sol');
  const luaEl = $('#lua');
  const starsEl = $('#stars');

  function textoTotal() {
    let n = (C.para ? C.para.length + 7 : 0) + (C.assinatura || '').length;
    for (const b of C.blocos) {
      if (b.tipo !== 'taro') { n += (b.conteudo || '').length; continue; }
      n += (b.titulo || '').length + (b.intro || '').length + (b.fechamento || '').length;
      for (const c of b.cartas) {
        const ops = Array.isArray(c.opcoes) && c.opcoes.length ? c.opcoes : [c];
        n += ops.reduce((t, o) => t + (o.texto || '').length, 0) / ops.length;
      }
    }
    return Math.max(1, n);
  }
  const TOTAL_CHARS = textoTotal();

  function cor(chave, p) {
    const i = p < PARADAS[1].p ? 0 : 1;
    const a = PARADAS[i];
    const b = PARADAS[i + 1];
    const k = (p - a.p) / (b.p - a.p);
    return `rgb(${[0, 1, 2].map((j) => Math.round(mix(a[chave][j], b[chave][j], k))).join(',')})`;
  }

  const colinasEl = $('#colinas');
  let pPintado = -1;
  let tPintado = 0;
  function pintarCeu(p) {
    ceuEl.style.setProperty('--ceu1', cor('topo', p));
    ceuEl.style.setProperty('--ceu2', cor('meio', p));
    ceuEl.style.setProperty('--ceu3', cor('base', p));
    colinasEl.style.setProperty('--colina', cor('c1', p));
    colinasEl.style.setProperty('--colina2', cor('c2', p));
    starsEl.style.opacity = 0.1 + 0.9 * clamp01((p - 0.1) / 0.6);
    if (tulipasEl) tulipasEl.style.opacity = 1 - 0.45 * clamp01(p);
  }

  function aplicarCeu(p, t) {
    if (Math.abs(p - pPintado) > 0.002 && t - tPintado > 100) {
      pintarCeu(p);
      pPintado = p;
      tPintado = t;
    }

    const W = innerWidth;
    const H = innerHeight;
    if (solEl) {
      const q = CEU_MUDA ? p : 0;
      const x = CEU_MUDA ? 9 + 82 * q : 6;
      const y = CEU_MUDA ? 24 + 58 * Math.pow(q, 1.8) : 17;
      solEl.style.transform = `translate3d(${(x * W) / 100}px, ${(y * H) / 100 + Math.sin(t / 1400) * 5}px, 0)`;
      solEl.style.opacity = CEU_MUDA ? clamp01((0.96 - q) / 0.12) : 1;
    }
    if (luaEl) {
      const q = CEU_MUDA ? clamp01((p - 0.2) / 0.8) : 1;
      const x = CEU_MUDA ? 9 + 82 * q : 94;
      const y = CEU_MUDA ? 80 - 60 * (1 - Math.pow(1 - q, 2)) : 22;
      luaEl.style.transform = `translate3d(${(x * W) / 100}px, ${(y * H) / 100 + Math.sin(t / 1700 + 1) * 5}px, 0)`;
      luaEl.style.opacity = CEU_MUDA ? clamp01(q * 5) : 1;
    }
  }

  let tAnterior = 0;
  function loopCeu(t) {
    const dt = Math.min(200, t - (tAnterior || t));
    tAnterior = t;
    if (CEU_MUDA) {
      ceuAlvo = Math.max(ceuAlvo, clamp01(digitados / TOTAL_CHARS));
      ceuAtual += (ceuAlvo - ceuAtual) * (1 - Math.exp(-dt / 1500));
    }
    aplicarCeu(ceuAtual, t);
    requestAnimationFrame(loopCeu);
  }
  requestAnimationFrame(loopCeu);

  // ---------- Tulipas ----------
  const tulipasEl = $('#tulipas');
  function tulipaSVG(petala, sombra) {
    return `<svg viewBox="0 0 40 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 96 C19 78 21 62 20 44" stroke="#3f8a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M20 90 C6 84 4 66 9 54 C16 62 21 76 20 90Z" fill="#4aa055"/>
      <path d="M20 86 C34 80 37 64 32 52 C25 60 19 72 20 86Z" fill="#3f8a4a"/>
      <path d="M8 22 C7 36 13 46 20 46 C27 46 33 36 32 22 L26 28 L20 16 L14 28Z" fill="${sombra}"/>
      <path d="M12 24 C12 36 15 44 20 44 L20 16 L14 28Z" fill="${petala}"/>
      <path d="M28 24 C28 36 25 44 20 44 L20 16 L26 28Z" fill="${petala}" opacity=".88"/>
    </svg>`;
  }
  if (tulipasEl) {
    const cores = [['#e8527a', '#b8335a'], ['#f08a3c', '#c86420'], ['#f5d04a', '#d1a622'], ['#b36ae0', '#8643b8'], ['#ff7a9c', '#d94f78'], ['#e63946', '#b3202f']];
    const roxos = [['#b36ae0', '#8643b8'], ['#9b59d0', '#6f3a9e'], ['#c58cf0', '#9560c4']];
    const pontos = [[2, 2, 0], [6, 5, 1], [10.5, 1.5, 2], [15, 4, 3], [85, 3, 1], [90, 1.5, 0], [94, 5, 4], [98, 2, 2]];
    pontos.forEach(([x, b, c], i) => {
      const [p1, p2] = c === 3 ? cores[4] : c === 4 ? cores[2] : roxos[c];
      const t = mk('div', 'tulipa');
      const h = 62 + ((i * 37) % 40);
      t.style.cssText = `left:${x}%;bottom:${b}%;height:${h}px;width:${h * 0.4}px;--d:${-((i * 0.9) % 4.5)}s`;
      t.innerHTML = tulipaSVG(p1, p2);
      tulipasEl.appendChild(t);
    });
  }

  // ---------- Cursor ----------
  const cursorEl = $('#cursor');
  const rastro = [];
  if (C.cursorEstrela !== false && matchMedia('(pointer: fine)').matches) {
    root.classList.add('cursor-estrela');
    let mx = -100;
    let my = -100;
    let sujo = false;
    document.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      sujo = true;
      rastro.push({ x: mx, y: my, t: performance.now() });
      if (rastro.length > 24) rastro.shift();
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const alvo = e.target.closest ? e.target : null;
      cursorEl.classList.toggle('alvo', !!(alvo && alvo.closest('button, .fan-card, .tcard:not(.flipped), #emblem img')));
      cursorEl.classList.toggle('roxo', !!(C.easterEgg !== false && alvo && alvo.closest('#emblem img')));
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => cursorEl.classList.remove('on'));
    document.documentElement.addEventListener('mouseenter', () => { if (mx > 0) cursorEl.classList.add('on'); });
    const seguir = () => {
      if (sujo) {
        cursorEl.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        cursorEl.classList.add('on');
        sujo = false;
      }
      requestAnimationFrame(seguir);
    };
    seguir();
  } else {
    cursorEl.remove();
  }

  // ---------- Fundo de estrelas ----------
  const canvas = $('#stars');
  const ctx = canvas.getContext('2d');
  let stars = [];

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const n = Math.round((innerWidth * innerHeight) / 6000);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.3 + 0.2,
      p: Math.random() * Math.PI * 2,
      s: 0.01 + Math.random() * 0.02,
    }));
  }
  addEventListener('resize', resize);
  resize();

  let ultimoStars = 0;
  function drawStars(agora) {
    if (agora - ultimoStars < 33) { requestAnimationFrame(drawStars); return; }
    ultimoStars = agora;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.p += s.s;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(s.p));
      ctx.fillStyle = `rgba(255,240,210,${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(drawStars);
  }
  requestAnimationFrame(drawStars);

  // ---------- Estrelas cadentes ----------
  const fx = $('#fx');
  const fctx = fx.getContext('2d');
  const cadentesOn = C.estrelasCadentes !== false;
  let cadentes = [];
  let proxima = performance.now() + 2500;

  function ajustarFx() {
    fx.width = innerWidth;
    fx.height = innerHeight;
  }
  addEventListener('resize', ajustarFx);
  ajustarFx();

  function novaCadente() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const ang = (Math.PI / 180) * (24 + Math.random() * 22);
    const v = 9 + Math.random() * 5;
    cadentes.push({
      x: dir > 0 ? Math.random() * fx.width * 0.7 : fx.width * (0.3 + Math.random() * 0.7),
      y: -10 + Math.random() * fx.height * 0.3,
      vx: Math.cos(ang) * v * dir,
      vy: Math.sin(ang) * v,
      len: 110 + Math.random() * 90,
      vida: 0,
    });
  }

  let fxSujo = false;
  function desenharFx() {
    if (!fxSujo && !rastro.length && !cadentes.length && !(cadentesOn && ceuAtual > 0.3)) { requestAnimationFrame(desenharFx); return; }
    fctx.clearRect(0, 0, fx.width, fx.height);
    fxSujo = rastro.length > 0 || cadentes.length > 0;
    if (cadentesOn && ceuAtual > 0.3) {
      const agora = performance.now();
      if (agora > proxima) {
        novaCadente();
        if (Math.random() < 0.25) setTimeout(novaCadente, 350);
        proxima = agora + 4500 + Math.random() * 7000;
      }
      cadentes = cadentes.filter((e) => e.x > -250 && e.x < fx.width + 250 && e.y < fx.height + 250);
      for (const e of cadentes) {
        e.x += e.vx; e.y += e.vy; e.vida++;
        const m = Math.hypot(e.vx, e.vy);
        const tx = e.x - (e.vx / m) * e.len;
        const ty = e.y - (e.vy / m) * e.len;
        const fade = Math.min(1, e.vida / 12);
        const g = fctx.createLinearGradient(e.x, e.y, tx, ty);
        g.addColorStop(0, `rgba(255,244,200,${0.95 * fade})`);
        g.addColorStop(1, 'rgba(255,220,140,0)');
        fctx.lineCap = 'round';
        fctx.strokeStyle = g;
        fctx.lineWidth = 2.2;
        fctx.beginPath(); fctx.moveTo(e.x, e.y); fctx.lineTo(tx, ty); fctx.stroke();
        fctx.shadowColor = 'rgba(255,230,150,.95)';
        fctx.shadowBlur = 14;
        fctx.fillStyle = `rgba(255,250,225,${fade})`;
        fctx.beginPath(); fctx.arc(e.x, e.y, 2.4, 0, Math.PI * 2); fctx.fill();
        fctx.shadowBlur = 0;
      }
    }
    const agoraR = performance.now();
    while (rastro.length && agoraR - rastro[0].t > 480) rastro.shift();
    fctx.globalCompositeOperation = 'lighter';
    for (const pt of rastro) {
      const k = 1 - (agoraR - pt.t) / 480;
      const r = 3 + 9 * k;
      const g = fctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
      g.addColorStop(0, `rgba(255,236,170,${0.55 * k})`);
      g.addColorStop(1, 'rgba(255,200,110,0)');
      fctx.fillStyle = g;
      fctx.beginPath(); fctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); fctx.fill();
    }
    fctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(desenharFx);
  }
  desenharFx();

  // ---------- Música ----------
  const muteBtn = $('#mute');
  const infoBox = $('#musicInfo');
  const titleEl = $('#musicTitle');
  const VOLUME = Math.min(1, Math.max(0, typeof C.volumeMusica === 'number' ? C.volumeMusica : 0.6));
  let muted = false;
  let audio = null;
  let synth = null;
  let fadeTimer = null;

  function createSynth() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1400;
    lp.connect(master);

    const chords = [
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [261.63, 329.63, 392],
      [196, 246.94, 293.66],
    ];
    const note = (f, t, dur, vol, type) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(1.2, dur * 0.3));
      g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(lp);
      o.start(t); o.stop(t + dur + 0.1);
    };
    let i = 0;
    const bar = () => {
      const t = ac.currentTime + 0.05;
      const ch = chords[i % chords.length];
      ch.forEach((f) => note(f, t, 5.5, 0.05, 'triangle'));
      note(ch[0] / 2, t, 5.5, 0.06, 'sine');
      [0, 1, 2, 1, 2, 1, 2, 1].forEach((k, j) => note(ch[k] * 2, t + j * 0.5, 1.4, 0.035, 'sine'));
      i++;
    };
    bar();
    const timer = setInterval(bar, 4000);
    return {
      start() {
        ac.resume();
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(0, ac.currentTime);
        master.gain.linearRampToValueAtTime(VOLUME, ac.currentTime + 3);
      },
      pause() { clearInterval(timer); ac.suspend(); },
      resume() {
        ac.resume();
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(VOLUME, ac.currentTime);
      },
      timer,
    };
  }

  let audioPre = null;
  let ganho = null;
  if (C.musica) {
    addEventListener('pointerdown', () => {
      try {
        audioPre = new Audio(C.musica);
        audioPre.loop = true;
        let grafo = false;
        if (!window.cartaAPI) {
          try {
            const AC = window.AudioContext || window.webkitAudioContext;
            const ctx = new AC();
            ctx.resume();
            const g = ctx.createGain();
            g.gain.value = 0;
            ctx.createMediaElementSource(audioPre).connect(g);
            g.connect(ctx.destination);
            ganho = g;
            grafo = true;
          } catch (_) { /* usa o volume do próprio elemento */ }
        }
        audioPre.muted = !grafo;
        audioPre.play().then(() => { audioPre.pause(); audioPre.currentTime = 0; }).catch(() => {});
      } catch (_) { audioPre = null; }
    }, { once: true, capture: true });
  }

  function ajustarVolume(v) {
    if (ganho) ganho.gain.value = v;
    else if (audio) audio.volume = v;
  }

  async function nomeDaMusica() {
    try {
      let info = null;
      if (window.cartaAPI) info = await window.cartaAPI.infoMusica(C.musica);
      else if (window.infoMusicaWeb) info = await window.infoMusicaWeb(C.musica);
      if (info && info.titulo) return info.artista ? `${info.artista} — ${info.titulo}` : info.titulo;
    } catch (_) { /* usa o nome do arquivo */ }
    const arq = decodeURIComponent(String(C.musica).split('/').pop() || '');
    return arq.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim() || 'Música';
  }

  function mostrarMusica(nome) {
    titleEl.textContent = nome;
    titleEl.classList.remove('marquee');
    infoBox.hidden = false;
    requestAnimationFrame(() => {
      const wrap = titleEl.parentElement;
      const extra = titleEl.scrollWidth - wrap.clientWidth;
      if (extra > 4) {
        titleEl.style.setProperty('--shift', `-${extra + 6}px`);
        titleEl.classList.add('marquee');
      }
    });
  }

  function fadeIn() {
    clearInterval(fadeTimer);
    let v = 0;
    fadeTimer = setInterval(() => {
      v = Math.min(VOLUME, v + VOLUME / 20);
      ajustarVolume(v);
      if (v >= VOLUME) clearInterval(fadeTimer);
    }, 120);
  }

  function aplicarMudo() {
    clearInterval(fadeTimer);
    if (audio) {
      if (muted) audio.pause();
      else { ajustarVolume(VOLUME); audio.play().catch(() => {}); }
    }
    if (synth) {
      if (muted) synth.pause();
      else synth.resume();
    }
    muteBtn.classList.toggle('off', muted);
    infoBox.classList.toggle('off', muted);
  }

  async function startMusic() {
    let nome = '';
    try {
      if (!C.musica) throw new Error('sem musica');
      const a = audioPre || new Audio(C.musica);
      a.loop = true;
      a.muted = false;
      if (ganho) ganho.gain.value = 0;
      else a.volume = 0;
      await a.play();
      audio = a;
      fadeIn();
      nome = await nomeDaMusica();
    } catch (e) {
      if (!audio) {
        try {
          synth = createSynth();
          synth.start();
          nome = 'Melodia da carta';
        } catch (_) { /* sem áudio */ }
      }
    }
    if (nome) mostrarMusica(nome);
    if (muted) aplicarMudo();
  }

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    muted = !muted;
    aplicarMudo();
  });

  // ---------- Digitação ----------
  let skip = false;
  paper.addEventListener('click', (e) => { if (!e.target.closest('button')) skip = true; });
  addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !(e.target.closest && e.target.closest('button'))) skip = true;
  });

  function marcar(text) {
    const lista = [...new Set([C.para, ...(C.destaques || [])].filter(Boolean))].sort((x, y) => y.length - x.length);
    if (!lista.length) return text;
    const re = new RegExp(lista.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    return text.replace(re, (m) => `*${m}*`);
  }

  function segmentos(text) {
    const out = [];
    let hl = false;
    for (const ch of text) {
      if (ch === '*') { hl = !hl; continue; }
      out.push({ ch, hl });
    }
    return out;
  }

  function letra(ch) {
    const l = document.createElement('span');
    l.className = 'ink';
    l.textContent = ch;
    return l;
  }

  function colocar(el, seg) {
    if (seg.hl) {
      let box = el.lastElementChild;
      if (!el._hlAberto || !box || !box.classList.contains('hl')) {
        box = document.createElement('span');
        box.className = 'hl';
        el.appendChild(box);
      }
      el._hlAberto = true;
      box.appendChild(letra(seg.ch));
    } else {
      el._hlAberto = false;
      el.appendChild(letra(seg.ch));
    }
  }

  async function typeInto(el, text) {
    skip = false;
    el.textContent = '';
    el.classList.add('typing');
    const base = C.velocidadeDigitacao || 55;
    const segs = segmentos(marcar(text));
    for (let i = 0; i < segs.length; i++) {
      if (skip) { for (let j = i; j < segs.length; j++) colocar(el, segs[j]); digitados += segs.length - i; break; }
      const { ch } = segs[i];
      colocar(el, segs[i]);
      digitados++;
      scrollDown();
      let d = base * (0.6 + Math.random() * 0.8);
      if ('.!?…'.includes(ch)) d += base * 8;
      else if (',;:'.includes(ch)) d += base * 3;
      else if (ch === '\n') d += base * 5;
      await sleep(d);
    }
    el.classList.remove('typing');
    scrollDown();
  }

  const pausa = () => sleep(C.pausaEntreBlocos ?? 700);

  // ---------- Tarô ----------
  function montarArte(c) {
    const im = new Image();
    im.className = 'art';
    im.src = c.imagem || '';
    im.alt = c.nome || '';
    im.draggable = false;
    return im;
  }

  function esperarBotao(texto) {
    return new Promise((resolve) => {
      const wrap = mk('div', 'next');
      const btn = mk('button');
      btn.textContent = texto;
      wrap.appendChild(btn);
      content.appendChild(wrap);
      scrollDown();
      btn.addEventListener('click', () => {
        btn.disabled = true;
        wrap.classList.add('gone');
        setTimeout(() => wrap.remove(), 500);
        resolve();
      });
    });
  }

  async function tarot(b) {
    const interativa = C.tiragemInterativa !== false;
    const box = mk('div', 'tarot' + (interativa ? ' interativo' : ''));
    content.appendChild(box);

    if (b.titulo) {
      const h = mk('h2', 'tarot-title script');
      box.appendChild(h);
      await typeInto(h, b.titulo);
    }
    if (b.intro) {
      const p = mk('p', 'tarot-intro');
      box.appendChild(p);
      await typeInto(p, b.intro);
    }

    const row = mk('div', 'cards');
    const hint = mk('p', 'tarot-hint');
    const readings = mk('div', 'readings');
    box.append(row, hint, readings);

    const total = b.cartas.length;
    let flipped = 0;
    let terminou;
    const fim = new Promise((r) => { terminou = r; });

    const sortear = (pos) => {
      if (!Array.isArray(pos.opcoes) || !pos.opcoes.length) return pos;
      const o = pos.opcoes[Math.floor(Math.random() * pos.opcoes.length)];
      return { posicao: pos.posicao, ...o };
    };

    function criarCarta(c) {
      const btn = mk('button', 'tcard');
      const inner = mk('div', 'tcard-inner');
      const back = mk('div', 'face back');
      back.innerHTML = window.ARCANOS_VERSO || '✦';
      const front = mk('div', 'face front');
      front.append(montarArte(c));
      inner.append(back, front);
      btn.appendChild(inner);
      return btn;
    }

    async function revelar(c, btn) {
      btn.classList.add('flipped');
      hint.hidden = true;
      await sleep(800);

      const r = mk('div', 'reading');
      const t = mk('strong');
      t.textContent = [c.posicao, c.nome].filter(Boolean).join(' — ');
      const p = mk('p');
      r.append(t, p);
      readings.appendChild(r);
      await typeInto(p, c.texto || '');

      flipped++;
      if (flipped === total) {
        if (b.fechamento) {
          const f = mk('p', 'tarot-end');
          box.appendChild(f);
          await typeInto(f, b.fechamento);
        }
        await mostrarSelo(box);
        await pausa();
        terminou();
      }
    }

    hint.textContent = 'Embaralhando…';
    scrollDown();

    if (interativa) {
      const N = 7;
      const meio = (N - 1) / 2;
      const fan = mk('div', 'fan');
      const mesa = mk('div', 'slots');
      row.classList.add('interativo');
      row.append(fan, mesa);

      const leque = Array.from({ length: N }, (_, i) => {
        const f = mk('button', 'fan-card');
        f.innerHTML = window.ARCANOS_VERSO || '';
        f.style.setProperty('--i', i);
        f.style.setProperty('--d', Math.pow(i - meio, 2));
        fan.appendChild(f);
        return f;
      });
      const destinos = leque.map(() => b.cartas.map(sortear));
      const lugares = b.cartas.map((pos) => {
        const s = mk('div', 'card-slot dealt');
        const hole = mk('div', 'hole');
        const l = mk('span', 'pos');
        l.textContent = pos.posicao || '';
        s.append(hole, l);
        mesa.appendChild(s);
        return hole;
      });

      fan.classList.add('travado', 'shuffling');
      await sleep(2300);
      fan.classList.remove('shuffling');
      fan.classList.add('aberto');
      await sleep(900);

      const dicaBase = b.dicaEscolha || `Escolha ${total} cartas do leque`;
      hint.textContent = dicaBase;
      fan.classList.remove('travado');
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });

      let escolhidas = 0;
      let ocupado = false;
      leque.forEach((f, i) => {
        f.addEventListener('click', async () => {
          if (ocupado || f.classList.contains('usada') || escolhidas >= total) return;
          ocupado = true;
          const k = escolhidas++;
          const c = destinos[i][k];
          fan.classList.add('travado');
          hint.hidden = true;

          const de = f.getBoundingClientRect();
          f.classList.add('usada');
          const btn = criarCarta(c);
          btn.style.opacity = 1;
          lugares[k].appendChild(btn);
          const para = btn.getBoundingClientRect();
          const dx = de.left + de.width / 2 - (para.left + para.width / 2);
          const dy = de.top + de.height / 2 - (para.top + para.height / 2);
          await btn.animate(
            [{ transform: `translate(${dx}px, ${dy}px) rotate(${(i - meio) * 5.5}deg)` }, { transform: 'none' }],
            { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' }
          ).finished;

          await revelar(c, btn);
          if (escolhidas < total) {
            const falta = total - escolhidas;
            hint.textContent = `Escolha mais ${falta} ${falta > 1 ? 'cartas' : 'carta'}`;
            hint.hidden = false;
            fan.classList.remove('travado');
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            fan.classList.add('fechado');
          }
          ocupado = false;
        });
      });

      await fim;
      return;
    }

    const deck = mk('div', 'deck');
    for (let k = 0; k < 7; k++) {
      const d = mk('div', 'deck-card');
      d.style.setProperty('--k', k);
      d.innerHTML = window.ARCANOS_VERSO || '';
      deck.appendChild(d);
    }
    row.appendChild(deck);

    let ocupado = false;
    let pronto = false;
    const botoes = [];
    const slots = [];
    b.cartas.map(sortear).forEach((c) => {
      const slot = mk('div', 'card-slot');
      const btn = criarCarta(c);
      const pos = mk('span', 'pos');
      pos.textContent = c.posicao || '';
      slot.append(btn, pos);
      row.appendChild(slot);
      botoes.push(btn);
      slots.push(slot);
      btn.addEventListener('click', async () => {
        if (!pronto || ocupado || btn.classList.contains('flipped')) return;
        ocupado = true;
        await revelar(c, btn);
        ocupado = false;
      });
    });

    deck.classList.add('shuffling');
    await sleep(2300);
    deck.classList.remove('shuffling');

    const dr = deck.getBoundingClientRect();
    botoes.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--dx', `${dr.left + dr.width / 2 - (r.left + r.width / 2)}px`);
      t.style.setProperty('--dy', `${dr.top + dr.height / 2 - (r.top + r.height / 2)}px`);
      t.style.setProperty('--r0', `${(i - 1) * 3}deg`);
      t.style.setProperty('--r1', `${(1 - i) * 5}deg`);
    });
    const pilha = [...deck.children];
    for (let i = 0; i < botoes.length; i++) {
      botoes[i].classList.add('dealt');
      const topo = pilha[pilha.length - 1 - i];
      if (topo) topo.classList.add('gone');
      await sleep(600);
    }
    await sleep(500);
    deck.classList.add('fade');
    slots.forEach((sl) => sl.classList.add('dealt'));
    hint.textContent = b.dica || 'Toque nas cartas para virá-las';
    pronto = true;
    scrollDown();

    await fim;
  }

  // ---------- Selo do veredito ----------
  async function mostrarSelo(box) {
    const txt = C.seloVeredito === undefined ? 'Aprovado pelos astros' : C.seloVeredito;
    if (!txt) return;
    box.classList.add('com-selo');
    const selo = mk('div', 'selo');
    const estrela = () => { const e = mk('span', 'selo-estrela'); e.textContent = '✦'; return e; };
    const t = mk('span');
    t.textContent = txt;
    selo.append(estrela(), t, estrela());
    box.appendChild(selo);
    scrollDown();
    await sleep(600);
    selo.classList.add('bate');
    await sleep(270);
    somCarimbo();
    const folha = $('.sheet');
    folha.classList.remove('treme');
    void folha.offsetWidth;
    folha.classList.add('treme');
    await sleep(900);
  }

  // ---------- Fluxo da carta ----------
  function hearts() {
    const sym = ['♥', '✦', '♡'];
    for (let i = 0; i < 28; i++) {
      const s = mk('span', 'heart');
      s.textContent = sym[Math.floor(Math.random() * sym.length)];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDelay = Math.random() * 2.5 + 's';
      s.style.fontSize = 12 + Math.random() * 22 + 'px';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 9500);
    }
  }

  function mostrarEmblema() {
    return new Promise((resolve) => {
      const box = $('#emblem');
      if (!C.emblema) return resolve();
      const im = new Image();
      im.alt = '';
      im.draggable = false;
      im.style.height = (C.emblemaTamanho || 64) + 'px';
      im.onload = () => {
        box.appendChild(im);
        box.hidden = false;
        requestAnimationFrame(() => box.classList.add('show'));
        scrollDown();
        setTimeout(resolve, 600);
      };
      im.onerror = () => resolve();
      im.src = C.emblema;
    });
  }

  function mostrarCarimbo() {
    let txt = C.data;
    if (txt === 'auto') {
      txt = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      txt = txt.charAt(0).toUpperCase() + txt.slice(1);
    }
    if (!txt) return;
    const st = $('#stamp');
    st.textContent = txt;
    st.hidden = false;
    st.classList.add('in');
  }

  async function run() {
    startMusic();
    mostrarCarimbo();
    if (C.para) {
      await typeInto($('#greeting'), `Para ${C.para},`);
      await sleep(600);
    }
    for (const b of C.blocos) {
      if (b.tipo === 'taro') {
        await esperarBotao(C.botaoProximo || 'Próximo');
        await tarot(b);
      } else {
        const p = mk('p');
        content.appendChild(p);
        await typeInto(p, b.conteudo || '');
        await pausa();
      }
    }
    if (C.assinatura) await typeInto($('#signature'), C.assinatura);
    await mostrarEmblema();
    ceuAlvo = 1;
    hearts();
    $('#end').hidden = false;
    scrollDown();
  }

  // ---------- Sons do envelope ----------
  const SOM_ON = C.somAbrir !== false;
  const VOL_SOM = Math.min(1, Math.max(0, typeof C.volumeSom === 'number' ? C.volumeSom : 0.5));
  let sfx = null;
  const ctxSom = () => {
    if (!sfx) sfx = new (window.AudioContext || window.webkitAudioContext)();
    sfx.resume();
    return sfx;
  };
  function ruido(ac, t, dur, vol, tipo, f0, f1, q) {
    const n = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const fl = ac.createBiquadFilter();
    fl.type = tipo; fl.Q.value = q || 1;
    fl.frequency.setValueAtTime(f0, t);
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * VOL_SOM, t + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(ac.destination);
    src.start(t); src.stop(t + dur);
  }
  function tom(ac, t, f0, f1, dur, vol) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * VOL_SOM, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const tocarSom = (fn) => { if (!SOM_ON || muted) return; try { fn(ctxSom()); } catch (_) { /* sem som */ } };
  const somLacre = () => tocarSom((ac) => {
    const t = ac.currentTime + 0.02;
    ruido(ac, t, 0.08, 0.9, 'highpass', 2500);
    ruido(ac, t + 0.05, 0.06, 0.5, 'bandpass', 4200, null, 2);
    ruido(ac, t + 0.11, 0.05, 0.35, 'bandpass', 3000, null, 2);
    tom(ac, t, 190, 60, 0.14, 0.7);
  });
  const somFita = () => tocarSom((ac) => {
    ruido(ac, ac.currentTime + 0.02, 0.6, 0.35, 'bandpass', 500, 3400, 1.4);
  });
  const somPapel = () => tocarSom((ac) => {
    const t = ac.currentTime + 0.02;
    for (let k = 0; k < 8; k++) ruido(ac, t + k * 0.11 + Math.random() * 0.05, 0.07, 0.22, 'bandpass', 2600 + Math.random() * 1600, null, 0.8);
    tom(ac, t + 0.9, 988, 988, 1.8, 0.14);
    tom(ac, t + 0.92, 1480, 1480, 1.4, 0.08);
  });

  const somCarimbo = () => tocarSom((ac) => {
    const t = ac.currentTime + 0.01;
    tom(ac, t, 150, 38, 0.3, 1);
    ruido(ac, t, 0.12, 0.7, 'lowpass', 900, 200, 0.7);
    ruido(ac, t + 0.01, 0.05, 0.3, 'highpass', 3000);
  });

  const somFogo = () => tocarSom((ac) => {
    const t = ac.currentTime + 0.01;
    ruido(ac, t, 0.55, 0.35, 'lowpass', 1400, 120, 0.8);
    ruido(ac, t + 0.03, 0.3, 0.14, 'highpass', 2600);
    tom(ac, t, 95, 35, 0.3, 0.3);
  });

  // ---------- Lacre de cera ----------
  function lacreSVG() {
    const pts = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const r = 36 + 2.2 * Math.sin(a * 5 + 1) + 1.6 * Math.sin(a * 9 + 2) + 9 * Math.exp(-Math.pow(a - 1.75, 2) / 0.04);
      pts.push((50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1));
    }
    const heart = 'M50 66 C35 54 32 44 38 40 C43 36 48 38 50 43 C52 38 57 36 62 40 C68 44 65 54 50 66Z';
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="gLacre" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ee6a7a"/><stop offset=".55" stop-color="#b3203a"/><stop offset="1" stop-color="#7a1027"/></radialGradient></defs>
      <path d="M${pts.join(' L')}Z" fill="url(#gLacre)" stroke="#6a0d20" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="29" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.6"/>
      <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(70,0,15,.45)" stroke-width="1.2"/>
      <path d="${heart}" fill="#6a0d20" transform="translate(1 1.4)"/>
      <path d="${heart}" fill="#f6b9ae" opacity=".9"/>
      <ellipse cx="36" cy="30" rx="13" ry="6.5" fill="#fff" opacity=".2" transform="rotate(-32 36 30)"/>
    </svg>`;
  }
  $('#seal').innerHTML = lacreSVG();

  function estilhacos() {
    const env = $('#envelope');
    for (let i = 0; i < 12; i++) {
      const e = mk('span', 'shard');
      const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 40 + Math.random() * 60;
      e.style.setProperty('--sx', Math.cos(ang) * dist + 'px');
      e.style.setProperty('--sy', Math.sin(ang) * dist + 14 + 'px');
      e.style.setProperty('--sr', Math.random() * 360 + 'deg');
      e.style.width = e.style.height = 4 + Math.random() * 5 + 'px';
      env.appendChild(e);
      setTimeout(() => e.remove(), 1000);
    }
  }

  // ---------- Envelope ----------
  const canvas3d = $('#env3d');
  let env3d = null;
  if (C.envelope3D !== false) {
    try { env3d = window.criarEnvelope3D ? window.criarEnvelope3D(canvas3d, C) : null; } catch (_) { env3d = null; }
  }
  if (env3d) {
    root.classList.add('tres-d');
    if (C.abertura !== false) env3d.ativar(false);
  }
  else canvas3d.remove();

  const norm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  let liberado = false;
  let pedindo = false;
  function pedirSenha() {
    return new Promise((resolve) => {
      const box = $('#senha');
      const form = $('#senha form');
      const campo = $('#senhaCampo');
      const erro = $('#senhaErro');
      $('#senhaTitulo').textContent = C.senhaTitulo || 'Qual é a senha?';
      $('#senhaDica').textContent = C.senhaDica || '';
      campo.value = '';
      erro.textContent = '';
      box.hidden = false;
      campo.focus();
      const fechar = (ok) => {
        box.hidden = true;
        form.onsubmit = null;
        box.onclick = null;
        campo.onkeydown = null;
        resolve(ok);
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        if (norm(campo.value) === norm(C.senha)) { fechar(true); return; }
        erro.textContent = 'Senha incorreta';
        form.classList.remove('erro');
        void form.offsetWidth;
        form.classList.add('erro');
        campo.select();
      };
      box.onclick = (e) => { if (e.target === box) fechar(false); };
      campo.onkeydown = (e) => { if (e.key === 'Escape') fechar(false); };
    });
  }

  let opened = false;
  async function openEnvelope() {
    if (opened || pedindo || root.classList.contains('espera')) return;
    if (C.senha && !liberado) {
      pedindo = true;
      const ok = await pedirSenha();
      pedindo = false;
      if (!ok) return;
      liberado = true;
    }
    opened = true;
    $('#hint').classList.add('gone');

    if (env3d) {
      await env3d.abrir({
        som: { lacre: somLacre, fita: somFita, papel: somPapel },
        aoMostrarCarta() {
          $('#envelopeScene').hidden = true;
          $('#paperScene').hidden = false;
        },
      });
      await sleep(500);
      run();
      return;
    }

    somLacre();
    $('#seal').classList.add('gone');
    estilhacos();
    await sleep(550);
    $('#envelope').classList.add('untied');
    somFita();
    await sleep(800);
    $('#flap').classList.add('open');
    await sleep(400);
    $('#flap').classList.add('behind');
    await sleep(500);
    $('#envelope').classList.add('rise');
    somPapel();
    await sleep(1600);
    $('#envelopeScene').classList.add('leave');
    await sleep(700);
    $('#envelopeScene').hidden = true;
    $('#paperScene').hidden = false;
    await sleep(1000);
    run();
  }
  $('#envelope').addEventListener('click', openEnvelope);

  // ---------- Abertura ----------
  async function abertura() {
    const el = $('#abertura');
    if (C.abertura === false) {
      el.remove();
      root.classList.remove('espera');
      return;
    }
    const linha = (cls, prefixo, nome) => {
      const l = mk('div', `ab-linha script ${cls}`);
      l.append(`${prefixo} `);
      const b = mk('b');
      b.textContent = nome;
      l.appendChild(b);
      el.appendChild(l);
    };
    if (C.de) linha('l1', 'de', C.de);
    if (C.para) linha('l2', 'para', C.para);

    let pular = false;
    el.addEventListener('click', () => { pular = true; });
    const esperar = async (ms) => {
      const t0 = performance.now();
      while (!pular && performance.now() - t0 < ms) await sleep(50);
    };
    await sleep(600);
    el.classList.add('show');
    await esperar(5600);
    el.classList.add('sai');
    root.classList.remove('espera');
    if (env3d) env3d.ativar(true);
    await sleep(pular ? 700 : 1800);
    el.remove();
  }
  abertura();

  // ---------- Fogos ----------
  const fogosCanvas = $('#fogos');
  let fogos = null;
  let emFogos = false;
  let sumir = null;

  async function iniciarFogos() {
    if (emFogos || !window.Fogos) return;
    emFogos = true;
    ceuAlvo = 1;
    sumir = $('#paperScene').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' });
    await sumir.finished;
    $('#paperScene').hidden = true;
    fogosCanvas.hidden = false;
    if (!fogos) fogos = window.Fogos.criar(fogosCanvas, { som: somFogo });
    const textos = (C.fogosTextos || ['Feliz Natal {para}', 'Feliz Ano Novo também']).map((t) => t.replace('{para}', C.para || ''));
    fogos.roteiro(textos, () => { $('#voltar').hidden = false; });
  }

  if (C.easterEgg !== false) {
    $('#emblem').addEventListener('click', (e) => {
      if (e.target.closest('img')) iniciarFogos();
    });
  }

  $('#voltar').addEventListener('click', () => {
    if (fogos) fogos.parar();
    $('#voltar').hidden = true;
    $('#paperScene').hidden = false;
    if (sumir) sumir.cancel();
    setTimeout(() => { if (!emFogos) fogosCanvas.hidden = true; }, 2500);
    emFogos = false;
  });

  $('#replay').addEventListener('click', () => location.reload());
})();
