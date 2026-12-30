/**
 * Simulador interactivo de MUX 4:1, DEMUX 1:4 y Expansión de Shannon (Subtema 3.4)
 * Resalta la ruta activa en diagrama SVG y evalúa F(A,B,C) = Sum m(1,2,4,7) con cofactores.
 */

export function mountMuxDemuxSimulator(container, { onInteract } = {}) {
  const state = {
    mode: 'mux', // 'mux' | 'demux' | 'shannon'
    en: 1,
    s1: 0,
    s0: 1,
    d: [0, 1, 0, 1], // I0..I3 para MUX 4:1
    din: 1, // DIN para DEMUX 1:4
    varC: 1, // Variable residual C para Shannon
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Selector de circuito y controles</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Modo de simulación</div>
            <div class="segmented" role="group" aria-label="Modo MUX DEMUX Shannon">
              <button type="button" data-mmode="mux" class="active">MUX 4:1</button>
              <button type="button" data-mmode="demux">DEMUX 1:4</button>
              <button type="button" data-mmode="shannon">Shannon F(A,B,C)</button>
            </div>
          </div>
        </div>

        <div class="controls-grid">
          <div class="signal-control">
            <div class="signal-control-head">
              <span id="mx-sel-label">Selector (<code>S1, S0</code>)</span>
              <span id="mx-sel-pill" class="bit-pill bit-1">01 (canal 1)</span>
            </div>
            <div style="display:flex;gap:6px;">
              <button id="mx-btn-s1" type="button" class="btn btn-secondary btn-sm" style="flex:1;">S1 = 0</button>
              <button id="mx-btn-s0" type="button" class="btn btn-secondary btn-sm" style="flex:1;">S0 = 1</button>
            </div>
          </div>

          <div class="signal-control" id="mx-en-ctrl">
            <div class="signal-control-head">
              <span id="mx-aux-label">Habilitación (<code>EN</code>)</span>
              <span id="mx-aux-pill" class="bit-pill bit-1">1</span>
            </div>
            <button id="mx-btn-aux" type="button" class="btn btn-primary btn-sm">Alternar EN</button>
          </div>
        </div>

        <div id="mx-inputs-box" class="bus-control-box" style="margin-top:10px;"></div>

        <div id="mx-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Diagrama de ruteo SVG en vivo</h3>
        <div class="dff-svg-wrap" style="margin-bottom:10px;">
          <svg id="mx-svg" viewBox="0 0 400 220" width="100%" role="img" aria-label="Diagrama SVG interactivo de MUX, DEMUX y Shannon"></svg>
        </div>

        <div id="mx-live-code" class="live-code"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 id="mx-table-title" style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Tabla de operación activa</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead id="mx-thead"></thead>
          <tbody id="mx-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  const btnS1 = container.querySelector('#mx-btn-s1');
  const btnS0 = container.querySelector('#mx-btn-s0');
  const btnAux = container.querySelector('#mx-btn-aux');

  function renderSvg(sel, activeIn, outVal, shannonInputs) {
    const svg = container.querySelector('#mx-svg');

    if (state.mode === 'demux') {
      const ys = [46, 86, 126, 166];
      const yLines = ys
        .map((yPos, idx) => {
          const active = state.en && sel === idx;
          const val = active ? state.din : 0;
          const col = active ? (val ? '#059669' : '#1d4ed8') : '#94a3b8';
          return `
            <line x1="255" y1="${yPos}" x2="345" y2="${yPos}" stroke="${col}" stroke-width="${active ? 3.5 : 2}" />
            <text x="246" y="${yPos + 4}" text-anchor="end" font-family="monospace" font-size="11" font-weight="700" fill="${col}">Y${idx}</text>
            <text x="352" y="${yPos + 4}" font-family="monospace" font-size="12" font-weight="800" fill="${col}">${val}</text>
          `;
        })
        .join('');

      const activeY = ys[sel];
      svg.innerHTML = `
        <!-- Entrada DIN -->
        <line x1="35" y1="106" x2="145" y2="106" stroke="${state.din && state.en ? '#059669' : '#94a3b8'}" stroke-width="3" />
        <text x="30" y="100" font-family="monospace" font-size="12" font-weight="700" fill="#0f2942">DIN=${state.din}</text>

        <!-- Trapecio DEMUX 1:4 -->
        <polygon points="145,62 255,26 255,186 145,150" fill="#f8fafc" stroke="#0f2942" stroke-width="2.4" />
        <text x="200" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#0f2942">DEMUX</text>
        <text x="200" y="117" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">1 : 4</text>

        <!-- Ruta interna activa -->
        ${
          state.en
            ? `<line x1="145" y1="106" x2="255" y2="${activeY}" stroke="#059669" stroke-width="3" stroke-dasharray="5 3" />`
            : ''
        }

        ${yLines}

        <!-- Selector S1, S0 -->
        <line x1="184" y1="163" x2="184" y2="202" stroke="#1d4ed8" stroke-width="2" />
        <line x1="216" y1="173" x2="216" y2="202" stroke="#1d4ed8" stroke-width="2" />
        <text x="184" y="215" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#1d4ed8">S1=${state.s1}</text>
        <text x="216" y="215" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#1d4ed8">S0=${state.s0}</text>
      `;
      return;
    }

    // MUX 4:1 o Shannon (ambos dibujan el trapecio MUX 4:1)
    const ys = [46, 86, 126, 166];
    const isSh = state.mode === 'shannon';
    const inputs = isSh ? shannonInputs : state.d;
    const labels = isSh
      ? [`C (${inputs[0]})`, `~C (${inputs[1]})`, `~C (${inputs[2]})`, `C (${inputs[3]})`]
      : [`I0=${inputs[0]}`, `I1=${inputs[1]}`, `I2=${inputs[2]}`, `I3=${inputs[3]}`];

    const inLines = ys
      .map((yPos, idx) => {
        const active = (isSh || state.en) && sel === idx;
        const col = active ? '#059669' : '#94a3b8';
        return `
          <line x1="76" y1="${yPos}" x2="145" y2="${yPos}" stroke="${col}" stroke-width="${active ? 3.5 : 2}" />
          <text x="70" y="${yPos + 4}" text-anchor="end" font-family="monospace" font-size="11" font-weight="700" fill="${active ? '#065f46' : '#475569'}">${labels[idx]}</text>
          <text x="155" y="${yPos + 4}" font-family="monospace" font-size="10.5" font-weight="700" fill="${col}">I${idx}</text>
        `;
      })
      .join('');

    const activeY = ys[sel];
    const outCol = outVal ? '#059669' : '#1d4ed8';
    svg.innerHTML = `
      ${inLines}
      <!-- Trapecio MUX 4:1 -->
      <polygon points="145,26 255,62 255,150 145,186" fill="#f8fafc" stroke="#0f2942" stroke-width="2.4" />
      <text x="200" y="98" text-anchor="middle" font-size="12" font-weight="800" fill="#0f2942">MUX 4:1</text>
      <text x="200" y="116" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">${isSh ? 'Shannon' : state.en ? 'EN=1' : 'EN=0'}</text>

      <!-- Ruta interna -->
      ${
        isSh || state.en
          ? `<line x1="145" y1="${activeY}" x2="255" y2="106" stroke="#059669" stroke-width="3" stroke-dasharray="5 3" />`
          : ''
      }

      <!-- Salida Y / F -->
      <line x1="255" y1="106" x2="345" y2="106" stroke="${outCol}" stroke-width="3.2" />
      <rect x="345" y="90" width="46" height="32" rx="8" fill="${outVal ? '#ecfdf5' : '#eff6ff'}" stroke="${outCol}" stroke-width="2" />
      <text x="368" y="110" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="${outCol}">${isSh ? 'F' : 'Y'}=${outVal}</text>

      <!-- Selector -->
      <line x1="184" y1="173" x2="184" y2="202" stroke="#1d4ed8" stroke-width="2" />
      <line x1="216" y1="163" x2="216" y2="202" stroke="#1d4ed8" stroke-width="2" />
      <text x="184" y="215" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#1d4ed8">${isSh ? 'A' : 'S1'}=${state.s1}</text>
      <text x="216" y="215" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#1d4ed8">${isSh ? 'B' : 'S0'}=${state.s0}</text>
    `;
  }

  function renderAll() {
    container.querySelectorAll('button[data-mmode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mmode === state.mode);
    });

    const sel = (state.s1 << 1) | state.s0;
    const isSh = state.mode === 'shannon';
    const shannonInputs = [state.varC, state.varC ^ 1, state.varC ^ 1, state.varC];

    container.querySelector('#mx-sel-label').innerHTML = isSh
      ? 'Selectores Shannon (<code>A, B</code>)'
      : 'Selector (<code>S1, S0</code>)';
    container.querySelector('#mx-sel-pill').textContent = `${state.s1}${state.s0} (canal ${sel})`;
    btnS1.textContent = `${isSh ? 'A' : 'S1'} = ${state.s1}`;
    btnS0.textContent = `${isSh ? 'B' : 'S0'} = ${state.s0}`;

    const auxPill = container.querySelector('#mx-aux-pill');
    if (isSh) {
      container.querySelector('#mx-aux-label').innerHTML = 'Variable residual (<code>C</code>)';
      auxPill.textContent = String(state.varC);
      auxPill.className = `bit-pill ${state.varC ? 'bit-1' : 'bit-0'}`;
      btnAux.textContent = `Alternar C (${state.varC ? '1 → 0' : '0 → 1'})`;
    } else {
      container.querySelector('#mx-aux-label').innerHTML = 'Habilitación (<code>EN</code>)';
      auxPill.textContent = String(state.en);
      auxPill.className = `bit-pill ${state.en ? 'bit-1' : 'bit-0'}`;
      btnAux.textContent = state.en ? 'Deshabilitar (EN ← 0)' : 'Habilitar (EN ← 1)';
    }

    const inputsBox = container.querySelector('#mx-inputs-box');
    if (state.mode === 'mux') {
      inputsBox.hidden = false;
      inputsBox.innerHTML = `
        <div class="signal-control-head">
          <span>Entradas de datos (<code>I0 .. I3</code>)</span>
          <span class="tag-mini tag-soon">Canal activo: I${sel}</span>
        </div>
        <div class="bit-btn-group">
          ${[0, 1, 2, 3]
            .map(
              (i) => `
                <button type="button" class="bit-toggle-btn ${state.d[i] ? 'is-one' : ''} ${sel === i ? 'is-selected' : ''}" data-din-idx="${i}">
                  <span class="bit-idx">I${i}</span>
                  <span class="bit-val">${state.d[i]}</span>
                </button>
              `
            )
            .join('')}
        </div>
      `;
      inputsBox.querySelectorAll('button[data-din-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.dataset.dinIdx);
          state.d[i] ^= 1;
          notify();
          renderAll();
        });
      });
    } else if (state.mode === 'demux') {
      inputsBox.hidden = false;
      inputsBox.innerHTML = `
        <div class="signal-control-head">
          <span>Dato único de entrada (<code>DIN</code>)</span>
          <span class="bit-pill ${state.din ? 'bit-1' : 'bit-0'}">${state.din}</span>
        </div>
        <button id="mx-btn-din" type="button" class="btn btn-secondary btn-sm">Alternar DIN (0 / 1)</button>
      `;
      inputsBox.querySelector('#mx-btn-din').addEventListener('click', () => {
        state.din ^= 1;
        notify();
        renderAll();
      });
    } else {
      inputsBox.hidden = true;
    }

    let outVal = 0;
    const banner = container.querySelector('#mx-banner');
    const codeBox = container.querySelector('#mx-live-code');
    const thead = container.querySelector('#mx-thead');
    const tbody = container.querySelector('#mx-tbody');

    if (state.mode === 'mux') {
      outVal = state.en ? state.d[sel] : 0;
      banner.textContent = state.en
        ? `MUX 4:1 activo: S1S0 = ${state.s1}${state.s0} conecta I${sel} (= ${state.d[sel]}) hacia la salida Y = ${outVal}.`
        : 'MUX deshabilitado (EN = 0): salida Y forzada a 0.';
      banner.className = `event-banner ${state.en ? 'is-capture' : ''}`;
      codeBox.innerHTML = `
        <div class="live-code-line">always @(*) begin y = 1'b0; if (en) case (sel)</div>
        ${[0, 1, 2, 3]
          .map(
            (i) =>
              `<div class="live-code-line ${state.en && sel === i ? 'active-capture' : ''}">    2'b${i.toString(2).padStart(2, '0')}: y = d[${i}]; // = ${state.d[i]}</div>`
          )
          .join('')}
        <div class="live-code-line">endcase end</div>
      `;
      container.querySelector('#mx-table-title').textContent = '3. Tabla de operación MUX 4:1';
      thead.innerHTML = '<tr><th>EN</th><th>S1</th><th>S0</th><th>Entrada seleccionada</th><th>Salida Y</th></tr>';
      tbody.innerHTML = [0, 1, 2, 3]
        .map(
          (i) => `
            <tr class="${state.en && sel === i ? 'row-active' : ''}">
              <td class="mono-cell">${state.en}</td>
              <td class="mono-cell">${(i >> 1) & 1}</td>
              <td class="mono-cell">${i & 1}</td>
              <td class="mono-cell">I${i} (= ${state.d[i]})</td>
              <td class="mono-cell">${state.en ? state.d[i] : 0}</td>
            </tr>
          `
        )
        .join('');
    } else if (state.mode === 'demux') {
      outVal = state.en ? state.din : 0;
      const yVec = [0, 1, 2, 3].map((i) => (state.en && sel === i ? state.din : 0));
      banner.textContent = state.en
        ? `DEMUX 1:4 activo: DIN = ${state.din} se enruta a Y[${sel}] → Y[3:0] = ${yVec[3]}${yVec[2]}${yVec[1]}${yVec[0]}.`
        : 'DEMUX deshabilitado (EN = 0): Y[3:0] = 0000.';
      banner.className = `event-banner ${state.en ? 'is-capture' : ''}`;
      codeBox.innerHTML = `
        <div class="live-code-line">always @(*) begin y = 4'b0000; if (en) case (sel)</div>
        ${[0, 1, 2, 3]
          .map(
            (i) =>
              `<div class="live-code-line ${state.en && sel === i ? 'active-capture' : ''}">    2'b${i.toString(2).padStart(2, '0')}: y[${i}] = din; // = ${state.din}</div>`
          )
          .join('')}
        <div class="live-code-line">endcase end</div>
      `;
      container.querySelector('#mx-table-title').textContent = '3. Tabla de operación DEMUX 1:4';
      thead.innerHTML = '<tr><th>EN</th><th>S1</th><th>S0</th><th>Y3</th><th>Y2</th><th>Y1</th><th>Y0</th></tr>';
      tbody.innerHTML = [0, 1, 2, 3]
        .map((i) => {
          const v = [3, 2, 1, 0].map((bit) => (state.en && i === bit ? state.din : 0));
          return `
            <tr class="${state.en && sel === i ? 'row-active' : ''}">
              <td class="mono-cell">${state.en}</td>
              <td class="mono-cell">${(i >> 1) & 1}</td>
              <td class="mono-cell">${i & 1}</td>
              <td class="mono-cell">${v[0]}</td>
              <td class="mono-cell">${v[1]}</td>
              <td class="mono-cell">${v[2]}</td>
              <td class="mono-cell">${v[3]}</td>
            </tr>
          `;
        })
        .join('');
    } else {
      const mIdx = (state.s1 << 2) | (state.s0 << 1) | state.varC;
      outVal = shannonInputs[sel];
      const cofNames = ['C', '~C', '~C', 'C'];
      banner.textContent = `Expansión de Shannon en m${mIdx} (A=${state.s1}, B=${state.s0}, C=${state.varC}): MUX selecciona I${sel} = ${cofNames[sel]} → F = ${outVal}.`;
      banner.className = 'event-banner is-capture';
      codeBox.innerHTML = `
        <div class="live-code-line">// F(A,B,C) = Sum m(1, 2, 4, 7) via MUX 4:1</div>
        <div class="live-code-line active-capture">mux4_1 u_mux (.en(1'b1), .sel({a, b}), .d({c, ~c, ~c, c}), .y(f));</div>
        <div class="live-code-line active-hold">// sel = 2'b${state.s1}${state.s0} -> I${sel} = ${cofNames[sel]} = ${outVal}</div>
      `;
      container.querySelector('#mx-table-title').textContent = '3. Tabla de verdad verificada de F(A,B,C) = Σm(1,2,4,7)';
      thead.innerHTML = '<tr><th>m</th><th>A (S1)</th><th>B (S0)</th><th>C</th><th>Cofactor MUX</th><th>F(A,B,C)</th></tr>';
      tbody.innerHTML = Array.from({ length: 8 }, (_, idx) => {
        const a = (idx >> 2) & 1;
        const b = (idx >> 1) & 1;
        const c = idx & 1;
        const s = (a << 1) | b;
        const f = idx === 1 || idx === 2 || idx === 4 || idx === 7 ? 1 : 0;
        return `
          <tr class="${idx === mIdx ? 'row-active' : ''}">
            <td class="mono-cell">m${idx}</td>
            <td class="mono-cell">${a}</td>
            <td class="mono-cell">${b}</td>
            <td class="mono-cell">${c}</td>
            <td class="mono-cell">I${s} = ${cofNames[s]}</td>
            <td class="mono-cell">${f}</td>
          </tr>
        `;
      }).join('');
    }

    renderSvg(sel, state.d[sel], outVal, shannonInputs);
  }

  container.querySelectorAll('button[data-mmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mmode;
      notify();
      renderAll();
    });
  });

  btnS1.addEventListener('click', () => {
    state.s1 ^= 1;
    notify();
    renderAll();
  });

  btnS0.addEventListener('click', () => {
    state.s0 ^= 1;
    notify();
    renderAll();
  });

  btnAux.addEventListener('click', () => {
    if (state.mode === 'shannon') state.varC ^= 1;
    else state.en ^= 1;
    notify();
    renderAll();
  });

  renderAll();

  return { destroy() {} };
}
