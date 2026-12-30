/**
 * Simulador interactivo de Codificador 4:2 con Prioridad y Decodificador 3:8 (Subtema 3.5)
 */

export function mountEncDecSimulator(container, { onInteract } = {}) {
  const state = {
    mode: 'enc', // 'enc' | 'dec'
    encIn: 0b0101, // Múltiples entradas activas para demostrar prioridad de in[2] sobre in[0]
    decEn: 1,
    decA: 0b101, // 5
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function evalEnc(inp) {
    if ((inp >> 3) & 1) return { code: 3, valid: 1, winner: 3 };
    if ((inp >> 2) & 1) return { code: 2, valid: 1, winner: 2 };
    if ((inp >> 1) & 1) return { code: 1, valid: 1, winner: 1 };
    if (inp & 1) return { code: 0, valid: 1, winner: 0 };
    return { code: 0, valid: 0, winner: -1 };
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Selector de circuito e interruptores</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Circuito combinacional</div>
            <div class="segmented" role="group" aria-label="Selector codificador o decodificador">
              <button type="button" data-emode="enc" class="active">Codificador 4:2 (Prioridad)</button>
              <button type="button" data-emode="dec">Decodificador 3:8</button>
            </div>
          </div>
        </div>

        <div id="ed-controls"></div>
        <div id="ed-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Diagrama SVG y salida activa</h3>
        <div class="dff-svg-wrap" style="margin-bottom:10px;">
          <svg id="ed-svg" viewBox="0 0 400 220" width="100%" role="img" aria-label="Diagrama SVG de codificador o decodificador"></svg>
        </div>
        <div id="ed-live-code" class="live-code"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 id="ed-table-title" style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Tabla de verdad activa</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead id="ed-thead"></thead>
          <tbody id="ed-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  function renderSvgEnc(res) {
    const svg = container.querySelector('#ed-svg');
    const ys = [46, 86, 126, 166]; // in[3] arriba .. in[0] abajo
    const inMarkup = [3, 2, 1, 0]
      .map((bit, idx) => {
        const y = ys[idx];
        const on = (state.encIn >> bit) & 1;
        const isWin = res.winner === bit;
        const col = isWin ? '#059669' : on ? '#d97706' : '#94a3b8';
        return `
          <line x1="60" y1="${y}" x2="140" y2="${y}" stroke="${col}" stroke-width="${isWin ? 3.5 : on ? 2.4 : 1.8}" />
          <text x="54" y="${y + 4}" text-anchor="end" font-family="monospace" font-size="11.5" font-weight="700" fill="${col}">in[${bit}]=${on}</text>
          ${isWin ? `<text x="150" y="${y + 4}" font-size="10" font-weight="800" fill="#059669">★ domina</text>` : ''}
        `;
      })
      .join('');

    const c1 = (res.code >> 1) & 1;
    const c0 = res.code & 1;
    svg.innerHTML = `
      ${inMarkup}
      <rect x="140" y="24" width="128" height="168" rx="12" fill="#f8fafc" stroke="#0f2942" stroke-width="2.4" />
      <text x="204" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#0f2942">PRIORIDAD</text>
      <text x="204" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">ENC 4 : 2</text>

      <line x1="268" y1="68" x2="334" y2="68" stroke="${c1 ? '#059669' : '#94a3b8'}" stroke-width="2.8" />
      <text x="340" y="72" font-family="monospace" font-size="12" font-weight="800" fill="${c1 ? '#059669' : '#475569'}">code[1]=${c1}</text>

      <line x1="268" y1="108" x2="334" y2="108" stroke="${c0 ? '#059669' : '#94a3b8'}" stroke-width="2.8" />
      <text x="340" y="112" font-family="monospace" font-size="12" font-weight="800" fill="${c0 ? '#059669' : '#475569'}">code[0]=${c0}</text>

      <line x1="268" y1="154" x2="334" y2="154" stroke="${res.valid ? '#1d4ed8' : '#dc2626'}" stroke-width="2.8" />
      <text x="340" y="158" font-family="monospace" font-size="12" font-weight="800" fill="${res.valid ? '#1d4ed8' : '#dc2626'}">valid=${res.valid}</text>
    `;
  }

  function renderSvgDec() {
    const svg = container.querySelector('#ed-svg');
    const inYs = [64, 104, 144];
    const inLines = [2, 1, 0]
      .map((bit, idx) => {
        const y = inYs[idx];
        const on = (state.decA >> bit) & 1;
        const col = on ? '#1d4ed8' : '#94a3b8';
        return `
          <line x1="56" y1="${y}" x2="128" y2="${y}" stroke="${col}" stroke-width="2.6" />
          <text x="50" y="${y + 4}" text-anchor="end" font-family="monospace" font-size="12" font-weight="700" fill="${col}">A[${bit}]=${on}</text>
        `;
      })
      .join('');

    const outLines = Array.from({ length: 8 }, (_, idx) => {
      const y = 26 + idx * 24;
      const on = state.decEn && state.decA === idx;
      const col = on ? '#059669' : '#94a3b8';
      return `
        <line x1="248" y1="${y}" x2="318" y2="${y}" stroke="${col}" stroke-width="${on ? 3.5 : 1.6}" />
        <rect x="322" y="${y - 9}" width="66" height="18" rx="5" fill="${on ? '#ecfdf5' : '#f1f5f9'}" stroke="${on ? '#059669' : '#cbd5e1'}" />
        <text x="355" y="${y + 4}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="800" fill="${on ? '#065f46' : '#64748b'}">Y${idx} = ${on ? 1 : 0}</text>
      `;
    }).join('');

    svg.innerHTML = `
      ${inLines}
      <line x1="188" y1="188" x2="188" y2="210" stroke="${state.decEn ? '#059669' : '#dc2626'}" stroke-width="2.4" />
      <text x="188" y="218" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${state.decEn ? '#059669' : '#dc2626'}">EN = ${state.decEn}</text>

      <rect x="128" y="16" width="120" height="172" rx="12" fill="#f8fafc" stroke="#0f2942" stroke-width="2.4" />
      <text x="188" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#0f2942">DECODER</text>
      <text x="188" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">3 : 8</text>
      ${outLines}
    `;
  }

  function renderAll() {
    container.querySelectorAll('button[data-emode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.emode === state.mode);
    });

    const ctrl = container.querySelector('#ed-controls');
    const banner = container.querySelector('#ed-banner');
    const codeBox = container.querySelector('#ed-live-code');
    const thead = container.querySelector('#ed-thead');
    const tbody = container.querySelector('#ed-tbody');

    if (state.mode === 'enc') {
      const res = evalEnc(state.encIn);
      const binIn = state.encIn.toString(2).padStart(4, '0');
      const binCode = res.code.toString(2).padStart(2, '0');

      ctrl.innerHTML = `
        <div class="bus-control-box">
          <div class="signal-control-head">
            <span>Entradas <code>in[3:0]</code> (activa varias para probar prioridad)</span>
            <span class="bit-pill ${res.valid ? 'bit-1' : 'bit-0'}">${binIn}</span>
          </div>
          <div class="bit-btn-group">
            ${[3, 2, 1, 0]
              .map((i) => {
                const on = (state.encIn >> i) & 1;
                return `
                  <button type="button" class="bit-toggle-btn ${on ? 'is-one' : ''} ${res.winner === i ? 'is-selected' : ''}" data-ebit="${i}">
                    <span class="bit-idx">in[${i}]</span>
                    <span class="bit-val">${on}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
        <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" data-epre="0">Todas en 0 (valid=0)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-epre="1">Solo in[0]</button>
          <button type="button" class="btn btn-secondary btn-sm" data-epre="7">in[2..0] activas</button>
          <button type="button" class="btn btn-secondary btn-sm" data-epre="15">Todas en 1</button>
        </div>
      `;

      ctrl.querySelectorAll('button[data-ebit]').forEach((b) => {
        b.addEventListener('click', () => {
          state.encIn ^= 1 << Number(b.dataset.ebit);
          notify();
          renderAll();
        });
      });
      ctrl.querySelectorAll('button[data-epre]').forEach((b) => {
        b.addEventListener('click', () => {
          state.encIn = Number(b.dataset.epre);
          notify();
          renderAll();
        });
      });

      banner.textContent = res.valid
        ? `Entrada dominante: in[${res.winner}] = 1 → code = 2'b${binCode} (${res.code}), valid = 1.`
        : `Ninguna entrada activa (in = 4'b0000): code = 2'b00 y valid = 0.`;
      banner.className = `event-banner ${res.valid ? 'is-capture' : 'is-reset'}`;

      codeBox.innerHTML = `
        <div class="live-code-line ${!res.valid ? 'active-reset' : ''}">code = 2'b00; valid = 1'b0;</div>
        <div class="live-code-line ${res.winner === 3 ? 'active-capture' : ''}">if (in[3])      begin code = 2'b11; valid = 1'b1; end</div>
        <div class="live-code-line ${res.winner === 2 ? 'active-capture' : ''}">else if (in[2]) begin code = 2'b10; valid = 1'b1; end</div>
        <div class="live-code-line ${res.winner === 1 ? 'active-capture' : ''}">else if (in[1]) begin code = 2'b01; valid = 1'b1; end</div>
        <div class="live-code-line ${res.winner === 0 ? 'active-capture' : ''}">else if (in[0]) begin code = 2'b00; valid = 1'b1; end</div>
      `;

      container.querySelector('#ed-table-title').textContent = '3. Tabla de verdad — Codificador con Prioridad 4:2';
      thead.innerHTML = '<tr><th>in[3]</th><th>in[2]</th><th>in[1]</th><th>in[0]</th><th>code[1:0]</th><th>valid</th></tr>';
      const rows = [
        { win: -1, vals: ['0', '0', '0', '0', '00', '0'] },
        { win: 0, vals: ['0', '0', '0', '1', '00', '1'] },
        { win: 1, vals: ['0', '0', '1', 'X', '01', '1'] },
        { win: 2, vals: ['0', '1', 'X', 'X', '10', '1'] },
        { win: 3, vals: ['1', 'X', 'X', 'X', '11', '1'] },
      ];
      tbody.innerHTML = rows
        .map(
          (r) => `
            <tr class="${r.win === res.winner ? (r.win === -1 ? 'row-active-reset' : 'row-active') : ''}">
              ${r.vals.map((v) => `<td class="mono-cell">${v}</td>`).join('')}
            </tr>
          `
        )
        .join('');

      renderSvgEnc(res);
    } else {
      const aBin = state.decA.toString(2).padStart(3, '0');
      const yVec = state.decEn ? (1 << state.decA).toString(2).padStart(8, '0') : '00000000';

      ctrl.innerHTML = `
        <div class="signal-control" style="margin-bottom:10px;">
          <div class="signal-control-head">
            <span>Habilitación (<code>EN</code>)</span>
            <span class="bit-pill ${state.decEn ? 'bit-1' : 'bit-0'}">${state.decEn}</span>
          </div>
          <button id="ed-btn-en" type="button" class="btn btn-primary btn-sm">${
            state.decEn ? 'Deshabilitar (EN ← 0)' : 'Habilitar (EN ← 1)'
          }</button>
        </div>

        <div class="bus-control-box">
          <div class="signal-control-head">
            <span>Código binario <code>A[2:0]</code></span>
            <span class="bit-pill bit-1">${aBin} (${state.decA})</span>
          </div>
          <div class="bit-btn-group">
            ${[2, 1, 0]
              .map((i) => {
                const on = (state.decA >> i) & 1;
                return `
                  <button type="button" class="bit-toggle-btn ${on ? 'is-one' : ''}" data-dbit="${i}">
                    <span class="bit-idx">A[${i}]</span>
                    <span class="bit-val">${on}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;

      ctrl.querySelector('#ed-btn-en').addEventListener('click', () => {
        state.decEn ^= 1;
        notify();
        renderAll();
      });
      ctrl.querySelectorAll('button[data-dbit]').forEach((b) => {
        b.addEventListener('click', () => {
          state.decA ^= 1 << Number(b.dataset.dbit);
          notify();
          renderAll();
        });
      });

      banner.textContent = state.decEn
        ? `Decodificador 3:8 habilitado: A = 3'b${aBin} (${state.decA}) activa Y[${state.decA}] → Y[7:0] = 8'b${yVec}.`
        : `Decodificador deshabilitado (EN = 0): todas las salidas permanecen en 8'b00000000.`;
      banner.className = `event-banner ${state.decEn ? 'is-capture' : ''}`;

      codeBox.innerHTML = `
        <div class="live-code-line ${!state.decEn ? 'active-hold' : ''}">y = 8'b00000000;</div>
        <div class="live-code-line ${state.decEn ? 'active-capture' : ''}">if (en) y = 8'b00000001 &lt;&lt; a; // 3'd${state.decA} -&gt; 8'b${yVec}</div>
      `;

      container.querySelector('#ed-table-title').textContent = '3. Tabla de verdad — Decodificador 3:8';
      thead.innerHTML = '<tr><th>EN</th><th>A[2:0]</th><th>Índice</th><th>Salida one-hot Y[7:0]</th></tr>';
      tbody.innerHTML = Array.from({ length: 8 }, (_, idx) => {
        const yRow = state.decEn ? (1 << idx).toString(2).padStart(8, '0') : '00000000';
        return `
          <tr class="${state.decEn && state.decA === idx ? 'row-active' : ''}">
            <td class="mono-cell">${state.decEn}</td>
            <td class="mono-cell">${idx.toString(2).padStart(3, '0')}</td>
            <td class="mono-cell">Y${idx} (m${idx})</td>
            <td class="mono-cell">${yRow}</td>
          </tr>
        `;
      }).join('');

      renderSvgDec();
    }
  }

  container.querySelectorAll('button[data-emode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.emode;
      notify();
      renderAll();
    });
  });

  renderAll();

  return { destroy() {} };
}
