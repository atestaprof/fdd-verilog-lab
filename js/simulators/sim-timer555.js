/**
 * Calculadora y simulador visual del Temporizador 555 (Subtema 4.2)
 * Controles deslizantes para R1, R2 y C; cálculo en vivo de T, tH, tL, f y D%;
 * gráfica Canvas HiDPI de Vc(t) con umbrales 1/3 y 2/3 Vcc + salida cuadrada Vout(t).
 */

export function mountTimer555Simulator(container, { onInteract } = {}) {
  const VCC = 5.0; // Voltaje de alimentación de referencia (5 V TTL)

  const state = {
    mode: 'astable', // 'astable' | 'monoestable'
    r1K: 10, // kOhm (1..100)
    r2K: 10, // kOhm (1..100)
    cUf: 10, // uF (1..100)
    monoTriggerPos: 0.22, // fracción del eje X donde cae el pulso de disparo en monoestable
  };

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Parámetros RC del Temporizador 555 (V<sub>CC</sub> = 5 V)</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Configuración del 555</div>
            <div class="segmented" role="group" aria-label="Configuración del temporizador 555">
              <button type="button" id="t555-mode-astable" class="active">Astable (Reloj)</button>
              <button type="button" id="t555-mode-mono">Monoestable (Pulso)</button>
            </div>
          </div>

          <div id="t555-trig-wrap" hidden>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Estímulo</div>
            <button id="t555-btn-trig" type="button" class="btn btn-primary btn-sm">⚡ Disparar TRIG (bajo)</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="slider-group">
            <div class="slider-head">
              <label for="t555-r1">Resistencia <code>R1</code></label>
              <span id="t555-r1-val" class="slider-val">10 kΩ</span>
            </div>
            <input id="t555-r1" class="sim-range" type="range" min="1" max="100" step="1" value="10" />
          </div>

          <div id="t555-r2-group" class="slider-group">
            <div class="slider-head">
              <label for="t555-r2">Resistencia <code>R2</code> (solo Astable)</label>
              <span id="t555-r2-val" class="slider-val">10 kΩ</span>
            </div>
            <input id="t555-r2" class="sim-range" type="range" min="1" max="100" step="1" value="10" />
          </div>

          <div class="slider-group">
            <div class="slider-head">
              <label for="t555-c">Capacitor <code>C</code></label>
              <span id="t555-c-val" class="slider-val">10 µF</span>
            </div>
            <input id="t555-c" class="sim-range" type="range" min="1" max="100" step="1" value="10" />
          </div>
        </div>

        <div id="t555-note" class="event-banner" style="margin-top:12px;"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Resultados calculados en tiempo real</h3>

        <div class="metrics-grid" style="margin-bottom:14px;">
          <div class="metric-box">
            <span class="metric-label" id="t555-lbl-period">Periodo (T)</span>
            <span id="t555-val-period" class="metric-value">207.9 ms</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Frecuencia (f)</span>
            <span id="t555-val-freq" class="metric-value">4.81 Hz</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Ciclo de trabajo (D)</span>
            <span id="t555-val-duty" class="metric-value">66.7 %</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Tiempo en alto (tH)</span>
            <span id="t555-val-th" class="metric-value">138.6 ms</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Tiempo en bajo (tL)</span>
            <span id="t555-val-tl" class="metric-value">69.3 ms</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Umbrales V<sub>C</sub></span>
            <span class="metric-value" style="font-size:14px;">1.67 V / 3.33 V</span>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Magnitud</th>
                <th>Ecuación aplicada</th>
                <th>Resultado</th>
              </tr>
            </thead>
            <tbody id="t555-eq-body"></tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="waveform-card">
      <div class="waveform-header">
        <div>
          <h3 style="margin:0 0 2px;font-size:16px;color:#0f2942;">3. Voltaje del capacitor V<sub>C</sub>(t) y salida cuadrada V<sub>out</sub>(t)</h3>
          <div class="waveform-legend">
            <span><i class="legend-dot" style="background:#fbbf24;"></i>V<sub>C</sub>(t) (capacitor)</span>
            <span><i class="legend-dot" style="background:#34d399;"></i>V<sub>out</sub>(t) (Pin 3)</span>
            <span><i class="legend-dot" style="background:#f87171;"></i>Umbrales 1/3 y 2/3 V<sub>CC</sub></span>
          </div>
        </div>
      </div>
      <div class="waveform-canvas-wrap">
        <canvas id="t555-canvas" class="sim-canvas-el" aria-label="Gráfica del voltaje del capacitor y salida del temporizador 555"></canvas>
      </div>
    </div>
  `;

  const btnAstable = container.querySelector('#t555-mode-astable');
  const btnMono = container.querySelector('#t555-mode-mono');
  const trigWrap = container.querySelector('#t555-trig-wrap');
  const btnTrig = container.querySelector('#t555-btn-trig');
  const r1Input = container.querySelector('#t555-r1');
  const r2Input = container.querySelector('#t555-r2');
  const r2Group = container.querySelector('#t555-r2-group');
  const cInput = container.querySelector('#t555-c');
  const canvas = container.querySelector('#t555-canvas');

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function formatTime(sec) {
    if (sec >= 1) return `${sec.toFixed(2)} s`;
    return `${(sec * 1000).toFixed(1)} ms`;
  }

  function formatFreq(hz) {
    if (hz >= 1000) return `${(hz / 1000).toFixed(2)} kHz`;
    return `${hz.toFixed(2)} Hz`;
  }

  function calc() {
    const r1 = state.r1K * 1e3;
    const r2 = state.r2K * 1e3;
    const c = state.cUf * 1e-6;

    if (state.mode === 'astable') {
      const tH = Math.LN2 * (r1 + r2) * c;
      const tL = Math.LN2 * r2 * c;
      const T = tH + tL;
      const f = 1 / T;
      const duty = (tH / T) * 100;
      return { tH, tL, T, f, duty };
    }
    const T = 1.1 * r1 * c;
    return { tH: T, tL: null, T, f: null, duty: null };
  }

  function drawCanvas(metrics) {
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(320, Math.floor(rect.width));
    const cssHeight = 270;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
    canvas.style.height = `${cssHeight}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const padLeft = 64;
    const padRight = 18;
    const plotW = cssWidth - padLeft - padRight;

    // Panel superior: Vc(t) [y: 22..140]
    const vcTop = 24;
    const vcBottom = 142;
    const vcH = vcBottom - vcTop;
    const yOfV = (v) => vcBottom - (v / VCC) * vcH;

    // Panel inferior: Vout(t) [y: 168..244]
    const outTop = 172;
    const outBottom = 242;

    // Etiquetas de ejes
    ctx.font = 'bold 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Vc(t)', 10, (vcTop + vcBottom) / 2);
    ctx.fillStyle = '#34d399';
    ctx.fillText('Vout', 10, (outTop + outBottom) / 2);

    // Líneas base
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, vcTop);
    ctx.lineTo(padLeft, vcBottom);
    ctx.lineTo(cssWidth - padRight, vcBottom);
    ctx.moveTo(padLeft, outTop);
    ctx.lineTo(padLeft, outBottom);
    ctx.lineTo(cssWidth - padRight, outBottom);
    ctx.stroke();

    // Umbrales 2/3 Vcc y 1/3 Vcc
    const y23 = yOfV((2 / 3) * VCC);
    const y13 = yOfV((1 / 3) * VCC);

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)';
    ctx.beginPath();
    ctx.moveTo(padLeft, y23);
    ctx.lineTo(cssWidth - padRight, y23);
    ctx.moveTo(padLeft, y13);
    ctx.lineTo(cssWidth - padRight, y13);
    ctx.stroke();
    ctx.restore();

    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('2/3 Vcc', padLeft + 4, y23 - 8);
    ctx.fillText('1/3 Vcc', padLeft + 4, y13 + 10);

    if (state.mode === 'astable') {
      const cycles = 3;
      const totalT = metrics.T * cycles;
      const r1 = state.r1K * 1e3;
      const r2 = state.r2K * 1e3;
      const c = state.cUf * 1e-6;
      const tauCharge = (r1 + r2) * c;
      const tauDisch = r2 * c;

      // Curva exponencial real Vc(t) entre 1/3 y 2/3 Vcc
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      const steps = 360;
      for (let i = 0; i <= steps; i += 1) {
        const frac = i / steps;
        const t = frac * totalT;
        const tMod = t % metrics.T;
        let v;
        if (tMod <= metrics.tH) {
          // Carga exponencial desde Vcc/3 hacia Vcc
          v = VCC - (2 / 3) * VCC * Math.exp(-tMod / tauCharge);
        } else {
          // Descarga exponencial desde 2*Vcc/3 hacia 0
          const td = tMod - metrics.tH;
          v = (2 / 3) * VCC * Math.exp(-td / tauDisch);
        }
        const x = padLeft + frac * plotW;
        const y = yOfV(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Onda cuadrada Vout(t)
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      for (let k = 0; k < cycles; k += 1) {
        const xStart = padLeft + ((k * metrics.T) / totalT) * plotW;
        const xHighEnd = padLeft + ((k * metrics.T + metrics.tH) / totalT) * plotW;
        ctx.fillRect(xStart, outTop, xHighEnd - xStart, outBottom - outTop);
      }

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let k = 0; k < cycles; k += 1) {
        const xStart = padLeft + ((k * metrics.T) / totalT) * plotW;
        const xHighEnd = padLeft + ((k * metrics.T + metrics.tH) / totalT) * plotW;
        const xCycleEnd = padLeft + (((k + 1) * metrics.T) / totalT) * plotW;
        if (k === 0) ctx.moveTo(xStart, outBottom);
        ctx.lineTo(xStart, outTop);
        ctx.lineTo(xHighEnd, outTop);
        ctx.lineTo(xHighEnd, outBottom);
        ctx.lineTo(xCycleEnd, outBottom);
      }
      ctx.stroke();

      // Etiqueta del primer periodo T
      const xP1 = padLeft + (metrics.T / totalT) * plotW;
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`T = ${formatTime(metrics.T)}  (tH = ${formatTime(metrics.tH)}, tL = ${formatTime(metrics.tL)})`, padLeft + 6, 258);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.beginPath();
      ctx.moveTo(xP1, vcTop);
      ctx.lineTo(xP1, outBottom);
      ctx.stroke();
      ctx.restore();
    } else {
      // Modo Monoestable: disparo en xTrig, carga 0 -> 2/3 Vcc durante T = 1.1*R1*C
      const r1 = state.r1K * 1e3;
      const c = state.cUf * 1e-6;
      const tau = r1 * c;
      const windowT = metrics.T * 1.9;
      const tTrig = windowT * state.monoTriggerPos;
      const tEnd = tTrig + metrics.T;

      const xTrig = padLeft + (tTrig / windowT) * plotW;
      const xEnd = padLeft + (tEnd / windowT) * plotW;

      // Marcador vertical de disparo
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.beginPath();
      ctx.moveTo(xTrig, vcTop);
      ctx.lineTo(xTrig, outBottom);
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('↓TRIG', xTrig - 14, 13);
      ctx.restore();

      // Curva Vc(t)
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      const steps = 300;
      for (let i = 0; i <= steps; i += 1) {
        const frac = i / steps;
        const t = frac * windowT;
        let v = 0;
        if (t >= tTrig && t <= tEnd) {
          v = VCC * (1 - Math.exp(-(t - tTrig) / tau));
        }
        const x = padLeft + frac * plotW;
        const y = yOfV(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Pulso único Vout(t)
      ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
      ctx.fillRect(xTrig, outTop, xEnd - xTrig, outBottom - outTop);

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(padLeft, outBottom);
      ctx.lineTo(xTrig, outBottom);
      ctx.lineTo(xTrig, outTop);
      ctx.lineTo(xEnd, outTop);
      ctx.lineTo(xEnd, outBottom);
      ctx.lineTo(cssWidth - padRight, outBottom);
      ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`Pulso único T = 1.1 · R1 · C = ${formatTime(metrics.T)}`, padLeft + 6, 258);
    }
  }

  function renderAll() {
    const isAstable = state.mode === 'astable';
    const metrics = calc();

    btnAstable.classList.toggle('active', isAstable);
    btnMono.classList.toggle('active', !isAstable);
    trigWrap.hidden = isAstable;
    r2Input.disabled = !isAstable;
    r2Group.classList.toggle('is-disabled', !isAstable);

    container.querySelector('#t555-r1-val').textContent = `${state.r1K} kΩ`;
    container.querySelector('#t555-r2-val').textContent = `${state.r2K} kΩ`;
    container.querySelector('#t555-c-val').textContent = `${state.cUf} µF`;

    container.querySelector('#t555-lbl-period').textContent = isAstable ? 'Periodo (T)' : 'Ancho de pulso (T)';
    container.querySelector('#t555-val-period').textContent = formatTime(metrics.T);
    container.querySelector('#t555-val-freq').textContent = isAstable ? formatFreq(metrics.f) : 'Pulso único';
    container.querySelector('#t555-val-duty').textContent = isAstable ? `${metrics.duty.toFixed(1)} %` : 'N/A';
    container.querySelector('#t555-val-th').textContent = formatTime(metrics.tH);
    container.querySelector('#t555-val-tl').textContent = isAstable ? formatTime(metrics.tL) : 'Reposo';

    const note = container.querySelector('#t555-note');
    note.textContent = isAstable
      ? `Astable: el capacitor oscila entre 1.67 V y 3.33 V a ${formatFreq(metrics.f)} con ciclo de trabajo de ${metrics.duty.toFixed(1)} %.`
      : `Monoestable: cada flanco descendente en TRIG produce un pulso de ${formatTime(metrics.T)} mientras C se carga de 0 V a 3.33 V.`;
    note.className = 'event-banner is-capture';

    const eqBody = container.querySelector('#t555-eq-body');
    if (isAstable) {
      eqBody.innerHTML = `
        <tr>
          <td><strong>t<sub>H</sub></strong></td>
          <td class="mono-cell">0.693 · (${state.r1K}k + ${state.r2K}k) · ${state.cUf}µ</td>
          <td class="mono-cell">${formatTime(metrics.tH)}</td>
        </tr>
        <tr>
          <td><strong>t<sub>L</sub></strong></td>
          <td class="mono-cell">0.693 · ${state.r2K}k · ${state.cUf}µ</td>
          <td class="mono-cell">${formatTime(metrics.tL)}</td>
        </tr>
        <tr>
          <td><strong>f</strong></td>
          <td class="mono-cell">1.44 / ((${state.r1K}k + 2·${state.r2K}k) · ${state.cUf}µ)</td>
          <td class="mono-cell">${formatFreq(metrics.f)}</td>
        </tr>
        <tr>
          <td><strong>D</strong></td>
          <td class="mono-cell">(${state.r1K} + ${state.r2K}) / (${state.r1K} + 2·${state.r2K})</td>
          <td class="mono-cell">${metrics.duty.toFixed(1)} %</td>
        </tr>
      `;
    } else {
      eqBody.innerHTML = `
        <tr>
          <td><strong>T (t<sub>w</sub>)</strong></td>
          <td class="mono-cell">1.1 · ${state.r1K} kΩ · ${state.cUf} µF</td>
          <td class="mono-cell">${formatTime(metrics.T)}</td>
        </tr>
        <tr>
          <td><strong>Umbral corte</strong></td>
          <td class="mono-cell">2/3 · V<sub>CC</sub> = 2/3 · 5 V</td>
          <td class="mono-cell">3.33 V</td>
        </tr>
      `;
    }

    drawCanvas(metrics);
  }

  btnAstable.addEventListener('click', () => {
    state.mode = 'astable';
    notify();
    renderAll();
  });

  btnMono.addEventListener('click', () => {
    state.mode = 'monoestable';
    notify();
    renderAll();
  });

  btnTrig.addEventListener('click', () => {
    // Alterna posición visual del pulso para evidenciar el nuevo disparo
    state.monoTriggerPos = state.monoTriggerPos > 0.2 ? 0.14 : 0.28;
    notify();
    renderAll();
  });

  r1Input.addEventListener('input', () => {
    state.r1K = Number(r1Input.value);
    notify();
    renderAll();
  });

  r2Input.addEventListener('input', () => {
    state.r2K = Number(r2Input.value);
    notify();
    renderAll();
  });

  cInput.addEventListener('input', () => {
    state.cUf = Number(cInput.value);
    notify();
    renderAll();
  });

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => renderAll());
    resizeObserver.observe(canvas.parentElement);
  }

  renderAll();

  return {
    destroy() {
      if (resizeObserver) resizeObserver.disconnect();
    },
  };
}
