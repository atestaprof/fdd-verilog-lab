/**
 * Evaluador seguro de expresiones booleanas (hasta 3 variables A, B, C) sin eval() (Subtema 1.2)
 * Verifica equivalencia paso a paso entre expresión original y simplificada en tabla de verdad.
 */

const PRESETS = [
  { label: '1.ª Ley De Morgan', orig: "(A * B)'", simp: "A' + B'" },
  { label: '2.ª Ley De Morgan', orig: "(A + B)'", simp: "A' * B'" },
  { label: 'Absorción', orig: 'A + A*B', simp: 'A' },
  { label: 'Consenso', orig: "A*B + A'*C + B*C", simp: "A*B + A'*C" },
  { label: 'Reto 1.2', orig: "A'*B*C' + A'*B*C + A*B*C' + A*B*C", simp: 'B' },
];

// Tokenizador + parser recursivo descendente seguro (sin eval)
function tokenizeBool(input) {
  const s = String(input || '').trim();
  if (!s) throw new Error('La expresión está vacía.');
  const raw = [];
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (/\s/.test(ch)) continue;
    const up = ch.toUpperCase();
    if (up === 'A' || up === 'B' || up === 'C') {
      raw.push({ type: 'VAR', val: up });
    } else if (ch === '0' || ch === '1') {
      raw.push({ type: 'CONST', val: Number(ch) });
    } else if (ch === '(' || ch === ')') {
      raw.push({ type: ch });
    } else if (ch === "'" ) {
      raw.push({ type: 'POST_NOT' });
    } else if (ch === '~' || ch === '!') {
      raw.push({ type: 'PRE_NOT' });
    } else if (ch === '&' || ch === '*' || ch === '·' || ch === '.') {
      raw.push({ type: 'AND' });
    } else if (ch === '|' || ch === '+') {
      raw.push({ type: 'OR' });
    } else if (ch === '^') {
      raw.push({ type: 'XOR' });
    } else {
      throw new Error(`Símbolo no reconocido: «${ch}». Usa A, B, C, 0, 1, +, *, ', ~, ^ y paréntesis.`);
    }
  }

  // Insertar AND implícito (ej. AB -> A & B, A'B -> A' & B, A(B+C) -> A & (B+C))
  const tokens = [];
  for (let i = 0; i < raw.length; i += 1) {
    const cur = raw[i];
    if (i > 0) {
      const prev = raw[i - 1];
      const prevEndsAtom = prev.type === 'VAR' || prev.type === 'CONST' || prev.type === ')' || prev.type === 'POST_NOT';
      const curStartsAtom = cur.type === 'VAR' || cur.type === 'CONST' || cur.type === '(' || cur.type === 'PRE_NOT';
      if (prevEndsAtom && curStartsAtom) {
        tokens.push({ type: 'AND' });
      }
    }
    tokens.push(cur);
  }
  return tokens;
}

function compileBoolExpression(exprStr) {
  const tokens = tokenizeBool(exprStr);
  let pos = 0;

  function peek() {
    return tokens[pos] || null;
  }

  function parseOr() {
    let left = parseXor();
    while (peek() && peek().type === 'OR') {
      pos += 1;
      const right = parseXor();
      const l = left;
      const r = right;
      left = (env) => (l(env) | r(env)) & 1;
    }
    return left;
  }

  function parseXor() {
    let left = parseAnd();
    while (peek() && peek().type === 'XOR') {
      pos += 1;
      const right = parseAnd();
      const l = left;
      const r = right;
      left = (env) => (l(env) ^ r(env)) & 1;
    }
    return left;
  }

  function parseAnd() {
    let left = parseUnary();
    while (peek() && peek().type === 'AND') {
      pos += 1;
      const right = parseUnary();
      const l = left;
      const r = right;
      left = (env) => (l(env) & r(env)) & 1;
    }
    return left;
  }

  function parseUnary() {
    if (peek() && peek().type === 'PRE_NOT') {
      pos += 1;
      const sub = parseUnary();
      return (env) => sub(env) ^ 1;
    }
    let node = parsePrimary();
    while (peek() && peek().type === 'POST_NOT') {
      pos += 1;
      const prev = node;
      node = (env) => prev(env) ^ 1;
    }
    return node;
  }

  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error('Expresión incompleta al final.');
    if (t.type === 'VAR') {
      pos += 1;
      return (env) => env[t.val];
    }
    if (t.type === 'CONST') {
      pos += 1;
      return () => t.val;
    }
    if (t.type === '(') {
      pos += 1;
      const inner = parseOr();
      if (!peek() || peek().type !== ')') {
        throw new Error('Falta cerrar un paréntesis «)».');
      }
      pos += 1;
      return inner;
    }
    throw new Error('Token inesperado en la expresión.');
  }

  const fn = parseOr();
  if (pos < tokens.length) {
    throw new Error('Sobran símbolos o paréntesis al final de la expresión.');
  }
  return fn;
}

export function mountBoolAlgSimulator(container, { onInteract } = {}) {
  const state = {
    orig: PRESETS[0].orig,
    simp: PRESETS[0].simp,
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Expresiones booleanas (A, B, C)</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary);">
          Operadores admitidos: <code>+</code> o <code>|</code> (OR), <code>*</code> o <code>&amp;</code> (AND, o yuxtaposición <code>AB</code>), <code>'</code> o <code>~</code> (NOT), <code>^</code> (XOR) y paréntesis.
        </p>

        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">
          <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700;color:var(--navy-900);">
            <span>Expresión Original (<code>F1</code>)</span>
            <input id="ba-orig" class="search-input" type="text" value="${escapeAttr(state.orig)}" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700;color:var(--navy-900);">
            <span>Expresión Simplificada / Comparada (<code>F2</code>)</span>
            <input id="ba-simp" class="search-input" type="text" value="${escapeAttr(state.simp)}" />
          </label>
        </div>

        <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:6px;text-transform:uppercase;">Presets de teoremas clásicos</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;" id="ba-presets">
          ${PRESETS.map(
            (p, idx) => `<button type="button" class="btn btn-secondary btn-sm" data-bpre="${idx}">${p.label}</button>`
          ).join('')}
        </div>

        <div id="ba-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Formas canónicas de F1</h3>
        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box">
            <span class="metric-label">SOP · Minitérminos (F1=1)</span>
            <span id="ba-sop" class="metric-value" style="font-size:14px;">Σm(...)</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">POS · Maxitérminos (F1=0)</span>
            <span id="ba-pos" class="metric-value" style="font-size:14px;">ΠM(...)</span>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>m</th>
                <th>A</th>
                <th>B</th>
                <th>C</th>
                <th>Original (F1)</th>
                <th>Comparada (F2)</th>
                <th>¿Coincide?</th>
              </tr>
            </thead>
            <tbody id="ba-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const origInput = container.querySelector('#ba-orig');
  const simpInput = container.querySelector('#ba-simp');

  function renderAll() {
    const banner = container.querySelector('#ba-banner');
    const tbody = container.querySelector('#ba-tbody');
    const sopEl = container.querySelector('#ba-sop');
    const posEl = container.querySelector('#ba-pos');

    let fn1;
    let fn2;
    try {
      fn1 = compileBoolExpression(state.orig);
    } catch (e) {
      banner.textContent = `Error en F1: ${e.message}`;
      banner.className = 'event-banner is-reset';
      tbody.innerHTML = '';
      sopEl.textContent = '—';
      posEl.textContent = '—';
      return;
    }

    try {
      fn2 = compileBoolExpression(state.simp);
    } catch (e) {
      banner.textContent = `Error en F2: ${e.message}`;
      banner.className = 'event-banner is-reset';
      tbody.innerHTML = '';
      return;
    }

    const mins = [];
    const maxs = [];
    const diffs = [];
    const rows = [];

    for (let i = 0; i < 8; i += 1) {
      const env = { A: (i >> 2) & 1, B: (i >> 1) & 1, C: i & 1 };
      const v1 = fn1(env);
      const v2 = fn2(env);
      if (v1) mins.push(i);
      else maxs.push(i);
      const same = v1 === v2;
      if (!same) diffs.push(`m${i}`);
      rows.push(`
        <tr class="${!same ? 'row-active-reset' : v1 ? 'row-active' : ''}">
          <td class="mono-cell">m${i}</td>
          <td class="mono-cell">${env.A}</td>
          <td class="mono-cell">${env.B}</td>
          <td class="mono-cell">${env.C}</td>
          <td class="mono-cell">${v1}</td>
          <td class="mono-cell">${v2}</td>
          <td class="mono-cell">${same ? '✓' : '✕'}</td>
        </tr>
      `);
    }

    tbody.innerHTML = rows.join('');
    sopEl.textContent = mins.length ? `Σm(${mins.join(', ')})` : '0 (ninguno)';
    posEl.textContent = maxs.length ? `ΠM(${maxs.join(', ')})` : '1 (ninguno)';

    if (diffs.length === 0) {
      banner.textContent = '✓ EQUIVALENTES: F1 y F2 producen exactamente la misma salida en las 8 combinaciones.';
      banner.className = 'event-banner is-capture';
    } else {
      banner.textContent = `✕ NO EQUIVALENTES: difieren en ${diffs.join(', ')}. Revisa tu simplificación.`;
      banner.className = 'event-banner is-reset';
    }
  }

  origInput.addEventListener('input', () => {
    state.orig = origInput.value;
    notify();
    renderAll();
  });

  simpInput.addEventListener('input', () => {
    state.simp = simpInput.value;
    notify();
    renderAll();
  });

  container.querySelectorAll('button[data-bpre]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = PRESETS[Number(b.dataset.bpre)];
      if (!p) return;
      state.orig = p.orig;
      state.simp = p.simp;
      origInput.value = p.orig;
      simpInput.value = p.simp;
      notify();
      renderAll();
    });
  });

  renderAll();
  return { destroy() {} };
}

function escapeAttr(t) {
  return String(t ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}
