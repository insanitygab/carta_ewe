(() => {
  const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const saida = (k) => 1 - Math.pow(1 - k, 3);
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  function animar(dur, fn, curva) {
    const f = curva || suave;
    return new Promise((resolve) => {
      const t0 = performance.now();
      const passo = (agora) => {
        const k = Math.min(1, (agora - t0) / dur);
        fn(f(k), k);
        if (k < 1) requestAnimationFrame(passo);
        else resolve();
      };
      requestAnimationFrame(passo);
    });
  }

  function texturaPapel(T) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#fcf3da');
    g.addColorStop(1, '#f2e2bf');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      x.fillStyle = `rgba(130,95,50,${Math.random() * 0.07})`;
      x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  function texturaRotulo(T, texto) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const x = c.getContext('2d');
    x.font = "italic 56px 'Segoe Script','Brush Script MT','Lucida Handwriting',cursive";
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#f2c879';
    x.shadowColor = 'rgba(0,0,0,.35)';
    x.shadowBlur = 4;
    x.fillText(texto, 256, 66);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }

  function formaCoracao(T) {
    const s = new T.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.35, -0.2, -0.6, 0.05, -0.6, 0.25);
    s.bezierCurveTo(-0.6, 0.5, -0.35, 0.6, -0.15, 0.55);
    s.bezierCurveTo(-0.05, 0.52, 0, 0.45, 0, 0.38);
    s.bezierCurveTo(0, 0.45, 0.05, 0.52, 0.15, 0.55);
    s.bezierCurveTo(0.35, 0.6, 0.6, 0.5, 0.6, 0.25);
    s.bezierCurveTo(0.6, 0.05, 0.35, -0.2, 0, -0.5);
    return s;
  }

  function criar(canvas, cfg) {
    const T = window.THREE;
    if (!T) return null;

    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) <= 1.25, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      return null;
    }
    if (!renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.outputColorSpace = T.SRGBColorSpace;

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(35, 1, 3, 40);
    const alvoCamera = new T.Vector3(0, 0, 0);
    const tanMeio = Math.tan(T.MathUtils.degToRad(17.5));

    function ajustar() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const z = Math.max(9.5, 2.9 / (tanMeio * camera.aspect));
      camera.position.set(0, 1.0, z);
      camera.lookAt(alvoCamera);
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', ajustar);
    ajustar();

    // ---------- Luzes ----------
    scene.add(new T.HemisphereLight(0xffe8d0, 0x4a3478, 1.0));
    const luz = new T.DirectionalLight(0xfff0dc, 2.4);
    luz.position.set(-4, 6, 7);
    luz.castShadow = true;
    luz.shadow.mapSize.set(1024, 1024);
    luz.shadow.camera.left = -6;
    luz.shadow.camera.right = 6;
    luz.shadow.camera.top = 6;
    luz.shadow.camera.bottom = -6;
    luz.shadow.camera.near = 1;
    luz.shadow.camera.far = 26;
    luz.shadow.bias = -0.0004;
    luz.shadow.normalBias = 0.02;
    luz.shadow.radius = 4;
    scene.add(luz);
    const contra = new T.PointLight(0xff9a70, 30, 0, 2);
    contra.position.set(5, 2, -3);
    scene.add(contra);

    const chao = new T.Mesh(new T.PlaneGeometry(24, 24), new T.ShadowMaterial({ opacity: 0.4 }));
    chao.rotation.x = -Math.PI / 2;
    chao.position.y = -1.95;
    chao.receiveShadow = true;
    scene.add(chao);

    // ---------- Envelope ----------
    const env = new T.Group();
    scene.add(env);
    const sombra = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

    const matCorpo = new T.MeshStandardMaterial({ color: 0x6e2f5e, roughness: 0.78 });
    const matFrente = new T.MeshStandardMaterial({ color: 0x7e3a6a, roughness: 0.74 });
    const matAba = new T.MeshStandardMaterial({ color: 0x8e4278, roughness: 0.72, side: T.FrontSide });
    const matForro = new T.MeshStandardMaterial({ color: 0x3f1a3c, roughness: 0.85, side: T.BackSide });
    matAba.shadowSide = T.DoubleSide;
    matForro.shadowSide = T.DoubleSide;

    env.add(sombra(new T.Mesh(new T.BoxGeometry(4, 2.7, 0.04), matCorpo)));

    const bolso = new T.Shape();
    bolso.moveTo(-2, -1.35);
    bolso.lineTo(2, -1.35);
    bolso.lineTo(2, 1.35);
    bolso.lineTo(0, -0.16);
    bolso.lineTo(-2, 1.35);
    bolso.closePath();
    const frente = sombra(new T.Mesh(new T.ExtrudeGeometry(bolso, { depth: 0.03, bevelEnabled: false }), matFrente));
    frente.position.z = 0.06;
    env.add(frente);

    const triangulo = new T.Shape();
    triangulo.moveTo(-2, 0);
    triangulo.lineTo(2, 0);
    triangulo.lineTo(0, -1.51);
    triangulo.closePath();
    const geoAba = new T.ShapeGeometry(triangulo);
    const aba = new T.Group();
    aba.position.set(0, 1.35, 0.097);
    aba.add(sombra(new T.Mesh(geoAba, matAba)), sombra(new T.Mesh(geoAba, matForro)));
    env.add(aba);

    const rotulo = new T.Mesh(
      new T.PlaneGeometry(1.7, 0.43),
      new T.MeshBasicMaterial({ map: texturaRotulo(T, cfg.para ? `Para ${cfg.para}` : ''), transparent: true, toneMapped: false })
    );
    rotulo.position.set(0, -0.98, 0.0925);
    env.add(rotulo);

    // fita e laços
    const matOuro = new T.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.25, roughness: 0.38, transparent: true });
    const pivoFita = new T.Group();
    pivoFita.position.set(-2.08, -0.16, 0.14);
    const fita = sombra(new T.Mesh(new T.BoxGeometry(4.16, 0.3, 0.06), matOuro));
    fita.position.x = 2.08;
    pivoFita.add(fita);
    env.add(pivoFita);

    const caudaForma = new T.Shape();
    caudaForma.moveTo(0, 0);
    caudaForma.lineTo(0.28, 0);
    caudaForma.lineTo(0.28, -0.8);
    caudaForma.lineTo(0.14, -0.62);
    caudaForma.lineTo(0, -0.8);
    caudaForma.closePath();
    const geoCauda = new T.ExtrudeGeometry(caudaForma, { depth: 0.03, bevelEnabled: false });
    const caudas = [-1, 1].map((lado) => {
      const g = new T.Group();
      g.position.set(lado * 0.2 - 0.14, -0.28, 0.12);
      const m = sombra(new T.Mesh(geoCauda, matOuro));
      g.add(m);
      g.rotation.z = lado * -0.22;
      g.userData.base = g.rotation.z;
      g.userData.lado = lado;
      env.add(g);
      return g;
    });

    // lacre de cera
    const lacre = new T.Group();
    lacre.position.set(0, -0.16, 0.2);
    const matCera = new T.MeshPhysicalMaterial({ color: 0xb3203a, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    const geoDisco = new T.CylinderGeometry(0.34, 0.37, 0.1, 48, 1);
    const pos = geoDisco.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 0.01) continue;
      const a = Math.atan2(z, x);
      const f = 1 + 0.06 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9 + 2);
      pos.setX(i, x * f);
      pos.setZ(i, z * f);
    }
    geoDisco.computeVertexNormals();
    const disco = sombra(new T.Mesh(geoDisco, matCera));
    disco.rotation.x = Math.PI / 2;
    lacre.add(disco);
    const aro = new T.Mesh(new T.TorusGeometry(0.25, 0.013, 10, 48), matCera);
    aro.position.z = 0.052;
    lacre.add(aro);
    const geoCoracao = new T.ExtrudeGeometry(formaCoracao(T), { depth: 0.045, bevelEnabled: false });
    geoCoracao.scale(0.26, 0.26, 1);
    const coracao = new T.Mesh(geoCoracao, new T.MeshPhysicalMaterial({ color: 0xe0566c, roughness: 0.35, clearcoat: 0.5 }));
    coracao.position.z = 0.045;
    lacre.add(coracao);
    env.add(lacre);

    const estilhacos = [];
    const geoEstilhaco = new T.TetrahedronGeometry(0.04);

    // ---------- Carta dobrada em três ----------
    const papelGrupo = new T.Group();
    papelGrupo.position.set(0, -1.2, 0.035);
    env.add(papelGrupo);
    papelGrupo.removeFromParent();
    env.add(papelGrupo);

    const matPapel = new T.MeshStandardMaterial({ map: texturaPapel(T), roughness: 0.95, side: T.DoubleSide });
    matPapel.shadowSide = T.DoubleSide;
    const geoPainel = new T.PlaneGeometry(3.2, 0.93);
    const paineis = [];
    const painel = () => {
      const m = sombra(new T.Mesh(geoPainel, matPapel));
      m.castShadow = false;
      paineis.push(m);
      m.position.y = 0.465;
      return m;
    };
    papelGrupo.add(painel());
    const dobraB = new T.Group();
    dobraB.position.set(0, 0.93, 0.006);
    dobraB.rotation.x = Math.PI;
    dobraB.add(painel());
    papelGrupo.add(dobraB);
    const dobraC = new T.Group();
    dobraC.position.set(0, 0.93, -0.006);
    dobraC.rotation.x = -Math.PI;
    dobraC.add(painel());
    dobraB.add(dobraC);

    // ---------- Movimento ocioso ----------
    let mx = 0;
    let my = 0;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    });

    let vivo = true;
    let abrindo = false;
    let ligado = true;
    let ultimo = 0;
    const relogio = new T.Clock();
    function quadro(agora) {
      if (!vivo) return;
      if (!ligado || (!abrindo && agora - ultimo < 33)) { requestAnimationFrame(quadro); return; }
      ultimo = agora;
      const t = relogio.getElapsedTime();
      const dt = Math.min(0.05, relogio.getDelta());
      if (!abrindo) {
        env.position.y = Math.sin(t * 1.2) * 0.06;
        env.rotation.y += (mx * 0.55 + Math.sin(t * 0.5) * 0.16 - env.rotation.y) * 0.05;
        env.rotation.x += (my * 0.22 - 0.04 - env.rotation.x) * 0.05;
      }
      for (let i = estilhacos.length - 1; i >= 0; i--) {
        const e = estilhacos[i];
        e.userData.vy -= 6 * 0.016;
        e.position.addScaledVector(e.userData.v, 0.016);
        e.position.y += e.userData.vy * 0.016;
        e.rotation.x += e.userData.r;
        e.rotation.y += e.userData.r;
        e.userData.vida -= 0.016;
        e.scale.setScalar(Math.max(0.01, e.userData.vida / 1.1));
        if (e.userData.vida <= 0) {
          env.remove(e);
          estilhacos.splice(i, 1);
        }
      }
      renderer.render(scene, camera);
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);

    function lancarEstilhacos() {
      const m = new T.MeshStandardMaterial({ color: 0xb3203a, roughness: 0.4 });
      for (let i = 0; i < 16; i++) {
        const e = new T.Mesh(geoEstilhaco, m);
        e.position.copy(lacre.position);
        const a = Math.random() * Math.PI * 2;
        const v = 1.2 + Math.random() * 1.6;
        e.userData = {
          v: new T.Vector3(Math.cos(a) * v, 0, 0.8 + Math.random() * 1.4),
          vy: Math.sin(a) * v + 1.5,
          r: (Math.random() - 0.5) * 0.3,
          vida: 1.1,
        };
        e.castShadow = true;
        env.add(e);
        estilhacos.push(e);
      }
    }

    function destinoFinal() {
      const zF = 3.0;
      const dir = new T.Vector3();
      camera.getWorldDirection(dir);
      const dist = (zF - camera.position.z) / dir.z;
      const ponto = camera.position.clone().addScaledVector(dir, dist);
      const upp = (2 * tanMeio * dist) / window.innerHeight;
      const larg = Math.min(740, window.innerWidth - 48);
      const alt = Math.min(window.innerHeight * 0.86, 680);
      const s = Math.min((larg * upp) / 3.2, (alt * upp) / 2.8);
      return { s, pos: ponto.sub(new T.Vector3(0, 1.4 * s, 0)) };
    }

    // ---------- Abertura ----------
    async function abrir(op) {
      abrindo = true;
      const som = op.som || {};
      const r0 = Math.atan2(Math.sin(env.rotation.y), Math.cos(env.rotation.y));
      const x0 = env.rotation.x;
      const y0 = env.position.y;

      if (som.lacre) som.lacre();
      lancarEstilhacos();
      const estouro = animar(900, (e) => {
        lacre.position.set(0, -0.16 + 0.5 * e, 0.2 + 2.4 * e);
        lacre.rotation.z = 2.2 * e;
        lacre.scale.setScalar(1 - 0.8 * e);
        if (e > 0.98) lacre.visible = false;
      }, saida);
      await Promise.all([
        estouro,
        animar(1400, (e) => {
          env.rotation.y = r0 + (Math.PI * 2 - r0) * e;
          env.rotation.x = x0 * (1 - e);
          env.position.y = y0 * (1 - e);
        }),
      ]);
      env.rotation.y = 0;

      if (som.fita) som.fita();
      await animar(800, (e) => {
        pivoFita.scale.x = Math.max(0.001, 1 - e);
        caudas.forEach((c) => {
          c.position.y = -0.28 - 1.5 * e;
          c.rotation.z = c.userData.base + c.userData.lado * 0.9 * e;
          matOuro.opacity = 1 - e;
        });
      });
      pivoFita.visible = false;
      caudas.forEach((c) => { c.visible = false; });

      await animar(1000, (e, k) => {
        aba.rotation.x = Math.PI * 0.985 * e;
        aba.position.z = 0.097 - 0.15 * suave(Math.min(1, Math.max(0, (k - 0.4) / 0.6)));
      });

      if (som.papel) som.papel();
      await animar(1300, (e) => { papelGrupo.position.y = -1.2 + 2.45 * e; });

      const fim = destinoFinal();
      const p0 = papelGrupo.position.clone();
      const e0 = env.position.clone();
      await animar(2400, (_, k) => {
        const lim = (v) => Math.min(1, Math.max(0, v));
        const ez = suave(lim(k / 0.5));
        const ey = suave(lim((k - 0.3) / 0.7));
        papelGrupo.position.set(
          p0.x + (fim.pos.x - p0.x) * ey,
          p0.y + (fim.pos.y - p0.y) * ey,
          p0.z + (fim.pos.z - p0.z) * ez
        );
        papelGrupo.scale.setScalar(1 + (fim.s - 1) * ey);
        const eb = suave(lim((k - 0.3) / 0.55));
        const ec = suave(lim((k - 0.5) / 0.5));
        dobraB.rotation.x = Math.PI * (1 - eb);
        dobraC.rotation.x = -Math.PI * (1 - ec);
        dobraB.position.z = 0.006 * (1 - eb);
        dobraC.position.z = -0.006 * (1 - ec);
        env.position.y = e0.y - 1.1 * ey;
      }, (v) => v);

      if (op.aoMostrarCarta) op.aoMostrarCarta();
      canvas.classList.add('fim');
      await espera(950);
      vivo = false;
      renderer.dispose();
    }

    return {
      abrir,
      ativar(on) { ligado = on; },
    };
  }

  window.criarEnvelope3D = criar;
})();
