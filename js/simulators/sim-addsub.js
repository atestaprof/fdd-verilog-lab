/**
 * Simulador interactivo del Sumador/Restador de 4 bits en Complemento a 2 (Subtema 3.1)
 * Muestra acarreos internos C0..C4, Cout, Overflow (V = C3 ^ C4), interpretación con/sin signo y diagrama SVG.
 */

export function mountAddSubSimulator(container, { onInteract } = {}) {
  const state = {
    a: 0b0101, // 5
    b: 0b0011, // 3
    sub: 0, // 0 = ADD, 1 = SUB
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  function toSigned4(v) {
    return v >= 8 ? v - 16 : v;
  }

  function toBin4(v) {
    return (v & 0xf).toString(2).padStart(4, '0');
  }

  function compute() {
    const sub = state.sub ? 1 : 0;
    const bEff = sub ? (~state.b) & 0xf : state.b & 0xf;
    const carries = [sub, 0, 0, 0, 0];
    const sumBits = [0, 0, 0, 0];

    for (let i = 0; i < 4; i += 1) {
      const ai = (state.a >> i) & 1;
      const bi = (bEff >> i) & 1;
      const ci = carries[i];
      sumBits[i] = ai ^ bi ^ ci;
      carries[i + 1] = (ai & bi) | (ci & (ai ^ bi));
    }

    const s = (sumBits[3] << 3) | (sumBits[2] << 2) | (sumBits[1] << 1) | sumBits[0];
    const cout = carries[4];
    const ovf = carries[3] ^ carries[4];

    return { sub, bEff, carries, sumBits, s, cout, ovf };
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Operandos de 4 bits y modo de operación</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Operación (M / sub)</div>
            <div class="segmented" role="group" aria-label="Modo suma o resta">
              <button type="button" id="as-mode-add" class="active">ADD · Suma (M = 0)</button>
              <button type="button" id="as-mode-sub">SUB · Resta (M = 1)</button>
            </div>
          </div>
        </div>

        <div class="bus-control-box">
          <div class="signal-control-head">
            <span>Operando <code>A[3:0]</code></span>
            <span id="as-a-readout" class="bit-pill bit-1">0101 (5 / +5)</span>
          </div>
          <div class="bit-btn-group" id="as-a-bits"></div>
        </div>

        <div class="bus-control-box" style="margin-top:10px;">
          <div class="signal-control-head">
            <span>Operando <code>B[3:0]</code></span>
            <span id="as-b-readout" class="bit-pill bit-0">0011 (3 / +3)</span>
          </div>
          <div class="bit-btn-group" id="as-b-bits"></div>
        </div>

        <div style="margin-top:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:6px;text-transform:uppercase;">Casos de prueba rápidos</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" data-preset="7,2,0">7 + 2 (Overflow +)</button>
            <button type="button" class="btn btn-secondary btn-sm" data-preset="8,1,1">-8 − 1 (Overflow −)</button>
            <button type="button" class="btn btn-secondary btn-sm" data-preset="5,5,1">5 − 5 (= 0)</button>
            <button type="button" class="btn btn-secondary btn-sm" data-preset="9,7,0">9 + 7 (Cout = 1)</button>
          </div>
        </div>

        <div id="as-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Resultados y banderas aritméticas</h3>

        <div class="metrics-grid" style="margin-bottom:12px;">
          <div class="metric-box">
            <span class="metric-label">Resultado S[3:0]</span>
            <span id="as-m-sbin" class="metric-value">1000</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Sin signo (0..15)</span>
            <span id="as-m-uns" class="metric-value">8</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Con signo (CA2)</span>
            <span id="as-m-sig" class="metric-value">-8</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Acarreo Cout (C4)</span>
            <span id="as-m-cout" class="metric-value">0</span>
          </div>
          <div class="metric-box" id="as-ovf-box">
            <span class="metric-label">Overflow (V = C3⊕C4)</span>
            <span id="as-m-ovf" class="metric-value">1</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Acarreos C3..C0</span>
            <span id="as-m-carries" class="metric-value" style="font-size:15px;">1110</span>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Etapa</th>
                <th>A[i]</th>
                <th>B[i]</th>
                <th>B_eff[i]</th>
                <th>Cin</th>
                <th>S[i]</th>
                <th>Cout</th>
              </tr>
            </thead>
            <tbody id="as-stage-body"></tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Diagrama de bloques en cascada (Ripple-Carry 4 bits)</h3>
      <div class="dff-svg-wrap" style="margin-bottom:0;">
        <svg id="as-svg" viewBox="0 0 760 225" width="100%" role="img" aria-label="Diagrama SVG del sumador restador de 4 bits"></svg>
      </div>
    </div>
  `;

  const btnAdd = container.querySelector('#as-mode-add');
  const btnSub = container.querySelector('#as-mode-sub');

  function renderBitButtons(targetId, value, prefix) {
    const el = container.querySelector(`#${targetId}`);
    el.innerHTML = [3, 2, 1, 0]
      .map((bitIdx) => {
        const bit = (value >> bitIdx) & 1;
        return `
          <button type="button" class="bit-toggle-btn ${bit ? 'is-one' : ''}" data-bus="${prefix}" data-bit="${bitIdx}">
            <span class="bit-idx">${prefix}[${bitIdx}]</span>
            <span class="bit-val">${bit}</span>
          </button>
        `;
      })
      .join('');

    el.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = Number(btn.dataset.bit);
        if (prefix === 'A') state.a ^= 1 << b;
        else state.b ^= 1 << b;
        notify();
        renderAll();
      });
    });
  }

  function renderSvg(res) {
    const svg = container.querySelector('#as-svg');
    // 4 etapas dibujadas de izquierda (MSB = bit 3) a derecha (LSB = bit 0)
    const xPos = [110, 265, 420, 575]; // índice 0 -> bit 3, índice 3 -> bit 0
    let markup = '';

    // Línea de modo M / sub entrando por derecha hacia C0 y compuertas XOR
    const mColor = res.sub ? '#dc2626' : '#64748b';
    markup += `
      <text x="742" y="34" text-anchor="end" font-family="monospace" font-size="12" font-weight="700" fill="${mColor}">M (sub) = ${res.sub}</text>
      <line x1="680" y1="44" x2="145" y2="44" stroke="${mColor}" stroke-width="2" stroke-dasharray="${res.sub ? '0' : '4 3'}" />
      <line x1="680" y1="44" x2="680" y2="122" stroke="${mColor}" stroke-width="2.2" />
      <line x1="680" y1="122" x2="665" y2="122" stroke="${mColor}" stroke-width="2.2" />
      <text x="716" y="126" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${mColor}">C0=${res.carries[0]}</text>
    `;

    // Flecha Cout (C4) saliendo a la izquierda de FA3
    const c4Color = res.cout ? '#059669' : '#94a3b8';
    markup += `
      <line x1="110" y1="122" x2="48" y2="122" stroke="${c4Color}" stroke-width="2.8" />
      <text x="44" y="114" text-anchor="end" font-family="monospace" font-size="12" font-weight="700" fill="${c4Color}">C4</text>
      <text x="44" y="132" text-anchor="end" font-family="monospace" font-size="12" font-weight="700" fill="${c4Color}">=${res.cout}</text>
    `;

    for (let pos = 0; pos < 4; pos += 1) {
      const bit = 3 - pos;
      const x = xPos[pos];
      const ai = (state.a >> bit) & 1;
      const bi = (state.b >> bit) & 1;
      const be = (res.bEff >> bit) & 1;
      const si = res.sumBits[bit];
      const cOut = res.carries[bit + 1];

      // Conexión de acarreo hacia la etapa izquierda (entre bit y bit+1)
      if (pos > 0) {
        const prevX = xPos[pos - 1] + 90;
        const cColor = cOut ? '#059669' : '#94a3b8';
        markup += `
          <line x1="${x}" y1="122" x2="${prevX}" y2="122" stroke="${cColor}" stroke-width="${cOut ? 3 : 2}" />
          <text x="${(x + prevX) / 2}" y="113" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${cColor}">C${bit + 1}=${cOut}</text>
        `;
      }

      // Bloque XOR para B[bit] ^ M
      const xorColor = be ? '#1d4ed8' : '#64748b';
      markup += `
        <line x1="${x + 24}" y1="18" x2="${x + 24}" y2="92" stroke="${ai ? '#059669' : '#94a3b8'}" stroke-width="2.2" />
        <text x="${x + 24}" y="14" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${ai ? '#059669' : '#475569'}">A${bit}=${ai}</text>

        <line x1="${x + 64}" y1="18" x2="${x + 64}" y2="56" stroke="${bi ? '#d97706' : '#94a3b8'}" stroke-width="2" />
        <text x="${x + 64}" y="14" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${bi ? '#b45309' : '#475569'}">B${bit}=${bi}</text>

        <rect x="${x + 48}" y="54" width="32" height="20" rx="5" fill="#eff6ff" stroke="${xorColor}" stroke-width="1.6" />
        <text x="${x + 64}" y="68" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="${xorColor}">XOR</text>
        <line x1="${x + 64}" y1="44" x2="${x + 64}" y2="54" stroke="${mColor}" stroke-width="1.5" />
        <line x1="${x + 64}" y1="74" x2="${x + 64}" y2="92" stroke="${xorColor}" stroke-width="2" />

        <!-- Caja Full Adder -->
        <rect x="${x}" y="92" width="90" height="62" rx="10" fill="#f8fafc" stroke="#0f2942" stroke-width="2.2" />
        <text x="${x + 45}" y="116" text-anchor="middle" font-size="12" font-weight="800" fill="#0f2942">FA ${bit}</text>
        <text x="${x + 45}" y="136" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#475569">B'=${be} Cin=${res.carries[bit]}</text>

        <!-- Salida S[bit] -->
        <line x1="${x + 45}" y1="154" x2="${x + 45}" y2="188" stroke="${si ? '#059669' : '#94a3b8'}" stroke-width="2.6" />
        <rect x="${x + 19}" y="188" width="52" height="24" rx="6" fill="${si ? '#ecfdf5' : '#f1f5f9'}" stroke="${si ? '#059669' : '#cbd5e1'}" />
        <text x="${x + 45}" y="204" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="${si ? '#065f46' : '#475569'}">S${bit}=${si}</text>
      `;
    }

    // Indicador de Overflow V = C3 XOR C4
    const vColor = res.ovf ? '#dc2626' : '#059669';
    markup += `
      <rect x="8" y="166" width="94" height="44" rx="8" fill="${res.ovf ? '#fef2f2' : '#ecfdf5'}" stroke="${vColor}" stroke-width="1.8" />
      <text x="55" y="184" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="700" fill="${vColor}">V = C3 ⊕ C4</text>
      <text x="55" y="201" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="${vColor}">V = ${res.ovf}</text>
    `;

    svg.innerHTML = markup;
  }

  function renderAll() {
    const res = compute();
    btnAdd.classList.toggle('active', state.sub === 0);
    btnSub.classList.toggle('active', state.sub === 1);

    renderBitButtons('as-a-bits', state.a, 'A');
    renderBitButtons('as-b-bits', state.b, 'B');

    const aSig = toSigned4(state.a);
    const bSig = toSigned4(state.b);
    const sSig = toSigned4(res.s);

    container.querySelector('#as-a-readout').textContent = `${toBin4(state.a)} (${state.a} / ${aSig >= 0 ? `+${aSig}` : aSig})`;
    container.querySelector('#as-b-readout').textContent = `${toBin4(state.b)} (${state.b} / ${bSig >= 0 ? `+${bSig}` : bSig})`;

    container.querySelector('#as-m-sbin').textContent = toBin4(res.s);
    container.querySelector('#as-m-uns').textContent = String(res.s);
    container.querySelector('#as-m-sig').textContent = sSig >= 0 ? `+${sSig}` : String(sSig);
    container.querySelector('#as-m-cout').textContent = String(res.cout);
    container.querySelector('#as-m-ovf').textContent = String(res.ovf);
    container.querySelector('#as-m-carries').textContent = `${res.carries[3]}${res.carries[2]}${res.carries[1]}${res.carries[0]}`;

    const ovfBox = container.querySelector('#as-ovf-box');
    ovfBox.style.borderColor = res.ovf ? '#dc2626' : 'var(--border)';
    ovfBox.style.background = res.ovf ? '#fef2f2' : '#ffffff';

    const opSym = state.sub ? '−' : '+';
    const exactSigned = state.sub ? aSig - bSig : aSig + bSig;
    const banner = container.querySelector('#as-banner');
    if (res.ovf) {
      banner.textContent = `¡OVERFLOW con signo (V = 1)! (${aSig}) ${opSym} (${bSig}) = ${exactSigned}, fuera del rango CA2 [-8, +7]; en 4 bits se trunca a ${toBin4(res.s)} (${sSig}).`;
      banner.className = 'event-banner is-reset';
    } else {
      banner.textContent = `Operación válida en CA2 (V = 0): (${aSig}) ${opSym} (${bSig}) = ${sSig} (binario ${toBin4(res.s)}, Cout = ${res.cout}).`;
      banner.className = 'event-banner is-capture';
    }

    const tbody = container.querySelector('#as-stage-body');
    tbody.innerHTML = [3, 2, 1, 0]
      .map((i) => {
        const ai = (state.a >> i) & 1;
        const bi = (state.b >> i) & 1;
        const be = (res.bEff >> i) & 1;
        return `
          <tr>
            <td class="mono-cell">FA${i} (bit ${i})</td>
            <td class="mono-cell">${ai}</td>
            <td class="mono-cell">${bi}</td>
            <td class="mono-cell">${be}</td>
            <td class="mono-cell">${res.carries[i]}</td>
            <td class="mono-cell">${res.sumBits[i]}</td>
            <td class="mono-cell">${res.carries[i + 1]}</td>
          </tr>
        `;
      })
      .join('');

    renderSvg(res);
  }

  btnAdd.addEventListener('click', () => {
    state.sub = 0;
    notify();
    renderAll();
  });

  btnSub.addEventListener('click', () => {
    state.sub = 1;
    notify();
    renderAll();
  });

  container.querySelectorAll('button[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [a, b, sub] = btn.dataset.preset.split(',').map(Number);
      state.a = a & 0xf;
      state.b = b & 0xf;
      state.sub = sub ? 1 : 0;
      notify();
      renderAll();
    });
  });

  renderAll();

  return { destroy() {} };
}
