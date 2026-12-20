(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');

  /* ---------- tema ---------- */
  const THEMES = {
    lime: { c1: '#dcf76e', c2: '#86a61a', deep: '#141b05' },
    pink: { c1: '#ff74b4', c2: '#c8156a', deep: '#2a0517' },
    blue: { c1: '#62bdff', c2: '#2442e6', deep: '#070d33' },
    orange: { c1: '#ffc040', c2: '#ff4a12', deep: '#2b0a02' },
    violet: { c1: '#d891ff', c2: '#7c20d8', deep: '#1a0630' },
  };
  const vars = t => { const c = THEMES[t] || THEMES.lime; return `--c1:${c.c1};--c2:${c.c2};--deep:${c.deep}`; };
  /* posição do brilho na capa do treino (card da home e topo da tela do treino) */
  const COVERS = {
    bottom: '--gx:58%;--gy:72%;--hx:62%;--hy:62%',
    'top-right': '--gx:82%;--gy:24%;--hx:76%;--hy:18%',
  };
  const coverVars = w => `${vars(w.theme)};${COVERS[w.cover] || COVERS.bottom}`;
  /* o app é sempre verde; o tema de cada treino só pinta o gradiente da capa */
  const setTheme = () => document.body.setAttribute('style', vars('lime'));

  /* ---------- ícones ---------- */
  const PATHS = {
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chev: '<path d="M9.5 6l6 6-6 6"/>',
    chevL: '<path d="M14.5 6l-6 6 6 6"/>',
    chart: '<path d="M3 17c3 0 4-6 7-6s3 3 5 3 3-5 4-7"/><circle cx="19" cy="7" r="1.8"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M9 5.5v13M15 5.5v13" stroke-width="2.6"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5V9H9"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
    up: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 4v15M6 13l6 6 6-6"/>',
    flag: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${PATHS[n]}</svg>`;

  /* ---------- utilidades ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const kg = n => String(Math.round(n * 10) / 10).replace('.', ',');
  const dur = s => s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`) : `${s} s`;
  const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const rel = d => { const n = Math.round((day0(Date.now()) - day0(d)) / 864e5); return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`; };
  const fmtDate = d => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');

  /* ---------- armazenamento ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('gt.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { localStorage.setItem('gt.' + k, JSON.stringify(v)); },
    del(k) { localStorage.removeItem('gt.' + k); },
  };
  let sessions = store.get('sessions', []);
  let active = store.get('active', null);
  const saveSessions = () => store.set('sessions', sessions);

  /* exercício renomeado (ver EX_ALIASES em exercises.js): o histórico antigo passa pro id novo */
  const ALIAS = window.EX_ALIASES || {};
  const canon = id => { let n = 0; while (ALIAS[id] && n++ < 10) id = ALIAS[id]; return id; };
  function migrateIds(list) {
    let changed = false;
    for (const s of list) for (const e of s.entries || []) {
      const c = canon(e.ex);
      if (c !== e.ex) { e.ex = c; changed = true; }
    }
    return changed;
  }
  if (migrateIds(sessions)) saveSessions();
  const saveActive = () => (active ? store.set('active', active) : store.del('active'));
  navigator.storage?.persist?.();

  /* ---------- modelo ---------- */
  const W = id => window.WORKOUTS.find(w => w.id === id);
  function flatten(w) {
    const out = [];
    w.blocks.forEach((b, bi) => b.items.forEach(it => {
      out.push({
        b, bi, it, id: it.ex, idx: out.length,
        ex: window.EXERCISES[it.ex] || { name: it.ex },
        sets: it.sets || b.rounds || 1,
        timed: !!it.time,
        label: b.rounds ? 'Volta' : 'Série',
      });
    }));
    return out;
  }
  const wantsWeight = item => item.it.weight ?? !!item.ex.equip;
  const presc = item => item.timed && !item.it.reps
    ? (item.sets > 1 ? `${item.sets} × ${dur(item.it.time)}` : dur(item.it.time))
    : `${item.sets} × ${item.it.reps || ''}`;

  function historyFor(exId) {
    const out = [];
    for (const s of sessions) {
      const e = s.entries.find(e => e.ex === exId);
      if (e && e.sets.length) out.push({ date: s.date, sets: e.sets });
    }
    return out.sort((a, b) => (a.date < b.date ? -1 : 1));
  }
  const best = sets => sets.reduce((m, s) => Math.max(m, s.w ?? 0), 0);
  const totalReps = sets => sets.reduce((m, s) => m + (s.r ?? 0), 0);

  function getLog(item) {
    const L = active.log;
    const cur = L[item.idx];
    if (!cur || cur.length !== item.sets) {
      L[item.idx] = Array.from({ length: item.sets }, (_, i) => (cur && cur[i]) || { w: '', r: '', done: false });
    }
    return L[item.idx];
  }
  function itemDone(item) { const l = active?.log[item.idx]; return l ? l.filter(s => s.done).length : 0; }

  const lastWeight = item => { const l = historyFor(item.id).at(-1); const b = l ? best(l.sets) : 0; return b ? kg(b) : item.it.kg ? kg(item.it.kg) : ''; };
  const getW = item => (active.weights ||= {})[item.idx] ?? '';
  const effW = item => getW(item) || lastWeight(item);
  function setW(item, v) {
    active.weights[item.idx] = v;
    getLog(item).forEach(x => { if (x.done) x.w = v; });
  }
  function suggest(item, i) {
    const log = getLog(item);
    const last = historyFor(item.id).at(-1);
    const ls = last ? (last.sets[i] || last.sets.at(-1)) : null;
    const w = lastWeight(item);
    let r = ls?.r != null ? String(ls.r) : '';
    if (!r) { const m = String(item.it.reps || '').match(/\d+/); r = m ? m[0] : ''; }
    return { w, r };
  }

  function nextWorkout() {
    const list = window.WORKOUTS;
    const last = sessions.at(-1);
    if (!last) return list[0];
    const i = list.findIndex(w => w.id === last.workoutId);
    return list[(i + 1) % list.length] || list[0];
  }

  function ensureActive(w) {
    if (active && active.workoutId === w.id) return true;
    if (active) {
      const other = W(active.workoutId);
      const has = Object.values(active.log).some(a => a.some(s => s.done));
      if (has && !confirm(`Você tem o treino "${other?.name || '?'}" em andamento. Descartar e começar ${w.name}?`)) return false;
    }
    active = { workoutId: w.id, startedAt: Date.now(), log: {}, timer: null };
    saveActive();
    keepAwake();
    return true;
  }
  const firstOpen = items => (items.find(it => itemDone(it) < it.sets) || items[0]).idx;

  /* ---------- tela acesa ---------- */

  let wl = null;
  async function keepAwake() {
    try {
      if (active && !wl && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        wl = await navigator.wakeLock.request('screen');
        wl.addEventListener('release', () => { wl = null; });
      }
    } catch { /* sem suporte */ }
  }

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- sparkline ---------- */
  function spark(vals, w = 320, h = 64) {
    if (vals.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path class="spark-base" d="M8 ${h - 10}H${w - 8}"/>${vals.length ? `<circle class="spark-dot" cx="${w - 12}" cy="${h - 10}" r="5"/>` : ''}</svg>`;
    const min = Math.min(...vals), max = Math.max(...vals), r = max - min || 1;
    const pts = vals.map((v, i) => [10 + i * (w - 24) / (vals.length - 1), h - 12 - (v - min) / r * (h - 26)]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
    }
    const e = pts.at(-1);
    return `<svg class="spark" viewBox="0 0 ${w} ${h}"><path class="spark-area" d="${d}L${e[0]} ${h}L${pts[0][0]} ${h}Z"/><path class="spark-line" d="${d}"/><circle class="spark-ring" cx="${e[0]}" cy="${e[1]}" r="7"/><circle class="spark-dot" cx="${e[0]}" cy="${e[1]}" r="3.2"/></svg>`;
  }

  const mountFigs = () => $$('[data-fig]', app).forEach(el => window.Figure.mount(el, el.dataset.fig));

  /* =========================================================
     TELAS
     ========================================================= */
  let cur = null; // contexto da tela de exercício

  function renderHome() {
    cur = null;
    const next = nextWorkout();
    setTheme(next.theme);
    const now = new Date();
    const month = sessions.filter(s => { const d = new Date(s.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
    const monday = day0(now); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const trained = new Set(sessions.map(s => day0(s.date).getTime()));
    const week = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((l, i) => {
      const d = new Date(monday); d.setDate(d.getDate() + i);
      const cls = [trained.has(d.getTime()) ? 'on' : '', d.getTime() === day0(now).getTime() ? 'today' : ''].join(' ');
      return `<span class="wd ${cls}">${l}</span>`;
    }).join('');

    let resume = '';
    if (active && W(active.workoutId)) {
      const w = W(active.workoutId), items = flatten(w);
      const done = items.reduce((a, it) => a + itemDone(it), 0), total = items.reduce((a, it) => a + it.sets, 0);
      resume = `<a class="resume" href="#/w/${w.id}/e/${firstOpen(items)}">
        <span class="pulse"></span><div><b>Treino em andamento</b><span>${esc(w.name)} · ${done}/${total} séries</span></div>${ic('chev')}</a>`;
    }

    app.innerHTML = `
      <header class="top home-top">
        <span class="brand">${Dots('trein.ACA')}</span>
      </header>
      <section class="stats">
        <div class="stat"><span class="lbl">Este mês</span><div class="big">${Dots(month)}</div><span class="unit">treinos</span></div>
        <a class="stat stat-link" href="#/mes" aria-label="Ver calendário do mês"><span class="lbl">Semana<span class="lbl-go">${ic('chev')}</span></span><div class="week">${week}</div><span class="unit">${now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span></a>
      </section>
      ${resume}
      <h2 class="sec">Programa</h2>
      <div class="cards">
        ${window.WORKOUTS.map(w => {
          const items = flatten(w);
          const last = sessions.filter(s => s.workoutId === w.id).at(-1);
          return `<a class="wcard glass" href="#/w/${w.id}" style="${coverVars(w)}">
            <div class="blob"></div>
            <div class="wcard-top"><span class="wtag">${Dots(w.tag)}</span>${w === next ? '<span class="chip">Próximo</span>' : ''}<span class="go">${ic('chev')}</span></div>
            <div class="wcard-bottom">
              <h3>${esc(w.name)}</h3>
              <p>${items.length} exercícios</p>
              <p class="muted">${last ? 'Último: ' + rel(last.date) : 'Ainda não feito'}</p>
            </div></a>`;
        }).join('')}
      </div>`;
  }

  function renderWorkout(w) {
    cur = null;
    setTheme(w.theme);
    const items = flatten(w);
    const isActive = active && active.workoutId === w.id;
    const blocks = w.blocks.map((b, bi) => {
      const rows = items.filter(it => it.bi === bi).map(it => {
        const wv = wantsWeight(it) ? ((isActive && (getW(it) || (active.log[it.idx] || []).find(x => x.done && x.w)?.w)) || lastWeight(it)) : '';
        const lw = wv ? `<i class="rw">${esc(wv)} kg</i>` : '';
        const d = isActive ? itemDone(it) : 0;
        const pct = Math.round(d / it.sets * 100);
        return `<div class="row ${d >= it.sets ? 'complete' : ''}">
          <a class="row-link" href="#/w/${w.id}/e/${it.idx}">
            <div class="thumb"><div class="thumb-fig" data-fig="${it.id}"></div></div>
            <div class="row-main"><b>${esc(it.ex.name)}</b><span>${esc(presc(it))}${lw}</span></div>
          </a>
          <button class="qchk" data-act="qchk" data-idx="${it.idx}" style="--p:${pct}%" aria-label="Marcar série">
            ${d >= it.sets ? ic('check') : d ? `<span>${d}/${it.sets}</span>` : ic('check')}
          </button></div>`;
      }).join('');
      return `<section class="block">
        <div class="block-h"><h2>${esc(b.name)}</h2></div>
        <div class="rows">${rows}</div></section>`;
    }).join('');

    app.innerHTML = `
      <header class="top">
        <a class="icon-btn" href="#/" aria-label="Voltar">${ic('back')}</a>
        <h1>${esc(w.name)}</h1><span></span>
      </header>
      <section class="hero glass" style="${coverVars(w)}">
        <div class="blob"></div>
        <div class="hero-tag">${Dots(w.tag)}</div>
        <div class="hero-meta">
          <div><span>Nível</span><b>${esc(w.level || '—')}</b></div>
        </div>
      </section>
      ${blocks}
      ${isActive ? `<button class="link-danger" data-act="discard">Descartar treino em andamento</button>` : ''}
      <div class="bottom-bar">
        ${isActive ? `<button class="pill ghost" data-act="finish">${ic('flag')}<span>Finalizar</span></button>` : ''}
        <button class="pill primary" data-act="start"><span>${isActive ? 'Continuar' : 'Começar treino'}</span><span class="arrow">${ic('chev')}</span></button>
      </div>`;
    mountFigs();
  }

  function renderExercise(w, idx) {
    const items = flatten(w);
    const item = items[idx];
    if (!item) { location.replace(`#/w/${w.id}`); return; }
    if (!ensureActive(w)) { location.replace(`#/w/${w.id}`); return; }
    setTheme(w.theme);
    cur = { w, items, item };
    const next = items[idx + 1];
    const hist = historyFor(item.id);

    app.innerHTML = `
      <header class="top">
        <a class="icon-btn" href="#/w/${w.id}" aria-label="Voltar">${ic('back')}</a>
        <div class="top-mid"><span>${esc(item.b.name)}</span><b>${idx + 1} / ${items.length}</b></div>
        <button class="icon-btn" data-act="info" aria-label="Dicas">${ic('info')}</button>
      </header>
      <section class="stage glass">
        <div class="blob"></div>
        <div class="stage-head">
          <h1>${esc(item.ex.name)}</h1>
          <p>${esc(presc(item))}</p>
          ${item.it.tip ? `<span class="chip">${esc(item.it.tip)}</span>` : ''}
        </div>
        <div class="stage-fig" data-fig="${item.id}"></div>
        <ul class="cues" hidden>${(item.ex.cues || []).map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </section>
      ${item.timed ? `
      <section class="timer">
        <div class="timer-dots" id="tdots"></div>
        <div class="ruler"><i id="tmark"></i></div>
        <div class="timer-ctl">
          <button class="round" data-act="treset" aria-label="Zerar">${ic('reset')}</button>
          <button class="round big" data-act="ttoggle" id="tbtn" aria-label="Iniciar">${ic('play')}</button>
          <button class="round" data-act="tskip" aria-label="Concluir">${ic('check')}</button>
        </div>
      </section>` : ''}
      <section class="sets" id="sets"></section>
      <section class="hist">
        ${hist.length ? `
          <div class="hist-h"><span>Última vez · ${rel(hist.at(-1).date)}</span>
          ${best(hist.at(-1).sets) ? `<b>${Dots(kg(best(hist.at(-1).sets)))}<em>kg</em></b>` : ''}</div>
          <p class="hist-sets">${hist.at(-1).sets.map(s => `${s.w != null ? kg(s.w) + ' kg × ' : ''}${s.r ?? '—'}`).join('<i>·</i>')}</p>
          ${hist.length > 1 ? spark(hist.map(h => best(h.sets) || totalReps(h.sets))) : ''}`
        : `<p class="muted">Primeira vez.</p>`}
      </section>
      <nav class="ex-nav">
        <button class="round" data-act="prev" ${idx === 0 ? 'disabled' : ''} aria-label="Anterior">${ic('chevL')}</button>
        ${next
          ? `<button class="pill" data-act="next" id="nextbtn"><span><small>Próximo</small>${esc(next.ex.name)}</span><span class="arrow">${ic('chev')}</span></button>`
          : `<button class="pill" data-act="finish" id="nextbtn"><span><small>Fim</small>Finalizar treino</span><span class="arrow">${ic('flag')}</span></button>`}
      </nav>`;
    mountFigs();
    paintSets();
    if (item.timed) paintTimer(true);
  }

  function setsHTML(item) {
    const log = getLog(item);
    const hasW = wantsWeight(item);
    const first = log.findIndex(s => !s.done);
    const kind = item.timed ? 'timed' : 'r';
    const wbox = hasW ? `<div class="wbox"><span class="wbox-l">Peso<small>todas as séries</small></span>
      <button class="step" data-act="wstep" data-d="-1" aria-label="Menos 1 kg">−</button>
      <label class="fld wfld"><input type="text" inputmode="decimal" autocomplete="off" data-k="wall" value="${esc(getW(item))}" placeholder="${esc(lastWeight(item) || '0')}"><em>kg</em></label>
      <button class="step" data-act="wstep" data-d="1" aria-label="Mais 1 kg">+</button></div>` : '';
    return wbox + `<div class="sets-h"><h3>${item.label === 'Volta' ? 'Voltas' : 'Séries'}</h3><span>${log.filter(s => s.done).length}/${item.sets}</span></div>` +
      log.map((s, i) => {
        const sg = suggest(item, i);
        return `<div class="set ${kind} ${s.done ? 'done' : ''} ${i === first ? 'current' : ''}">
          <span class="set-n">${item.label} ${i + 1}</span>
          ${item.timed ? `<span class="set-t">${dur(item.it.time)}</span>` : `
            <label class="fld"><input type="text" inputmode="numeric" autocomplete="off" data-i="${i}" data-k="r" value="${esc(s.r)}" placeholder="${esc(sg.r)}"><em>reps</em></label>`}
          <button class="chk" data-act="chk" data-i="${i}" aria-label="Concluir série">${ic('check')}</button>
        </div>`;
      }).join('');
  }

  function paintSets() {
    if (!cur) return;
    const el = $('#sets');
    if (el) el.innerHTML = setsHTML(cur.item);
    const all = getLog(cur.item).every(s => s.done);
    $('#nextbtn')?.classList.toggle('ready', all);
  }

  function refreshPlaceholders() {
    $$('#sets input[data-k]').forEach(inp => {
      const sg = suggest(cur.item, +inp.dataset.i);
      if (inp.dataset.k === 'r') inp.placeholder = sg.r;
    });
  }

  /* histórico do mês + backup (antiga tela Evolução, agora no fim do calendário) */
  function extrasHTML(list) {
    const rows = list.slice().reverse().map(s => {
      const w = W(s.workoutId);
      const n = s.entries.reduce((a, e) => a + e.sets.length, 0);
      return `<div class="sess"><div><b>${esc(w?.name || s.workoutId)}</b><span>${fmtDate(s.date)} · ${rel(s.date)} · ${n} séries</span></div>
        <button class="icon-btn sm" data-act="delsess" data-id="${esc(s.id)}" aria-label="Apagar">${ic('x')}</button></div>`;
    }).join('');
    return `${rows ? `<h2 class="sec">Treinos do mês</h2><div class="sess-list">${rows}</div>` : ''}
      <h2 class="sec">Backup</h2>
      <p class="note">Os dados ficam salvos neste aparelho. Exporte de vez em quando para garantir.</p>
      <div class="backup">
        <button class="pill" data-act="export"><span>Exportar</span><span class="arrow">${ic('up')}</span></button>
        <label class="pill"><span>Importar</span><span class="arrow">${ic('down')}</span><input type="file" accept="application/json,.json" id="importfile" hidden></label>
      </div>
      <button class="link-soft" data-act="hardreload">Forçar atualização do app</button>`;
  }
  const rerender = () => { const y = window.scrollY; route(); window.scrollTo(0, y); };

  /* ---------- calendário / evolução por mês ---------- */
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const mkey = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`; };
  const mstart = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1); };
  const mshift = (k, n) => { const d = mstart(k); d.setMonth(d.getMonth() + n); return mkey(d); };
  const mshort = k => MESES[mstart(k).getMonth()].slice(0, 3).toLowerCase();

  function renderMonth(key) {
    cur = null;
    const nowKey = mkey(Date.now());
    if (!/^\d{4}-\d{2}$/.test(key || '')) key = nowKey;
    if (key > nowKey) key = nowKey;
    const firstKey = sessions.length ? mkey(sessions[0].date) : nowKey;
    setTheme(nextWorkout().theme);

    const inMonth = sessions.filter(s => mkey(s.date) === key);
    const byDay = new Map();
    for (const s of inMonth) { const d = new Date(s.date).getDate(); byDay.set(d, [...(byDay.get(d) || []), s]); }

    // grade do mês (semana começa na segunda)
    const start = mstart(key), y = start.getFullYear(), m = start.getMonth();
    const days = new Date(y, m + 1, 0).getDate(), lead = (start.getDay() + 6) % 7;
    const today = day0(Date.now()).getTime();
    let cells = '<span class="cd-pad"></span>'.repeat(lead);
    for (let d = 1; d <= days; d++) {
      const ss = byDay.get(d) || [], t = new Date(y, m, d).getTime();
      const cls = ['cd', ss.length ? 'on' : '', t === today ? 'today' : '', t > today ? 'future' : ''].join(' ');
      cells += `<span class="${cls}">${d}${ss.length ? `<i>${esc(ss.map(s => W(s.workoutId)?.tag || '•').join(''))}</i>` : ''}</span>`;
    }

    const tags = window.WORKOUTS.map(w => ({ w, n: inMonth.filter(s => s.workoutId === w.id).length })).filter(x => x.n);

    // barras: últimos 6 meses
    const keys = Array.from({ length: 6 }, (_, i) => mshift(key, i - 5));
    const counts = keys.map(k => sessions.filter(s => mkey(s.date) === k).length);
    const maxC = Math.max(4, ...counts);
    const bars = keys.map((k, i) => `<a class="mbar ${k === key ? 'sel' : ''} ${k > nowKey ? 'off' : ''}" href="#/mes/${k}">
      <b>${counts[i] || ''}</b><span style="height:${Math.max(4, counts[i] / maxC * 100)}%"></span><em>${mshort(k)}</em></a>`).join('');

    // evolução de cada exercício: melhor marca no mês vs mês anterior com registro
    const ids = [...new Set(sessions.filter(s => mkey(s.date) <= key).flatMap(s => s.entries.filter(e => e.sets.some(x => x.w || x.r)).map(e => e.ex)))];
    const evo = ids.map(id => {
      const h = historyFor(id).filter(x => mkey(x.date) <= key);
      const usesW = h.some(x => best(x.sets) > 0);
      const val = x => (usesW ? best(x.sets) : totalReps(x.sets));
      const byM = new Map();
      for (const x of h) byM.set(mkey(x.date), Math.max(byM.get(mkey(x.date)) ?? 0, val(x)));
      const months = [...byM.keys()].sort();
      if (!byM.has(key)) return null;
      const now = byM.get(key);
      const prevK = months.filter(k => k < key).at(-1);
      const thisM = h.filter(x => mkey(x.date) === key);
      const ref = prevK ? byM.get(prevK) : val(thisM[0]);
      const diff = now - ref;
      const unit = usesW ? 'kg' : 'reps';
      const chip = diff > 0 ? `<span class="delta up">+${kg(diff)} ${unit}</span>` : diff < 0 ? `<span class="delta dn">−${kg(-diff)} ${unit}</span>` : `<span class="delta">=</span>`;
      const from = prevK ? `vs ${mshort(prevK)}` : thisM.length > 1 ? 'no mês' : '1º registro';
      const series = months.slice(-6).map(k => byM.get(k));
      return { name: (window.EXERCISES[id] || { name: id }).name, now, unit, chip, from, series, ref, diff, first: !prevK && thisM.length < 2 };
    }).filter(Boolean).sort((a, b) => b.diff - a.diff);

    const evoHTML = evo.map(e => `<div class="mevo">
        <div class="mevo-l"><b>${esc(e.name)}</b><span>${e.first ? e.from : `${kg(e.ref)} → ${kg(e.now)} ${e.unit} · ${e.from}`}</span></div>
        ${e.first ? '' : e.chip}
        <div class="mevo-v">${Dots(kg(e.now))}<em>${e.unit}</em></div>
      </div>`).join('');

    app.innerHTML = `
      <header class="top">
        <a class="icon-btn" href="#/" aria-label="Voltar">${ic('back')}</a>
        <h1>Calendário</h1><span></span>
      </header>
      <section class="mcal glass">
        <div class="blob"></div>
        <div class="mcal-h">
          <a class="icon-btn sm ${key <= firstKey ? 'dis' : ''}" href="#/mes/${mshift(key, -1)}" aria-label="Mês anterior">${ic('chevL')}</a>
          <div><b>${MESES[m]}</b><span>${y}</span></div>
          <a class="icon-btn sm ${key >= nowKey ? 'dis' : ''}" href="#/mes/${mshift(key, 1)}" aria-label="Próximo mês">${ic('chev')}</a>
        </div>
        <div class="cgrid">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(l => `<span class="cl">${l}</span>`).join('')}${cells}</div>
      </section>
      <section class="mstats">
        <div class="stat"><span class="lbl">Treinos no mês</span><div class="big">${Dots(inMonth.length)}</div></div>
        <div class="stat"><span class="lbl">Por treino</span><div class="mtags">${tags.map(t => `<span><b>${Dots(t.w.tag)}</b>×${t.n}</span>`).join('') || '<em>nenhum</em>'}</div></div>
      </section>
      <h2 class="sec">Por mês</h2>
      <div class="mbars">${bars}</div>
      <h2 class="sec">Evolução em ${MESES[m].toLowerCase()}</h2>
      ${evoHTML ? `<div class="mevo-list">${evoHTML}</div>` : '<p class="empty">Nenhum treino neste mês.</p>'}
      ${extrasHTML(inMonth)}`;
  }

  /* limpa cache e service worker (dados do treino ficam, estão no localStorage) */
  async function hardReload() {
    toast('Atualizando…');
    try {
      if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
      if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    } catch {}
    location.replace(location.pathname + '?u=' + Date.now() + location.hash);
  }

  /* ---------- timers ---------- */
  function timerState(item) {
    if (!active.timer || active.timer.idx !== item.idx) active.timer = { idx: item.idx, left: item.it.time * 1000, endAt: null };
    return active.timer;
  }
  let lastClock = '';
  function paintTimer(force) {
    if (!cur || !cur.item.timed) return;
    const t = timerState(cur.item), total = cur.item.it.time * 1000;
    const left = t.endAt ? t.endAt - Date.now() : t.left;
    const c = clock(left);
    if (force || c !== lastClock) { lastClock = c; const el = $('#tdots'); if (el) el.innerHTML = Dots(c); }
    const m = $('#tmark'); if (m) m.style.left = `${Math.min(100, Math.max(0, (1 - left / total) * 100))}%`;
    const b = $('#tbtn'); if (b && force !== 'skipbtn') {
      const want = t.endAt ? 'pause' : 'play';
      if (b.dataset.state !== want) { b.dataset.state = want; b.innerHTML = ic(want); }
    }
    $('.timer')?.classList.toggle('running', !!t.endAt);
  }
  function markSet(item, i, items) {
    const s = getLog(item)[i], sg = suggest(item, i);
    if (!item.timed) {
      if (wantsWeight(item)) s.w = effW(item);
      if (s.r === '') s.r = sg.r;
    }
    s.done = true; s.at = Date.now();
    afterSet(item, items);
  }
  function completeNextSet(item, items) {
    const log = getLog(item);
    const i = log.findIndex(s => !s.done);
    if (i < 0) return;
    log[i].done = true; log[i].at = Date.now();
    afterSet(item, items);
  }
  function afterSet(item, items) {
    const log = getLog(item);
    if (item.timed && active.timer && active.timer.idx === item.idx) {
      active.timer.endAt = null;
      active.timer.left = log.every(s => s.done) ? 0 : item.it.time * 1000;
    }
  }

  function tick() {
    const now = Date.now();

    const t = active?.timer;
    if (t?.endAt) {
      const left = t.endAt - now;
      if (left <= 0) {
        t.endAt = null;
        const w = W(active.workoutId), items = flatten(w), item = items[t.idx];
        if (item) completeNextSet(item, items);
        flash();
        saveActive();
        if (cur && cur.item.idx === t.idx) { paintSets(); }
      }
    }
    paintTimer();
  }
  function flash() {
    toast('Tempo! ✓');
    const el = $('.timer'); if (el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
  }
  setInterval(tick, 200);

  /* ---------- ações ---------- */
  function finish(w) {
    const items = flatten(w);
    const done = items.reduce((a, it) => a + itemDone(it), 0), total = items.reduce((a, it) => a + it.sets, 0);
    if (done >= total) return saveSession(w);
    closeSheet();
    const el = document.createElement('div');
    el.className = 'sheet-bg'; el.id = 'sheet';
    el.innerHTML = `<div class="sheet">
      <h3>Finalizar treino</h3>
      <p>${done} de ${total} séries marcadas</p>
      <button class="pill primary" data-act="fin-all"><span>Marcar tudo como feito</span><span class="arrow">${ic('check')}</span></button>
      ${done ? `<button class="pill" data-act="fin-some"><span>Salvar só o que marquei</span><span class="arrow">${ic('flag')}</span></button>` : ''}
      <button class="sheet-cancel" data-act="fin-cancel">Cancelar</button></div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('open'));
  }
  function closeSheet() { $('#sheet')?.remove(); }
  function saveSession(w) {
    closeSheet();
    const items = flatten(w);
    const map = new Map();
    for (const it of items) {
      const sets = (active.log[it.idx] || []).filter(s => s.done).map(s => ({ w: num(s.w), r: num(s.r) }));
      if (!sets.length) continue;
      map.set(it.id, [...(map.get(it.id) || []), ...sets]);
    }
    const entries = [...map].map(([ex, sets]) => ({ ex, sets }));
    if (!entries.length) return;
    sessions.push({
      id: Date.now().toString(36), workoutId: w.id,
      date: new Date(active.startedAt).toISOString(),
      min: Math.max(1, Math.round((Date.now() - active.startedAt) / 60000)), entries,
    });
    saveSessions();
    active = null; saveActive(); wl?.release();
    toast('Treino salvo 💪');
    location.hash = '#/';
  }
  function discard() {
    active = null; saveActive(); wl?.release();
    toast('Treino descartado');
    location.hash = '#/';
    route();
  }

  async function exportData() {
    const data = JSON.stringify({ app: 'treino', v: 1, exportedAt: new Date().toISOString(), sessions }, null, 1);
    const name = `treino-backup-${new Date().toLocaleDateString('sv')}.json`;
    const file = new File([data], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function importData(file) {
    try {
      const data = JSON.parse(await file.text());
      const list = Array.isArray(data) ? data : data.sessions;
      if (!Array.isArray(list)) throw new Error('formato');
      const ids = new Set(sessions.map(s => s.id));
      let n = 0;
      migrateIds(list);
      for (const s of list) if (s && s.id && s.entries && !ids.has(s.id)) { sessions.push(s); n++; }
      sessions.sort((a, b) => (a.date < b.date ? -1 : 1));
      saveSessions();
      toast(`${n} ${n === 1 ? 'treino importado' : 'treinos importados'}`);
      rerender();
    } catch { toast('Arquivo inválido'); }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    const w = cur?.w || W((location.hash.match(/#\/w\/([^/]+)/) || [])[1]);
    switch (act) {
      case 'start': {
        if (!ensureActive(w)) return;
        location.hash = `#/w/${w.id}/e/${firstOpen(flatten(w))}`;
        break;
      }
      case 'finish': if (w && active) finish(w); break;
      case 'fin-all': {
        const items = flatten(w);
        items.forEach(it => getLog(it).forEach((x, i) => { if (!x.done) markSet(it, i, items); }));
        saveActive(); saveSession(w);
        break;
      }
      case 'fin-some': saveSession(w); break;
      case 'fin-cancel': closeSheet(); break;
      case 'discard': if (confirm('Descartar o treino em andamento? As séries marcadas serão perdidas.')) discard(); break;
      case 'prev': location.replace(`#/w/${w.id}/e/${cur.item.idx - 1}`); break;
      case 'next': location.replace(`#/w/${w.id}/e/${cur.item.idx + 1}`); break;
      case 'info': { const c = $('.cues'); c.hidden = !c.hidden; b.classList.toggle('on', !c.hidden); break; }
      case 'chk': {
        const i = +b.dataset.i, item = cur.item, s = getLog(item)[i];
        if (s.done) s.done = false; else markSet(item, i, cur.items);
        saveActive(); paintSets(); paintTimer(true);
        break;
      }
      case 'wstep': {
        const n = Math.max(0, (num(effW(cur.item)) || 0) + +b.dataset.d);
        setW(cur.item, kg(n)); saveActive(); paintSets();
        break;
      }
      case 'qchk': {
        if (!ensureActive(w)) return;
        const items = flatten(w), item = items[+b.dataset.idx], log = getLog(item);
        const i = log.findIndex(x => !x.done);
        if (i < 0) log.forEach(x => { x.done = false; }); else markSet(item, i, items);
        saveActive();
        const y = window.scrollY; renderWorkout(w); window.scrollTo(0, y);
        break;
      }
      case 'ttoggle': {
        const t = timerState(cur.item);
        if (t.endAt) { t.left = t.endAt - Date.now(); t.endAt = null; }
        else {
          if (t.left <= 0) t.left = cur.item.it.time * 1000;
          t.endAt = Date.now() + t.left;
        }
        saveActive(); paintTimer(true); tick();
        break;
      }
      case 'treset': { const t = timerState(cur.item); t.endAt = null; t.left = cur.item.it.time * 1000; saveActive(); paintTimer(true); break; }
      case 'tskip': {
        const t = timerState(cur.item); t.endAt = null;
        completeNextSet(cur.item, cur.items); saveActive(); paintSets(); paintTimer(true);
        break;
      }
      case 'export': exportData(); break;
      case 'hardreload': hardReload(); break;
      case 'delsess': {
        const s = sessions.find(x => x.id === b.dataset.id);
        if (s && confirm(`Apagar o treino de ${fmtDate(s.date)}?`)) {
          sessions = sessions.filter(x => x !== s); saveSessions(); rerender();
        }
        break;
      }
    }
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (!cur || !t.dataset || !t.dataset.k) return;
    if (t.dataset.k === 'wall') setW(cur.item, t.value.trim());
    else getLog(cur.item)[+t.dataset.i][t.dataset.k] = t.value.trim();
    saveActive();
    refreshPlaceholders();
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'importfile' && e.target.files[0]) importData(e.target.files[0]);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('#sets input')) {
      const ins = $$('#sets input'); const i = ins.indexOf(e.target);
      if (ins[i + 1]) ins[i + 1].focus(); else e.target.blur();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { keepAwake(); tick(); }
  });

  /* ---------- rotas ---------- */
  function route() {
    closeSheet();
    const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
    const w = parts[0] === 'w' && W(parts[1]);
    if (w && parts[2] === 'e') renderExercise(w, +parts[3]);
    else if (w) renderWorkout(w);
    else if (parts[0] === 'mes' || parts[0] === 'progresso') renderMonth(parts[1]);
    else renderHome();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
  tick();
  if (active) keepAwake();
})();
