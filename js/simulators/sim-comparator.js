/**
 * Simulador interactivo del Comparador de Magnitud de 4 bits (Subtema 3.3)
 * Muestra A > B, A == B, A < B, análisis paso a paso MSB -> LSB y expresión booleana activa.
 */

export function mountComparatorSimulator(container, { onInteract } = {}) {
  const state = {
    en: 1,
    a: 0b1010, // 10
    b: 0b1001, // 9
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function bin4(v) {
    return (v & 0xf).toString(2).padStart(4, '0');
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Entradas A[3:0], B[3:0] y habilitación EN</h3>

        <div class="signal-control" style="margin-bottom:10px;">
          <div class="signal-control-head">
            <span>Habilitación (<code>EN</code>)</span>
            <span id="cmp-en-pill" class="bit-pill bit-1">1</span>
          </div>
          <button id="cmp-btn-en" type="button" class="btn btn-primary btn-sm">Deshabilitar (EN ← 0)</button>
        </div>

        <div class="bus-control-box">
          <div class="signal-control-head">
            <span>Palabra <code>A[3:0]</code></span>
            <span id="cmp-a-pill" class="bit-pill bit-1">1010 (10)</span>
          </div>
          <div class="bit-btn-group" id="cmp-a-bits"></div>
        </div>

        <div class="bus-control-box" style="margin-top:10px;">
          <div class="signal-control-head">
            <span>Palabra <code>B[3:0]</code></span>
            <span id="cmp-b-pill" class="bit-pill bit-0">1001 (9)</span>
          </div>
          <div class="bit-btn-group" id="cmp-b-bits"></div>
        </div>

        <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="btn btn-secondary btn-sm" data-cpre="10,9">A=10, B=9 (A&gt;B)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-cpre="12,12">A=12, B=12 (A==B)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-cpre="5,13">A=5, B=13 (A&lt;B)</button>
        </div>
      </div>

      <div class="sim-panel">
        <h3>2. Salidas del comparador y expresión booleana activa</h3>

        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box" id="cmp-box-gt">
            <span class="metric-label">A &gt; B (a_gt_b)</span>
            <span id="cmp-out-gt" class="metric-value">1</span>
          </div>
          <div class="metric-box" id="cmp-box-eq">
            <span class="metric-label">A == B (a_eq_b)</span>
            <span id="cmp-out-eq" class="metric-value">0</span>
          </div>
          <div class="metric-box" id="cmp-box-lt">
            <span class="metric-label">A &lt; B (a_lt_b)</span>
            <span id="cmp-out-lt" class="metric-value">0</span>
          </div>
        </div>

        <div id="cmp-expr-banner" class="event-banner" style="margin-top:0;margin-bottom:12px;"></div>

        <div id="cmp-live-code" class="live-code"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Comparación jerárquica bit a bit (del MSB bit 3 al LSB bit 0)</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Posición</th>
              <th>A[i]</th>
              <th>B[i]</th>
              <th>Igualdad x<sub>i</sub> = ~(A<sub>i</sub>⊕B<sub>i</sub>)</th>
              <th>Evaluación</th>
            </tr>
          </thead>
          <tbody id="cmp-bit-body"></tbody>
        </table>
      </div>
    </div>
  `;

  const btnEn = container.querySelector('#cmp-btn-en');

  function renderBits(id, val, name) {
    const el = container.querySelector(`#${id}`);
    el.innerHTML = [3, 2, 1, 0]
      .map((i) => {
        const bit = (val >> i) & 1;
        return `
          <button type="button" class="bit-toggle-btn ${bit ? 'is-one' : ''}" data-bit="${i}">
            <span class="bit-idx">${name}[${i}]</span>
            <span class="bit-val">${bit}</span>
          </button>
        `;
      })
      .join('');
    el.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.bit);
        if (name === 'A') state.a ^= 1 << idx;
        else state.b ^= 1 << idx;
        notify();
        renderAll();
      });
    });
  }

  function renderAll() {
    renderBits('cmp-a-bits', state.a, 'A');
    renderBits('cmp-b-bits', state.b, 'B');

    const enPill = container.querySelector('#cmp-en-pill');
    enPill.textContent = String(state.en);
    enPill.className = `bit-pill ${state.en ? 'bit-1' : 'bit-0'}`;
    btnEn.textContent = state.en ? 'Deshabilitar (EN ← 0)' : 'Habilitar (EN ← 1)';

    container.querySelector('#cmp-a-pill').textContent = `${bin4(state.a)} (${state.a})`;
    container.querySelector('#cmp-b-pill').textContent = `${bin4(state.b)} (${state.b})`;

    const gt = state.en && state.a > state.b ? 1 : 0;
    const eq = state.en && state.a === state.b ? 1 : 0;
    const lt = state.en && state.a < state.b ? 1 : 0;

    container.querySelector('#cmp-out-gt').textContent = String(gt);
    container.querySelector('#cmp-out-eq').textContent = String(eq);
    container.querySelector('#cmp-out-lt').textContent = String(lt);

    const styleBox = (id, active, color, bg) => {
      const box = container.querySelector(`#${id}`);
      box.style.borderColor = active ? color : 'var(--border)';
      box.style.background = active ? bg : '#ffffff';
    };
    styleBox('cmp-box-gt', gt, '#059669', '#ecfdf5');
    styleBox('cmp-box-eq', eq, '#1d4ed8', '#eff6ff');
    styleBox('cmp-box-lt', lt, '#d97706', '#fffbeb');

    // Encontrar primer bit más significativo donde difieren
    let decisiveBit = -1;
    for (let i = 3; i >= 0; i -= 1) {
      if (((state.a >> i) & 1) !== ((state.b >> i) & 1)) {
        decisiveBit = i;
        break;
      }
    }

    const banner = container.querySelector('#cmp-expr-banner');
    if (!state.en) {
      banner.textContent = 'EN = 0: comparador deshabilitado. Todas las salidas se inicializan a 0 (sin latches).';
      banner.className = 'event-banner';
    } else if (decisiveBit === -1) {
      banner.textContent = 'Expresión activa: E = x3 · x2 · x1 · x0 = 1 → Todos los bits coinciden (A == B).';
      banner.className = 'event-banner is-capture';
    } else {
      const prefixTerms = [];
      for (let k = 3; k > decisiveBit; k -= 1) prefixTerms.push(`x${k}`);
      const term = gt ? `A${decisiveBit}·B${decisiveBit}'` : `A${decisiveBit}'·B${decisiveBit}`;
      const fullTerm = [...prefixTerms, term].join(' · ');
      banner.textContent = `Bit decisivo: bit ${decisiveBit} → término activo ${fullTerm} = 1 (${gt ? 'A > B' : 'A < B'}).`;
      banner.className = 'event-banner is-capture';
    }

    container.querySelector('#cmp-live-code').innerHTML = `
      <div class="live-code-line">always @(*) begin</div>
      <div class="live-code-line ${!state.en ? 'active-hold' : ''}">    a_gt_b = 1'b0; a_eq_b = 1'b0; a_lt_b = 1'b0;</div>
      <div class="live-code-line ${gt ? 'active-capture' : ''}">    if (en && a &gt; b)       a_gt_b = 1'b1;</div>
      <div class="live-code-line ${lt ? 'active-reset' : ''}">    else if (en && a &lt; b)  a_lt_b = 1'b1;</div>
      <div class="live-code-line ${eq ? 'active-hold' : ''}">    else if (en)           a_eq_b = 1'b1;</div>
      <div class="live-code-line">end</div>
    `;

    const tbody = container.querySelector('#cmp-bit-body');
    tbody.innerHTML = [3, 2, 1, 0]
      .map((i) => {
        const ai = (state.a >> i) & 1;
        const bi = (state.b >> i) & 1;
        const xi = ai === bi ? 1 : 0;
        let evalText = 'Empate (continúa hacia bit inferior)';
        let cls = '';
        if (!state.en) {
          evalText = 'Ignorado (EN = 0)';
        } else if (i === decisiveBit) {
          evalText = ai > bi ? '★ Bit decisivo: A[i]=1 > B[i]=0 → A > B' : '★ Bit decisivo: A[i]=0 < B[i]=1 → A < B';
          cls = 'row-active';
        } else if (decisiveBit !== -1 && i < decisiveBit) {
          evalText = 'No influye (decidido en bit superior)';
        } else if (decisiveBit === -1 && i === 0) {
          evalText = 'Empate total → A == B';
          cls = 'row-active';
        }

        return `
          <tr class="${cls}">
            <td class="mono-cell">Bit ${i} ${i === 3 ? '(MSB)' : i === 0 ? '(LSB)' : ''}</td>
            <td class="mono-cell">${ai}</td>
            <td class="mono-cell">${bi}</td>
            <td class="mono-cell">${xi}</td>
            <td>${evalText}</td>
          </tr>
        `;
      })
      .join('');
  }

  btnEn.addEventListener('click', () => {
    state.en = state.en ? 0 : 1;
    notify();
    renderAll();
  });

  container.querySelectorAll('button[data-cpre]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [a, b] = btn.dataset.cpre.split(',').map(Number);
      state.en = 1;
      state.a = a & 0xf;
      state.b = b & 0xf;
      notify();
      renderAll();
    });
  });

  renderAll();

  return { destroy() {} };
}
