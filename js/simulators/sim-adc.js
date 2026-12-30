/**
 * Comparador interactivo Señal Analógica vs. Muestreada/Cuantizada (Subtema 1.1)
 * Controles de resolución (2–8 bits) y frecuencia de muestreo (Nyquist / Aliasing) en Canvas HiDPI.
 */

export function mountAdcSimulator(container, { onInteract } = {}) {
  const VFS = 5.0; // Rango de entrada 0 .. 5 V

  const state = {
    bits: 3, // 2..8 bits
    samplesPerCycle: 12, // 1.5 .. 24 (fs / f_sig)
    cycles: 2,
    inspectIdx: 2,
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Parámetros de digitalización (ADC)</h3>

        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">
          <div class="slider-group">
            <div class="slider-head">
              <label for="adc-bits">Resolución en bits (<code>n</code>)</label>
              <span id="adc-bits-val" class="slider-val">3 bits (8 niveles)</span>
            </div>
            <input id="adc-bits" class="sim-range" type="range" min="2" max="8" step="1" value="3" />
          </div>

          <div class="slider-group">
            <div class="slider-head">
              <label for="adc-fs">Frecuencia de muestreo (<code>f_s / f_sig</code>)</label>
              <span id="adc-fs-val" class="slider-val">12.0× (cumple Nyquist)</span>
            </div>
            <input id="adc-fs" class="sim-range" type="range" min="1.5" max="24" step="0.5" value="12" />
          </div>
        </div>

        <div id="adc-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Métricas de cuantización y muestra digital</h3>

        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box">
            <span class="metric-label">Niveles (2^n)</span>
            <span id="adc-m-levels" class="metric-value">8</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Paso Δ (LSB)</span>
            <span id="adc-m-delta" class="metric-value">0.714 V</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Error máx (±Δ/2)</span>
            <span id="adc-m-err" class="metric-value">±0.357 V</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Criterio Nyquist</span>
            <span id="adc-m-nyq" class="metric-value" style="font-size:14px;">✓ Válido</span>
          </div>
        </div>

        <div class="concept-box" style="background:#ffffff;">
          <h4 style="margin-bottom:4px;">Ejemplo de palabra binaria en una muestra</h4>
          <p id="adc-sample-readout" style="font-family:var(--font-mono);font-size:13px;color:var(--navy-900);"></p>
        </div>
      </div>
    </div>

    <div class="waveform-card">
      <div class="waveform-header">
        <div>
          <h3 style="margin:0 0 2px;font-size:16px;color:#0f2942;">3. Señal analógica continua vs. señal muestreada y cuantizada</h3>
          <div class="waveform-legend">
            <span><i class="legend-dot" style="background:#38bdf8;"></i>Analógica continua</span>
            <span><i class="legend-dot" style="background:#34d399;"></i>Cuantizada (digital)</span>
            <span><i class="legend-dot" style="background:#fbbf24;"></i>Muestras</span>
            <span><i class="legend-dot" style="background:#f87171;"></i>Error de cuantización</span>
          </div>
        </div>
      </div>
      <div class="waveform-canvas-wrap">
        <canvas id="adc-canvas" class="sim-canvas-el" aria-label="Gráfica comparativa analógica vs digital"></canvas>
      </div>
    </div>
  `;

  const bitsSlider = container.querySelector('#adc-bits');
  const fsSlider = container.querySelector('#adc-fs');
  const canvas = container.querySelector('#adc-canvas');

  function analogV(tNorm) {
    // 2 ciclos de onda senoidal centrada en 2.5 V con amplitud 2.2 V (rango 0.3..4.7 V)
    return 2.5 + 2.2 * Math.sin(2 * Math.PI * state.cycles * tNorm);
  }

  function quantize(v, levels) {
    const step = VFS / (levels - 1);
    const code = Math.max(0, Math.min(levels - 1, Math.round(v / step)));
    return { code, vq: code * step };
  }

  function drawCanvas(samples, levels) {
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

    const padLeft = 52;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 24;
    const plotW = cssWidth - padLeft - padRight;
    const plotH = cssHeight - padTop - padBottom;
    const yOfV = (v) => padTop + plotH - (v / VFS) * plotH;

    // Líneas de cuantización (si <= 32 niveles)
    if (levels <= 32) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let lv = 0; lv < levels; lv += 1) {
        const y = yOfV((lv / (levels - 1)) * VFS);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(cssWidth - padRight, y);
        ctx.stroke();
      }
    }

    // Ejes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(cssWidth - padRight, padTop + plotH);
    ctx.stroke();

    ctx.font = '10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textBaseline = 'middle';
    [0, 2.5, 5].forEach((v) => {
      ctx.fillText(`${v.toFixed(1)}V`, 8, yOfV(v));
    });

    // Onda analógica continua
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 320; i += 1) {
      const t = i / 320;
      const x = padLeft + t * plotW;
      const y = yOfV(analogV(t));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Onda digital cuantizada (retención de orden cero)
    if (samples.length > 0) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      samples.forEach((s, idx) => {
        const x = padLeft + s.t * plotW;
        const y = yOfV(s.vq);
        const nextX = idx + 1 < samples.length ? padLeft + samples[idx + 1].t * plotW : cssWidth - padRight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        ctx.lineTo(nextX, y);
      });
      ctx.stroke();

      // Barras de error de cuantización y puntos muestreados
      samples.forEach((s) => {
        const x = padLeft + s.t * plotW;
        const ya = yOfV(s.va);
        const yq = yOfV(s.vq);

        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, ya);
        ctx.lineTo(x, yq);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(x, yq, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`2 ciclos de señal · ${samples.length} muestras · ${state.bits} bits (${levels} niveles)`, padLeft + 4, cssHeight - 10);
  }

  function renderAll() {
    const levels = 1 << state.bits;
    const delta = VFS / (levels - 1);
    const maxErr = delta / 2;
    const nyquistOk = state.samplesPerCycle >= 2.0;

    const totalSamples = Math.max(3, Math.round(state.samplesPerCycle * state.cycles));
    const samples = [];
    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / totalSamples;
      const va = analogV(t);
      const { code, vq } = quantize(va, levels);
      samples.push({ t, va, vq, code, err: vq - va });
    }

    container.querySelector('#adc-bits-val').textContent = `${state.bits} bits (${levels} niveles)`;
    container.querySelector('#adc-fs-val').textContent = `${state.samplesPerCycle.toFixed(1)}× (${nyquistOk ? 'cumple Nyquist' : 'ALIASING'})`;
    container.querySelector('#adc-m-levels').textContent = String(levels);
    container.querySelector('#adc-m-delta').textContent = `${delta.toFixed(3)} V`;
    container.querySelector('#adc-m-err').textContent = `±${maxErr.toFixed(3)} V`;
    container.querySelector('#adc-m-nyq').textContent = nyquistOk ? '✓ f_s ≥ 2·f_max' : '✕ Aliasing';

    const banner = container.querySelector('#adc-banner');
    if (!nyquistOk) {
      banner.textContent = `¡ALERTA DE ALIASING! f_s / f_sig = ${state.samplesPerCycle.toFixed(1)} < 2.0: con menos de 2 muestras por ciclo se pierde la forma original de la señal.`;
      banner.className = 'event-banner is-reset';
    } else {
      banner.textContent = `Muestreo válido (${state.samplesPerCycle.toFixed(1)} muestras/ciclo) con ${state.bits} bits: paso de cuantización Δ = ${delta.toFixed(3)} V.`;
      banner.className = 'event-banner is-capture';
    }

    const pick = samples[Math.min(1, samples.length - 1)];
    if (pick) {
      const binCode = pick.code.toString(2).padStart(state.bits, '0');
      container.querySelector('#adc-sample-readout').textContent =
        `Muestra #1 → V_analógico = ${pick.va.toFixed(3)} V | V_cuantizado = ${pick.vq.toFixed(3)} V | Error = ${
          pick.err >= 0 ? '+' : ''
        }${pick.err.toFixed(3)} V | Código = ${state.bits}'b${binCode} (${pick.code})`;
    }

    drawCanvas(samples, levels);
  }

  bitsSlider.addEventListener('input', () => {
    state.bits = Number(bitsSlider.value);
    notify();
    renderAll();
  });

  fsSlider.addEventListener('input', () => {
    state.samplesPerCycle = Number(fsSlider.value);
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
