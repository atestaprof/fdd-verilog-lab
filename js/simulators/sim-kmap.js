/**
 * Mapa de Karnaugh interactivo de 3 y 4 variables (Subtema 1.3)
 * Celdas clicables (0 -> 1 -> X), grupos mínimos exactos (incluyendo toroidales/esquinas)
 * resaltados por color y etiquetas de grupo, expresión SOP, Verilog assign y tabla de verdad.
 */

import { solveQuineMcCluskey } from './sim-qm.js';

const GROUP_COLORS = [
  { bg: 'rgba(37, 99, 235, 0.16)', border: '#2563eb', text: '#1d4ed8' },
  { bg: 'rgba(5, 150, 105, 0.16)', border: '#059669', text: '#047857' },
  { bg: 'rgba(217, 119, 6, 0.18)', border: '#d97706', text: '#b45309' },
  { bg: 'rgba(147, 51, 234, 0.16)', border: '#9333ea', text: '#7e22ce' },
  { bg: 'rgba(225, 29, 72, 0.15)', border: '#e11d48', text: '#be123c' },
  { bg: 'rgba(8, 145, 178, 0.16)', border: '#0891b2', text: '#0e7490' },
];

const GRAY2 = ['00', '01', '11', '10'];
const GRAY2_NUM = [0, 1, 3, 2];

function isToroidalGroup(numVars, terms) {
  if (terms.length < 2) return false;
  const rows = new Set();
  const cols = new Set();

  terms.forEach((m) => {
    if (numVars === 3) {
      rows.add((m >> 2) & 1);
      const bc = m & 3;
      cols.add(GRAY2_NUM.indexOf(bc));
    } else {
      const ab = (m >> 2) & 3;
      const cd = m & 3;
      rows.add(GRAY2_NUM.indexOf(ab));
      cols.add(GRAY2_NUM.indexOf(cd));
    }
  });

  const colWrap = cols.has(0) && cols.has(3) && (!cols.has(1) || !cols.has(2));
  const rowWrap = numVars === 4 && rows.has(0) && rows.has(3) && (!rows.has(1) || !rows.has(2));
  return colWrap || rowWrap;
}

export function mountKmapSimulator(container, { onInteract } = {}) {
  // Precarga el Reto 1.3 (con grupo toroidal en las 4 esquinas {0,2,8,10} + d(1,6))
  const state = {
    numVars: 4,
    cells: new Array(16).fill('0'),
    focusedGroup: -1, // -1 = todos visibles
  };

  function applyPreset(name) {
    state.focusedGroup = -1;
    if (name === 'reto13') {
      state.numVars = 4;
      state.cells = new Array(16).fill('0');
      [0, 2, 5, 7, 8, 10, 13, 15].forEach((i) => { state.cells[i] = '1'; });
      [1, 6].forEach((i) => { state.cells[i] = 'X'; });
    } else if (name === 'wrap3') {
      state.numVars = 3;
      state.cells = new Array(16).fill('0');
      [0, 2, 4, 6].forEach((i) => { state.cells[i] = '1'; });
    } else if (name === 'alarm15') {
      state.numVars = 4;
      state.cells = new Array(16).fill('0');
      [7, 11, 12, 13, 14, 15].forEach((i) => { state.cells[i] = '1'; });
    } else {
      state.cells = new Array(16).fill('0');
    }
  }

  applyPreset('reto13');

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Mapa de Karnaugh interactivo (clic en celda: 0 → 1 → X)</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Variables</div>
            <div class="segmented" role="group" aria-label="Variables del Mapa de Karnaugh">
              <button type="button" data-kvars="3">3 vars (A, B, C)</button>
              <button type="button" data-kvars="4" class="active">4 vars (A, B, C, D)</button>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm" data-kpre="reto13">Reto 1.3 (Esquinas)</button>
            <button type="button" class="btn btn-secondary btn-sm" data-kpre="wrap3">Borde toroidal (3v)</button>
            <button type="button" class="btn btn-secondary btn-sm" data-kpre="alarm15">Alarma 1.5</button>
            <button type="button" class="btn btn-secondary btn-sm" data-kpre="clear">Limpiar</button>
          </div>
        </div>

        <div id="km-grid-wrap" class="table-wrap"></div>

        <div style="margin-top:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:6px;text-transform:uppercase;">
            Grupos mínimos detectados (clic en un grupo para aislarlo)
          </div>
          <div id="km-group-chips" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
        </div>
      </div>

      <div class="sim-panel">
        <h3>2. Expresión mínima y código Verilog</h3>

        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box">
            <span class="metric-label">Expresión SOP mínima</span>
            <span id="km-sop" class="metric-value" style="font-size:16px;">B'·D' + B·D</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Grupos mínimos</span>
            <span id="km-gcount" class="metric-value">2</span>
          </div>
        </div>

        <div class="live-code" style="margin-bottom:12px;">
          <div class="live-code-line">// Síntesis directa en Verilog-2001</div>
          <div id="km-verilog" class="live-code-line active-capture">assign f = (~b &amp; ~d) | (b &amp; d);</div>
        </div>

        <div id="km-banner" class="event-banner" style="margin-top:0;"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Tabla de verdad sincronizada</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead id="km-thead"></thead>
          <tbody id="km-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  function renderAll() {
    const n = state.numVars;
    const total = 1 << n;

    container.querySelectorAll('button[data-kvars]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.kvars) === n);
    });

    const minterms = [];
    const dontCares = [];
    for (let i = 0; i < total; i += 1) {
      if (state.cells[i] === '1') minterms.push(i);
      else if (state.cells[i] === 'X') dontCares.push(i);
    }

    const solved = solveQuineMcCluskey(n, minterms, dontCares);
    const groups = solved.selectedIndices.map((piIdx, gIdx) => {
      const pi = solved.primeImplicants[piIdx];
      const color = GROUP_COLORS[gIdx % GROUP_COLORS.length];
      return {
        idx: gIdx,
        label: `G${gIdx + 1}`,
        expr: pi.expr,
        terms: pi.terms,
        toroidal: isToroidalGroup(n, pi.terms),
        color,
      };
    });

    if (state.focusedGroup >= groups.length) {
      state.focusedGroup = -1;
    }

    // Mapa de celdas -> grupos que la cubren
    const cellGroups = Array.from({ length: total }, () => []);
    groups.forEach((g) => {
      g.terms.forEach((m) => {
        if (m < total) cellGroups[m].push(g);
      });
    });

    // Dibujar cuadrícula K-Map en orden Gray
    const rowLabels = n === 3 ? ['0', '1'] : GRAY2;
    const rowVals = n === 3 ? [0, 1] : GRAY2_NUM;
    const cornerTitle = n === 3 ? 'A \\ BC' : 'AB \\ CD';

    const gridRows = rowVals
      .map((rv, rIdx) => {
        const tds = GRAY2_NUM.map((cv) => {
          const m = (rv << 2) | cv;
          const val = state.cells[m];
          const gList = cellGroups[m];
          const visibleGroups =
            state.focusedGroup === -1
              ? gList
              : gList.filter((g) => g.idx === state.focusedGroup);

          let cellStyle = '';
          if (visibleGroups.length > 0) {
            const primary = visibleGroups[0];
            cellStyle = `background:${primary.color.bg};border-color:${primary.color.border};box-shadow:inset 0 0 0 2px ${primary.color.border};`;
          }

          const tagsHtml = visibleGroups
            .map(
              (g) =>
                `<span class="kmap-gtag" style="background:${g.color.border};">${g.label}</span>`
            )
            .join('');

          return `
            <td>
              <button type="button" class="kmap-cell val-${val.toLowerCase()}" style="${cellStyle}" data-km-cell="${m}" title="m${m} — clic para alternar 0 → 1 → X">
                <span class="kmap-m-idx">m${m}</span>
                <span class="kmap-val">${val}</span>
                <span class="kmap-tags">${tagsHtml}</span>
              </button>
            </td>
          `;
        }).join('');

        return `
          <tr>
            <th class="kmap-axis">${rowLabels[rIdx]}</th>
            ${tds}
          </tr>
        `;
      })
      .join('');

    const gridWrap = container.querySelector('#km-grid-wrap');
    gridWrap.innerHTML = `
      <table class="kmap-table">
        <thead>
          <tr>
            <th class="kmap-corner">${cornerTitle}</th>
            ${GRAY2.map((g) => `<th class="kmap-axis">${g}</th>`).join('')}
          </tr>
        </thead>
        <tbody>${gridRows}</tbody>
      </table>
    `;

    gridWrap.querySelectorAll('button[data-km-cell]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.kmCell);
        const cur = state.cells[idx];
        state.cells[idx] = cur === '0' ? '1' : cur === '1' ? 'X' : '0';
        state.focusedGroup = -1;
        notify();
        renderAll();
      });
    });

    // Chips interactivos de grupos
    const chipsWrap = container.querySelector('#km-group-chips');
    if (groups.length === 0) {
      chipsWrap.innerHTML = `<span style="font-size:13px;color:var(--text-muted);">Sin grupos activos (F = 0). Haz clic en celdas para colocar 1s.</span>`;
    } else {
      chipsWrap.innerHTML = groups
        .map((g) => {
          const isFocus = state.focusedGroup === g.idx;
          return `
            <button
              type="button"
              class="kmap-group-chip ${isFocus ? 'is-focused' : ''}"
              data-gidx="${g.idx}"
              style="border-color:${g.color.border};color:${g.color.text};background:${isFocus ? g.color.bg : '#ffffff'};"
            >
              <span class="kmap-gtag" style="background:${g.color.border};">${g.label}</span>
              <strong>${g.expr}</strong>
              <span style="font-size:11px;opacity:0.85;">{${g.terms.join(',')}}</span>
              ${g.toroidal ? '<span class="kmap-toroid-badge">⟳ Toroidal</span>' : ''}
            </button>
          `;
        })
        .join('');

      chipsWrap.querySelectorAll('button[data-gidx]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.gidx);
          state.focusedGroup = state.focusedGroup === idx ? -1 : idx;
          renderAll();
        });
      });
    }

    container.querySelector('#km-sop').textContent = `F = ${solved.sop}`;
    container.querySelector('#km-gcount').textContent = String(groups.length);
    container.querySelector('#km-verilog').textContent = `assign f = ${solved.verilog};`;

    const toroidalCount = groups.filter((g) => g.toroidal).length;
    const banner = container.querySelector('#km-banner');
    banner.textContent =
      toroidalCount > 0
        ? `Se detectaron ${toroidalCount} grupo(s) toroidal(es) envolviendo bordes o esquinas opuestas (marcados con ⟳ Toroidal). Haz clic en cualquier chip de grupo para aislar sus celdas.`
        : `Minitérminos activos: Σm(${minterms.join(', ') || '∅'})${dontCares.length ? ` + d(${dontCares.join(', ')})` : ''}.`;
    banner.className = 'event-banner is-capture';

    // Tabla de verdad sincronizada
    container.querySelector('#km-thead').innerHTML =
      n === 3
        ? '<tr><th>m</th><th>A</th><th>B</th><th>C</th><th>F</th><th>Grupos</th></tr>'
        : '<tr><th>m</th><th>A</th><th>B</th><th>C</th><th>D</th><th>F</th><th>Grupos</th></tr>';

    container.querySelector('#km-tbody').innerHTML = Array.from({ length: total }, (_, m) => {
      const bits = m.toString(2).padStart(n, '0').split('');
      const val = state.cells[m];
      const gNames = cellGroups[m].map((g) => g.label).join(', ') || '—';
      return `
        <tr class="${val === '1' ? 'row-active' : ''}">
          <td class="mono-cell">m${m}</td>
          ${bits.map((bit) => `<td class="mono-cell">${bit}</td>`).join('')}
          <td class="mono-cell">${val}</td>
          <td class="mono-cell">${gNames}</td>
        </tr>
      `;
    }).join('');
  }

  container.querySelectorAll('button[data-kvars]').forEach((b) => {
    b.addEventListener('click', () => {
      const nextN = Number(b.dataset.kvars);
      if (nextN === state.numVars) return;
      state.numVars = nextN;
      state.focusedGroup = -1;
      notify();
      renderAll();
    });
  });

  container.querySelectorAll('button[data-kpre]').forEach((b) => {
    b.addEventListener('click', () => {
      applyPreset(b.dataset.kpre);
      notify();
      renderAll();
    });
  });

  renderAll();
  return { destroy() {} };
}
