/**
 * Simulador interactivo de Convertidores de Código (Subtema 3.2)
 * Modos: Binario -> Gray, Gray -> Binario, BCD -> 7 Segmentos (cátodo común por defecto + vista ánodo común).
 */

const SEG_PATTERNS = [
  0b1111110, // 0
  0b0110000, // 1
  0b1101101, // 2
  0b1111001, // 3
  0b0110011, // 4
  0b1011011, // 5
  0b1011111, // 6
  0b1110000, // 7
  0b1111111, // 8
  0b1111011, // 9
];

function binToGray(b) {
  return (b ^ (b >> 1)) & 0xf;
}

function grayToBin(g) {
  const b3 = (g >> 3) & 1;
  const b2 = b3 ^ ((g >> 2) & 1);
  const b1 = b2 ^ ((g >> 1) & 1);
  const b0 = b1 ^ (g & 1);
  return (b3 << 3) | (b2 << 2) | (b1 << 1) | b0;
}

function bin4(v) {
  return (v & 0xf).toString(2).padStart(4, '0');
}

function bin7(v) {
  return (v & 0x7f).toString(2).padStart(7, '0');
}

export function mountCodeConverterSimulator(container, { onInteract } = {}) {
  const state = {
    mode: 'bcd7seg', // 'bin2gray' | 'gray2bin' | 'bcd7seg'
    val: 5, // 0..15
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-layout">
      <div class="sim-panel">
        <h3>1. Modo de conversión e interruptores de 4 bits</h3>

        <div class="sim-mode-bar">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Convertidor</div>
            <div class="segmented" role="group" aria-label="Modo del convertidor de código">
              <button type="button" data-cmode="bin2gray">Binario → Gray</button>
              <button type="button" data-cmode="gray2bin">Gray → Binario</button>
              <button type="button" data-cmode="bcd7seg" class="active">BCD → 7 Segmentos</button>
            </div>
          </div>
        </div>

        <div class="bus-control-box">
          <div class="signal-control-head">
            <span id="cc-in-label">Entrada BCD (<code>bcd[3:0]</code>)</span>
            <span id="cc-in-pill" class="bit-pill bit-1">0101 (5)</span>
          </div>
          <div class="bit-btn-group" id="cc-bits"></div>
        </div>

        <div style="margin-top:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:6px;text-transform:uppercase;">Selección rápida (0 – 15)</div>
          <div class="quick-hex-grid" id="cc-quick"></div>
        </div>

        <div id="cc-banner" class="event-banner" role="status" aria-live="polite"></div>
      </div>

      <div class="sim-panel">
        <h3>2. Salida visual y equivalencias</h3>

        <div id="cc-visual-box" style="display:grid;grid-template-columns:136px minmax(0,1fr);gap:14px;align-items:center;margin-bottom:12px;">
          <div class="seg7-card">
            <svg id="cc-seg7-svg" viewBox="0 0 110 170" width="104" height="156" role="img" aria-label="Display de 7 segmentos en vivo"></svg>
            <span style="font-size:11px;font-weight:700;color:#64748b;">Cátodo común</span>
          </div>

          <div class="metrics-grid">
            <div class="metric-box">
              <span class="metric-label">Binario</span>
              <span id="cc-m-bin" class="metric-value">0101</span>
            </div>
            <div class="metric-box">
              <span class="metric-label">Código Gray</span>
              <span id="cc-m-gray" class="metric-value">0111</span>
            </div>
            <div class="metric-box">
              <span class="metric-label">Exceso-3</span>
              <span id="cc-m-xs3" class="metric-value">1000</span>
            </div>
            <div class="metric-box">
              <span class="metric-label">7-Seg {a..g}</span>
              <span id="cc-m-seg" class="metric-value" style="font-size:14px;">1011011</span>
            </div>
          </div>
        </div>

        <div id="cc-detail-box" class="live-code"></div>
      </div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <h3 style="margin:0 0 10px;font-size:16px;color:#0f2942;">3. Tabla de verdad interactiva (fila activa resaltada)</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Dec</th>
              <th>Binario / BCD</th>
              <th>Gray</th>
              <th>Exceso-3</th>
              <th>7-Seg Cátodo {a..g}</th>
              <th>Ánodo FPGA (~seg)</th>
            </tr>
          </thead>
          <tbody id="cc-truth-body"></tbody>
        </table>
      </div>
    </div>
  `;

  function draw7Seg(pattern, valid) {
    const svg = container.querySelector('#cc-seg7-svg');
    const on = '#ef4444';
    const off = '#1e293b';
    const bit = (shift) => ((pattern >> shift) & 1 ? on : off);

    const a = bit(6);
    const b = bit(5);
    const c = bit(4);
    const d = bit(3);
    const e = bit(2);
    const f = bit(1);
    const g = bit(0);

    svg.innerHTML = `
      <rect x="4" y="4" width="102" height="162" rx="12" fill="#0b1220" stroke="${valid ? '#334155' : '#dc2626'}" stroke-width="2" />
      <!-- a -->
      <polygon points="24,18 86,18 78,28 32,28" fill="${a}" />
      <!-- b -->
      <polygon points="88,22 88,80 78,74 78,30" fill="${b}" />
      <!-- c -->
      <polygon points="88,88 88,146 78,138 78,94" fill="${c}" />
      <!-- d -->
      <polygon points="24,150 86,150 78,140 32,140" fill="${d}" />
      <!-- e -->
      <polygon points="22,88 32,94 32,138 22,146" fill="${e}" />
      <!-- f -->
      <polygon points="22,22 32,30 32,74 22,80" fill="${f}" />
      <!-- g -->
      <polygon points="26,84 34,78 76,78 84,84 76,90 34,90" fill="${g}" />
      <!-- etiquetas discretas -->
      <text x="55" y="15" text-anchor="middle" font-size="8" fill="#64748b">a</text>
      <text x="96" y="54" text-anchor="middle" font-size="8" fill="#64748b">b</text>
      <text x="96" y="120" text-anchor="middle" font-size="8" fill="#64748b">c</text>
      <text x="55" y="162" text-anchor="middle" font-size="8" fill="#64748b">d</text>
      <text x="14" y="120" text-anchor="middle" font-size="8" fill="#64748b">e</text>
      <text x="14" y="54" text-anchor="middle" font-size="8" fill="#64748b">f</text>
      <text x="55" y="87" text-anchor="middle" font-size="8" fill="#94a3b8">g</text>
    `;
  }

  function renderAll() {
    container.querySelectorAll('button[data-cmode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.cmode === state.mode);
    });

    const isGrayInput = state.mode === 'gray2bin';
    const binVal = isGrayInput ? grayToBin(state.val) : state.val;
    const grayVal = isGrayInput ? state.val : binToGray(state.val);
    const isBcdValid = binVal <= 9;
    const segVal = isBcdValid ? SEG_PATTERNS[binVal] : 0;
    const segAnode = (~segVal) & 0x7f;
    const xs3Text = isBcdValid ? bin4(binVal + 3) : 'Inválido';

    const prefix = isGrayInput ? 'G' : state.mode === 'bcd7seg' ? 'BCD' : 'B';
    container.querySelector('#cc-in-label').innerHTML = isGrayInput
      ? 'Entrada Gray (<code>gray[3:0]</code>)'
      : state.mode === 'bcd7seg'
        ? 'Entrada BCD (<code>bcd[3:0]</code>)'
        : 'Entrada Binaria (<code>bin[3:0]</code>)';
    container.querySelector('#cc-in-pill').textContent = `${bin4(state.val)} (${state.val})`;

    const bitsWrap = container.querySelector('#cc-bits');
    bitsWrap.innerHTML = [3, 2, 1, 0]
      .map((i) => {
        const bit = (state.val >> i) & 1;
        return `
          <button type="button" class="bit-toggle-btn ${bit ? 'is-one' : ''}" data-cbit="${i}">
            <span class="bit-idx">${prefix}[${i}]</span>
            <span class="bit-val">${bit}</span>
          </button>
        `;
      })
      .join('');
    bitsWrap.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.val ^= 1 << Number(btn.dataset.cbit);
        notify();
        renderAll();
      });
    });

    const quickWrap = container.querySelector('#cc-quick');
    quickWrap.innerHTML = Array.from({ length: 16 }, (_, idx) => {
      const invalidBcd = state.mode === 'bcd7seg' && idx > 9;
      return `
        <button type="button" class="quick-num-btn ${state.val === idx ? 'active' : ''} ${invalidBcd ? 'is-dim' : ''}" data-qval="${idx}">
          ${idx}
        </button>
      `;
    }).join('');
    quickWrap.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.val = Number(btn.dataset.qval);
        notify();
        renderAll();
      });
    });

    container.querySelector('#cc-m-bin').textContent = bin4(binVal);
    container.querySelector('#cc-m-gray').textContent = bin4(grayVal);
    container.querySelector('#cc-m-xs3').textContent = xs3Text;
    container.querySelector('#cc-m-seg').textContent = bin7(segVal);

    draw7Seg(segVal, isBcdValid);

    const banner = container.querySelector('#cc-banner');
    if (state.mode === 'bcd7seg' && !isBcdValid) {
      banner.textContent = `Código ${bin4(binVal)} (${binVal}) está fuera del rango BCD (0–9): la rama default apaga todos los segmentos (7'b0000000).`;
      banner.className = 'event-banner is-reset';
    } else if (state.mode === 'bin2gray') {
      banner.textContent = `Binario ${bin4(binVal)} → Gray ${bin4(grayVal)} mediante gray = bin ^ (bin >> 1).`;
      banner.className = 'event-banner is-capture';
    } else if (state.mode === 'gray2bin') {
      banner.textContent = `Gray ${bin4(grayVal)} → Binario ${bin4(binVal)} (decimal ${binVal}) mediante cadena XOR MSB → LSB.`;
      banner.className = 'event-banner is-capture';
    } else {
      banner.textContent = `Dígito BCD ${binVal} (${bin4(binVal)}) → Cátodo común 7'b${bin7(segVal)} | Ánodo común FPGA ~seg = 7'b${bin7(segAnode)}.`;
      banner.className = 'event-banner is-capture';
    }

    const detail = container.querySelector('#cc-detail-box');
    const b = [0, 1, 2, 3].map((i) => (binVal >> i) & 1);
    const g = [0, 1, 2, 3].map((i) => (grayVal >> i) & 1);
    if (state.mode === 'bin2gray') {
      detail.innerHTML = `
        <div class="live-code-line active-capture">G[3] = B[3]       = ${b[3]}</div>
        <div class="live-code-line active-capture">G[2] = B[3]^B[2]  = ${b[3]} ^ ${b[2]} = ${g[2]}</div>
        <div class="live-code-line active-capture">G[1] = B[2]^B[1]  = ${b[2]} ^ ${b[1]} = ${g[1]}</div>
        <div class="live-code-line active-capture">G[0] = B[1]^B[0]  = ${b[1]} ^ ${b[0]} = ${g[0]}</div>
      `;
    } else if (state.mode === 'gray2bin') {
      detail.innerHTML = `
        <div class="live-code-line active-capture">B[3] = G[3]       = ${g[3]}</div>
        <div class="live-code-line active-capture">B[2] = B[3]^G[2]  = ${b[3]} ^ ${g[2]} = ${b[2]}</div>
        <div class="live-code-line active-capture">B[1] = B[2]^G[1]  = ${b[2]} ^ ${g[1]} = ${b[1]}</div>
        <div class="live-code-line active-capture">B[0] = B[1]^G[0]  = ${b[1]} ^ ${g[0]} = ${b[0]}</div>
      `;
    } else {
      detail.innerHTML = `
        <div class="live-code-line ${isBcdValid ? 'active-capture' : 'active-reset'}">${
          isBcdValid
            ? `4'd${binVal}: seg = 7'b${bin7(segVal)}; // Catodo comun {a,b,c,d,e,f,g}`
            : `default: seg = 7'b0000000; // Fuera de rango BCD (10..15)`
        }</div>
        <div class="live-code-line active-hold">// Adaptacion FPGA (anodo comun): seg_n = ~seg = 7'b${bin7(segAnode)}</div>
      `;
    }

    const tbody = container.querySelector('#cc-truth-body');
    tbody.innerHTML = Array.from({ length: 16 }, (_, idx) => {
      const gRow = binToGray(idx);
      const valid = idx <= 9;
      const sRow = valid ? SEG_PATTERNS[idx] : 0;
      const aRow = (~sRow) & 0x7f;
      const active = idx === binVal;
      const cls = active ? (valid || state.mode !== 'bcd7seg' ? 'row-active' : 'row-active-reset') : '';
      return `
        <tr class="${cls}">
          <td class="mono-cell">${idx}</td>
          <td class="mono-cell">${bin4(idx)}</td>
          <td class="mono-cell">${bin4(gRow)}</td>
          <td class="mono-cell">${valid ? bin4(idx + 3) : '—'}</td>
          <td class="mono-cell">${bin7(sRow)}</td>
          <td class="mono-cell">${bin7(aRow)}</td>
        </tr>
      `;
    }).join('');
  }

  container.querySelectorAll('button[data-cmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.cmode;
      notify();
      renderAll();
    });
  });

  renderAll();

  return { destroy() {} };
}
