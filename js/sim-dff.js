/**
 * Simulador interactivo del Flip-Flop D con reset asíncrono/síncrono
 * Incluye: controles D/CLK/RST(RST_n), reloj automático, diagrama SVG,
 * tabla de estado actual/siguiente, código Verilog en vivo y waveform en Canvas HiDPI.
 */

export function mountDffSimulator(container, { onInteract } = {}) {
  const MAX_SAMPLES = 40;

  const state = {
    d: 1,
    clk: 0,
    rstPin: 0, // Valor eléctrico en el pin (0 o 1)
    activeLow: false, // false => RST activo en alto; true => RST_n activo en bajo
    syncMode: false, // false => Reset asíncrono; true => Reset síncrono
    q: 0,
    prevQ: 0,
    autoClock: false,
    autoTimer: null,
    pulseTimer: null,
    periodMs: 1200,
    lastClkEvent: 'Reposando (0)',
    lastEvent: 'Listo para simular. Pulsa «Pulso CLK (↑)» o activa el reset para ver el cronograma en vivo.',
    lastEventKind: 'hold', // 'reset' | 'capture' | 'hold'
    sampleIndex: 0,
    history: [],
  };

  function isResetAsserted() {
    return state.activeLow ? state.rstPin === 0 : state.rstPin === 1;
  }

  function resetLabel() {
    return state.activeLow ? 'RST_n' : 'RST';
  }

  function pushSample(marker = 'none') {
    state.history.push({
      t: state.sampleIndex++,
      clk: state.clk,
      rstPin: state.rstPin,
      rstActive: isResetAsserted(),
      d: state.d,
      q: state.q,
      qn: state.q ? 0 : 1,
      marker,
    });
    if (state.history.length > MAX_SAMPLES) {
      state.history.shift();
    }
  }

  function seedInitialHistory() {
    state.history = [];
    state.sampleIndex = 0;
    for (let i = 0; i < 6; i += 1) {
      pushSample('none');
    }
  }

  seedInitialHistory();

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Controles e interruptores</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Tipo de reset</div>
            <div class="segmented" role="group" aria-label="Tipo de reset">
              <button type="button" id="sim-mode-async" class="active">Asíncrono</button>
              <button type="button" id="sim-mode-sync">Síncrono</button>
            </div>
          </div>

          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Polaridad de reset</div>
            <div class="segmented" role="group" aria-label="Polaridad del reset">
              <button type="button" id="sim-pol-high" class="active">RST (activo en 1)</button>
              <button type="button" id="sim-pol-low">RST_n (activo en 0)</button>
            </div>
          </div>
        </div>

        <div class="controls-grid">
          <div class="signal-control">
            <div class="signal-control-head">
              <span>Entrada de dato (<code>D</code>)</span>
              <span id="sim-val-d" class="bit-pill bit-1">1</span>
            </div>
            <button id="sim-btn-d" type="button" class="btn btn-secondary btn-sm">Alternar D (0 / 1)</button>
          </div>

          <div class="signal-control">
            <div class="signal-control-head">
              <span>Reset (<code id="sim-rst-name">RST</code>)</span>
              <span id="sim-val-rst" class="bit-pill bit-0">0</span>
            </div>
            <button id="sim-btn-rst" type="button" class="btn btn-outline-danger btn-sm">Activar Reset</button>
          </div>
        </div>

        <div class="clock-controls">
          <div class="signal-control-head">
            <span>Reloj (<code>CLK</code>)</span>
            <span id="sim-val-clk" class="bit-pill bit-0">0</span>
          </div>
          <div class="clock-btn-row">
            <button id="sim-btn-pulse" type="button" class="btn btn-primary btn-sm">↑ Pulso CLK (posedge)</button>
            <button id="sim-btn-auto" type="button" class="btn btn-secondary btn-sm">▶ Reloj automático</button>
            <select id="sim-speed" class="speed-select" aria-label="Velocidad del reloj automático">
              <option value="1800">Lento (0.55 Hz)</option>
              <option value="1200" selected>Normal (0.83 Hz)</option>
              <option value="650">Rápido (1.5 Hz)</option>
            </select>
          </div>
        </div>

        <div id="sim-event-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Bloque lógico y ejecución Verilog</h3>
        <div class="dff-svg-wrap">
          <svg id="sim-dff-svg" class="dff-svg" viewBox="0 0 380 190" role="img" aria-label="Diagrama de bloque del Flip-Flop D">
            <!-- Cables de entrada -->
            <line id="wire-d" x1="20" y1="62" x2="120" y2="62" stroke="#94a3b8" stroke-width="3" />
            <line id="wire-clk" x1="20" y1="128" x2="120" y2="128" stroke="#94a3b8" stroke-width="3" />
            <line id="wire-rst" x1="190" y1="158" x2="190" y2="184" stroke="#94a3b8" stroke-width="3" />

            <!-- Cables de salida -->
            <line id="wire-q" x1="260" y1="62" x2="360" y2="62" stroke="#94a3b8" stroke-width="3" />
            <line id="wire-qn" x1="260" y1="128" x2="360" y2="128" stroke="#94a3b8" stroke-width="3" />

            <!-- Cuerpo del Flip-Flop -->
            <rect id="dff-box" x="120" y="30" width="140" height="128" rx="12" fill="#f8fafc" stroke="#0f2942" stroke-width="2.5" />
            <text x="190" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">FLIP-FLOP D</text>
            <text id="svg-mode-label" x="190" y="99" text-anchor="middle" font-size="12" font-weight="700" fill="#0f2942">ASYNC RST</text>

            <!-- Triángulo de reloj -->
            <polygon points="120,120 135,128 120,136" fill="#0f2942" />

            <!-- Burbuja opcional de reset activo en bajo -->
            <circle id="svg-rst-bubble" cx="190" cy="162" r="5" fill="#ffffff" stroke="#dc2626" stroke-width="2" visibility="hidden" />

            <!-- Etiquetas internas -->
            <text x="132" y="66" font-size="13" font-weight="700" fill="#0f2942">D</text>
            <text x="142" y="132" font-size="12" font-weight="700" fill="#0f2942">CLK</text>
            <text x="247" y="66" text-anchor="end" font-size="13" font-weight="700" fill="#0f2942">Q</text>
            <text x="247" y="132" text-anchor="end" font-size="13" font-weight="700" fill="#0f2942">Q_n</text>
            <text id="svg-rst-inner" x="190" y="149" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">RST</text>

            <!-- Valores en vivo -->
            <text id="svg-val-d" x="42" y="54" font-family="monospace" font-size="13" font-weight="700" fill="#0f2942">D=1</text>
            <text id="svg-val-clk" x="32" y="120" font-family="monospace" font-size="13" font-weight="700" fill="#0f2942">CLK=0</text>
            <text id="svg-val-rst" x="202" y="180" font-family="monospace" font-size="12" font-weight="700" fill="#475569">RST=0</text>
            <text id="svg-val-q" x="336" y="54" text-anchor="end" font-family="monospace" font-size="14" font-weight="700" fill="#0f2942">Q=0</text>
            <text id="svg-val-qn" x="342" y="120" text-anchor="end" font-family="monospace" font-size="13" font-weight="700" fill="#059669">Q_n=1</text>
          </svg>
        </div>

        <div id="sim-live-code" class="live-code" aria-label="Código Verilog resaltado en tiempo real"></div>
      </div>
    </div>

    <div class="waveform-card">
      <div class="waveform-header">
        <div>
          <h3 style="margin:0 0 2px;font-size:16px;color:#0f2942;">3. Diagrama de tiempo (Waveform) en vivo</h3>
          <div class="waveform-legend">
            <span><i class="legend-dot" style="background:#38bdf8;"></i>CLK</span>
            <span><i class="legend-dot" style="background:#f87171;"></i><span id="legend-rst-name">RST</span></span>
            <span><i class="legend-dot" style="background:#fbbf24;"></i>D</span>
            <span><i class="legend-dot" style="background:#34d399;"></i>Q</span>
            <span><i class="legend-dot" style="background:#a78bfa;"></i>Q_n</span>
          </div>
        </div>
        <button id="sim-clear-wave" type="button" class="btn btn-secondary btn-sm">Limpiar cronograma</button>
      </div>
      <div class="waveform-canvas-wrap">
        <canvas id="dff-waveform-canvas" aria-label="Diagrama de tiempo interactivo de CLK, RST, D, Q y Q_n"></canvas>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">4. Tabla de estado actual / siguiente</h3>
      <div class="table-wrap" style="margin-bottom:14px;">
        <table class="data-table">
          <thead>
            <tr>
              <th id="th-rst-live">RST</th>
              <th>Evento CLK</th>
              <th>D</th>
              <th>Q(t) anterior</th>
              <th>Q(t+1) actual</th>
              <th>Q_n(t+1)</th>
              <th>Acción registrada</th>
            </tr>
          </thead>
          <tbody>
            <tr id="sim-live-row" class="row-active">
              <td class="mono-cell" id="td-rst">0</td>
              <td id="td-clk">Reposando (0)</td>
              <td class="mono-cell" id="td-d">1</td>
              <td class="mono-cell" id="td-prevq">0</td>
              <td class="mono-cell" id="td-q">0</td>
              <td class="mono-cell" id="td-qn">1</td>
              <td id="td-action">Retención</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 style="margin:0 0 8px;font-size:13.5px;color:#475569;text-transform:uppercase;letter-spacing:0.04em;">
        Tabla característica de referencia (fila activa resaltada)
      </h4>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th id="th-rst-ref">RST</th>
              <th>CLK</th>
              <th>D</th>
              <th>Q(t+1)</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody id="sim-truth-body"></tbody>
        </table>
      </div>
    </div>
  `;

  // Referencias DOM
  const btnModeAsync = container.querySelector('#sim-mode-async');
  const btnModeSync = container.querySelector('#sim-mode-sync');
  const btnPolHigh = container.querySelector('#sim-pol-high');
  const btnPolLow = container.querySelector('#sim-pol-low');
  const btnD = container.querySelector('#sim-btn-d');
  const btnRst = container.querySelector('#sim-btn-rst');
  const btnPulse = container.querySelector('#sim-btn-pulse');
  const btnAuto = container.querySelector('#sim-btn-auto');
  const speedSelect = container.querySelector('#sim-speed');
  const btnClearWave = container.querySelector('#sim-clear-wave');
  const canvas = container.querySelector('#dff-waveform-canvas');

  function notifyInteraction() {
    if (typeof onInteract === 'function') {
      onInteract();
    }
  }

  function evaluateOnPosedge() {
    state.prevQ = state.q;
    if (isResetAsserted()) {
      state.q = 0;
      state.lastEventKind = 'reset';
      state.lastClkEvent = '↑ posedge clk';
      state.lastEvent = state.syncMode
        ? `Flanco ↑ CLK con ${resetLabel()} activo (modo síncrono): Q se reinicia a 0.`
        : `Flanco ↑ CLK con ${resetLabel()} activo: el reset mantiene prioridad y Q permanece en 0.`;
      pushSample('posedge');
    } else {
      state.q = state.d;
      state.lastEventKind = 'capture';
      state.lastClkEvent = '↑ posedge clk';
      state.lastEvent = `Flanco ascendente ↑ CLK: Q captura D = ${state.d} (Q ← ${state.q}, Q_n ← ${state.q ? 0 : 1}).`;
      pushSample('posedge');
    }
  }

  function toggleD() {
    state.d = state.d ? 0 : 1;
    state.prevQ = state.q;
    state.lastClkEvent = state.clk ? 'Nivel alto (1)' : 'Nivel bajo (0)';
    state.lastEventKind = isResetAsserted() && !state.syncMode ? 'reset' : 'hold';
    state.lastEvent = `Entrada D cambiada a ${state.d} sin flanco ↑ CLK: Q mantiene ${state.q} (sin transparencia de latch).`;
    pushSample('none');
    notifyInteraction();
    renderAll();
  }

  function toggleReset() {
    state.rstPin = state.rstPin ? 0 : 1;
    const asserted = isResetAsserted();
    state.prevQ = state.q;

    if (asserted) {
      if (!state.syncMode) {
        state.q = 0;
        state.lastClkEvent = 'Asíncrono (sin reloj)';
        state.lastEventKind = 'reset';
        state.lastEvent = `${resetLabel()} activado (=${state.rstPin}): reset ASÍNCRONO inmediato, Q ← 0 sin esperar a CLK.`;
        pushSample('async_rst');
      } else {
        state.lastClkEvent = 'En espera de ↑ CLK';
        state.lastEventKind = 'hold';
        state.lastEvent = `Modo SÍNCRONO: ${resetLabel()} está activo (=${state.rstPin}), pero Q=${state.q} espera al próximo flanco ↑ CLK.`;
        pushSample('none');
      }
    } else {
      state.lastClkEvent = state.clk ? 'Nivel alto (1)' : 'Nivel bajo (0)';
      state.lastEventKind = 'hold';
      state.lastEvent = `${resetLabel()} liberado (=${state.rstPin}): el Flip-Flop queda listo para capturar D=${state.d} en el próximo flanco ↑ CLK.`;
      pushSample('none');
    }

    notifyInteraction();
    renderAll();
  }

  function triggerClockPulse() {
    if (state.pulseTimer) {
      clearTimeout(state.pulseTimer);
      state.pulseTimer = null;
    }

    if (state.clk === 1) {
      state.clk = 0;
      pushSample('none');
    }

    // Flanco ascendente
    state.clk = 1;
    evaluateOnPosedge();
    pushSample('none');
    notifyInteraction();
    renderAll();

    // Regreso automático a nivel bajo para dibujar un pulso cuadrado limpio
    state.pulseTimer = setTimeout(() => {
      state.pulseTimer = null;
      if (!state.autoClock && state.clk === 1) {
        state.clk = 0;
        pushSample('none');
        renderAll();
      }
    }, 200);
  }

  function stepAutoClock() {
    if (state.clk === 0) {
      state.clk = 1;
      evaluateOnPosedge();
      pushSample('none');
    } else {
      state.clk = 0;
      state.prevQ = state.q;
      state.lastClkEvent = '↓ negedge clk (ignorado)';
      if (isResetAsserted() && !state.syncMode) {
        state.lastEventKind = 'reset';
      } else {
        state.lastEventKind = 'hold';
      }
      pushSample('none');
      pushSample('none');
    }
    renderAll();
  }

  function stopAutoClock() {
    state.autoClock = false;
    if (state.autoTimer) {
      clearInterval(state.autoTimer);
      state.autoTimer = null;
    }
  }

  function toggleAutoClock() {
    if (state.autoClock) {
      stopAutoClock();
    } else {
      state.autoClock = true;
      notifyInteraction();
      stepAutoClock();
      state.autoTimer = setInterval(stepAutoClock, Math.round(state.periodMs / 2));
    }
    renderAll();
  }

  function setPolarity(activeLow) {
    if (state.activeLow === activeLow) return;
    const wasAsserted = isResetAsserted();
    state.activeLow = activeLow;
    // Conservar estado lógico (activo/inactivo) al cambiar la polaridad
    state.rstPin = activeLow ? (wasAsserted ? 0 : 1) : (wasAsserted ? 1 : 0);
    state.lastEvent = activeLow
      ? 'Polaridad cambiada a RST_n (activo en bajo: 0 reinicia, 1 operación normal).'
      : 'Polaridad cambiada a RST (activo en alto: 1 reinicia, 0 operación normal).';
    pushSample('none');
    notifyInteraction();
    renderAll();
  }

  function setSyncMode(syncMode) {
    if (state.syncMode === syncMode) return;
    state.syncMode = syncMode;
    if (!syncMode && isResetAsserted()) {
      state.prevQ = state.q;
      state.q = 0;
      state.lastEventKind = 'reset';
      state.lastEvent = `Cambio a modo ASÍNCRONO con ${resetLabel()} activo: Q se limpia de inmediato a 0.`;
      pushSample('async_rst');
    } else {
      state.lastEventKind = 'hold';
      state.lastEvent = syncMode
        ? 'Modo SÍNCRONO activo: el reset solo surtirá efecto en el flanco ascendente ↑ CLK.'
        : 'Modo ASÍNCRONO activo: el reset limpia Q al instante sin esperar al reloj.';
      pushSample('none');
    }
    notifyInteraction();
    renderAll();
  }

  function renderLiveCode() {
    const rName = state.activeLow ? 'rst_n' : 'rst';
    const rEdge = state.activeLow ? `negedge ${rName}` : `posedge ${rName}`;
    const sens = state.syncMode
      ? 'always @(posedge clk) begin'
      : `always @(posedge clk or ${rEdge}) begin`;
    const cond = state.activeLow ? `    if (!${rName})` : `    if (${rName})`;

    const lines = [
      { text: sens, cls: state.lastEventKind === 'hold' ? 'active-hold' : '' },
      { text: cond, cls: state.lastEventKind === 'reset' ? 'active-reset' : '' },
      { text: "        q <= 1'b0;", cls: state.lastEventKind === 'reset' ? 'active-reset' : '' },
      { text: '    else', cls: state.lastEventKind === 'capture' ? 'active-capture' : '' },
      { text: '        q <= d;', cls: state.lastEventKind === 'capture' ? 'active-capture' : '' },
      { text: 'end', cls: '' },
    ];

    const liveCodeEl = container.querySelector('#sim-live-code');
    liveCodeEl.innerHTML = lines
      .map((line) => `<div class="live-code-line ${line.cls}">${escapeHtml(line.text)}</div>`)
      .join('');
  }

  function renderSvg() {
    const qn = state.q ? 0 : 1;
    const asserted = isResetAsserted();
    const rLabel = resetLabel();

    const setWire = (id, high, alert = false) => {
      const el = container.querySelector(`#${id}`);
      if (!el) return;
      el.setAttribute('stroke', alert ? '#dc2626' : high ? '#059669' : '#94a3b8');
      el.setAttribute('stroke-width', alert || high ? '3.5' : '2.5');
    };

    setWire('wire-d', state.d === 1);
    setWire('wire-clk', state.clk === 1);
    setWire('wire-rst', asserted, asserted);
    setWire('wire-q', state.q === 1);
    setWire('wire-qn', qn === 1);

    container.querySelector('#svg-mode-label').textContent = state.syncMode ? 'SYNC RST' : 'ASYNC RST';
    container.querySelector('#svg-rst-inner').textContent = rLabel;
    container.querySelector('#svg-rst-bubble').setAttribute('visibility', state.activeLow ? 'visible' : 'hidden');
    container.querySelector('#svg-val-d').textContent = `D=${state.d}`;
    container.querySelector('#svg-val-clk').textContent = `CLK=${state.clk}`;
    container.querySelector('#svg-val-rst').textContent = `${rLabel}=${state.rstPin}`;
    container.querySelector('#svg-val-q').textContent = `Q=${state.q}`;
    container.querySelector('#svg-val-qn').textContent = `Q_n=${qn}`;

    const box = container.querySelector('#dff-box');
    box.setAttribute('fill', asserted && !state.syncMode ? '#fef2f2' : '#f8fafc');
    box.setAttribute('stroke', asserted ? '#dc2626' : '#0f2942');
  }

  function renderTables() {
    const rLabel = resetLabel();
    const activeVal = state.activeLow ? '0' : '1';
    const inactiveVal = state.activeLow ? '1' : '0';
    const asserted = isResetAsserted();

    container.querySelector('#th-rst-live').textContent = rLabel;
    container.querySelector('#th-rst-ref').textContent = rLabel;
    container.querySelector('#td-rst').textContent = `${state.rstPin} (${asserted ? 'ACTIVO' : 'inactivo'})`;
    container.querySelector('#td-clk').textContent = state.lastClkEvent;
    container.querySelector('#td-d').textContent = String(state.d);
    container.querySelector('#td-prevq').textContent = String(state.prevQ);
    container.querySelector('#td-q').textContent = String(state.q);
    container.querySelector('#td-qn').textContent = String(state.q ? 0 : 1);

    const actionText =
      state.lastEventKind === 'reset'
        ? state.syncMode
          ? 'Reset síncrono (en ↑ CLK)'
          : 'Reset asíncrono inmediato'
        : state.lastEventKind === 'capture'
          ? `Captura síncrona (Q ← ${state.d})`
          : 'Retención (Q sin cambio)';
    container.querySelector('#td-action').textContent = actionText;

    const liveRow = container.querySelector('#sim-live-row');
    liveRow.className = state.lastEventKind === 'reset' ? 'row-active-reset' : 'row-active';

    const rows = [
      {
        key: 'reset',
        rst: activeVal,
        clk: state.syncMode ? '↑' : 'X (cualquiera)',
        d: 'X',
        qNext: '0',
        desc: state.syncMode
          ? 'Reset síncrono: limpia Q a 0 únicamente en flanco ascendente'
          : 'Reset asíncrono prioritario: limpia Q a 0 inmediatamente',
      },
      {
        key: 'cap0',
        rst: inactiveVal,
        clk: '↑ (posedge)',
        d: '0',
        qNext: '0',
        desc: 'Captura D = 0 en el flanco ascendente de reloj',
      },
      {
        key: 'cap1',
        rst: inactiveVal,
        clk: '↑ (posedge)',
        d: '1',
        qNext: '1',
        desc: 'Captura D = 1 en el flanco ascendente de reloj',
      },
      {
        key: 'hold',
        rst: inactiveVal,
        clk: '0, 1 o ↓',
        d: 'X',
        qNext: 'Q(t)',
        desc: 'Sin flanco ascendente: retiene el estado almacenado',
      },
    ];

    let activeKey = 'hold';
    if (state.lastEventKind === 'reset') {
      activeKey = 'reset';
    } else if (state.lastEventKind === 'capture') {
      activeKey = state.d === 1 ? 'cap1' : 'cap0';
    }

    const tbody = container.querySelector('#sim-truth-body');
    tbody.innerHTML = rows
      .map((r) => {
        const cls =
          r.key === activeKey
            ? r.key === 'reset'
              ? 'row-active-reset'
              : 'row-active'
            : '';
        return `
          <tr class="${cls}">
            <td class="mono-cell">${r.rst}</td>
            <td class="mono-cell">${r.clk}</td>
            <td class="mono-cell">${r.d}</td>
            <td class="mono-cell">${r.qNext}</td>
            <td>${r.desc}</td>
          </tr>
        `;
      })
      .join('');
  }

  function drawWaveform() {
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(320, Math.floor(rect.width));
    const cssHeight = 270;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fondo oscuro estilo osciloscopio / analizador lógico
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const labelW = 64;
    const padRight = 14;
    const padTop = 22;
    const padBottom = 10;
    const plotW = cssWidth - labelW - padRight;
    const plotH = cssHeight - padTop - padBottom;

    const signals = [
      { key: 'clk', name: 'CLK', color: '#38bdf8', fill: 'rgba(56, 189, 248, 0.14)' },
      { key: 'rstPin', name: resetLabel(), color: '#f87171', fill: 'rgba(248, 113, 113, 0.14)' },
      { key: 'd', name: 'D', color: '#fbbf24', fill: 'rgba(251, 191, 36, 0.13)' },
      { key: 'q', name: 'Q', color: '#34d399', fill: 'rgba(52, 211, 153, 0.16)' },
      { key: 'qn', name: 'Q_n', color: '#a78bfa', fill: 'rgba(167, 139, 250, 0.12)' },
    ];

    const rowH = plotH / signals.length;
    const samples = state.history;
    const count = Math.max(samples.length, 2);
    const stepX = plotW / Math.max(MAX_SAMPLES - 1, 1);
    const startX = labelW + Math.max(0, (MAX_SAMPLES - count) * stepX);

    // Cuadrícula horizontal y etiquetas
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';

    signals.forEach((sig, idx) => {
      const yTop = padTop + idx * rowH;
      const yMid = yTop + rowH / 2;

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(labelW, yTop + rowH);
      ctx.lineTo(cssWidth - padRight, yTop + rowH);
      ctx.stroke();

      ctx.fillStyle = sig.color;
      ctx.fillText(sig.name, 10, yMid);
    });

    // Línea divisoria entre etiquetas y trazado
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(labelW, padTop - 4);
    ctx.lineTo(labelW, cssHeight - padBottom);
    ctx.stroke();

    // Marcadores verticales de eventos (posedge clk y reset asíncrono)
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    samples.forEach((s, i) => {
      if (s.marker === 'none') return;
      const x = startX + i * stepX;
      ctx.save();
      ctx.setLineDash([4, 3]);
      if (s.marker === 'posedge') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText('↑CLK', x - 12, 11);
      } else if (s.marker === 'async_rst') {
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('RST!', x - 12, 11);
      }
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, padTop - 2);
      ctx.lineTo(x, cssHeight - padBottom);
      ctx.stroke();
      ctx.restore();
    });

    // Trazado digital escalonado de cada señal
    signals.forEach((sig, idx) => {
      const yHigh = padTop + idx * rowH + 9;
      const yLow = padTop + (idx + 1) * rowH - 9;

      // Sombreado suave en tramos altos
      ctx.fillStyle = sig.fill;
      for (let i = 0; i < samples.length - 1; i += 1) {
        if (samples[i][sig.key] === 1) {
          const x1 = startX + i * stepX;
          const x2 = startX + (i + 1) * stepX;
          ctx.fillRect(x1, yHigh, x2 - x1, yLow - yHigh);
        }
      }

      ctx.strokeStyle = sig.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();

      samples.forEach((s, i) => {
        const x = startX + i * stepX;
        const y = s[sig.key] ? yHigh : yLow;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevY = samples[i - 1][sig.key] ? yHigh : yLow;
          if (prevY !== y) {
            ctx.lineTo(x, prevY);
          }
          ctx.lineTo(x, y);
        }
      });

      // Extensión del último nivel
      if (samples.length > 0) {
        const lastX = startX + (samples.length - 1) * stepX;
        const lastY = samples[samples.length - 1][sig.key] ? yHigh : yLow;
        ctx.lineTo(Math.min(cssWidth - padRight, lastX + stepX * 0.7), lastY);
      }
      ctx.stroke();
    });
  }

  function renderAll() {
    const rLabel = resetLabel();
    const asserted = isResetAsserted();

    btnModeAsync.classList.toggle('active', !state.syncMode);
    btnModeSync.classList.toggle('active', state.syncMode);
    btnPolHigh.classList.toggle('active', !state.activeLow);
    btnPolLow.classList.toggle('active', state.activeLow);

    const valD = container.querySelector('#sim-val-d');
    valD.textContent = String(state.d);
    valD.className = `bit-pill ${state.d ? 'bit-1' : 'bit-0'}`;

    container.querySelector('#sim-rst-name').textContent = rLabel;
    container.querySelector('#legend-rst-name').textContent = rLabel;
    const valRst = container.querySelector('#sim-val-rst');
    valRst.textContent = String(state.rstPin);
    valRst.className = `bit-pill ${asserted ? 'bit-alert' : 'bit-0'}`;
    btnRst.textContent = asserted ? `Liberar ${rLabel}` : `Activar ${rLabel}`;

    const valClk = container.querySelector('#sim-val-clk');
    valClk.textContent = String(state.clk);
    valClk.className = `bit-pill ${state.clk ? 'bit-1' : 'bit-0'}`;

    btnAuto.textContent = state.autoClock ? '⏸ Pausar reloj' : '▶ Reloj automático';
    btnAuto.className = state.autoClock ? 'btn btn-gold btn-sm' : 'btn btn-secondary btn-sm';

    const banner = container.querySelector('#sim-event-banner');
    banner.textContent = state.lastEvent;
    banner.className = `event-banner ${
      state.lastEventKind === 'reset'
        ? 'is-reset'
        : state.lastEventKind === 'capture'
          ? 'is-capture'
          : ''
    }`;

    renderSvg();
    renderLiveCode();
    renderTables();
    drawWaveform();
  }

  // Enlazar eventos
  btnModeAsync.addEventListener('click', () => setSyncMode(false));
  btnModeSync.addEventListener('click', () => setSyncMode(true));
  btnPolHigh.addEventListener('click', () => setPolarity(false));
  btnPolLow.addEventListener('click', () => setPolarity(true));
  btnD.addEventListener('click', toggleD);
  btnRst.addEventListener('click', toggleReset);
  btnPulse.addEventListener('click', triggerClockPulse);
  btnAuto.addEventListener('click', toggleAutoClock);

  speedSelect.addEventListener('change', () => {
    state.periodMs = Number(speedSelect.value) || 1200;
    if (state.autoClock) {
      clearInterval(state.autoTimer);
      state.autoTimer = setInterval(stepAutoClock, Math.round(state.periodMs / 2));
    }
  });

  btnClearWave.addEventListener('click', () => {
    seedInitialHistory();
    state.lastEvent = 'Cronograma limpiado. El estado actual de las señales se mantiene.';
    drawWaveform();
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
      stopAutoClock();
      if (state.pulseTimer) {
        clearTimeout(state.pulseTimer);
        state.pulseTimer = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    },
  };
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
