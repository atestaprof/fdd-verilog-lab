/**
 * Comparador interactivo de Familias Lógicas (Subtema 2.2)
 * Incluye gráfica SVG de niveles de voltaje + zona prohibida, slider de Vin,
 * cálculo de NM_H / NM_L y verificador de compatibilidad eléctrica Driver -> Receptor.
 */

const FAMILIES = {
  ttl: {
    id: 'ttl',
    name: 'TTL 74LS (5.0 V)',
    vcc: 5.0,
    vol: 0.4,
    vil: 0.8,
    vih: 2.0,
    voh: 2.7,
    tp: '9.5 ns',
    power: '2 mW / compuerta (estática)',
    fanout: '20 (LS)',
  },
  cmos5: {
    id: 'cmos5',
    name: 'CMOS 74HC (5.0 V)',
    vcc: 5.0,
    vol: 0.1,
    vil: 1.5,
    vih: 3.5,
    voh: 4.9,
    tp: '8 ns',
    power: '~0.002 mW (estática)',
    fanout: '> 50 (limitado por C)',
  },
  lvcmos33: {
    id: 'lvcmos33',
    name: 'LVCMOS (3.3 V · FPGA)',
    vcc: 3.3,
    vol: 0.4,
    vil: 0.8,
    vih: 2.0,
    voh: 2.9,
    tp: '2 – 4 ns',
    power: 'Ultra bajo consumo',
    fanout: 'Alto (carga capacitiva)',
  },
};

export function mountLogicFamiliesSimulator(container, { onInteract } = {}) {
  const state = {
    family: 'ttl',
    vin: 2.4,
    driver: 'lvcmos33',
    receiver: 'ttl',
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Inspector de niveles lógicos y voltaje V<sub>in</sub></h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Familia lógica bajo prueba</div>
            <div class="segmented" role="group" aria-label="Selector de familia lógica">
              <button type="button" data-fam="ttl" class="active">TTL 74LS (5V)</button>
              <button type="button" data-fam="cmos5">CMOS 74HC (5V)</button>
              <button type="button" data-fam="lvcmos33">LVCMOS 3.3V</button>
            </div>
          </div>
        </div>

        <div class="slider-group" style="margin-bottom:12px;">
          <div class="slider-head">
            <label for="lf-vin-slider">Voltaje de entrada aplicado (<code>V_in</code>)</label>
            <span id="lf-vin-val" class="slider-val">2.40 V</span>
          </div>
          <input id="lf-vin-slider" class="sim-range" type="range" min="0" max="5" step="0.05" value="2.4" />
        </div>

        <div id="lf-vin-banner" class="event-banner" role="status" aria-live="polite"></div>

        <div class="metrics-grid" style="margin-top:12px;">
          <div class="metric-box">
            <span class="metric-label">NM_H (VOH − VIH)</span>
            <span id="lf-m-nmh" class="metric-value">0.70 V</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">NM_L (VIL − VOL)</span>
            <span id="lf-m-nml" class="metric-value">0.40 V</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Retardo típico</span>
            <span id="lf-m-tp" class="metric-value" style="font-size:15px;">9.5 ns</span>
          </div>
        </div>
      </div>

      <div class="sim-panel">
        <h3>2. Bandas de voltaje y zona prohibida (SVG)</h3>
        <div class="dff-svg-wrap" style="margin-bottom:0;">
          <svg id="lf-svg" viewBox="0 0 380 245" width="100%" role="img" aria-label="Bandas de voltaje de salida y entrada de la familia lógica"></svg>
        </div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Verificador de compatibilidad eléctrica: Driver → Receptor</h3>
      <div class="controls-grid" style="margin-bottom:12px;">
        <div class="signal-control">
          <div class="signal-control-head">
            <label for="lf-driver-sel">Emisor (<code>Driver</code>)</label>
            <span id="lf-drv-vcc" class="tag-mini tag-soon">3.3 V</span>
          </div>
          <select id="lf-driver-sel" class="speed-select" style="width:100%;">
            <option value="lvcmos33" selected>LVCMOS (3.3 V · FPGA)</option>
            <option value="ttl">TTL 74LS (5.0 V)</option>
            <option value="cmos5">CMOS 74HC (5.0 V)</option>
          </select>
        </div>

        <div class="signal-control">
          <div class="signal-control-head">
            <label for="lf-rx-sel">Receptor (<code>Receiver</code>)</label>
            <span id="lf-rx-vcc" class="tag-mini tag-soon">5.0 V</span>
          </div>
          <select id="lf-rx-sel" class="speed-select" style="width:100%;">
            <option value="ttl" selected>TTL 74LS (5.0 V)</option>
            <option value="cmos5">CMOS 74HC (5.0 V)</option>
            <option value="lvcmos33">LVCMOS (3.3 V · FPGA)</option>
          </select>
        </div>
      </div>

      <div id="lf-compat-banner" class="event-banner" style="margin-top:0;"></div>
    </div>
  `;

  const vinSlider = container.querySelector('#lf-vin-slider');
  const drvSel = container.querySelector('#lf-driver-sel');
  const rxSel = container.querySelector('#lf-rx-sel');

  function renderSvg(fam) {
    const svg = container.querySelector('#lf-svg');
    const maxV = 5.2;
    const topY = 22;
    const botY = 216;
    const yV = (v) => botY - (Math.min(v, maxV) / maxV) * (botY - topY);

    const yVcc = yV(fam.vcc);
    const yVoh = yV(fam.voh);
    const yVol = yV(fam.vol);
    const yVih = yV(fam.vih);
    const yVil = yV(fam.vil);
    const yVin = yV(state.vin);

    let vinColor = '#d97706';
    if (state.vin > fam.vcc + 0.1) vinColor = '#dc2626';
    else if (state.vin >= fam.vih) vinColor = '#059669';
    else if (state.vin <= fam.vil) vinColor = '#1d4ed8';

    svg.innerHTML = `
      <!-- Eje vertical de voltajes -->
      <line x1="48" y1="${topY}" x2="48" y2="${botY}" stroke="#94a3b8" stroke-width="1.5" />
      ${[0, 1, 2, 3, 4, 5]
        .map(
          (v) => `
            <line x1="44" y1="${yV(v)}" x2="356" y2="${yV(v)}" stroke="rgba(148,163,184,0.2)" stroke-dasharray="3 3" />
            <text x="40" y="${yV(v) + 4}" text-anchor="end" font-family="monospace" font-size="10" fill="#64748b">${v}V</text>
          `
        )
        .join('')}

      <!-- Títulos de columnas -->
      <text x="122" y="14" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f2942">Salida (Emisor)</text>
      <text x="270" y="14" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f2942">Entrada (Receptor)</text>

      <!-- Barra Salida -->
      <rect x="78" y="${yVcc}" width="88" height="${yVoh - yVcc}" fill="#ecfdf5" stroke="#059669" stroke-width="1.6" />
      <text x="122" y="${(yVcc + yVoh) / 2 + 4}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#065f46">HIGH (1)</text>
      <rect x="78" y="${yVol}" width="88" height="${botY - yVol}" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.6" />
      <text x="122" y="${(yVol + botY) / 2 + 3}" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="700" fill="#1d4ed8">LOW (0)</text>

      <!-- Barra Entrada -->
      <rect x="226" y="${yVcc}" width="88" height="${yVih - yVcc}" fill="#ecfdf5" stroke="#059669" stroke-width="1.6" />
      <text x="270" y="${(yVcc + yVih) / 2 + 4}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#065f46">1 válido</text>

      <rect x="226" y="${yVih}" width="88" height="${yVil - yVih}" fill="#fef2f2" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="4 2" />
      <text x="270" y="${(yVih + yVil) / 2 + 4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b91c1c">Prohibida</text>

      <rect x="226" y="${yVil}" width="88" height="${botY - yVil}" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.6" />
      <text x="270" y="${(yVil + botY) / 2 + 4}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#1d4ed8">0 válido</text>

      <!-- Anotaciones de umbrales -->
      <text x="172" y="${yVoh + 4}" font-family="monospace" font-size="9.5" fill="#059669">VOH=${fam.voh}V</text>
      <text x="172" y="${yVol + 3}" font-family="monospace" font-size="9.5" fill="#1d4ed8">VOL=${fam.vol}V</text>
      <text x="319" y="${yVih + 4}" font-family="monospace" font-size="9.5" fill="#059669">VIH=${fam.vih}V</text>
      <text x="319" y="${yVil + 4}" font-family="monospace" font-size="9.5" fill="#1d4ed8">VIL=${fam.vil}V</text>

      <!-- Indicador móvil de Vin -->
      <line x1="214" y1="${yVin}" x2="322" y2="${yVin}" stroke="${vinColor}" stroke-width="2.6" />
      <circle cx="214" cy="${yVin}" r="4.5" fill="${vinColor}" />
      <text x="210" y="${yVin - 6}" text-anchor="end" font-family="monospace" font-size="10.5" font-weight="800" fill="${vinColor}">Vin=${state.vin.toFixed(2)}V</text>

      <text x="190" y="236" text-anchor="middle" font-size="10.5" fill="#64748b">${fam.name} · Vcc = ${fam.vcc.toFixed(1)} V</text>
    `;
  }

  function renderCompat() {
    const drv = FAMILIES[state.driver];
    const rx = FAMILIES[state.receiver];
    container.querySelector('#lf-drv-vcc').textContent = `${drv.vcc.toFixed(1)} V`;
    container.querySelector('#lf-rx-vcc').textContent = `${rx.vcc.toFixed(1)} V`;

    const nmH = drv.voh - rx.vih;
    const nmL = rx.vil - drv.vol;
    const overVoltage = drv.vcc > rx.vcc + 0.3;
    const banner = container.querySelector('#lf-compat-banner');

    if (overVoltage) {
      banner.innerHTML = `<strong>¡RIESGO DE DAÑO ELÉCTRICO!</strong> ${drv.name} (salida hasta ${drv.vcc.toFixed(
        1
      )} V) excede V<sub>DD</sub> = ${rx.vcc.toFixed(
        1
      )} V de ${rx.name}. Conectar directamente puede destruir el pin de 3.3 V; utiliza un traductor de niveles (<em>level shifter</em>) o divisor resistivo.`;
      banner.className = 'event-banner is-reset';
    } else if (nmH < 0 || nmL < 0) {
      banner.innerHTML = `<strong>INCOMPATIBLE DIRECTAMENTE:</strong> V<sub>OH</sub>(${drv.voh.toFixed(
        2
      )} V) vs. V<sub>IH</sub>(${rx.vih.toFixed(2)} V) produce NM<sub>H</sub> = ${nmH.toFixed(
        2
      )} V y NM<sub>L</sub> = ${nmL.toFixed(
        2
      )} V. El 1 lógico cae en zona indeterminada (usa familia 74HCT o adaptador de nivel).`;
      banner.className = 'event-banner is-reset';
    } else {
      banner.innerHTML = `<strong>✓ COMPATIBLE ELÉCTRICAMENTE:</strong> V<sub>OH</sub>(${drv.voh.toFixed(
        2
      )} V) ≥ V<sub>IH</sub>(${rx.vih.toFixed(2)} V) y V<sub>OL</sub>(${drv.vol.toFixed(
        2
      )} V) ≤ V<sub>IL</sub>(${rx.vil.toFixed(2)} V). Márgenes cruzados: <strong>NM<sub>H</sub> = +${nmH.toFixed(
        2
      )} V</strong>, <strong>NM<sub>L</sub> = +${nmL.toFixed(2)} V</strong>.`;
      banner.className = 'event-banner is-capture';
    }
  }

  function renderAll() {
    const fam = FAMILIES[state.family];
    container.querySelectorAll('button[data-fam]').forEach((b) => {
      b.classList.toggle('active', b.dataset.fam === state.family);
    });

    container.querySelector('#lf-vin-val').textContent = `${state.vin.toFixed(2)} V`;
    container.querySelector('#lf-m-nmh').textContent = `${(fam.voh - fam.vih).toFixed(2)} V`;
    container.querySelector('#lf-m-nml').textContent = `${(fam.vil - fam.vol).toFixed(2)} V`;
    container.querySelector('#lf-m-tp').textContent = fam.tp;

    const vinBanner = container.querySelector('#lf-vin-banner');
    if (state.vin > fam.vcc + 0.1) {
      vinBanner.textContent = `¡SOBREVOLTAJE! Vin = ${state.vin.toFixed(2)} V supera Vcc = ${fam.vcc.toFixed(1)} V de ${fam.name}. Riesgo de daño al pin de entrada.`;
      vinBanner.className = 'event-banner is-reset';
    } else if (state.vin >= fam.vih) {
      vinBanner.textContent = `Nivel interpretado: 1 LÓGICO seguro (Vin = ${state.vin.toFixed(2)} V ≥ VIH = ${fam.vih.toFixed(2)} V).`;
      vinBanner.className = 'event-banner is-capture';
    } else if (state.vin <= fam.vil) {
      vinBanner.textContent = `Nivel interpretado: 0 LÓGICO seguro (Vin = ${state.vin.toFixed(2)} V ≤ VIL = ${fam.vil.toFixed(2)} V).`;
      vinBanner.className = 'event-banner';
    } else {
      vinBanner.textContent = `¡ZONA PROHIBIDA / INDETERMINADA! ${fam.vil.toFixed(2)} V < Vin (${state.vin.toFixed(2)} V) < ${fam.vih.toFixed(2)} V: lectura impredecible.`;
      vinBanner.className = 'event-banner is-reset';
    }

    renderSvg(fam);
    renderCompat();
  }

  container.querySelectorAll('button[data-fam]').forEach((b) => {
    b.addEventListener('click', () => {
      state.family = b.dataset.fam;
      notify();
      renderAll();
    });
  });

  vinSlider.addEventListener('input', () => {
    state.vin = Number(vinSlider.value);
    notify();
    renderAll();
  });

  drvSel.addEventListener('change', () => {
    state.driver = drvSel.value;
    notify();
    renderAll();
  });

  rxSel.addEventListener('change', () => {
    state.receiver = rxSel.value;
    notify();
    renderAll();
  });

  renderAll();
  return { destroy() {} };
}
