/**
 * Simulador interactivo de Latches SR, JK, T y D (Subtema 4.3)
 * Interruptores de entradas + señal EN (sensible por nivel), tabla de estado actual/siguiente,
 * detección de estado prohibido (SR=11) / race-around (JK=11, T=1) y waveform en vivo.
 */

export function mountLatchesSimulator(container, { onInteract } = {}) {
  const MAX_SAMPLES = 40;

  const state = {
    type: 'D', // 'SR' | 'JK' | 'T' | 'D'
    en: 1,
    inA: 0, // S, J, T o D
    inB: 0, // R o K (solo SR / JK)
    q: 0,
    prevQ: 0,
    invalid: false,
    raceAround: false,
    lastEvent:
      'Latch D en modo transparente (EN = 1). Cambia D para ver cómo Q sigue inmediatamente a la entrada sin esperar un flanco.',
    lastKind: 'capture',
    history: [],
  };

  function inputNames() {
    if (state.type === 'SR') return ['S', 'R'];
    if (state.type === 'JK') return ['J', 'K'];
    if (state.type === 'T') return ['T', null];
    return ['D', null];
  }

  function pushSample(marker = 'none') {
    state.history.push({
      en: state.en,
      inA: state.inA,
      inB: state.inB,
      q: state.invalid ? -1 : state.q,
      qn: state.invalid ? -1 : state.q ? 0 : 1,
      marker,
    });
    if (state.history.length > MAX_SAMPLES) {
      state.history.shift();
    }
  }

  function seedHistory() {
    state.history = [];
    for (let i = 0; i < 6; i += 1) {
      pushSample('none');
    }
  }

  seedHistory();

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Selector de Latch e interruptores</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Tipo de Latch</div>
            <div class="segmented" role="group" aria-label="Tipo de Latch">
              <button type="button" data-ltype="SR">Latch SR</button>
              <button type="button" data-ltype="JK">Latch JK</button>
              <button type="button" data-ltype="T">Latch T</button>
              <button type="button" data-ltype="D" class="active">Latch D</button>
            </div>
          </div>
        </div>

        <div class="controls-grid">
          <div class="signal-control">
            <div class="signal-control-head">
              <span>Habilitación (<code>EN</code>)</span>
              <span id="lt-val-en" class="bit-pill bit-1">1</span>
            </div>
            <button id="lt-btn-en" type="button" class="btn btn-primary btn-sm">Deshabilitar (EN ← 0)</button>
          </div>

          <div class="signal-control">
            <div class="signal-control-head">
              <span>Entrada <code id="lt-lbl-a">D</code></span>
              <span id="lt-val-a" class="bit-pill bit-0">0</span>
            </div>
            <button id="lt-btn-a" type="button" class="btn btn-secondary btn-sm">Alternar D (0 / 1)</button>
          </div>
        </div>

        <div id="lt-ctrl-b-wrap" class="signal-control" hidden style="margin-bottom:10px;">
          <div class="signal-control-head">
            <span>Entrada <code id="lt-lbl-b">R</code></span>
            <span id="lt-val-b" class="bit-pill bit-0">0</span>
          </div>
          <button id="lt-btn-b" type="button" class="btn btn-secondary btn-sm">Alternar R (0 / 1)</button>
        </div>

        <div id="lt-event-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Estado actual y modelo Verilog</h3>
        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box">
            <span class="metric-label">Ventana EN</span>
            <span id="lt-m-window" class="metric-value" style="font-size:15px;">Transparente</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Salida Q</span>
            <span id="lt-m-q" class="metric-value">0</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Salida Q_n</span>
            <span id="lt-m-qn" class="metric-value">1</span>
          </div>
        </div>

        <div id="lt-live-code" class="live-code" aria-label="Fragmento Verilog del latch seleccionado"></div>
      </div>
    </div>

    <div class="waveform-card">
      <div class="waveform-header">
        <div>
          <h3 style="margin:0 0 2px;font-size:16px;color:#0f2942;">3. Diagrama de tiempo (Waveform) — Ventana de transparencia en vivo</h3>
          <div class="waveform-legend" id="lt-legend"></div>
        </div>
        <button id="lt-clear-wave" type="button" class="btn btn-secondary btn-sm">Limpiar cronograma</button>
      </div>
      <div class="waveform-canvas-wrap">
        <canvas id="lt-waveform-canvas" class="sim-canvas-el" aria-label="Waveform interactivo de Latches"></canvas>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">4. Tabla de estado actual / siguiente</h3>
      <div class="table-wrap" style="margin-bottom:14px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>EN</th>
              <th id="lt-th-in">Entradas</th>
              <th>Q(t) anterior</th>
              <th>Q(t+1) actual</th>
              <th>Q_n(t+1)</th>
              <th>Comportamiento</th>
            </tr>
          </thead>
          <tbody>
            <tr id="lt-live-row" class="row-active">
              <td class="mono-cell" id="lt-td-en">1</td>
              <td class="mono-cell" id="lt-td-in">D=0</td>
              <td class="mono-cell" id="lt-td-prevq">0</td>
              <td class="mono-cell" id="lt-td-q">0</td>
              <td class="mono-cell" id="lt-td-qn">1</td>
              <td id="lt-td-action">Transparente</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 style="margin:0 0 8px;font-size:13.5px;color:#475569;text-transform:uppercase;letter-spacing:0.04em;">
        Tabla característica del Latch seleccionado
      </h4>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>EN</th>
              <th id="lt-th-ref">Entradas</th>
              <th>Q(t+1)</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody id="lt-truth-body"></tbody>
        </table>
      </div>
    </div>
  `;

  const btnEn = container.querySelector('#lt-btn-en');
  const btnA = container.querySelector('#lt-btn-a');
  const btnB = container.querySelector('#lt-btn-b');
  const ctrlBWrap = container.querySelector('#lt-ctrl-b-wrap');
  const btnClear = container.querySelector('#lt-clear-wave');
  const canvas = container.querySelector('#lt-waveform-canvas');

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function evaluate(reason) {
    state.prevQ = state.q;
    state.invalid = false;
    state.raceAround = false;

    if (state.en === 0) {
      state.lastKind = 'hold';
      state.lastEvent = `EN = 0 (cerrojo cerrado): ${reason}. El Latch ${state.type} ignora las entradas y retiene Q = ${state.q}.`;
      pushSample('none');
      return;
    }

    if (state.type === 'D') {
      state.q = state.inA;
      state.lastKind = 'capture';
      state.lastEvent = `Latch D transparente (EN = 1): Q sigue inmediatamente a D = ${state.inA}.`;
      pushSample('transparent');
    } else if (state.type === 'SR') {
      if (state.inA === 0 && state.inB === 0) {
        state.lastKind = 'hold';
        state.lastEvent = 'Latch SR (EN = 1, S=0, R=0): retiene el estado actual Q = ' + state.q + '.';
        pushSample('none');
      } else if (state.inA === 1 && state.inB === 0) {
        state.q = 1;
        state.lastKind = 'capture';
        state.lastEvent = 'Latch SR (EN = 1, S=1, R=0): Set inmediato → Q ← 1.';
        pushSample('transparent');
      } else if (state.inA === 0 && state.inB === 1) {
        state.q = 0;
        state.lastKind = 'reset';
        state.lastEvent = 'Latch SR (EN = 1, S=0, R=1): Reset inmediato → Q ← 0.';
        pushSample('transparent');
      } else {
        state.invalid = true;
        state.lastKind = 'reset';
        state.lastEvent = '¡ALERTA! Estado prohibido (S = 1, R = 1 con EN = 1): salida indeterminada (X).';
        pushSample('error');
      }
    } else if (state.type === 'JK') {
      if (state.inA === 0 && state.inB === 0) {
        state.lastKind = 'hold';
        state.lastEvent = `Latch JK (EN = 1, J=0, K=0): retiene Q = ${state.q}.`;
        pushSample('none');
      } else if (state.inA === 1 && state.inB === 0) {
        state.q = 1;
        state.lastKind = 'capture';
        state.lastEvent = 'Latch JK (EN = 1, J=1, K=0): Set inmediato → Q ← 1.';
        pushSample('transparent');
      } else if (state.inA === 0 && state.inB === 1) {
        state.q = 0;
        state.lastKind = 'reset';
        state.lastEvent = 'Latch JK (EN = 1, J=0, K=1): Reset inmediato → Q ← 0.';
        pushSample('transparent');
      } else {
        state.q = state.q ? 0 : 1;
        state.raceAround = true;
        state.lastKind = 'reset';
        state.lastEvent =
          '¡Advertencia de race-around! Con J=1, K=1 y EN=1 prolongado, un latch JK conmuta repetidamente; usa un Flip-Flop disparado por flanco.';
        pushSample('error');
      }
    } else if (state.type === 'T') {
      if (state.inA === 0) {
        state.lastKind = 'hold';
        state.lastEvent = `Latch T (EN = 1, T=0): retiene Q = ${state.q}.`;
        pushSample('none');
      } else {
        state.q = state.q ? 0 : 1;
        state.raceAround = true;
        state.lastKind = 'reset';
        state.lastEvent =
          '¡Advertencia de race-around! Con T=1 mientras EN=1 se mantiene alto, el latch T oscila continuamente (Q ← ~Q).';
        pushSample('error');
      }
    }
  }

  function renderLiveCode() {
    let lines = [];
    if (state.type === 'D') {
      lines = [
        { text: 'always @(*) begin', cls: '' },
        { text: '    if (en)', cls: state.en ? 'active-capture' : 'active-hold' },
        { text: '        q = d;  // Transparente por nivel', cls: state.en ? 'active-capture' : '' },
        { text: 'end', cls: '' },
      ];
    } else if (state.type === 'SR') {
      lines = [
        { text: 'always @(*) begin', cls: '' },
        { text: '    if (en) case ({s, r})', cls: state.en ? 'active-hold' : '' },
        { text: "        2'b10: q = 1'b1; // Set", cls: state.en && state.inA && !state.inB ? 'active-capture' : '' },
        { text: "        2'b01: q = 1'b0; // Reset", cls: state.en && !state.inA && state.inB ? 'active-reset' : '' },
        { text: "        2'b11: q = 1'bx; // Prohibido", cls: state.invalid ? 'active-reset' : '' },
        { text: '        default: q = q;', cls: state.en && !state.inA && !state.inB ? 'active-hold' : '' },
        { text: '    endcase', cls: '' },
        { text: 'end', cls: '' },
      ];
    } else if (state.type === 'JK') {
      lines = [
        { text: '// Modelo conceptual de Latch JK por nivel', cls: '' },
        { text: 'always @(*) if (en) case ({j, k})', cls: state.en ? 'active-hold' : '' },
        { text: "    2'b10: q = 1'b1; // Set", cls: state.en && state.inA && !state.inB ? 'active-capture' : '' },
        { text: "    2'b01: q = 1'b0; // Reset", cls: state.en && !state.inA && state.inB ? 'active-reset' : '' },
        { text: "    2'b11: q = ~q;   // Riesgo race-around", cls: state.raceAround ? 'active-reset' : '' },
        { text: '    default: q = q;', cls: state.en && !state.inA && !state.inB ? 'active-hold' : '' },
        { text: 'endcase', cls: '' },
      ];
    } else {
      lines = [
        { text: '// Modelo conceptual de Latch T por nivel', cls: '' },
        { text: 'always @(*) begin', cls: '' },
        { text: '    if (en && t)', cls: state.raceAround ? 'active-reset' : '' },
        { text: '        q = ~q; // Riesgo race-around en nivel', cls: state.raceAround ? 'active-reset' : '' },
        { text: 'end', cls: '' },
      ];
    }

    container.querySelector('#lt-live-code').innerHTML = lines
      .map((l) => `<div class="live-code-line ${l.cls}">${escapeHtml(l.text)}</div>`)
      .join('');
  }

  function renderTables() {
    const [nameA, nameB] = inputNames();
    const inHeader = nameB ? `${nameA}, ${nameB}` : nameA;
    const inVal = nameB ? `${nameA}=${state.inA}, ${nameB}=${state.inB}` : `${nameA}=${state.inA}`;

    container.querySelector('#lt-th-in').textContent = inHeader;
    container.querySelector('#lt-th-ref').textContent = inHeader;
    container.querySelector('#lt-td-en').textContent = String(state.en);
    container.querySelector('#lt-td-in').textContent = inVal;
    container.querySelector('#lt-td-prevq').textContent = String(state.prevQ);
    container.querySelector('#lt-td-q').textContent = state.invalid ? 'X' : String(state.q);
    container.querySelector('#lt-td-qn').textContent = state.invalid ? 'X' : String(state.q ? 0 : 1);

    let act = 'Retención (EN=0)';
    if (state.en === 1) {
      if (state.invalid) act = 'Prohibido (indeterminado)';
      else if (state.raceAround) act = 'Toggle (race-around!)';
      else if (state.type === 'D') act = `Transparente (Q ← ${state.inA})`;
      else if (state.lastKind === 'capture') act = 'Set (Q ← 1)';
      else if (state.lastKind === 'reset') act = 'Reset (Q ← 0)';
      else act = 'Retención';
    }
    container.querySelector('#lt-td-action').textContent = act;

    const liveRow = container.querySelector('#lt-live-row');
    liveRow.className = state.invalid || state.raceAround ? 'row-active-reset' : 'row-active';

    let rows = [];
    if (state.type === 'D') {
      rows = [
        { k: 'hold', en: '0', inp: 'X', qn: 'Q(t)', desc: 'Deshabilitado: retiene estado almacenado' },
        { k: 'd0', en: '1', inp: '0', qn: '0', desc: 'Transparente: copia D = 0 inmediatamente' },
        { k: 'd1', en: '1', inp: '1', qn: '1', desc: 'Transparente: copia D = 1 inmediatamente' },
      ];
    } else if (state.type === 'SR') {
      rows = [
        { k: 'hold', en: '0', inp: 'X, X', qn: 'Q(t)', desc: 'Deshabilitado: retiene estado' },
        { k: '00', en: '1', inp: '0, 0', qn: 'Q(t)', desc: 'Retención' },
        { k: '01', en: '1', inp: '0, 1', qn: '0', desc: 'Reset (borrado)' },
        { k: '10', en: '1', inp: '1, 0', qn: '1', desc: 'Set (establecimiento)' },
        { k: '11', en: '1', inp: '1, 1', qn: 'Prohibido', desc: 'Estado inválido (S=R=1)' },
      ];
    } else if (state.type === 'JK') {
      rows = [
        { k: 'hold', en: '0', inp: 'X, X', qn: 'Q(t)', desc: 'Deshabilitado: retiene estado' },
        { k: '00', en: '1', inp: '0, 0', qn: 'Q(t)', desc: 'Retención' },
        { k: '01', en: '1', inp: '0, 1', qn: '0', desc: 'Reset' },
        { k: '10', en: '1', inp: '1, 0', qn: '1', desc: 'Set' },
        { k: '11', en: '1', inp: '1, 1', qn: '~Q(t)', desc: 'Complemento (alerta de race-around con EN=1)' },
      ];
    } else {
      rows = [
        { k: 'hold', en: '0', inp: 'X', qn: 'Q(t)', desc: 'Deshabilitado: retiene estado' },
        { k: 't0', en: '1', inp: '0', qn: 'Q(t)', desc: 'Retención' },
        { k: 't1', en: '1', inp: '1', qn: '~Q(t)', desc: 'Complemento (alerta de race-around con EN=1)' },
      ];
    }

    let activeKey = 'hold';
    if (state.en === 1) {
      if (state.type === 'D') activeKey = state.inA ? 'd1' : 'd0';
      else if (state.type === 'T') activeKey = state.inA ? 't1' : 't0';
      else activeKey = `${state.inA}${state.inB}`;
    }

    container.querySelector('#lt-truth-body').innerHTML = rows
      .map((r) => {
        const isDanger = r.k === '11' || r.k === 't1';
        const cls = r.k === activeKey ? (isDanger ? 'row-active-reset' : 'row-active') : '';
        return `
          <tr class="${cls}">
            <td class="mono-cell">${r.en}</td>
            <td class="mono-cell">${r.inp}</td>
            <td class="mono-cell">${r.qn}</td>
            <td>${r.desc}</td>
          </tr>
        `;
      })
      .join('');
  }

  function drawWaveform() {
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(320, Math.floor(rect.width));
    const cssHeight = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
    canvas.style.height = `${cssHeight}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const [nameA, nameB] = inputNames();
    const signals = [
      { key: 'en', name: 'EN', color: '#38bdf8', fill: 'rgba(56, 189, 248, 0.14)' },
      { key: 'inA', name: nameA, color: '#fbbf24', fill: 'rgba(251, 191, 36, 0.13)' },
    ];
    if (nameB) {
      signals.push({ key: 'inB', name: nameB, color: '#f472b6', fill: 'rgba(244, 114, 182, 0.13)' });
    }
    signals.push(
      { key: 'q', name: 'Q', color: '#34d399', fill: 'rgba(52, 211, 153, 0.16)' },
      { key: 'qn', name: 'Q_n', color: '#a78bfa', fill: 'rgba(167, 139, 250, 0.12)' }
    );

    const labelW = 58;
    const padRight = 14;
    const padTop = 22;
    const padBottom = 10;
    const plotW = cssWidth - labelW - padRight;
    const plotH = cssHeight - padTop - padBottom;
    const rowH = plotH / signals.length;

    const samples = state.history;
    const stepX = plotW / Math.max(MAX_SAMPLES - 1, 1);
    const startX = labelW + Math.max(0, (MAX_SAMPLES - samples.length) * stepX);

    // Sombrear ventana transparente donde EN = 1 en toda la altura
    ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
    for (let i = 0; i < samples.length - 1; i += 1) {
      if (samples[i].en === 1) {
        const x1 = startX + i * stepX;
        const x2 = startX + (i + 1) * stepX;
        ctx.fillRect(x1, padTop, x2 - x1, plotH);
      }
    }

    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';
    signals.forEach((sig, idx) => {
      const yTop = padTop + idx * rowH;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(labelW, yTop + rowH);
      ctx.lineTo(cssWidth - padRight, yTop + rowH);
      ctx.stroke();

      ctx.fillStyle = sig.color;
      ctx.fillText(sig.name, 10, yTop + rowH / 2);
    });

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(labelW, padTop - 4);
    ctx.lineTo(labelW, cssHeight - padBottom);
    ctx.stroke();

    // Marcadores de alerta
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    samples.forEach((s, i) => {
      if (s.marker === 'error') {
        const x = startX + i * stepX;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('WARN', x - 12, 11);
        ctx.beginPath();
        ctx.moveTo(x, padTop - 2);
        ctx.lineTo(x, cssHeight - padBottom);
        ctx.stroke();
        ctx.restore();
      }
    });

    signals.forEach((sig, idx) => {
      const yHigh = padTop + idx * rowH + 8;
      const yLow = padTop + (idx + 1) * rowH - 8;
      const yMid = (yHigh + yLow) / 2;

      ctx.strokeStyle = sig.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();

      samples.forEach((s, i) => {
        const x = startX + i * stepX;
        const val = s[sig.key];
        const y = val === -1 ? yMid : val ? yHigh : yLow;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevVal = samples[i - 1][sig.key];
          const prevY = prevVal === -1 ? yMid : prevVal ? yHigh : yLow;
          if (prevY !== y) ctx.lineTo(x, prevY);
          ctx.lineTo(x, y);
        }
      });

      if (samples.length > 0) {
        const lastX = startX + (samples.length - 1) * stepX;
        const lastVal = samples[samples.length - 1][sig.key];
        const lastY = lastVal === -1 ? yMid : lastVal ? yHigh : yLow;
        ctx.lineTo(Math.min(cssWidth - padRight, lastX + stepX * 0.7), lastY);
      }
      ctx.stroke();
    });
  }

  function renderAll() {
    const [nameA, nameB] = inputNames();

    container.querySelectorAll('button[data-ltype]').forEach((b) => {
      b.classList.toggle('active', b.dataset.ltype === state.type);
    });

    const valEn = container.querySelector('#lt-val-en');
    valEn.textContent = String(state.en);
    valEn.className = `bit-pill ${state.en ? 'bit-1' : 'bit-0'}`;
    btnEn.textContent = state.en ? 'Deshabilitar (EN ← 0)' : 'Habilitar (EN ← 1)';

    container.querySelector('#lt-lbl-a').textContent = nameA;
    const valA = container.querySelector('#lt-val-a');
    valA.textContent = String(state.inA);
    valA.className = `bit-pill ${state.inA ? 'bit-1' : 'bit-0'}`;
    btnA.textContent = `Alternar ${nameA} (0 / 1)`;

    ctrlBWrap.hidden = !nameB;
    if (nameB) {
      container.querySelector('#lt-lbl-b').textContent = nameB;
      const valB = container.querySelector('#lt-val-b');
      valB.textContent = String(state.inB);
      valB.className = `bit-pill ${state.inB ? 'bit-1' : 'bit-0'}`;
      btnB.textContent = `Alternar ${nameB} (0 / 1)`;
    }

    container.querySelector('#lt-m-window').textContent = state.en ? 'Transparente (EN=1)' : 'Retención (EN=0)';
    container.querySelector('#lt-m-q').textContent = state.invalid ? 'X' : String(state.q);
    container.querySelector('#lt-m-qn').textContent = state.invalid ? 'X' : String(state.q ? 0 : 1);

    container.querySelector('#lt-legend').innerHTML = `
      <span><i class="legend-dot" style="background:#38bdf8;"></i>EN (sombreado = transparente)</span>
      <span><i class="legend-dot" style="background:#fbbf24;"></i>${nameA}</span>
      ${nameB ? `<span><i class="legend-dot" style="background:#f472b6;"></i>${nameB}</span>` : ''}
      <span><i class="legend-dot" style="background:#34d399;"></i>Q</span>
      <span><i class="legend-dot" style="background:#a78bfa;"></i>Q_n</span>
    `;

    const banner = container.querySelector('#lt-event-banner');
    banner.textContent = state.lastEvent;
    banner.className = `event-banner ${
      state.invalid || state.raceAround || state.lastKind === 'reset'
        ? 'is-reset'
        : state.lastKind === 'capture'
          ? 'is-capture'
          : ''
    }`;

    renderLiveCode();
    renderTables();
    drawWaveform();
  }

  container.querySelectorAll('button[data-ltype]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.type = btn.dataset.ltype;
      state.inA = 0;
      state.inB = 0;
      state.invalid = false;
      state.raceAround = false;
      state.lastKind = 'hold';
      state.lastEvent = `Cambiado a Latch ${state.type}. Ajusta EN y sus entradas para observar la respuesta sensible por nivel.`;
      pushSample('none');
      notify();
      renderAll();
    });
  });

  btnEn.addEventListener('click', () => {
    state.en = state.en ? 0 : 1;
    evaluate(state.en ? 'EN habilitado' : 'EN deshabilitado');
    notify();
    renderAll();
  });

  btnA.addEventListener('click', () => {
    state.inA = state.inA ? 0 : 1;
    evaluate(`${inputNames()[0]} cambiado a ${state.inA}`);
    notify();
    renderAll();
  });

  btnB.addEventListener('click', () => {
    state.inB = state.inB ? 0 : 1;
    evaluate(`${inputNames()[1]} cambiado a ${state.inB}`);
    notify();
    renderAll();
  });

  btnClear.addEventListener('click', () => {
    seedHistory();
    renderAll();
  });

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => drawWaveform());
    resizeObserver.observe(canvas.parentElement);
  }

  renderAll();

  return {
    destroy() {
      if (resizeObserver) resizeObserver.disconnect();
    },
  };
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
