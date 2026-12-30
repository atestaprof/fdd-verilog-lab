/**
 * Banco de pruebas interactivo del Caso Integrador (Subtema 1.5)
 * Sistema de Alarma por Mayoría de 4 Sensores: F(A,B,C,D) = AB + ACD + BCD
 */

const MIN_SET = new Set([7, 11, 12, 13, 14, 15]);

export function mountCombProblemSimulator(container, { onInteract } = {}) {
  const state = {
    a: 1, // Sensor crítico temperatura
    b: 1, // Sensor crítico presión
    c: 0, // Sensor auxiliar 1
    d: 0, // Sensor auxiliar 2
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Sensores industriales de entrada (A, B, C, D)</h3>

        <div class="bus-control-box" style="margin-bottom:10px;">
          <div class="signal-control-head">
            <span>Sensores <code>A, B</code> (críticos) y <code>C, D</code> (auxiliares)</span>
            <span id="cp-m-pill" class="bit-pill bit-1">m12 (1100)</span>
          </div>
          <div class="bit-btn-group" id="cp-bits"></div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
          <button type="button" class="btn btn-secondary btn-sm" data-cppre="1,1,0,0">m12: A&amp;B críticos</button>
          <button type="button" class="btn btn-secondary btn-sm" data-cppre="0,1,1,1">m7: Mayoría BCD</button>
          <button type="button" class="btn btn-secondary btn-sm" data-cppre="1,0,1,1">m11: Mayoría ACD</button>
          <button type="button" class="btn btn-secondary btn-sm" data-cppre="0,0,1,1">m3: Solo C&amp;D (0)</button>
        </div>

        <div id="cp-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Diagrama lógico SVG (F = AB + ACD + BCD) y Verilog</h3>
        <div class="dff-svg-wrap" style="margin-bottom:10px;">
          <svg id="cp-svg" viewBox="0 0 400 185" width="100%" role="img" aria-label="Diagrama lógico de compuertas AND-OR del sistema de alarma"></svg>
        </div>

        <div id="cp-live-code" class="live-code"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Tabla de verdad completa (m0 – m15, minitérmino actual resaltado)</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>m</th>
              <th>A</th>
              <th>B</th>
              <th>C</th>
              <th>D</th>
              <th>Sensores activos</th>
              <th>alarm</th>
              <th>Regla / Término mínimo</th>
            </tr>
          </thead>
          <tbody id="cp-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  function renderSvg(tAB, tACD, tBCD, alarm) {
    const svg = container.querySelector('#cp-svg');
    const cAB = tAB ? '#dc2626' : '#94a3b8';
    const cACD = tACD ? '#dc2626' : '#94a3b8';
    const cBCD = tBCD ? '#dc2626' : '#94a3b8';
    const cOut = alarm ? '#dc2626' : '#059669';

    svg.innerHTML = `
      <!-- Bloque AND 1: A & B -->
      <rect x="64" y="16" width="96" height="40" rx="8" fill="${tAB ? '#fef2f2' : '#f8fafc'}" stroke="${cAB}" stroke-width="2" />
      <text x="112" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="${cAB}">AND · A·B</text>
      <text x="112" y="49" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#475569">${state.a}&amp;${state.b} = ${tAB}</text>

      <!-- Bloque AND 2: A & C & D -->
      <rect x="64" y="72" width="96" height="40" rx="8" fill="${tACD ? '#fef2f2' : '#f8fafc'}" stroke="${cACD}" stroke-width="2" />
      <text x="112" y="90" text-anchor="middle" font-size="11" font-weight="800" fill="${cACD}">AND · A·C·D</text>
      <text x="112" y="105" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#475569">${state.a}&amp;${state.c}&amp;${state.d} = ${tACD}</text>

      <!-- Bloque AND 3: B & C & D -->
      <rect x="64" y="128" width="96" height="40" rx="8" fill="${tBCD ? '#fef2f2' : '#f8fafc'}" stroke="${cBCD}" stroke-width="2" />
      <text x="112" y="146" text-anchor="middle" font-size="11" font-weight="800" fill="${cBCD}">AND · B·C·D</text>
      <text x="112" y="161" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#475569">${state.b}&amp;${state.c}&amp;${state.d} = ${tBCD}</text>

      <!-- Cables hacia OR -->
      <polyline points="160,36 200,36 200,76 226,76" fill="none" stroke="${cAB}" stroke-width="${tAB ? 3 : 1.8}" />
      <line x1="160" y1="92" x2="226" y2="92" stroke="${cACD}" stroke-width="${tACD ? 3 : 1.8}" />
      <polyline points="160,148 200,148 200,108 226,108" fill="none" stroke="${cBCD}" stroke-width="${tBCD ? 3 : 1.8}" />

      <!-- Bloque OR -->
      <rect x="226" y="64" width="66" height="56" rx="14" fill="${alarm ? '#fef2f2' : '#f8fafc'}" stroke="${cOut}" stroke-width="2.4" />
      <text x="259" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="${cOut}">OR</text>

      <!-- Salida ALARM -->
      <line x1="292" y1="92" x2="324" y2="92" stroke="${cOut}" stroke-width="3" />
      <rect x="324" y="72" width="68" height="40" rx="10" fill="${alarm ? '#dc2626' : '#ecfdf5'}" stroke="${cOut}" stroke-width="2" />
      <text x="358" y="90" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="800" fill="${alarm ? '#ffffff' : '#065f46'}">ALARM</text>
      <text x="358" y="105" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="${alarm ? '#ffffff' : '#065f46'}">= ${alarm}</text>
    `;
  }

  function renderAll() {
    const m = (state.a << 3) | (state.b << 2) | (state.c << 1) | state.d;
    const count = state.a + state.b + state.c + state.d;
    const tAB = state.a & state.b;
    const tACD = state.a & state.c & state.d;
    const tBCD = state.b & state.c & state.d;
    const alarm = tAB | tACD | tBCD;

    const pill = container.querySelector('#cp-m-pill');
    pill.textContent = `m${m} (${m.toString(2).padStart(4, '0')})`;
    pill.className = `bit-pill ${alarm ? 'bit-alert' : 'bit-0'}`;

    const bitsEl = container.querySelector('#cp-bits');
    const items = [
      { key: 'a', lbl: 'A (Crít.1)', val: state.a },
      { key: 'b', lbl: 'B (Crít.2)', val: state.b },
      { key: 'c', lbl: 'C (Aux.1)', val: state.c },
      { key: 'd', lbl: 'D (Aux.2)', val: state.d },
    ];
    bitsEl.innerHTML = items
      .map(
        (it) => `
          <button type="button" class="bit-toggle-btn ${it.val ? 'is-one' : ''}" data-skey="${it.key}">
            <span class="bit-idx">${it.lbl}</span>
            <span class="bit-val">${it.val}</span>
          </button>
        `
      )
      .join('');
    bitsEl.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        state[b.dataset.skey] ^= 1;
        notify();
        renderAll();
      });
    });

    const activeTerms = [];
    if (tAB) activeTerms.push('A·B');
    if (tACD) activeTerms.push('A·C·D');
    if (tBCD) activeTerms.push('B·C·D');

    const banner = container.querySelector('#cp-banner');
    if (alarm) {
      banner.textContent = `¡ALARMA ACTIVA (alarm = 1) en m${m}! Sensores activos: ${count}/4. Término(s) disparado(s): ${activeTerms.join(', ')}.`;
      banner.className = 'event-banner is-reset';
    } else {
      banner.textContent = `Sistema en operación normal (alarm = 0) en m${m}. Sensores activos: ${count}/4 (ningún término activo).`;
      banner.className = 'event-banner is-capture';
    }

    container.querySelector('#cp-live-code').innerHTML = `
      <div class="live-code-line">// Ecuación mínima Verilog-2001 (alarm_majority_min)</div>
      <div class="live-code-line ${alarm ? 'active-reset' : 'active-capture'}">assign alarm = (a &amp; b) | (a &amp; c &amp; d) | (b &amp; c &amp; d); // = ${alarm}</div>
      <div class="live-code-line active-hold">// AB=${tAB}, ACD=${tACD}, BCD=${tBCD} (m${m})</div>
    `;

    container.querySelector('#cp-tbody').innerHTML = Array.from({ length: 16 }, (_, idx) => {
      const a = (idx >> 3) & 1;
      const b = (idx >> 2) & 1;
      const c = (idx >> 1) & 1;
      const d = idx & 1;
      const cnt = a + b + c + d;
      const out = MIN_SET.has(idx) ? 1 : 0;
      const reason =
        a && b
          ? 'A·B (críticos)'
          : cnt >= 3
            ? a
              ? 'A·C·D (mayoría)'
              : 'B·C·D (mayoría)'
            : 'Normal';
      const cls = idx === m ? (out ? 'row-active-reset' : 'row-active') : '';
      return `
        <tr class="${cls}">
          <td class="mono-cell">m${idx}</td>
          <td class="mono-cell">${a}</td>
          <td class="mono-cell">${b}</td>
          <td class="mono-cell">${c}</td>
          <td class="mono-cell">${d}</td>
          <td class="mono-cell">${cnt}</td>
          <td class="mono-cell">${out}</td>
          <td>${reason}</td>
        </tr>
      `;
    }).join('');

    renderSvg(tAB, tACD, tBCD, alarm);
  }

  container.querySelectorAll('button[data-cppre]').forEach((b) => {
    b.addEventListener('click', () => {
      const [a, bVal, c, d] = b.dataset.cppre.split(',').map(Number);
      state.a = a;
      state.b = bVal;
      state.c = c;
      state.d = d;
      notify();
      renderAll();
    });
  });

  renderAll();
  return { destroy() {} };
}
