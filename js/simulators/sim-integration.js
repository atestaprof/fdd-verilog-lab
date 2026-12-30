/**
 * Explorador y línea de tiempo interactiva de Escalas de Integración (Subtema 2.1)
 * Compara SSI, MSI, LSI, VLSI y ULSI con filtros por tecnología/aplicación y gráfica SVG logarítmica.
 */

const SCALES = [
  {
    id: 'SSI',
    nombre: 'SSI · Small Scale Integration',
    decada: '1960s',
    compuertas: '1 – 12 compuertas',
    logVal: 1, // log10(~10)
    tecnologia: 'TTL',
    aplicacion: 'Compuertas',
    ejemplos: '74LS00 (4×NAND), 74LS04 (6×NOT), 74LS32 (4×OR), 74LS74 (2×DFF)',
    chipsEquiv: '18 – 25 CI discretos',
    descripcion:
      'Integra únicamente compuertas lógicas individuales o un par de flip-flops por cápsula. Ideal para aprender física digital básica, pero costoso en cableado y área PCB para sistemas medianos.',
  },
  {
    id: 'MSI',
    nombre: 'MSI · Medium Scale Integration',
    decada: '1969 – 1970s',
    compuertas: '12 – 100 compuertas',
    logVal: 2, // log10(~100)
    tecnologia: 'TTL',
    aplicacion: 'Bloques MSI',
    ejemplos: '74HC151 (MUX 8:1), 74LS83 (Sumador 4b), 74LS85 (Comparador), 74LS138 (Dec 3:8)',
    chipsEquiv: '4 – 8 CI estándar',
    descripcion:
      'Estandariza bloques combinacionales y contadores completos en cápsulas de 16–24 pines. Reduce drásticamente el cableado frente a SSI, aunque cada función sigue siendo fija de fábrica.',
  },
  {
    id: 'LSI',
    nombre: 'LSI · Large Scale Integration',
    decada: '1970s',
    compuertas: '100 – 10 000 compuertas',
    logVal: 3.7, // log10(~5000)
    tecnologia: 'CMOS',
    aplicacion: 'Cómputo',
    ejemplos: 'Intel 8080/8085, Zilog Z80, MOS 6502, memorias SRAM/EPROM de varios KB',
    chipsEquiv: '2 – 3 CI principales',
    descripcion:
      'Permitió construir las primeras CPUs completas de 8 bits, calculadoras y memorias semiconductoras en un solo silicio, inaugurando la era de los microprocesadores.',
  },
  {
    id: 'VLSI',
    nombre: 'VLSI · Very Large Scale Integration',
    decada: '1980s – 1990s',
    compuertas: '10 000 – 1 000 000 compuertas',
    logVal: 5.5, // log10(~300k)
    tecnologia: 'Reconfigurable',
    aplicacion: 'FPGA / SoC',
    ejemplos: 'Microcontroladores 32 bits, CPLDs, FPGA Xilinx Spartan-6 (XC6SLX16 en Nexys 3)',
    chipsEquiv: '1 solo dispositivo',
    descripcion:
      'Escala en la que el diseño manual por esquemático deja de ser viable y los Lenguajes de Descripción de Hardware (Verilog / VHDL) se vuelven indispensables para sintetizar sistemas completos.',
  },
  {
    id: 'ULSI',
    nombre: 'ULSI · Ultra Large Scale Integration',
    decada: '1990s – Actualidad',
    compuertas: '> 1 000 000 compuertas (miles de millones de transistores)',
    logVal: 7.5, // log10(>10M)
    tecnologia: 'Reconfigurable',
    aplicacion: 'FPGA / SoC',
    ejemplos: 'FPGAs Artix/Kintex/Versal, Apple Silicon / SoCs ARM multinúcleo, GPUs de IA',
    chipsEquiv: '1 SoC / FPGA integrado',
    descripcion:
      'Integra millones de LUTs, memorias BRAM, bloques DSP, controladores de red y múltiples núcleos de procesador en un único encapsulado con nodos nanométricos.',
  },
];

export function mountIntegrationSimulator(container, { onInteract } = {}) {
  const state = {
    selectedId: 'MSI',
    techFilter: 'Todas',
    appFilter: 'Todas',
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Filtros y línea de tiempo interactiva</h3>

        <div class="sim-mode-bar" style="flex-direction:column;align-items:stretch;gap:8px;">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Filtrar por tecnología</div>
            <div class="filter-pills" id="int-tech-pills">
              <button type="button" class="filter-pill active" data-tech="Todas">Todas</button>
              <button type="button" class="filter-pill" data-tech="TTL">TTL clásica</button>
              <button type="button" class="filter-pill" data-tech="CMOS">CMOS / LSI</button>
              <button type="button" class="filter-pill" data-tech="Reconfigurable">VLSI / FPGA</button>
            </div>
          </div>

          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Filtrar por aplicación</div>
            <div class="filter-pills" id="int-app-pills">
              <button type="button" class="filter-pill active" data-app="Todas">Todas</button>
              <button type="button" class="filter-pill" data-app="Compuertas">Compuertas</button>
              <button type="button" class="filter-pill" data-app="Bloques MSI">Bloques MSI</button>
              <button type="button" class="filter-pill" data-app="Cómputo">Cómputo</button>
              <button type="button" class="filter-pill" data-app="FPGA / SoC">FPGA / SoC</button>
            </div>
          </div>
        </div>

        <div id="int-timeline" class="scale-list"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Ficha técnica y comparativa de encapsulados</h3>
        <div id="int-detail"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Densidad comparativa de compuertas por chip (escala logarítmica SVG)</h3>
      <div class="dff-svg-wrap" style="margin-bottom:0;">
        <svg id="int-svg" viewBox="0 0 720 215" width="100%" role="img" aria-label="Gráfica logarítmica comparativa de escalas de integración SSI a ULSI"></svg>
      </div>
    </div>
  `;

  function getFiltered() {
    return SCALES.filter((s) => {
      const tOk = state.techFilter === 'Todas' || s.tecnologia === state.techFilter;
      const aOk = state.appFilter === 'Todas' || s.aplicacion === state.appFilter;
      return tOk && aOk;
    });
  }

  function renderSvg(filteredIds) {
    const svg = container.querySelector('#int-svg');
    const maxLog = 8;
    const baseY = 176;
    const topY = 26;
    const barW = 92;
    const gap = 36;
    const startX = 68;

    let out = `
      <line x1="50" y1="${topY}" x2="50" y2="${baseY}" stroke="#94a3b8" stroke-width="1.5" />
      <line x1="50" y1="${baseY}" x2="695" y2="${baseY}" stroke="#94a3b8" stroke-width="1.5" />
    `;

    [1, 2, 4, 6, 8].forEach((exp) => {
      const y = baseY - (exp / maxLog) * (baseY - topY);
      out += `
        <line x1="50" y1="${y}" x2="695" y2="${y}" stroke="rgba(148,163,184,0.25)" stroke-dasharray="3 3" />
        <text x="44" y="${y + 4}" text-anchor="end" font-family="monospace" font-size="10.5" fill="#64748b">10^${exp}</text>
      `;
    });

    SCALES.forEach((s, idx) => {
      const x = startX + idx * (barW + gap);
      const h = (s.logVal / maxLog) * (baseY - topY);
      const y = baseY - h;
      const isSelected = s.id === state.selectedId;
      const isVisible = filteredIds.has(s.id);
      const fill = isSelected ? '#1d4ed8' : isVisible ? '#0f2942' : '#cbd5e1';

      out += `
        <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="8" fill="${fill}" opacity="${isVisible ? 1 : 0.45}" />
        <text x="${x + barW / 2}" y="${y - 7}" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="700" fill="${isSelected ? '#1d4ed8' : '#475569'}">${s.decada.split(' ')[0]}</text>
        <text x="${x + barW / 2}" y="${baseY + 18}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${isSelected ? '#1d4ed8' : '#0f2942'}">${s.id}</text>
      `;
    });

    svg.innerHTML = out;
  }

  function renderAll() {
    container.querySelectorAll('#int-tech-pills button').forEach((b) => {
      b.classList.toggle('active', b.dataset.tech === state.techFilter);
    });
    container.querySelectorAll('#int-app-pills button').forEach((b) => {
      b.classList.toggle('active', b.dataset.app === state.appFilter);
    });

    const filtered = getFiltered();
    const filteredIds = new Set(filtered.map((s) => s.id));
    if (filtered.length > 0 && !filteredIds.has(state.selectedId)) {
      state.selectedId = filtered[0].id;
    }

    const timeline = container.querySelector('#int-timeline');
    if (filtered.length === 0) {
      timeline.innerHTML = `<div class="empty-state" style="padding:16px;">Ninguna escala coincide con esa combinación de filtros. Selecciona «Todas» para restaurar.</div>`;
    } else {
      timeline.innerHTML = filtered
        .map(
          (s) => `
            <button type="button" class="scale-card-btn ${s.id === state.selectedId ? 'active' : ''}" data-scale-id="${s.id}">
              <div>
                <strong>${s.id}</strong> · <span style="font-weight:500;">${s.decada}</span>
                <div style="font-size:12px;color:var(--text-muted);">${s.compuertas}</div>
              </div>
              <span class="badge ${s.id === state.selectedId ? 'badge-navy' : 'badge-aprende'}">${s.aplicacion}</span>
            </button>
          `
        )
        .join('');

      timeline.querySelectorAll('button[data-scale-id]').forEach((b) => {
        b.addEventListener('click', () => {
          state.selectedId = b.dataset.scaleId;
          notify();
          renderAll();
        });
      });
    }

    const current = SCALES.find((s) => s.id === state.selectedId) || SCALES[0];
    container.querySelector('#int-detail').innerHTML = `
      <div class="metrics-grid" style="margin-bottom:12px;">
        <div class="metric-box">
          <span class="metric-label">Escala</span>
          <span class="metric-value">${current.id}</span>
        </div>
        <div class="metric-box">
          <span class="metric-label">Época clave</span>
          <span class="metric-value" style="font-size:15px;">${current.decada}</span>
        </div>
        <div class="metric-box">
          <span class="metric-label">Para un sistema tipo ALU+7seg</span>
          <span class="metric-value" style="font-size:14px;">${current.chipsEquiv}</span>
        </div>
      </div>

      <div class="concept-box" style="margin-bottom:10px;background:#ffffff;">
        <h4>${current.nombre}</h4>
        <p style="margin-bottom:8px;">${current.descripcion}</p>
        <p style="font-size:13px;"><strong>Densidad típica:</strong> <code>${current.compuertas}</code></p>
        <p style="font-size:13px;margin-top:4px;"><strong>Ejemplos representativos:</strong> ${current.ejemplos}</p>
      </div>
    `;

    renderSvg(filteredIds);
  }

  container.querySelectorAll('#int-tech-pills button').forEach((b) => {
    b.addEventListener('click', () => {
      state.techFilter = b.dataset.tech;
      notify();
      renderAll();
    });
  });

  container.querySelectorAll('#int-app-pills button').forEach((b) => {
    b.addEventListener('click', () => {
      state.appFilter = b.dataset.app;
      notify();
      renderAll();
    });
  });

  renderAll();
  return { destroy() {} };
}
