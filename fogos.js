(() => {
  const CORES = [[255, 214, 120], [255, 122, 156], [190, 140, 255], [255, 255, 255], [120, 220, 255], [255, 160, 80]];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const aleat = (a, b) => a + Math.random() * (b - a);

  function criar(canvas, opcoes) {
    const ctx = canvas.getContext('2d');
    let W = 0;
    let H = 0;
    let particulas = [];
    let foguetes = [];
    let ativo = false;
    let rodando = false;
    let ultimo = 0;
    let proxAmbiente = 0;
    let ultimoSom = 0;
    let sessao = 0;
    let formaAtiva = false;

    function ajustar() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', ajustar);
    ajustar();

    const corAleatoria = () => CORES[Math.floor(Math.random() * CORES.length)];

    // ---------- Formas ----------
    function pontosTexto(texto) {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = 300;
      const x = c.getContext('2d');
      const fonte = (s) => `bold ${s}px Georgia, 'Palatino Linotype', serif`;
      const palavras = texto.split(' ');
      let linhas = [texto];
      if (W < 600 && palavras.length > 1) {
        let melhor = 1;
        for (let i = 1; i < palavras.length; i++) {
          const dif = (n) => Math.abs(palavras.slice(0, n).join(' ').length - palavras.slice(n).join(' ').length);
          if (dif(i) < dif(melhor)) melhor = i;
        }
        linhas = [palavras.slice(0, melhor).join(' '), palavras.slice(melhor).join(' ')];
      }
      let tam = 120;
      x.font = fonte(tam);
      const maior = Math.max(...linhas.map((l) => x.measureText(l).width));
      tam = Math.min(150, (tam * W * 0.9) / maior, 270 / (linhas.length * 1.15));
      x.font = fonte(tam);
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = '#fff';
      linhas.forEach((l, i) => x.fillText(l, W / 2, 150 + (i - (linhas.length - 1) / 2) * tam * 1.15));
      const dados = x.getImageData(0, 0, W, 300).data;
      const passo = Math.max(W < 600 ? 3 : 2, Math.round(tam / (W < 600 ? 30 : 40)));
      let pts = [];
      for (let y = 0; y < 300; y += passo) {
        for (let xx = 0; xx < W; xx += passo) {
          if (dados[(y * W + xx) * 4 + 3] > 140) pts.push({ x: xx, y: y - 150 + H * 0.4 });
        }
      }
      if (pts.length > 2200) {
        const p = 2200 / pts.length;
        pts = pts.filter(() => Math.random() < p);
      }
      return pts;
    }

    function pontosRosto() {
      const cx = W / 2;
      const cy = H * 0.44;
      const R = Math.min(W, H) * 0.27;
      const pts = [];
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        pts.push({ x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) });
      }
      [-1, 1].forEach((lado) => {
        [0.14, 0.115].forEach((raio) => {
          for (let i = 0; i <= 26; i++) {
            const ang = Math.PI * (1.05 + (0.9 * i) / 26);
            pts.push({ x: cx + lado * R * 0.36 + R * raio * Math.cos(ang), y: cy - R * 0.2 + R * raio * Math.sin(ang) });
          }
        });
      });
      [0.58, 0.52].forEach((raio) => {
        for (let i = 0; i <= 56; i++) {
          const a = Math.PI * (0.15 + (0.7 * i) / 56);
          pts.push({ x: cx + R * raio * Math.cos(a), y: cy + R * 0.1 + R * raio * Math.sin(a) });
        }
      });
      return pts;
    }

    // ---------- Fogos ----------
    function som() {
      const agora = performance.now();
      if (opcoes && opcoes.som && agora - ultimoSom > 150) {
        ultimoSom = agora;
        opcoes.som();
      }
    }

    function faisca(x, y, c) {
      particulas.push({ tipo: 'faisca', x, y, vx: aleat(-0.4, 0.4), vy: aleat(0, 0.8), c, vida: 380, idade: 0 });
    }

    function explodir(x, y, c, grupo) {
      som();
      const n = grupo ? 18 : formaAtiva ? 40 : 70;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = aleat(1.5, 6.5);
        particulas.push({ tipo: 'livre', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, vida: aleat(900, 1600), idade: 0 });
      }
      if (!grupo) return;
      const clara = c.map((v) => Math.round(v + (255 - v) * 0.6));
      grupo.forma.forEach((alvo) => {
        const a = Math.random() * Math.PI * 2;
        const v = aleat(2, 7);
        const p = { tipo: 'explode', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: clara, vida: 0, idade: 0, tx: alvo.x, ty: alvo.y, fase: Math.random() * 6 };
        grupo.dono.push(p);
        particulas.push(p);
      });
    }

    function lancar(grupo) {
      let cx = aleat(W * 0.1, W * 0.9);
      let cy = aleat(H * 0.15, H * 0.5);
      if (!grupo && formaAtiva) {
        cx = Math.random() < 0.5 ? aleat(W * 0.03, W * 0.13) : aleat(W * 0.87, W * 0.97);
        cy = aleat(H * 0.12, H * 0.6);
      }
      if (grupo) {
        cx = grupo.forma.reduce((s, p) => s + p.x, 0) / grupo.forma.length;
        cy = grupo.forma.reduce((s, p) => s + p.y, 0) / grupo.forma.length;
      }
      foguetes.push({
        x0: Math.min(W * 0.9, Math.max(W * 0.1, cx + aleat(-200, 200))),
        y0: H + 10,
        tx: cx, ty: cy,
        t0: performance.now(), dur: aleat(850, 1100),
        c: corAleatoria(), grupo,
      });
    }

    function formar(pontos, segurar) {
      const dono = [];
      const copia = pontos.slice().sort(() => Math.random() - 0.5);
      const n = Math.min(7, Math.max(1, Math.ceil(copia.length / 40)));
      const minha = sessao;
      formaAtiva = true;
      for (let g = 0; g < n; g++) {
        const forma = copia.filter((_, i) => i % n === g);
        setTimeout(() => { if (minha === sessao) lancar({ forma, dono }); }, g * 110);
      }
      setTimeout(() => {
        formaAtiva = false;
        dono.forEach((p) => { p.tipo = 'livre'; p.idade = 0; p.vida = aleat(1500, 2200); p.vy += 0.5; });
      }, segurar);
    }

    // ---------- Quadro ----------
    function quadro(t) {
      const dt = Math.min(50, t - (ultimo || t));
      ultimo = t;
      const k = dt / 16.67;
      const agora = performance.now();

      if (ativo && agora > proxAmbiente) {
        lancar(null);
        proxAmbiente = agora + aleat(700, 1500);
      }

      for (let i = foguetes.length - 1; i >= 0; i--) {
        const f = foguetes[i];
        const q = Math.min(1, (agora - f.t0) / f.dur);
        const e = 1 - Math.pow(1 - q, 2);
        const x = f.x0 + (f.tx - f.x0) * e;
        const y = f.y0 + (f.ty - f.y0) * e;
        faisca(x, y, [255, 230, 170]);
        faisca(x, y, [255, 200, 120]);
        if (q >= 1) {
          explodir(f.tx, f.ty, f.c, f.grupo);
          foguetes.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.26)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.idade += dt;
        let alfa;
        if (p.tipo === 'explode') {
          if (p.idade < 550) {
            const d = Math.pow(0.95, k);
            p.vx *= d; p.vy *= d;
          } else {
            p.vx += (p.tx - p.x) * 0.02 * k;
            p.vy += (p.ty - p.y) * 0.02 * k;
            const d = Math.pow(0.88, k);
            p.vx *= d; p.vy *= d;
          }
          alfa = 0.92 + 0.08 * Math.sin(p.idade * 0.012 + p.fase);
        } else {
          if (p.tipo === 'livre') {
            p.vy += 0.06 * k;
            const d = Math.pow(0.985, k);
            p.vx *= d; p.vy *= d;
          }
          if (p.idade >= p.vida) { particulas.splice(i, 1); continue; }
          alfa = 1 - p.idade / p.vida;
          if (p.tipo === 'livre') alfa *= alfa;
        }
        p.x += p.vx * k;
        p.y += p.vy * k;
        const tam = (p.tipo === 'faisca' ? 1.8 : p.tipo === 'explode' ? 3.6 : 2.8) * (W < 600 ? 0.8 : 1);
        if (p.tipo === 'explode' && p.idade > 900) {
          ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${0.14 * alfa})`;
          ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
        }
        ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${Math.max(0, alfa)})`;
        ctx.fillRect(p.x - tam / 2, p.y - tam / 2, tam, tam);
      }
      ctx.globalCompositeOperation = 'source-over';

      if (!ativo && !particulas.length && !foguetes.length) {
        ctx.clearRect(0, 0, W, H);
        rodando = false;
        return;
      }
      requestAnimationFrame(quadro);
    }

    function iniciar() {
      ativo = true;
      proxAmbiente = performance.now() + 600;
      if (!rodando) {
        rodando = true;
        ultimo = 0;
        requestAnimationFrame(quadro);
      }
    }

    function parar() {
      ativo = false;
      sessao++;
      foguetes = [];
      particulas.forEach((p) => {
        if (p.tipo === 'explode') { p.tipo = 'livre'; p.idade = 0; p.vida = 900; }
      });
    }

    async function roteiro(textos, aoTerminar) {
      const minha = ++sessao;
      iniciar();
      await espera(1200);
      const formas = textos.map(pontosTexto).concat([pontosRosto()]);
      for (let i = 0; i < formas.length; i++) {
        if (minha !== sessao) return;
        formar(formas[i], 6500);
        await espera(i < formas.length - 1 ? 7000 : 9000);
      }
      if (minha === sessao && aoTerminar) aoTerminar();
    }

    return { roteiro, parar };
  }

  window.Fogos = { criar };
})();
