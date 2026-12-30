/**
 * Simulador interactivo de Multivibradores (Subtema 4.1)
 * Modos: Monoestable (One-Shot), Biestable (Set/Reset/Toggle) y Astable (Oscilador libre)
 */

export function mountMultivibratorSimulator(container, { onInteract } = {}) {
  const MAX_SAMPLES = 56;
  const TICK_MS = 120;

  const state = {
    mode: 'monoestable', // 'monoestable' | 'biestable' | 'astable'
    q: 0,
    triggerPulseTicks: 0,
    monoRemainingTicks: 0,
    monoPulseTicks: 8, // configurable (4..16 ticks)
    astableHalfTicks: 5, // configurable (2..12 ticks)
    astableCounter: 0,
    running: true,
    timerId: null,
    lastEvent:
      'Modo Monoestable en reposo (Q = 0). Pulsa «⚡ Pulso TRIGGER» para disparar un pulso único de duración fija T.',
    lastKind: 'hold',
    history: [],
  };

  function seedHistory() {
    state.history = [];
    for (let i = 0; i < 16; i += 1) {
      state.history.push({
        trig: 0,
        q: state.q,
        qn: state.q ? 0 : 1,
        marker: 'none',
      });
    }
  }

  seedHistory();

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Configuración y disparo</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Modo de multivibrador</div>
            <div class="segmented" role="group" aria-label="Selector de modo de multivibrador">
              <button type="button" id="mv-mode-mono" class="active">Monoestable</button>
              <button type="button" id="mv-mode-bi">Biestable</button>
              <button type="button" id="mv-mode-ast">Astable</button>
            </div>
          </div>
        </div>

        <div class="controls-grid">
          <div class="signal-control">
            <div class="signal-control-head">
              <span>Disparo (<code>TRIGGER</code>)</span>
              <span id="mv-val-trig" class="bit-pill bit-0">0</span>
            </div>
            <button id="mv-btn-trigger" type="button" class="btn btn-primary btn-sm">⚡ Pulso TRIGGER</button>
          </div>

          <div class="signal-control">
            <div class="signal-control-head">
              <span>Salida actual (<code>Q</code>)</span>
              <span id="mv-val-q" class="bit-pill bit-0">0</span>
            </div>
            <div id="mv-extra-actions" style="display:flex;gap:6px;flex-wrap:wrap;">
              <button id="mv-btn-pause" type="button" class="btn btn-secondary btn-sm">⏸ Pausar trazo</button>
            </div>
          </div>
        </div>

        <div id="mv-bi-row" class="clock-controls" hidden style="margin-bottom:10px;">
          <div class="signal-control-head">
            <span>Entradas de estado biestable</span>
            <span class="tag-mini tag-soon">2 estados estables</span>
          </div>
          <div class="clock-btn-row">
            <button id="mv-btn-set" type="button" class="btn btn-primary btn-sm">SET (Q ← 1)</button>
            <button id="mv-btn-reset" type="button" class="btn btn-outline-danger btn-sm">RESET (Q ← 0)</button>
          </div>
        </div>

        <div id="mv-param-row" class="slider-group">
          <div class="slider-head">
            <span id="mv-param-label">Ancho de pulso T (red RC)</span>
            <span id="mv-param-val" class="slider-val">0.96 s</span>
          </div>
          <input id="mv-param-slider" class="sim-range" type="range" min="4" max="16" step="1" value="8" />
        </div>

        <div id="mv-event-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Estado del bloque multivibrador</h3>
        <div class="dff-svg-wrap">
          <svg class="dff-svg" viewBox="0 0 380 185" role="img" aria-label="Diagrama de bloque del multivibrador">
            <line id="mv-wire-trig" x1="20" y1="92" x2="115" y2="92" stroke="#94a3b8" stroke-width="3" />
            <line id="mv-wire-q" x1="265" y1="64" x2="360" y2="64" stroke="#94a3b8" stroke-width="3" />
            <line id="mv-wire-qn" x1="265" y1="122" x2="360" y2="122" stroke="#059669" stroke-width="3" />

            <rect id="mv-box" x="115" y="28" width="150" height="128" rx="14" fill="#f8fafc" stroke="#0f2942" stroke-width="2.5" />
            <text x="190" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">MULTIVIBRADOR</text>
            <text id="mv-svg-mode" x="190" y="88" text-anchor="middle" font-size="14" font-weight="800" fill="#0f2942">MONOESTABLE</text>
            <text id="mv-svg-state" x="190" y="114" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">Estado estable (Q=0)</text>
            <text id="mv-svg-sub" x="190" y="136" text-anchor="middle" font-family="monospace" font-size="11" fill="#1d4ed8">1 estado estable</text>

            <text x="26" y="82" font-family="monospace" font-size="12" font-weight="700" fill="#0f2942">TRIGGER</text>
            <text id="mv-svg-q" x="348" y="56" text-anchor="end" font-family="monospace" font-size="14" font-weight="700" fill="#0f2942">Q=0</text>
            <text id="mv-svg-qn" x="348" y="114" text-anchor="end" font-family="monospace" font-size="13" font-weight="700" fill="#059669">Q_n=1</text>
          </svg>
        </div>

        <div class="metrics-grid">
          <div class="metric-box">
            <span class="metric-label">Estados estables</span>
            <span id="mv-m-states" class="metric-value">1</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Condición actual</span>
            <span id="mv-m-cond" class="metric-value" style="font-size:14px;">Estable</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Temporización</span>
            <span id="mv-m-time" class="metric-value" style="font-size:14px;">T = 0.96 s</span>
          </div>
        </div>
      </div>
    </div>

    <div class="waveform-card">
      <div class="waveform-header">
        <div>
          <h3 style="margin:0 0 2px;font-size:16px;color:#0f2942;">3. Forma de onda en vivo (TRIGGER, Q y Q_n)</h3>
          <div class="waveform-legend">
            <span><i class="legend-dot" style="background:#fbbf24;"></i>TRIGGER</span>
            <span><i class="legend-dot" style="background:#34d399;"></i>Q</span>
            <span><i class="legend-dot" style="background:#a78bfa;"></i>Q_n</span>
          </div>
        </div>
        <button id="mv-clear-wave" type="button" class="btn btn-secondary btn-sm">Limpiar cronograma</button>
      </div>
      <div class="waveform-canvas-wrap">
        <canvas id="mv-waveform-canvas" class="sim-canvas-el" aria-label="Forma de onda del multivibrador"></canvas>
      </div>
    </div>
  `;

  const btnMono = container.querySelector('#mv-mode-mono');
  const btnBi = container.querySelector('#mv-mode-bi');
  const btnAst = container.querySelector('#mv-mode-ast');
  const btnTrigger = container.querySelector('#mv-btn-trigger');
  const btnPause = container.querySelector('#mv-btn-pause');
  const btnSet = container.querySelector('#mv-btn-set');
  const btnReset = container.querySelector('#mv-btn-reset');
  const biRow = container.querySelector('#mv-bi-row');
  const paramRow = container.querySelector('#mv-param-row');
  const paramLabel = container.querySelector('#mv-param-label');
  const paramVal = container.querySelector('#mv-param-val');
  const paramSlider = container.querySelector('#mv-param-slider');
  const btnClear = container.querySelector('#mv-clear-wave');
  const canvas = container.querySelector('#mv-waveform-canvas');

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function pushSample(trig, marker = 'none') {
    state.history.push({
      trig,
      q: state.q,
      qn: state.q ? 0 : 1,
      marker,
    });
    if (state.history.length > MAX_SAMPLES) {
      state.history.shift();
    }
  }

  function setMode(mode) {
    state.mode = mode;
    state.triggerPulseTicks = 0;
    state.monoRemainingTicks = 0;
    state.astableCounter = 0;

    if (mode === 'monoestable') {
      state.q = 0;
      paramSlider.min = '4';
      paramSlider.max = '16';
      paramSlider.value = String(state.monoPulseTicks);
      state.lastEvent = 'Modo Monoestable: 1 estado estable (Q=0). Pulsa TRIGGER para generar un pulso único de duración T.';
      state.lastKind = 'hold';
    } else if (mode === 'biestable') {
      state.lastEvent = 'Modo Biestable: 2 estados estables (0 y 1). Usa TRIGGER (Toggle), SET o RESET; Q conservará el estado indefinidamente.';
      state.lastKind = 'hold';
    } else {
      paramSlider.min = '2';
      paramSlider.max = '12';
      paramSlider.value = String(state.astableHalfTicks);
      state.lastEvent = 'Modo Astable: 0 estados estables. Oscilación libre continua sin requerir pulsos de disparo.';
      state.lastKind = 'capture';
    }

    notify();
    renderAll();
  }

  function fireTrigger() {
    state.triggerPulseTicks = 2;
    if (state.mode === 'monoestable') {
      if (state.monoRemainingTicks === 0) {
        state.q = 1;
        state.monoRemainingTicks = state.monoPulseTicks;
        state.lastKind = 'capture';
        state.lastEvent = `TRIGGER recibido: Q entra en estado cuasiestable (Q = 1) durante T = ${(
          (state.monoPulseTicks * TICK_MS) /
          1000
        ).toFixed(2)} s.`;
        pushSample(1, 'trigger');
      } else {
        state.lastEvent = 'Monoestable no redisparable: ya existe un pulso en curso hasta completar T.';
        pushSample(1, 'none');
      }
    } else if (state.mode === 'biestable') {
      state.q = state.q ? 0 : 1;
      state.lastKind = state.q ? 'capture' : 'reset';
      state.lastEvent = `TRIGGER (Toggle) en biestable: Q conmuta y se estabiliza indefinidamente en ${state.q}.`;
      pushSample(1, 'trigger');
    } else {
      state.lastEvent = 'En modo Astable el circuito oscila libremente y no necesita TRIGGER para conmutar.';
      pushSample(1, 'none');
    }
    notify();
    renderAll();
  }

  function tick() {
    if (!state.running) return;
    const trigNow = state.triggerPulseTicks > 0 ? 1 : 0;
    if (state.triggerPulseTicks > 0) {
      state.triggerPulseTicks -= 1;
    }

    let marker = 'none';
    if (state.mode === 'monoestable') {
      if (state.monoRemainingTicks > 0) {
        state.monoRemainingTicks -= 1;
        if (state.monoRemainingTicks === 0) {
          state.q = 0;
          state.lastKind = 'hold';
          state.lastEvent = 'Finalizó el tiempo T: el monoestable regresó automáticamente a su estado estable (Q = 0).';
          marker = 'timeout';
        }
      }
    } else if (state.mode === 'astable') {
      state.astableCounter += 1;
      if (state.astableCounter >= state.astableHalfTicks) {
        state.astableCounter = 0;
        state.q = state.q ? 0 : 1;
        marker = 'edge';
      }
    }

    pushSample(trigNow, marker);
    renderAll();
  }

  function drawWaveform() {
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(320, Math.floor(rect.width));
    const cssHeight = 230;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
    canvas.style.height = `${cssHeight}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const labelW = 74;
    const padRight = 14;
    const padTop = 22;
    const padBottom = 10;
    const plotW = cssWidth - labelW - padRight;
    const plotH = cssHeight - padTop - padBottom;

    const signals = [
      { key: 'trig', name: 'TRIGGER', color: '#fbbf24', fill: 'rgba(251, 191, 36, 0.14)' },
      { key: 'q', name: 'Q', color: '#34d399', fill: 'rgba(52, 211, 153, 0.16)' },
      { key: 'qn', name: 'Q_n', color: '#a78bfa', fill: 'rgba(167, 139, 250, 0.12)' },
    ];

    const rowH = plotH / signals.length;
    const samples = state.history;
    const stepX = plotW / Math.max(MAX_SAMPLES - 1, 1);
    const startX = labelW + Math.max(0, (MAX_SAMPLES - samples.length) * stepX);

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

    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    samples.forEach((s, i) => {
      if (s.marker === 'trigger' || s.marker === 'timeout') {
        const x = startX + i * stepX;
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = s.marker === 'trigger' ? 'rgba(251, 191, 36, 0.75)' : 'rgba(56, 189, 248, 0.65)';
        ctx.fillStyle = s.marker === 'trigger' ? '#fde68a' : '#7dd3fc';
        ctx.fillText(s.marker === 'trigger' ? 'TRIG' : 'Fin T', x - 12, 11);
        ctx.beginPath();
        ctx.moveTo(x, padTop - 2);
        ctx.lineTo(x, cssHeight - padBottom);
        ctx.stroke();
        ctx.restore();
      }
    });

    signals.forEach((sig, idx) => {
      const yHigh = padTop + idx * rowH + 10;
      const yLow = padTop + (idx + 1) * rowH - 10;

      ctx.fillStyle = sig.fill;
      for (let i = 0; i < samples.length - 1; i += 1) {
        if (samples[i][sig.key] === 1) {
          const x1 = startX + i * stepX;
          const x2 = startX + (i + 1) * stepX;
          ctx.fillRect(x1, yHigh, x2 - x1, yLow - yHigh);
        }
      }

      ctx.strokeStyle = sig.color;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      samples.forEach((s, i) => {
        const x = startX + i * stepX;
        const y = s[sig.key] ? yHigh : yLow;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevY = samples[i - 1][sig.key] ? yHigh : yLow;
          if (prevY !== y) ctx.lineTo(x, prevY);
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
    });
  }

  function renderAll() {
    btnMono.classList.toggle('active', state.mode === 'monoestable');
    btnBi.classList.toggle('active', state.mode === 'biestable');
    btnAst.classList.toggle('active', state.mode === 'astable');

    biRow.hidden = state.mode !== 'biestable';
    paramRow.hidden = state.mode === 'biestable';

    const trigActive = state.triggerPulseTicks > 0 ? 1 : 0;
    const valTrig = container.querySelector('#mv-val-trig');
    valTrig.textContent = String(trigActive);
    valTrig.className = `bit-pill ${trigActive ? 'bit-alert' : 'bit-0'}`;

    const valQ = container.querySelector('#mv-val-q');
    valQ.textContent = String(state.q);
    valQ.className = `bit-pill ${state.q ? 'bit-1' : 'bit-0'}`;

    btnTrigger.disabled = state.mode === 'astable';
    btnTrigger.textContent =
      state.mode === 'biestable'
        ? '⚡ Pulso TRIGGER (Toggle)'
        : state.mode === 'astable'
          ? 'Oscilación libre (sin TRIGGER)'
          : '⚡ Pulso TRIGGER';

    btnPause.textContent = state.running ? '⏸ Pausar trazo' : '▶ Reanudar trazo';

    if (state.mode === 'monoestable') {
      const tSec = ((state.monoPulseTicks * TICK_MS) / 1000).toFixed(2);
      paramLabel.textContent = 'Ancho de pulso T (red RC)';
      paramVal.textContent = `${tSec} s`;
      container.querySelector('#mv-m-states').textContent = '1';
      container.querySelector('#mv-m-cond').textContent = state.q ? 'Cuasiestable (Q=1)' : 'Estable (Q=0)';
      container.querySelector('#mv-m-time').textContent = `T = ${tSec} s`;
      container.querySelector('#mv-svg-mode').textContent = 'MONOESTABLE';
      container.querySelector('#mv-svg-state').textContent = state.q ? 'Pulso activo (cuasiestable)' : 'Estado estable (Q=0)';
      container.querySelector('#mv-svg-sub').textContent = '1 estado estable';
    } else if (state.mode === 'biestable') {
      container.querySelector('#mv-m-states').textContent = '2';
      container.querySelector('#mv-m-cond').textContent = `Estable (Q=${state.q})`;
      container.querySelector('#mv-m-time').textContent = 'Memoria indefinida';
      container.querySelector('#mv-svg-mode').textContent = 'BIESTABLE';
      container.querySelector('#mv-svg-state').textContent = `Reteniendo Q = ${state.q}`;
      container.querySelector('#mv-svg-sub').textContent = '2 estados estables';
    } else {
      const periodSec = (state.astableHalfTicks * 2 * TICK_MS) / 1000;
      const freqHz = (1 / periodSec).toFixed(2);
      paramLabel.textContent = 'Semiperiodo de oscilación (T/2)';
      paramVal.textContent = `f ≈ ${freqHz} Hz`;
      container.querySelector('#mv-m-states').textContent = '0';
      container.querySelector('#mv-m-cond').textContent = 'Oscilando libre';
      container.querySelector('#mv-m-time').textContent = `T = ${periodSec.toFixed(2)} s`;
      container.querySelector('#mv-svg-mode').textContent = 'ASTABLE';
      container.querySelector('#mv-svg-state').textContent = `Oscilador libre (${freqHz} Hz)`;
      container.querySelector('#mv-svg-sub').textContent = '0 estados estables';
    }

    container.querySelector('#mv-wire-trig').setAttribute('stroke', trigActive ? '#d97706' : '#94a3b8');
    container.querySelector('#mv-wire-q').setAttribute('stroke', state.q ? '#059669' : '#94a3b8');
    container.querySelector('#mv-wire-qn').setAttribute('stroke', state.q ? '#94a3b8' : '#059669');
    container.querySelector('#mv-svg-q').textContent = `Q=${state.q}`;
    container.querySelector('#mv-svg-qn').textContent = `Q_n=${state.q ? 0 : 1}`;

    const banner = container.querySelector('#mv-event-banner');
    banner.textContent = state.lastEvent;
    banner.className = `event-banner ${
      state.lastKind === 'reset' ? 'is-reset' : state.lastKind === 'capture' ? 'is-capture' : ''
    }`;

    drawWaveform();
  }

  btnMono.addEventListener('click', () => setMode('monoestable'));
  btnBi.addEventListener('click', () => setMode('biestable'));
  btnAst.addEventListener('click', () => setMode('astable'));
  btnTrigger.addEventListener('click', fireTrigger);

  btnSet.addEventListener('click', () => {
    state.q = 1;
    state.lastKind = 'capture';
    state.lastEvent = 'SET activado en biestable: Q queda almacenado indefinidamente en 1.';
    pushSample(0, 'trigger');
    notify();
    renderAll();
  });

  btnReset.addEventListener('click', () => {
    state.q = 0;
    state.lastKind = 'reset';
    state.lastEvent = 'RESET activado en biestable: Q queda almacenado indefinidamente en 0.';
    pushSample(0, 'trigger');
    notify();
    renderAll();
  });

  btnPause.addEventListener('click', () => {
    state.running = !state.running;
    notify();
    renderAll();
  });

  paramSlider.addEventListener('input', () => {
    const val = Number(paramSlider.value);
    if (state.mode === 'monoestable') {
      state.monoPulseTicks = val;
    } else if (state.mode === 'astable') {
      state.astableHalfTicks = val;
    }
    notify();
    renderAll();
  });

  btnClear.addEventListener('click', () => {
    seedHistory();
    renderAll();
  });

  state.timerId = setInterval(tick, TICK_MS);

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => drawWaveform());
    resizeObserver.observe(canvas.parentElement);
  }

  renderAll();

  return {
    destroy() {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    },
  };
}
