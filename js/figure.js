/* Figura animada: esqueleto 2D por cinemática direta, interpolando poses */
(() => {
  const D = Math.PI / 180;
  const L = { torso: 34, ua: 20, fa: 19, th: 25, sh: 25, foot: 7, neck: 11, head: 7.5 };
  const BASE = { torso: 180, ua1: 0, fa1: 0, ua2: 0, fa2: 0, th1: 0, sh1: 0, th2: 0, sh2: 0 };
  const V = (a, l) => [Math.sin(a * D) * l, Math.cos(a * D) * l];
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const NS = 'http://www.w3.org/2000/svg';

  function lerp(a, b, t) {
    const o = {};
    for (const k in a) {
      const x = a[k], y = b[k] ?? x;
      o[k] = Array.isArray(x) ? [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]
        : typeof x === 'number' ? x + (y - x) * t : x;
    }
    return o;
  }

  function solve(p, ex) {
    const front = ex.view === 'front';
    let hip;
    if (ex.root === 'ankle') hip = add(add(p.at || ex.at, V(p.sh1, L.sh), -1), V(p.th1, L.th), -1);
    else hip = p.hip || ex.at;
    const d = V(p.torso, 1), perp = [-d[1], d[0]];
    const neck = add(hip, d, L.torso);
    const head = add(neck, d, L.neck);
    const sc = add(neck, d, -3);
    const s1 = front ? add(sc, perp, -11) : sc, s2 = front ? add(sc, perp, 11) : sc;
    const p1 = front ? add(hip, perp, -6) : hip, p2 = front ? add(hip, perp, 6) : hip;
    const e1 = add(s1, V(p.ua1, L.ua)), h1 = add(e1, V(p.fa1, L.fa));
    const e2 = add(s2, V(p.ua2, L.ua)), h2 = add(e2, V(p.fa2, L.fa));
    const k1 = add(p1, V(p.th1, L.th)), a1 = add(k1, V(p.sh1, L.sh));
    const k2 = add(p2, V(p.th2, L.th)), a2 = add(k2, V(p.sh2, L.sh));
    const f1 = front ? add(a1, [-5, 0]) : add(a1, V(p.foot ?? p.sh1 + 90, L.foot));
    const f2 = front ? add(a2, [5, 0]) : add(a2, V(p.foot ?? p.sh2 + 90, L.foot));
    return { hip, neck, head, s1, s2, p1, p2, e1, h1, e2, h2, k1, a1, k2, a2, f1, f2, fa1: p.fa1, fa2: p.fa2 };
  }

  const P = pts => 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent && parent.appendChild(e);
    return e;
  };

  const live = new Set();
  let raf = 0;
  function loop(now) {
    for (const f of live) {
      if (!f.svg.isConnected) { live.delete(f); continue; }
      f.draw(now);
    }
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }

  function mount(container, id) {
    const ex = window.EXERCISES[id];
    if (!ex || !ex.frames) return;
    const front = ex.view === 'front';
    const frames = ex.frames.map(f => ({ ...BASE, ...(ex.pose || {}), ...f }));
    const svg = el('svg', { viewBox: '0 0 160 160', class: 'fig' });
    el('line', { x1: 12, x2: 148, y1: 142, y2: 142, class: 'ground' }, svg);
    if ((ex.props || []).includes('bench')) {
      const g = el('g', { class: 'prop' }, svg);
      el('rect', { x: 116, y: 120, width: 36, height: 5, rx: 2.5 }, g);
      el('path', { d: 'M121 125V142M147 125V142' }, g);
    }
    const far = el('g', { class: front ? 'limbs' : 'limbs far' }, svg);
    const near = el('g', { class: 'limbs' }, svg);
    const leg2 = el('path', {}, far), arm2 = el('path', {}, far);
    const torso = el('path', { class: 'torso' }, near);
    const leg1 = el('path', {}, near);
    const head = el('circle', { r: L.head, class: 'head' }, near);
    const arm1 = el('path', {}, near);
    const eq = el('g', { class: 'equip' }, svg);
    const eqEls = [];
    if (ex.equip === 'kb') {
      eqEls.push(el('path', { class: 'kb-handle' }, eq), el('circle', { r: 6.5, class: 'kb' }, eq));
    } else if (ex.equip) {
      const n = ex.equip === 'db2' ? 2 : 1;
      for (let i = 0; i < n; i++) eqEls.push(front ? el('path', { class: 'db-bar' }, eq) : el('circle', { r: 4.6, class: 'db' }, eq));
    }
    container.innerHTML = '';
    container.appendChild(svg);

    const dur = (ex.dur || 1.1) * 1000;
    const nSeg = ex.cycle ? frames.length - 1 : frames.length;
    const f = {
      svg,
      draw(now) {
        let pose;
        if (frames.length === 1) pose = frames[0];
        else {
          const t = (now % (dur * nSeg)) / dur;
          const k = Math.floor(t);
          let u = t - k;
          if (!ex.cycle) { u = Math.min(1, Math.max(0, (u - 0.12) / 0.76)); u = (1 - Math.cos(Math.PI * u)) / 2; }
          pose = lerp(frames[k], frames[(k + 1) % frames.length], u);
        }
        const s = solve(pose, ex);
        torso.setAttribute('d', front ? P([s.hip, s.neck]) + P([s.s1, s.s2]) + P([s.p1, s.p2]) : P([s.hip, s.neck]));
        arm1.setAttribute('d', P([s.s1, s.e1, s.h1]));
        arm2.setAttribute('d', P([s.s2, s.e2, s.h2]));
        leg1.setAttribute('d', P([s.p1, s.k1, s.a1, s.f1]));
        leg2.setAttribute('d', P([s.p2, s.k2, s.a2, s.f2]));
        head.setAttribute('cx', s.head[0].toFixed(1));
        head.setAttribute('cy', s.head[1].toFixed(1));
        if (ex.equip === 'kb') {
          const c = [(s.h1[0] + s.h2[0]) / 2, (s.h1[1] + s.h2[1]) / 2 + 7];
          eqEls[0].setAttribute('d', `M${c[0] - 4} ${c[1] - 4}C${c[0] - 4} ${c[1] - 11} ${c[0] + 4} ${c[1] - 11} ${c[0] + 4} ${c[1] - 4}`);
          eqEls[1].setAttribute('cx', c[0].toFixed(1)); eqEls[1].setAttribute('cy', c[1].toFixed(1));
        } else if (eqEls.length) {
          [[s.h1, s.fa1], [s.h2, s.fa2]].slice(0, eqEls.length).forEach(([h, a], i) => {
            if (front) {
              const q = V(a + 90, 7);
              eqEls[i].setAttribute('d', P([add(h, q, -1), add(h, q)]));
            } else {
              eqEls[i].setAttribute('cx', h[0].toFixed(1)); eqEls[i].setAttribute('cy', h[1].toFixed(1));
            }
          });
        }
      },
    };
    f.draw(performance.now());
    live.add(f);
    if (!raf) raf = requestAnimationFrame(loop);
    return f;
  }

  window.Figure = { mount };
})();
