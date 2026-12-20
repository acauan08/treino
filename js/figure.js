/* Figura animada em matriz de pontos.
   Esqueleto 2D por cinemática direta, interpolando poses; o corpo é "rasterizado"
   numa grade de pontos alinhada ao eixo central (x = 80), o que mantém as poses
   de frente perfeitamente simétricas. Só o grupo muscular trabalhado acende na cor do treino. */
(() => {
  const D = Math.PI / 180;
  const L = { torso: 34, ua: 20, fa: 19, th: 25, sh: 25, foot: 7, neck: 11 };
  // k1/k2/kt: encurtamento (perspectiva) do braço 1/2 e do tronco — 1 = tamanho normal, perto de 0 = apontando pra câmera
  const BASE = { torso: 180, ua1: 0, fa1: 0, ua2: 0, fa2: 0, th1: 0, sh1: 0, th2: 0, sh2: 0, k1: 1, k2: 1, kt: 1 };
  const CX = 80, GROUND = 142;
  const V = (a, l) => [Math.sin(a * D) * l, Math.cos(a * D) * l];
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];

  /* Regiões musculares: [segmento, início, fim] ao longo do segmento (0 = origem) */
  const REGIONS = {
    all: [['*', 0, 1]],
    chest: [['torso', 0.55, 1]],
    abs: [['torso', 0.08, 0.62]],
    core: [['torso', 0, 0.85]],
    back: [['torso', 0.45, 1]],
    lowback: [['torso', 0, 0.45]],
    glute: [['torso', 0, 0.16], ['th', 0, 0.35], ['hp', 0, 1]],
    hipflex: [['th', 0, 0.35]],
    quad: [['th', 0, 1]],
    ham: [['th', 0, 1]],
    calf: [['sh', 0, 0.6]],
    delt: [['ua', 0, 0.42], ['shl', 0, 1]],
    arm: [['ua', 0.15, 1]],
    lat1: [['ua1', 0, 0.5]],
    bi1: [['ua1', 0.15, 1]],
    tri1: [['ua1', 0.15, 1]],
  };

  function lerp(a, b, t) {
    const o = {};
    for (const k in a) {
      const x = a[k], y = b[k] ?? x;
      o[k] = Array.isArray(x) ? [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]
        : typeof x === 'number' ? x + (y - x) * t : x;
    }
    return o;
  }

  /* cinemática inversa de 2 segmentos: junta do meio (joelho/cotovelo) do lado mais próximo da dica */
  function ik(o, t, l1, l2, hint) {
    const dx = t[0] - o[0], dy = t[1] - o[1], d0 = Math.hypot(dx, dy) || 1e-6;
    const d = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, d0));
    const u = [dx / d0, dy / d0], a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const b = add(o, u, a), c1 = [b[0] - u[1] * h, b[1] + u[0] * h], c2 = [b[0] + u[1] * h, b[1] - u[0] * h];
    const mid = Math.hypot(c1[0] - hint[0], c1[1] - hint[1]) <= Math.hypot(c2[0] - hint[0], c2[1] - hint[1]) ? c1 : c2;
    return [mid, add(o, u, d)];
  }
  const ang = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / D;

  function solve(p, ex, pin) {
    const front = ex.view === 'front';
    const hip = ex.root === 'ankle' ? add(add(p.at || ex.at, V(p.sh1, L.sh), -1), V(p.th1, L.th), -1) : (p.hip || ex.at);
    const d = V(p.torso, 1), perp = [-d[1], d[0]];
    const neck = add(hip, d, L.torso * p.kt);
    const head = add(neck, d, L.neck);
    const sc = add(neck, d, -3);
    const s1 = front ? add(sc, perp, -11) : sc, s2 = front ? add(sc, perp, 11) : sc;
    const p1 = front ? add(hip, perp, -6) : hip, p2 = front ? add(hip, perp, 6) : hip;
    let e1 = add(s1, V(p.ua1, L.ua * p.k1)), h1 = add(e1, V(p.fa1, L.fa * p.k1));
    let e2 = add(s2, V(p.ua2, L.ua * p.k2)), h2 = add(e2, V(p.fa2, L.fa * p.k2));
    let k1 = add(p1, V(p.th1, L.th)), a1 = add(k1, V(p.sh1, L.sh));
    let k2 = add(p2, V(p.th2, L.th)), a2 = add(k2, V(p.sh2, L.sh));
    // pontos presos (plant): pé/mão ficam onde estavam na 1ª pose, joelho/cotovelo se ajustam
    let fa1 = p.fa1, fa2 = p.fa2, sh1 = p.sh1, sh2 = p.sh2;
    if (pin) {
      if (pin.a1) { [k1, a1] = ik(p1, pin.a1, L.th, L.sh, k1); sh1 = ang(k1, a1); }
      if (pin.a2) { [k2, a2] = ik(p2, pin.a2, L.th, L.sh, k2); sh2 = ang(k2, a2); }
      if (pin.h1) { [e1, h1] = ik(s1, pin.h1, L.ua, L.fa, e1); fa1 = ang(e1, h1); }
      if (pin.h2) { [e2, h2] = ik(s2, pin.h2, L.ua, L.fa, e2); fa2 = ang(e2, h2); }
    }
    const f1 = front ? add(a1, [-4, 0]) : add(a1, V(p.foot ?? sh1 + 90, L.foot));
    const f2 = front ? add(a2, [4, 0]) : add(a2, V(p.foot ?? sh2 + 90, L.foot));
    const far = !front;
    // [chave, a, b, raio inicial, raio final, lado de longe]
    const segs = [
      ['th2', p2, k2, 3.8, 2.8, far], ['sh2', k2, a2, 3.2, 2.2, far], ['ft2', a2, f2, 2, 1.6, far],
      ['ua2', s2, e2, 3.2, 2.6, far], ['fa2', e2, h2, 2.6, 2.1, far],
      ['torso', hip, neck, 5.4, 4.8, false],
      ['th1', p1, k1, 3.8, 2.8, false], ['sh1', k1, a1, 3.2, 2.2, false], ['ft1', a1, f1, 2, 1.6, false],
      ['ua1', s1, e1, 3.2, 2.6, false], ['fa1', e1, h1, 2.6, 2.1, false],
    ];
    if (front) segs.push(['shl', s1, s2, 2.8, 2.8, false], ['hp', p1, p2, 3.6, 3.6, false]);
    return { segs, head, h1, h2, a1, a2, fa1, fa2 };
  }

  const hexRgb = h => { const m = h.replace('#', '').match(/../g); return m ? m.map(x => parseInt(x, 16)).join(',') : '220,247,110'; };

  const live = new Set();
  let raf = 0;
  function loop(now) {
    for (const f of live) {
      if (!f.cv.isConnected) { live.delete(f); continue; }
      f.draw(now);
    }
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }

  function mount(container, id) {
    const ex = window.EXERCISES[id];
    if (!ex || !ex.frames) return;
    // toda pose tem quadril definido; senão a interpolação "pula" e o corpo (e o chão) parecem trocar de lugar
    const base = ex.root === 'ankle' ? BASE : { ...BASE, hip: ex.at };
    const frames = ex.frames.map(f => ({ ...base, ...(ex.pose || {}), ...f }));
    // plant: ['feet'] e/ou ['hands'] (ou 'hand1') — presos na posição da 1ª pose
    let pin = null;
    if (ex.plant) {
      const q = solve(frames[0], ex), pl = ex.plant;
      pin = {};
      if (pl.includes('feet')) { pin.a1 = q.a1; pin.a2 = q.a2; }
      if (pl.includes('hands') || pl.includes('hand1')) pin.h1 = q.h1;
      if (pl.includes('hands')) pin.h2 = q.h2;
    }
    const regions = (ex.muscles || []).flatMap(m => REGIONS[m] || []);
    const isHi = (key, t) => regions.some(([k, t0, t1]) =>
      (k === '*' || k === key || k === key.replace(/\d$/, '')) && t >= t0 && t <= t1);
    const headHi = regions.some(r => r[0] === '*');

    const cv = document.createElement('canvas');
    container.innerHTML = '';
    container.appendChild(cv);
    const ctx = cv.getContext('2d');
    const lime = hexRgb(getComputedStyle(container).getPropertyValue('--c1').trim() || '#dcf76e');

    let W = 0, H = 0, P = 3.6, small = false, grid = null, cols = 0, rows = 0, minM = -1;
    const dur = (ex.dur || 1.1) * 1000;
    const nSeg = ex.cycle ? frames.length - 1 : frames.length;

    // enquadramento: caixa que contém o movimento inteiro (todas as poses)
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    const grow = (p, r) => { box[0] = Math.min(box[0], p[0] - r); box[1] = Math.min(box[1], p[1] - r); box[2] = Math.max(box[2], p[0] + r); box[3] = Math.max(box[3], p[1] + r); };
    for (let k = 0; k < frames.length; k++) for (let u = 0; u <= 1; u += 0.125) {
      const q = solve(lerp(frames[k], frames[(k + 1) % frames.length], u), ex, pin);
      for (const sg of q.segs) { grow(sg[1], sg[3] + 1); grow(sg[2], sg[4] + 1); }
      grow(q.head, 8); grow(q.h1, 7); grow(q.h2, 7);
    }
    if ((ex.props || []).includes('bench')) { grow([119, 122], 3); grow([150, 142], 2); }
    grow([box[0], GROUND + 4], 0); grow([box[2], GROUND + 4], 0);
    const bw = box[2] - box[0], bh = box[3] - box[1], bcx = (box[0] + box[2]) / 2, bcy = (box[1] + box[3]) / 2;

    function resize() {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
      if (!w || !h) return false;
      if (w * dpr !== W || h * dpr !== H) {
        W = cv.width = Math.round(w * dpr); H = cv.height = Math.round(h * dpr);
        small = Math.min(w, h) < 120; P = small ? 3.4 : 2.6;
        cols = Math.floor(78 / P); rows = Math.floor(140 / P);
        grid = new Uint8Array((2 * cols + 1) * (rows - minM + 1));
      }
      return true;
    }
    const idx = (n, m) => (n + cols) + (m - minM) * (2 * cols + 1);
    // estado: 1 longe · 2 longe+músculo · 3 perto · 4 perto+músculo · 5 equipamento
    function mark(n, m, st) { const i = idx(n, m); if (grid[i] < st) grid[i] = st; }
    function stampSeg(key, a, b, r0, r1, far) {
      const pad = Math.max(r0, r1) + 0.6;
      const n0 = Math.ceil((Math.min(a[0], b[0]) - pad - CX) / P), n1 = Math.floor((Math.max(a[0], b[0]) + pad - CX) / P);
      const m0 = Math.ceil((GROUND - Math.max(a[1], b[1]) - pad) / P), m1 = Math.floor((GROUND - Math.min(a[1], b[1]) + pad) / P);
      const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      for (let m = Math.max(minM, m0); m <= Math.min(rows, m1); m++) {
        const y = GROUND - m * P;
        for (let n = Math.max(-cols, n0); n <= Math.min(cols, n1); n++) {
          const x = CX + n * P;
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ddx = x - a[0] - dx * t, ddy = y - a[1] - dy * t;
          const r = r0 + (r1 - r0) * t + 0.6;
          if (ddx * ddx + ddy * ddy <= r * r + 1e-6) {
            const hi = key !== 'eq' && isHi(key, t);
            mark(n, m, key === 'eq' ? 5 : far ? (hi ? 2 : 1) : (hi ? 4 : 3));
          }
        }
      }
    }
    const dot = (x, y, r) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); };

    const f = {
      cv,
      draw(now) {
        if (!resize()) return;
        let pose;
        if (frames.length === 1) pose = frames[0];
        else {
          const t = (now % (dur * nSeg)) / dur, k = Math.floor(t);
          let u = t - k;
          if (!ex.cycle) { u = Math.min(1, Math.max(0, (u - 0.12) / 0.76)); u = (1 - Math.cos(Math.PI * u)) / 2; }
          pose = lerp(frames[k], frames[(k + 1) % frames.length], u);
        }
        const s = solve(pose, ex, pin);
        grid.fill(0);
        if ((ex.props || []).includes('bench')) {
          stampSeg('bench', [119, 122], [150, 122], 2.2, 2.2, true);
          stampSeg('bench', [123, 124], [123, 142], 1.4, 1.4, true);
          stampSeg('bench', [146, 124], [146, 142], 1.4, 1.4, true);
        }
        for (const [k, a, b, r0, r1, far] of s.segs) stampSeg(k, a, b, r0, r1, far);
        stampSeg(headHi ? 'torso' : 'head', s.head, s.head, 7, 7, false);
        if (ex.equip === 'kb') {
          const c = [(s.h1[0] + s.h2[0]) / 2, (s.h1[1] + s.h2[1]) / 2 + 7];
          stampSeg('eq', c, c, 5.6, 5.6, false);
        } else if (ex.equip) {
          const hands = ex.equip === 'db2' ? [[s.h1, s.fa1], [s.h2, s.fa2]] : [[s.h1, s.fa1]];
          for (const [h, a] of hands) {
            // de frente, ou pegada neutra (martelo) de lado: halter aparece como barrinha atravessando a mão
            if (ex.view === 'front' || ex.grip === 'neutral') { const q = V(a + 90, 6); stampSeg('eq', add(h, q, -1), add(h, q), 2.4, 2.4, false); }
            else stampSeg('eq', h, h, 4.2, 4.2, false);
          }
        }

        // desenho
        const fit = small ? 0.9 : 0.86;
        const sc = Math.min(W * fit / bw, H * fit / bh, Math.min(W, H) / (small ? 70 : 105));
        const ox = W / 2 - bcx * sc, oy = H / 2 - bcy * sc;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.setTransform(sc, 0, 0, sc, ox, oy);
        const r = P * (small ? 0.4 : 0.34);
        // chão
        ctx.fillStyle = 'rgba(255,255,255,.07)';
        ctx.beginPath();
        for (let n = -cols; n <= cols; n += 2) { const x = CX + n * P; if (x > box[0] && x < box[2]) dot(x, GROUND + P * 1.2, r * 0.7); }
        ctx.fill();
        const styles = [null, small ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.12)', `rgba(${lime},.42)`, small ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.34)', `rgb(${lime})`, 'rgba(255,255,255,.92)'];
        for (let st = 1; st <= 5; st++) {
          if (st === 4) { // halo do músculo
            ctx.fillStyle = `rgba(${lime},.16)`;
            ctx.beginPath();
            for (let m = minM; m <= rows; m++) for (let n = -cols; n <= cols; n++) if (grid[idx(n, m)] === 4) dot(CX + n * P, GROUND - m * P, r * 2.1);
            ctx.fill();
          }
          ctx.fillStyle = styles[st];
          ctx.beginPath();
          for (let m = minM; m <= rows; m++) for (let n = -cols; n <= cols; n++) if (grid[idx(n, m)] === st) dot(CX + n * P, GROUND - m * P, r);
          ctx.fill();
        }
      },
    };
    live.add(f);
    requestAnimationFrame(t => f.draw(t));
    if (!raf) raf = requestAnimationFrame(loop);
    return f;
  }

  window.Figure = { mount, solve };
})();
