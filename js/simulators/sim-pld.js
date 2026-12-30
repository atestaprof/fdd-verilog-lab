/**
 * Matriz programable interactiva PROM / PAL / PLA (Subtema 2.3)
 * - PROM: plano AND fijo (todos los minitérminos) + plano OR programable
 * - PAL:  plano AND programable + plano OR fijo (P0,P1 -> F1; P2,P3 -> F2)
 * - PLA:  plano AND programable + plano OR programable (productos compartibles)
 */

export function mountPldSimulator(container, { onInteract } = {}) {
  const state = {
    arch: 'PLA', // 'PROM' | 'PAL' | 'PLA'
    vars: 2, // 2 (A,B) | 3 (A,B,C)
    // Matriz AND para PAL/PLA: 4 términos producto (P0..P3) x hasta 6 literales [A, A', B, B', C, C']
    andFuses: [
      [0, 1, 1, 0, 0, 0], // P0 = A'B
      [1, 0, 0, 1, 0, 0], // P1 = AB'
      [1, 0, 1, 0, 0, 0], // P2 = AB
      [0, 0, 0, 0, 0, 0], // P3 = libre
    ],
    // Matriz OR para PLA (2 salidas F1, F2 x 4 productos)
    orFusesPla: [
      [1, 1, 0, 0], // F1 = P0 + P1 (XOR)
      [0, 0, 1, 0], // F2 = P2 (AND)
    ],
    // Matriz OR para PROM (2 salidas F1, F2 x hasta 8 minitérminos m0..m7)
    orFusesProm: [
      [0, 1, 1, 0, 1, 0, 0, 1], // F1 = m1+m2 (2v XOR) / m1+m2+m4+m7 (3v XOR)
      [0, 0, 0, 1, 0, 1, 1, 1], // F2 = m3 (2v AND) / m3+m5+m6+m7 (3v Mayoría)
    ],
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function litLabels() {
    return state.vars === 2 ? ['A', "A'", 'B', "B'"] : ['A', "A'", 'B', "B'", 'C', "C'"];
  }

  function evalProduct(pIdx, a, b, c) {
    const lits = state.vars === 2 ? [a, a ^ 1, b, b ^ 1] : [a, a ^ 1, b, b ^ 1, c, c ^ 1];
    const row = state.andFuses[pIdx];
    let hasAny = false;
    let val = 1;
    for (let i = 0; i < lits.length; i += 1) {
      if (row[i]) {
        hasAny = true;
        val &= lits[i];
      }
    }
    return hasAny ? val : 0;
  }

  function formatProduct(pIdx) {
    const names = litLabels();
    const row = state.andFuses[pIdx];
    const active = [];
    for (let i = 0; i < names.length; i += 1) {
      if (row[i]) active.push(names[i]);
    }
    return active.length ? active.join('·') : '0';
  }

  function evalOutputs(idx) {
    const a = state.vars === 2 ? (idx >> 1) & 1 : (idx >> 2) & 1;
    const b = state.vars === 2 ? idx & 1 : (idx >> 1) & 1;
    const c = state.vars === 2 ? 0 : idx & 1;

    if (state.arch === 'PROM') {
      return {
        f1: state.orFusesProm[0][idx] ? 1 : 0,
        f2: state.orFusesProm[1][idx] ? 1 : 0,
      };
    }

    const p = [0, 1, 2, 3].map((pi) => evalProduct(pi, a, b, c));
    if (state.arch === 'PAL') {
      // Plano OR fijo: F1 = P0 + P1, F2 = P2 + P3
      return {
        f1: p[0] | p[1],
        f2: p[2] | p[3],
      };
    }

    // PLA: plano OR programable
    let f1 = 0;
    let f2 = 0;
    for (let pi = 0; pi < 4; pi += 1) {
      if (state.orFusesPla[0][pi]) f1 |= p[pi];
      if (state.orFusesPla[1][pi]) f2 |= p[pi];
    }
    return { f1, f2 };
  }

  function equationFor(outIdx) {
    if (state.arch === 'PROM') {
      const count = state.vars === 2 ? 4 : 8;
      const mins = [];
      for (let m = 0; m < count; m += 1) {
        if (state.orFusesProm[outIdx][m]) mins.push(`m${m}`);
      }
      return mins.length ? `Σ(${mins.join(', ')})` : '0';
    }
    const terms = [];
    for (let pi = 0; pi < 4; pi += 1) {
      const connected =
        state.arch === 'PAL'
          ? outIdx === 0
            ? pi === 0 || pi === 1
            : pi === 2 || pi === 3
          : Boolean(state.orFusesPla[outIdx][pi]);
      if (connected) {
        const expr = formatProduct(pi);
        if (expr !== '0') terms.push(expr);
      }
    }
    return terms.length ? terms.join(' + ') : '0';
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Arquitectura PLD y matriz de fusibles</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Arquitectura</div>
            <div class="segmented" role="group" aria-label="Arquitectura PLD">
              <button type="button" data-arch="PROM">PROM (AND fijo)</button>
              <button type="button" data-arch="PAL">PAL (OR fijo)</button>
              <button type="button" data-arch="PLA" class="active">PLA (Ambos prog.)</button>
            </div>
          </div>

          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Variables</div>
            <div class="segmented" role="group" aria-label="Número de variables">
              <button type="button" data-vars="2" class="active">2 vars (A, B)</button>
              <button type="button" data-vars="3">3 vars (A, B, C)</button>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
          <button type="button" id="pld-pre-xor" class="btn btn-secondary btn-sm">Preset: F1 = XOR, F2 = AND/May.</button>
          <button type="button" id="pld-pre-clear" class="btn btn-secondary btn-sm">Limpiar fusibles</button>
        </div>

        <div id="pld-matrix-wrap"></div>
        <div id="pld-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Ecuaciones sintetizadas y Tabla de Verdad en vivo</h3>

        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box">
            <span class="metric-label">Salida F1</span>
            <span id="pld-eq-f1" class="metric-value" style="font-size:14px;">A'·B + A·B'</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Salida F2</span>
            <span id="pld-eq-f2" class="metric-value" style="font-size:14px;">A·B</span>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead id="pld-thead"></thead>
            <tbody id="pld-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  function renderMatrix() {
    const wrap = container.querySelector('#pld-matrix-wrap');

    if (state.arch === 'PROM') {
      const count = state.vars === 2 ? 4 : 8;
      const rowsHtml = Array.from({ length: count }, (_, m) => {
        const bits = m.toString(2).padStart(state.vars, '0');
        const minLabel =
          state.vars === 2
            ? `${bits[0] === '1' ? 'A' : "A'"}·${bits[1] === '1' ? 'B' : "B'"}`
            : `${bits[0] === '1' ? 'A' : "A'"}·${bits[1] === '1' ? 'B' : "B'"}·${bits[2] === '1' ? 'C' : "C'"}`;
        return `
          <tr>
            <td class="mono-cell">m${m} <span style="font-weight:500;color:#64748b;">(${minLabel})</span></td>
            <td><span class="tag-mini tag-soon">AND fijo</span></td>
            <td>
              <button type="button" class="fuse-btn ${state.orFusesProm[0][m] ? 'is-on' : ''}" data-prom-out="0" data-prom-m="${m}">
                ${state.orFusesProm[0][m] ? '×' : '·'}
              </button>
            </td>
            <td>
              <button type="button" class="fuse-btn ${state.orFusesProm[1][m] ? 'is-on' : ''}" data-prom-out="1" data-prom-m="${m}">
                ${state.orFusesProm[1][m] ? '×' : '·'}
              </button>
            </td>
          </tr>
        `;
      }).join('');

      wrap.innerHTML = `
        <div class="table-wrap">
          <table class="data-table pld-matrix">
            <thead>
              <tr>
                <th>Minitérmino (Decodificador AND)</th>
                <th>Plano AND</th>
                <th>OR → F1</th>
                <th>OR → F2</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;

      wrap.querySelectorAll('button[data-prom-m]').forEach((b) => {
        b.addEventListener('click', () => {
          const out = Number(b.dataset.promOut);
          const m = Number(b.dataset.promM);
          state.orFusesProm[out][m] ^= 1;
          notify();
          renderAll();
        });
      });
      return;
    }

    const lits = litLabels();
    const isPal = state.arch === 'PAL';
    const rowsHtml = [0, 1, 2, 3]
      .map((pi) => {
        const andCells = lits
          .map(
            (_, li) => `
              <td>
                <button type="button" class="fuse-btn ${state.andFuses[pi][li] ? 'is-on' : ''}" data-and-p="${pi}" data-and-l="${li}">
                  ${state.andFuses[pi][li] ? '×' : '·'}
                </button>
              </td>
            `
          )
          .join('');

        let orCells = '';
        if (isPal) {
          const toF1 = pi === 0 || pi === 1;
          const toF2 = pi === 2 || pi === 3;
          orCells = `
            <td><span class="fuse-fixed ${toF1 ? 'is-on' : ''}" title="Conexión fija en PAL">${toF1 ? '●' : '—'}</span></td>
            <td><span class="fuse-fixed ${toF2 ? 'is-on' : ''}" title="Conexión fija en PAL">${toF2 ? '●' : '—'}</span></td>
          `;
        } else {
          orCells = [0, 1]
            .map(
              (oi) => `
                <td>
                  <button type="button" class="fuse-btn ${state.orFusesPla[oi][pi] ? 'is-on' : ''}" data-or-o="${oi}" data-or-p="${pi}">
                    ${state.orFusesPla[oi][pi] ? '×' : '·'}
                  </button>
                </td>
              `
            )
            .join('');
        }

        return `
          <tr>
            <td class="mono-cell">P${pi}</td>
            ${andCells}
            ${orCells}
          </tr>
        `;
      })
      .join('');

    wrap.innerHTML = `
      <div class="table-wrap">
        <table class="data-table pld-matrix">
          <thead>
            <tr>
              <th>Prod.</th>
              ${lits.map((l) => `<th>${l}</th>`).join('')}
              <th>OR → F1 ${isPal ? '(fijo)' : ''}</th>
              <th>OR → F2 ${isPal ? '(fijo)' : ''}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    wrap.querySelectorAll('button[data-and-p]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = Number(b.dataset.andP);
        const l = Number(b.dataset.andL);
        state.andFuses[p][l] ^= 1;
        notify();
        renderAll();
      });
    });

    wrap.querySelectorAll('button[data-or-o]').forEach((b) => {
      b.addEventListener('click', () => {
        const o = Number(b.dataset.orO);
        const p = Number(b.dataset.orP);
        state.orFusesPla[o][p] ^= 1;
        notify();
        renderAll();
      });
    });
  }

  function renderAll() {
    container.querySelectorAll('button[data-arch]').forEach((b) => {
      b.classList.toggle('active', b.dataset.arch === state.arch);
    });
    container.querySelectorAll('button[data-vars]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.vars) === state.vars);
    });

    renderMatrix();

    container.querySelector('#pld-eq-f1').textContent = equationFor(0);
    container.querySelector('#pld-eq-f2').textContent = equationFor(1);

    const banner = container.querySelector('#pld-banner');
    if (state.arch === 'PROM') {
      banner.textContent = 'Modo PROM: el plano AND es un decodificador fijo con los 2^n minitérminos; solo programas los fusibles del plano OR.';
    } else if (state.arch === 'PAL') {
      banner.textContent = 'Modo PAL: el plano AND es programable, pero el plano OR es fijo (P0+P1 alimentan solo a F1; P2+P3 alimentan solo a F2).';
    } else {
      banner.textContent = 'Modo PLA: tanto el plano AND como el plano OR son programables, permitiendo compartir términos producto entre F1 y F2.';
    }
    banner.className = 'event-banner is-capture';

    const count = state.vars === 2 ? 4 : 8;
    container.querySelector('#pld-thead').innerHTML =
      state.vars === 2
        ? '<tr><th>m</th><th>A</th><th>B</th><th>F1</th><th>F2</th></tr>'
        : '<tr><th>m</th><th>A</th><th>B</th><th>C</th><th>F1</th><th>F2</th></tr>';

    container.querySelector('#pld-tbody').innerHTML = Array.from({ length: count }, (_, idx) => {
      const a = state.vars === 2 ? (idx >> 1) & 1 : (idx >> 2) & 1;
      const b = state.vars === 2 ? idx & 1 : (idx >> 1) & 1;
      const c = idx & 1;
      const { f1, f2 } = evalOutputs(idx);
      return `
        <tr class="${f1 || f2 ? 'row-active' : ''}">
          <td class="mono-cell">m${idx}</td>
          <td class="mono-cell">${a}</td>
          <td class="mono-cell">${b}</td>
          ${state.vars === 3 ? `<td class="mono-cell">${c}</td>` : ''}
          <td class="mono-cell">${f1}</td>
          <td class="mono-cell">${f2}</td>
        </tr>
      `;
    }).join('');
  }

  container.querySelectorAll('button[data-arch]').forEach((b) => {
    b.addEventListener('click', () => {
      state.arch = b.dataset.arch;
      notify();
      renderAll();
    });
  });

  container.querySelectorAll('button[data-vars]').forEach((b) => {
    b.addEventListener('click', () => {
      state.vars = Number(b.dataset.vars);
      notify();
      renderAll();
    });
  });

  container.querySelector('#pld-pre-xor').addEventListener('click', () => {
    if (state.vars === 2) {
      state.andFuses = [
        [0, 1, 1, 0, 0, 0],
        [1, 0, 0, 1, 0, 0],
        [1, 0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
      ];
      state.orFusesPla = [
        [1, 1, 0, 0],
        [0, 0, 1, 0],
      ];
      state.orFusesProm = [
        [0, 1, 1, 0, 0, 0, 0, 0],
        [0, 0, 0, 1, 0, 0, 0, 0],
      ];
    } else {
      // 3 vars: F2 = Mayoría (AB + AC + BC), F1 = A'B'C + ABC
      state.andFuses = [
        [0, 1, 0, 1, 1, 0], // A'B'C
        [1, 0, 1, 0, 0, 0], // AB
        [1, 0, 0, 0, 1, 0], // AC
        [0, 0, 1, 0, 1, 0], // BC
      ];
      state.orFusesPla = [
        [1, 0, 0, 0],
        [0, 1, 1, 1],
      ];
      state.orFusesProm = [
        [0, 1, 1, 0, 1, 0, 0, 1],
        [0, 0, 0, 1, 0, 1, 1, 1],
      ];
    }
    notify();
    renderAll();
  });

  container.querySelector('#pld-pre-clear').addEventListener('click', () => {
    state.andFuses = [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ];
    state.orFusesPla = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    state.orFusesProm = [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ];
    notify();
    renderAll();
  });

  renderAll();
  return { destroy() {} };
}
