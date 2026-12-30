/**
 * Solucionador exacto paso a paso de Quine-McCluskey (Subtema 1.4 · Práctica 1)
 * Soporta 3, 4 y 5 variables (A–C: 0–7, A–D: 0–15, A–E: 0–31).
 * Exporta también solveQuineMcCluskey() para reutilizarse en sim-kmap.js (1.3).
 *
 * Reglas estrictas garantizadas:
 * - Valida rango 0–7 (3 vars), 0–15 (4 vars) y 0–31 (5 vars) reportando entradas inválidas sin fallar.
 * - Si un término está en m y en d, prioriza m (lo elimina de d).
 * - Caso F = 0: si m está vacío (aunque d tenga términos), salida mínima = 0.
 * - Caso F = 1: si m ∪ d cubre las 2^n combinaciones (con m ≠ ∅), salida mínima = 1.
 * - En la tabla de cobertura se excluye d de las columnas obligatorias.
 * - Cobertura determinista exacta en casos cíclicos con máscaras BigInt (hasta 32 minitérminos).
 */

const VAR_NAMES = ['A', 'B', 'C', 'D', 'E'];

export function patternToExpr(pattern, numVars) {
  const vars = VAR_NAMES.slice(0, numVars);
  const parts = [];
  for (let i = 0; i < numVars; i += 1) {
    if (pattern[i] === '1') parts.push(vars[i]);
    else if (pattern[i] === '0') parts.push(`${vars[i]}'`);
  }
  return parts.length ? parts.join('·') : '1';
}

export function patternToVerilog(pattern, numVars) {
  const vars = VAR_NAMES.slice(0, numVars).map((v) => v.toLowerCase());
  const parts = [];
  for (let i = 0; i < numVars; i += 1) {
    if (pattern[i] === '1') parts.push(vars[i]);
    else if (pattern[i] === '0') parts.push(`~${vars[i]}`);
  }
  if (parts.length === 0) return "1'b1";
  if (parts.length === 1) return parts[0];
  return `(${parts.join(' & ')})`;
}

export function patternLiteralCount(pattern) {
  let c = 0;
  for (let i = 0; i < pattern.length; i += 1) {
    if (pattern[i] !== '-') c += 1;
  }
  return c;
}

export function parseTermList(text, maxVal) {
  const raw = String(text || '').trim();
  if (!raw) return { valid: [], invalid: [] };
  const tokens = raw.split(/[\s,;]+/).filter(Boolean);
  const valid = [];
  const invalid = [];

  tokens.forEach((tok) => {
    if (!/^\d+$/.test(tok)) {
      invalid.push(tok);
      return;
    }
    const n = Number(tok);
    if (!Number.isInteger(n) || n < 0 || n > maxVal) {
      invalid.push(tok);
    } else {
      valid.push(n);
    }
  });
  return { valid, invalid };
}

export function solveQuineMcCluskey(numVars, rawMinterms, rawDontCares = []) {
  const maxVal = (1 << numVars) - 1;
  const totalComb = 1 << numVars;

  const mSet = new Set();
  const dSet = new Set();
  const overlaps = [];

  rawMinterms.forEach((n) => {
    if (Number.isInteger(n) && n >= 0 && n <= maxVal) mSet.add(n);
  });

  rawDontCares.forEach((n) => {
    if (!Number.isInteger(n) || n < 0 || n > maxVal) return;
    if (mSet.has(n)) {
      overlaps.push(n); // Prioridad a m: se elimina de d
    } else {
      dSet.add(n);
    }
  });

  const minterms = [...mSet].sort((a, b) => a - b);
  const dontCares = [...dSet].sort((a, b) => a - b);
  const allTerms = [...new Set([...minterms, ...dontCares])].sort((a, b) => a - b);

  // Caso F = 0: m vacío (aunque d tenga elementos)
  if (minterms.length === 0) {
    return {
      numVars,
      minterms,
      dontCares,
      overlaps,
      constant: '0',
      rounds: [],
      primeImplicants: [],
      essentialIndices: [],
      selectedIndices: [],
      isCyclic: false,
      sop: '0',
      verilog: "1'b0",
    };
  }

  // Caso F = 1: m ∪ d cubre todas las 2^n combinaciones
  if (allTerms.length === totalComb) {
    const fullPat = '-'.repeat(numVars);
    const fullPi = {
      pattern: fullPat,
      terms: allTerms,
      coveredM: minterms,
      expr: '1',
      verilog: "1'b1",
      literals: 0,
      essential: true,
    };
    return {
      numVars,
      minterms,
      dontCares,
      overlaps,
      constant: '1',
      rounds: [],
      primeImplicants: [fullPi],
      essentialIndices: [0],
      selectedIndices: [0],
      isCyclic: false,
      sop: '1',
      verilog: "1'b1",
    };
  }

  // Paso 1: Agrupación inicial por cantidad de unos
  let currentEntries = allTerms.map((t) => {
    const pat = t.toString(2).padStart(numVars, '0');
    return {
      pattern: pat,
      terms: [t],
      ones: (pat.match(/1/g) || []).length,
      used: false,
      isDontCareOnly: !mSet.has(t),
    };
  });

  const rounds = [];
  const rawPrimes = new Map();

  // Paso 2: Combinaciones iterativas
  while (currentEntries.length > 0) {
    const groups = new Map();
    currentEntries.forEach((entry) => {
      if (!groups.has(entry.ones)) groups.set(entry.ones, []);
      groups.get(entry.ones).push(entry);
    });

    const nextMap = new Map();
    const sortedKeys = [...groups.keys()].sort((a, b) => a - b);

    for (let k = 0; k < sortedKeys.length - 1; k += 1) {
      const gA = sortedKeys[k];
      const gB = sortedKeys[k + 1];
      if (gB !== gA + 1) continue;

      const listA = groups.get(gA);
      const listB = groups.get(gB);

      listA.forEach((a) => {
        listB.forEach((b) => {
          let diffCount = 0;
          let diffPos = -1;
          for (let p = 0; p < numVars; p += 1) {
            if (a.pattern[p] !== b.pattern[p]) {
              diffCount += 1;
              diffPos = p;
              if (diffCount > 1) break;
            }
          }
          if (diffCount === 1) {
            a.used = true;
            b.used = true;
            const combinedPat =
              a.pattern.slice(0, diffPos) + '-' + a.pattern.slice(diffPos + 1);
            if (!nextMap.has(combinedPat)) {
              const mergedTerms = [...new Set([...a.terms, ...b.terms])].sort((x, y) => x - y);
              nextMap.set(combinedPat, {
                pattern: combinedPat,
                terms: mergedTerms,
                ones: a.ones,
                used: false,
              });
            }
          }
        });
      });
    }

    // Guardar snapshot de esta ronda
    rounds.push(
      currentEntries.map((e) => ({
        pattern: e.pattern,
        terms: [...e.terms],
        ones: e.ones,
        used: e.used,
      }))
    );

    currentEntries.forEach((e) => {
      if (!e.used && !rawPrimes.has(e.pattern)) {
        rawPrimes.set(e.pattern, {
          pattern: e.pattern,
          terms: [...e.terms],
        });
      }
    });

    currentEntries = [...nextMap.values()];
  }

  // Filtrar PIs que cubren al menos un minitérmino real m (excluyendo PIs de puros don't cares)
  const primeImplicants = [...rawPrimes.values()]
    .map((pi) => {
      const coveredM = pi.terms.filter((t) => mSet.has(t));
      return {
        pattern: pi.pattern,
        terms: pi.terms,
        coveredM,
        expr: patternToExpr(pi.pattern, numVars),
        verilog: patternToVerilog(pi.pattern, numVars),
        literals: patternLiteralCount(pi.pattern),
        essential: false,
      };
    })
    .filter((pi) => pi.coveredM.length > 0)
    .sort((a, b) => a.literals - b.literals || a.pattern.localeCompare(b.pattern));

  // Paso 3: Tabla de cobertura SOLO sobre columnas m (d excluido)
  const essentialSet = new Set();
  minterms.forEach((m) => {
    const covering = [];
    primeImplicants.forEach((pi, idx) => {
      if (pi.coveredM.includes(m)) covering.push(idx);
    });
    if (covering.length === 1) {
      essentialSet.add(covering[0]);
      primeImplicants[covering[0]].essential = true;
    }
  });

  const coveredByEss = new Set();
  essentialSet.forEach((idx) => {
    primeImplicants[idx].coveredM.forEach((m) => coveredByEss.add(m));
  });

  const remainingM = minterms.filter((m) => !coveredByEss.has(m));
  let chosenExtra = [];
  const isCyclic = remainingM.length > 0;

  // Paso 4: Cobertura exacta determinista con BigInt si quedan minitérminos (caso cíclico, soporta hasta 5 vars / 32 columnas)
  if (remainingM.length > 0) {
    const remMIndex = new Map(remainingM.map((m, i) => [m, i]));
    const fullMask = (1n << BigInt(remainingM.length)) - 1n;
    const candidates = primeImplicants
      .map((pi, idx) => {
        let mask = 0n;
        pi.coveredM.forEach((m) => {
          if (remMIndex.has(m)) mask |= 1n << BigInt(remMIndex.get(m));
        });
        return { idx, mask, literals: pi.literals, pattern: pi.pattern };
      })
      .filter((c) => c.mask !== 0n);

    let best = null;

    function isBetter(candList, candLits) {
      if (!best) return true;
      if (candList.length !== best.list.length) return candList.length < best.list.length;
      if (candLits !== best.lits) return candLits < best.lits;
      const keyA = candList.map((i) => primeImplicants[i].pattern).join('|');
      const keyB = best.list.map((i) => primeImplicants[i].pattern).join('|');
      return keyA < keyB;
    }

    function search(currentMask, chosen, litSum) {
      if (best && chosen.length > best.list.length) return;
      if (best && chosen.length === best.list.length && litSum >= best.lits) return;

      if (currentMask === fullMask) {
        if (isBetter(chosen, litSum)) {
          best = { list: [...chosen], lits: litSum };
        }
        return;
      }

      // Elegir la columna aún sin cubrir con menor cantidad de implicantes candidatos (poda óptima)
      let bestBit = -1;
      let bestCovers = null;
      for (let bit = 0; bit < remainingM.length; bit += 1) {
        const bitMask = 1n << BigInt(bit);
        if ((currentMask & bitMask) !== 0n) continue;
        const covers = candidates.filter((c) => (c.mask & bitMask) !== 0n);
        if (!bestCovers || covers.length < bestCovers.length) {
          bestBit = bit;
          bestCovers = covers;
          if (covers.length <= 1) break;
        }
      }

      if (bestBit === -1 || !bestCovers) return;

      for (let i = 0; i < bestCovers.length; i += 1) {
        const c = bestCovers[i];
        chosen.push(c.idx);
        search(currentMask | c.mask, chosen, litSum + c.literals);
        chosen.pop();
      }
    }

    search(0n, [], 0);
    chosenExtra = best ? best.list : [];
  }

  const selectedIndices = [...new Set([...essentialSet, ...chosenExtra])].sort((a, b) => a - b);
  const essentialIndices = [...essentialSet].sort((a, b) => a - b);

  const selectedPis = selectedIndices.map((i) => primeImplicants[i]);
  const sop = selectedPis.length ? selectedPis.map((p) => p.expr).join(' + ') : '0';
  const verilog = selectedPis.length ? selectedPis.map((p) => p.verilog).join(' | ') : "1'b0";

  return {
    numVars,
    minterms,
    dontCares,
    overlaps,
    constant: null,
    rounds,
    primeImplicants,
    essentialIndices,
    selectedIndices,
    isCyclic,
    sop,
    verilog,
  };
}

export function mountQmSimulator(container, { onInteract } = {}) {
  const state = {
    numVars: 4,
    mText: '0, 1, 2, 5, 6, 7, 8, 9, 10, 14',
    dText: '',
    step: 1, // 1..4
  };

  function notify() {
    if (typeof onInteract === 'function') onInteract();
  }

  container.innerHTML = `
    <div class="sim-panel" style="margin-bottom:16px;">
      <h3>1. Entrada de función booleana (Minitérminos m y Don't cares d)</h3>

      <div class="sim-mode-bar">
        <div>
          <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:4px;text-transform:uppercase;">Variables</div>
          <div class="segmented" role="group" aria-label="Número de variables Q-M">
            <button type="button" data-qvars="3">3 vars (0–7)</button>
            <button type="button" data-qvars="4" class="active">4 vars (0–15)</button>
            <button type="button" data-qvars="5">5 vars (0–31)</button>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end;">
          <button type="button" class="btn btn-secondary btn-sm" data-qpre="reto14">Reto 1.4 (4v)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-qpre="var5">Ejemplo 5 vars (A–E)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-qpre="dc4">Con Don't cares (4v)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-qpre="cyclic3">Caso cíclico (3v)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-qpre="zero">Caso F=0</button>
          <button type="button" class="btn btn-secondary btn-sm" data-qpre="one">Caso F=1</button>
        </div>
      </div>

      <div class="controls-grid">
        <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700;color:var(--navy-900);">
          <span>Minitérminos <code>m</code> (separados por coma)</span>
          <input id="qm-m-in" class="search-input" type="text" value="${state.mText}" placeholder="Ej. 0, 1, 2, 5, 6, 7" />
        </label>
        <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700;color:var(--navy-900);">
          <span>Don't cares <code>d</code> (opcional)</span>
          <input id="qm-d-in" class="search-input" type="text" value="${state.dText}" placeholder="Ej. 1, 6" />
        </label>
      </div>

      <div id="qm-alert" class="event-banner" role="status" aria-live="polite"></div>
    </div>

    <div class="card" style="padding:18px 20px;">
      <div class="qm-step-pills" role="tablist" aria-label="Pasos de Quine-McCluskey">
        <button type="button" class="filter-pill active" data-qstep="1">Paso 1: Agrupación por unos</button>
        <button type="button" class="filter-pill" data-qstep="2">Paso 2: Combinaciones (Implicantes primos)</button>
        <button type="button" class="filter-pill" data-qstep="3">Paso 3: Tabla de cobertura (solo m)</button>
        <button type="button" class="filter-pill" data-qstep="4">Paso 4: Función mínima y Verilog</button>
      </div>

      <div id="qm-step-body" style="margin-top:14px;"></div>
    </div>
  `;

  const mIn = container.querySelector('#qm-m-in');
  const dIn = container.querySelector('#qm-d-in');

  function renderAll() {
    container.querySelectorAll('button[data-qvars]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.qvars) === state.numVars);
    });
    container.querySelectorAll('button[data-qstep]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.qstep) === state.step);
    });

    const maxVal = (1 << state.numVars) - 1;
    const parsedM = parseTermList(state.mText, maxVal);
    const parsedD = parseTermList(state.dText, maxVal);
    const res = solveQuineMcCluskey(state.numVars, parsedM.valid, parsedD.valid);

    const warnings = [];
    if (parsedM.invalid.length) {
      warnings.push(`Ignorados en m (fuera de 0–${maxVal} o inválidos): ${parsedM.invalid.join(', ')}`);
    }
    if (parsedD.invalid.length) {
      warnings.push(`Ignorados en d (fuera de 0–${maxVal} o inválidos): ${parsedD.invalid.join(', ')}`);
    }
    if (res.overlaps.length) {
      warnings.push(`Traslape m ∩ d resuelto priorizando m (removidos de d): ${res.overlaps.join(', ')}`);
    }

    const alertEl = container.querySelector('#qm-alert');
    if (warnings.length) {
      alertEl.textContent = `Aviso: ${warnings.join(' | ')} — Resultado mínimo: F = ${res.sop}`;
      alertEl.className = 'event-banner is-reset';
    } else {
      const cyclicNote = res.isCyclic ? ' (cobertura cíclica resuelta de forma exacta y determinista)' : '';
      alertEl.textContent = `F(${VAR_NAMES.slice(0, state.numVars).join(',')}) mínima = ${res.sop}${cyclicNote}`;
      alertEl.className = 'event-banner is-capture';
    }

    const body = container.querySelector('#qm-step-body');

    if (res.constant === '0' || res.constant === '1') {
      body.innerHTML = `
        <div class="callout ${res.constant === '0' ? 'callout-warn' : ''}">
          <strong>Caso frontera detectado (${res.constant === '0' ? 'Función nula F = 0' : 'Tautología F = 1'}):</strong>
          ${
            res.constant === '0'
              ? 'El conjunto de minitérminos obligatorios <code>m</code> está vacío (aun si existen <em>don\'t cares</em> en <code>d</code>), por lo que no se requiere ningún término producto.'
              : `La unión <code>m ∪ d</code> cubre las ${1 << state.numVars} combinaciones posibles, simplificando toda la función a la constante <code>1</code>.`
          }
        </div>
        <div class="live-code">
          <div class="live-code-line active-capture">assign F = ${res.verilog}; // F = ${res.sop}</div>
        </div>
      `;
      return;
    }

    if (state.step === 1) {
      const round0 = res.rounds[0] || [];
      const rows = [...round0]
        .sort((a, b) => a.ones - b.ones || a.terms[0] - b.terms[0])
        .map((e) => {
          const isD = !res.minterms.includes(e.terms[0]);
          return `
            <tr>
              <td class="mono-cell">Grupo ${e.ones}</td>
              <td class="mono-cell">${isD ? `d${e.terms[0]}` : `m${e.terms[0]}`}</td>
              <td class="mono-cell">${e.pattern}</td>
              <td>${isD ? '<span class="tag-mini tag-soon">Don\'t care (d)</span>' : '<span class="badge badge-aprende">Minitérmino (m)</span>'}</td>
            </tr>
          `;
        })
        .join('');

      body.innerHTML = `
        <p style="margin:0 0 10px;font-size:13.5px;color:var(--text-secondary);">
          Todos los términos de <code>m ∪ d</code> se ordenan por su peso de Hamming (número de bits en <code>1</code>).
        </p>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Grupo (# unos)</th><th>Término</th><th>Binario</th><th>Tipo</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    } else if (state.step === 2) {
      const roundsHtml = res.rounds
        .map((r, rIdx) => {
          const rows = [...r]
            .sort((a, b) => a.ones - b.ones || a.pattern.localeCompare(b.pattern))
            .map(
              (e) => `
                <tr class="${!e.used ? 'row-active' : ''}">
                  <td class="mono-cell">G${e.ones}</td>
                  <td class="mono-cell">(${e.terms.join(', ')})</td>
                  <td class="mono-cell">${e.pattern}</td>
                  <td>${e.used ? '✓ Combinado' : '<strong>★ Implicante primo</strong>'}</td>
                </tr>
              `
            )
            .join('');

          return `
            <div class="table-section-card">
              <h4>Ronda ${rIdx + 1} (${rIdx === 0 ? 'términos individuales' : `grupos de ${1 << rIdx} celdas`})</h4>
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Grupo</th><th>Índices</th><th>Patrón</th><th>Estado</th></tr></thead>
                  <tbody>${rows}</tbody>
                </table>
              </div>
            </div>
          `;
        })
        .join('');
      body.innerHTML = roundsHtml;
    } else if (state.step === 3) {
      const cols = res.minterms;
      const headCols = cols.map((m) => `<th class="mono-cell">m${m}</th>`).join('');
      const rows = res.primeImplicants
        .map((pi, idx) => {
          const isSel = res.selectedIndices.includes(idx);
          const cells = cols
            .map((m) => {
              const hit = pi.coveredM.includes(m);
              return `<td class="mono-cell" style="text-align:center;">${hit ? '×' : '·'}</td>`;
            })
            .join('');
          const tag = pi.essential
            ? '<span class="badge badge-success">★ Esencial</span>'
            : isSel
              ? '<span class="badge badge-aprende">Seleccionado</span>'
              : '<span class="tag-mini tag-soon">Opcional</span>';
          return `
            <tr class="${isSel ? 'row-active' : ''}">
              <td class="mono-cell">${pi.expr} <span style="color:#64748b;font-weight:500;">(${pi.pattern})</span></td>
              <td>${tag}</td>
              ${cells}
            </tr>
          `;
        })
        .join('');

      body.innerHTML = `
        <p style="margin:0 0 10px;font-size:13.5px;color:var(--text-secondary);">
          La tabla de cobertura evalúa <strong>únicamente las columnas obligatorias de <code>m</code></strong> (los <em>don't cares</em> <code>d</code> quedan excluidos).
          ${res.isCyclic ? ' <strong>Nota:</strong> tras seleccionar esenciales quedó un núcleo cíclico resuelto por cobertura mínima determinista.' : ''}
        </p>
        <div class="table-wrap qm-coverage-wrap">
          <table class="data-table qm-coverage-table">
            <thead>
              <tr><th>Implicante primo</th><th>Rol</th>${headCols}</tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    } else {
      const selectedTerms = res.selectedIndices
        .map((i) => res.primeImplicants[i])
        .map(
          (pi) => `
            <li style="margin-bottom:4px;">
              <code>${pi.expr}</code> (patrón <code>${pi.pattern}</code>, cubre <code>m(${pi.coveredM.join(', ')})</code>)
              ${pi.essential ? ' — <strong>Implicante primo esencial</strong>' : ' — seleccionado para cobertura mínima'}
            </li>
          `
        )
        .join('');

      body.innerHTML = `
        <div class="metrics-grid" style="margin-bottom:14px;">
          <div class="metric-box">
            <span class="metric-label">Implicantes seleccionados</span>
            <span class="metric-value">${res.selectedIndices.length}</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Esenciales (EPI)</span>
            <span class="metric-value">${res.essentialIndices.length}</span>
          </div>
          <div class="metric-box">
            <span class="metric-label">Expresión SOP mínima</span>
            <span class="metric-value" style="font-size:15px;">F = ${res.sop}</span>
          </div>
        </div>

        <ul style="margin:0 0 14px 18px;font-size:14px;color:var(--text-secondary);">${selectedTerms}</ul>

        <div class="live-code">
          <div class="live-code-line">// Sentencia Verilog-2001 minimizada por Quine-McCluskey</div>
          <div class="live-code-line active-capture">assign f = ${res.verilog};</div>
        </div>
      `;
    }
  }

  container.querySelectorAll('button[data-qvars]').forEach((b) => {
    b.addEventListener('click', () => {
      state.numVars = Number(b.dataset.qvars);
      notify();
      renderAll();
    });
  });

  container.querySelectorAll('button[data-qstep]').forEach((b) => {
    b.addEventListener('click', () => {
      state.step = Number(b.dataset.qstep);
      notify();
      renderAll();
    });
  });

  container.querySelectorAll('button[data-qpre]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.qpre;
      if (k === 'reto14') {
        state.numVars = 4;
        state.mText = '0, 1, 2, 5, 6, 7, 8, 9, 10, 14';
        state.dText = '';
      } else if (k === 'var5') {
        state.numVars = 5;
        state.mText = '0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 21, 23, 29, 31';
        state.dText = '20, 22, 24, 26';
      } else if (k === 'dc4') {
        state.numVars = 4;
        state.mText = '0, 2, 5, 7, 8, 10, 13, 15';
        state.dText = '1, 6';
      } else if (k === 'cyclic3') {
        state.numVars = 3;
        state.mText = '0, 1, 2, 5, 6, 7';
        state.dText = '';
      } else if (k === 'zero') {
        state.numVars = 3;
        state.mText = '';
        state.dText = '1, 3, 5';
      } else if (k === 'one') {
        state.numVars = 3;
        state.mText = '0, 1, 2, 3, 4, 5, 6';
        state.dText = '7';
      }
      mIn.value = state.mText;
      dIn.value = state.dText;
      notify();
      renderAll();
    });
  });

  mIn.addEventListener('input', () => {
    state.mText = mIn.value;
    notify();
    renderAll();
  });

  dIn.addEventListener('input', () => {
    state.dText = dIn.value;
    notify();
    renderAll();
  });

  renderAll();
  return { destroy() {} };
}
