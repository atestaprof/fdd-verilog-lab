/**
 * Comparador interactivo de Estilos HDL (Subtema 2.4 · Práctica 2)
 * Compara Estructural, Dataflow y Conductual sobre compuertas básicas (AND..XNOR)
 * con interruptores A/B, diagrama SVG, tabla de verdad y sentencia Verilog resaltada.
 */

const GATES = [
  { id: 'AND', opCode: 0, fn: (a, b) => a & b, expr: 'a & b', prim: 'and' },
  { id: 'OR', opCode: 1, fn: (a, b) => a | b, expr: 'a | b', prim: 'or' },
  { id: 'NAND', opCode: 2, fn: (a, b) => (a & b) ^ 1, expr: '~(a & b)', prim: 'nand' },
  { id: 'NOR', opCode: 3, fn: (a, b) => (a | b) ^ 1, expr: '~(a | b)', prim: 'nor' },
  { id: 'XOR', opCode: 4, fn: (a, b) => a ^ b, expr: 'a ^ b', prim: 'xor' },
  { id: 'XNOR', opCode: 5, fn: (a, b) => (a ^ b) ^ 1, expr: '~(a ^ b)', prim: 'xnor' },
];

export function mountHdlStylesSimulator(container, { onInteract } = {}) {
  const state = {
    style: 'dataflow', // 'structural' | 'dataflow' | 'behavioral'
    gate: 'XOR',
    a: 1,
    b: 0,
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Estilo de modelado, compuerta e interruptores</h3>

        <div class="sim-mode-bar" style="flex-direction:column;align-items:stretch;gap:10px;">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Estilo de descripción Verilog</div>
            <div class="segmented" role="group" aria-label="Estilo HDL">
              <button type="button" data-hstyle="structural">Estructural</button>
              <button type="button" data-hstyle="dataflow" class="active">Flujo de datos (Dataflow)</button>
              <button type="button" data-hstyle="behavioral">Conductual</button>
            </div>
          </div>

          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Compuerta lógica (Práctica 2)</div>
            <div class="filter-pills" id="hdl-gate-pills">
              ${GATES.map(
                (g) => `<button type="button" class="filter-pill ${g.id === state.gate ? 'active' : ''}" data-hgate="${g.id}">${g.id}</button>`
              ).join('')}
            </div>
          </div>
        </div>

        <div class="controls-grid">
          <div class="signal-control">
            <div class="signal-control-head">
              <span>Entrada <code>a</code></span>
              <span id="hdl-val-a" class="bit-pill bit-1">1</span>
            </div>
            <button id="hdl-btn-a" type="button" class="btn btn-secondary btn-sm">Alternar a (0 / 1)</button>
          </div>

          <div class="signal-control">
            <div class="signal-control-head">
              <span>Entrada <code>b</code></span>
              <span id="hdl-val-b" class="bit-pill bit-0">0</span>
            </div>
            <button id="hdl-btn-b" type="button" class="btn btn-secondary btn-sm">Alternar b (0 / 1)</button>
          </div>
        </div>

        <div id="hdl-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Circuito equivalente y sentencia Verilog activa</h3>

        <div class="dff-svg-wrap" style="margin-bottom:10px;">
          <svg id="hdl-svg" viewBox="0 0 380 140" width="100%" role="img" aria-label="Diagrama SVG de compuerta lógica"></svg>
        </div>

        <div id="hdl-live-code" class="live-code"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 id="hdl-table-title" style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Tabla de verdad verificada (idéntica en los 3 estilos)</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>a</th>
              <th>b</th>
              <th>Estructural</th>
              <th>Dataflow</th>
              <th>Conductual</th>
            </tr>
          </thead>
          <tbody id="hdl-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  function renderSvg(g, y) {
    const svg = container.querySelector('#hdl-svg');
    const cA = state.a ? '#059669' : '#94a3b8';
    const cB = state.b ? '#059669' : '#94a3b8';
    const cY = y ? '#059669' : '#1d4ed8';
    const inverted = g.id === 'NAND' || g.id === 'NOR' || g.id === 'XNOR';

    svg.innerHTML = `
      <line x1="34" y1="48" x2="128" y2="48" stroke="${cA}" stroke-width="3" />
      <line x1="34" y1="92" x2="128" y2="92" stroke="${cB}" stroke-width="3" />
      <text x="28" y="52" text-anchor="end" font-family="monospace" font-size="13" font-weight="800" fill="${cA}">a=${state.a}</text>
      <text x="28" y="96" text-anchor="end" font-family="monospace" font-size="13" font-weight="800" fill="${cB}">b=${state.b}</text>

      <rect x="128" y="26" width="122" height="88" rx="16" fill="#f8fafc" stroke="#0f2942" stroke-width="2.5" />
      <text x="189" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#0f2942">${g.id}</text>
      <text x="189" y="88" text-anchor="middle" font-family="monospace" font-size="11" fill="#64748b">${g.expr}</text>
      ${inverted ? `<circle cx="256" cy="70" r="6" fill="#ffffff" stroke="#0f2942" stroke-width="2.4" />` : ''}

      <line x1="${inverted ? 262 : 250}" y1="70" x2="322" y2="70" stroke="${cY}" stroke-width="3.2" />
      <rect x="322" y="52" width="48" height="36" rx="8" fill="${y ? '#ecfdf5' : '#eff6ff'}" stroke="${cY}" stroke-width="2" />
      <text x="346" y="75" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="${cY}">y=${y}</text>
    `;
  }

  function renderCode(g, y) {
    const box = container.querySelector('#hdl-live-code');
    if (state.style === 'structural') {
      box.innerHTML = `
        <div class="live-code-line">// Estilo ESTRUCTURAL (primitiva directa, puerto output wire)</div>
        <div class="live-code-line">module gate_demo (input wire a, b, output wire y);</div>
        <div class="live-code-line active-capture">    ${g.prim} u_${g.prim} (y, a, b); // a=${state.a}, b=${state.b} -&gt; y=${y}</div>
        <div class="live-code-line">endmodule</div>
      `;
    } else if (state.style === 'dataflow') {
      box.innerHTML = `
        <div class="live-code-line">// Estilo FLUJO DE DATOS (sentencia concurrente assign, output wire)</div>
        <div class="live-code-line">module gate_demo (input wire a, b, output wire y);</div>
        <div class="live-code-line active-capture">    assign y = ${g.expr}; // a=${state.a}, b=${state.b} -&gt; y=${y}</div>
        <div class="live-code-line">endmodule</div>
      `;
    } else {
      box.innerHTML = `
        <div class="live-code-line">// Estilo CONDUCTUAL (bloque always @(*) sin latches, output reg)</div>
        <div class="live-code-line">always @(*) begin</div>
        <div class="live-code-line">    y = 1'b0; // Valor por defecto</div>
        <div class="live-code-line active-capture">    3'd${g.opCode}: y = ${g.expr}; // op=${g.id}: a=${state.a}, b=${state.b} -&gt; y=${y}</div>
        <div class="live-code-line">end</div>
      `;
    }
  }

  function renderAll() {
    const g = GATES.find((item) => item.id === state.gate) || GATES[0];
    const y = g.fn(state.a, state.b);

    container.querySelectorAll('button[data-hstyle]').forEach((b) => {
      b.classList.toggle('active', b.dataset.hstyle === state.style);
    });
    container.querySelectorAll('button[data-hgate]').forEach((b) => {
      b.classList.toggle('active', b.dataset.hgate === state.gate);
    });

    const vA = container.querySelector('#hdl-val-a');
    vA.textContent = String(state.a);
    vA.className = `bit-pill ${state.a ? 'bit-1' : 'bit-0'}`;
    const vB = container.querySelector('#hdl-val-b');
    vB.textContent = String(state.b);
    vB.className = `bit-pill ${state.b ? 'bit-1' : 'bit-0'}`;

    const styleName =
      state.style === 'structural'
        ? 'Estructural (wire + primitiva)'
        : state.style === 'dataflow'
          ? 'Flujo de datos (wire + assign concurrente)'
          : 'Conductual (reg + always @(*) libre de latches)';

    const banner = container.querySelector('#hdl-banner');
    banner.textContent = `${g.id} en estilo ${styleName}: con a = ${state.a}, b = ${state.b} la salida sintetizada es y = ${y}.`;
    banner.className = 'event-banner is-capture';

    renderSvg(g, y);
    renderCode(g, y);

    container.querySelector('#hdl-table-title').textContent = `3. Tabla de verdad de ${g.id} (equivalencia exacta entre los 3 estilos)`;
    container.querySelector('#hdl-tbody').innerHTML = [0, 1, 2, 3]
      .map((idx) => {
        const a = (idx >> 1) & 1;
        const b = idx & 1;
        const out = g.fn(a, b);
        const active = a === state.a && b === state.b;
        return `
          <tr class="${active ? 'row-active' : ''}">
            <td class="mono-cell">${a}</td>
            <td class="mono-cell">${b}</td>
            <td class="mono-cell">${out}</td>
            <td class="mono-cell">${out}</td>
            <td class="mono-cell">${out}</td>
          </tr>
        `;
      })
      .join('');
  }

  container.querySelectorAll('button[data-hstyle]').forEach((b) => {
    b.addEventListener('click', () => {
      state.style = b.dataset.hstyle;
      notify();
      renderAll();
    });
  });

  container.querySelectorAll('button[data-hgate]').forEach((b) => {
    b.addEventListener('click', () => {
      state.gate = b.dataset.hgate;
      notify();
      renderAll();
    });
  });

  container.querySelector('#hdl-btn-a').addEventListener('click', () => {
    state.a ^= 1;
    notify();
    renderAll();
  });

  container.querySelector('#hdl-btn-b').addEventListener('click', () => {
    state.b ^= 1;
    notify();
    renderAll();
  });

  renderAll();
  return { destroy() {} };
}
