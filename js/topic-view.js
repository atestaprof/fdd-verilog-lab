/**
 * Renderizador modular y data-driven de la tríada Aprende · Simula · Evalúa
 * Carga ./data/temas/<archivo>.json y monta el simulador correspondiente.
 */

import {
  getTopicProgress,
  markTopicFlag,
  recordQuizAnswer,
  clearTopicQuiz,
  computeTopicMetrics,
  computeGlobalMetrics,
} from './storage.js';
import { mountMultivibratorSimulator } from './simulators/sim-multivibrator.js';
import { mountTimer555Simulator } from './simulators/sim-timer555.js';
import { mountLatchesSimulator } from './simulators/sim-latches.js';
import { mountDffSimulator } from './simulators/sim-dff.js';
import { mountAddSubSimulator } from './simulators/sim-addsub.js';
import { mountCodeConverterSimulator } from './simulators/sim-codeconv.js';
import { mountComparatorSimulator } from './simulators/sim-comparator.js';
import { mountMuxDemuxSimulator } from './simulators/sim-muxdemux.js';
import { mountEncDecSimulator } from './simulators/sim-encdec.js';
import { mountIntegrationSimulator } from './simulators/sim-integration.js';
import { mountLogicFamiliesSimulator } from './simulators/sim-logicfamilies.js';
import { mountPldSimulator } from './simulators/sim-pld.js';
import { mountHdlStylesSimulator } from './simulators/sim-hdlstyles.js';
import { mountAdcSimulator } from './simulators/sim-adc.js';
import { mountBoolAlgSimulator } from './simulators/sim-boolalg.js';
import { mountKmapSimulator } from './simulators/sim-kmap.js';
import { mountQmSimulator } from './simulators/sim-qm.js';
import { mountCombProblemSimulator } from './simulators/sim-combproblem.js';

const SIMULATORS = {
  multivibrator: mountMultivibratorSimulator,
  timer555: mountTimer555Simulator,
  latches: mountLatchesSimulator,
  dff: mountDffSimulator,
  addsub: mountAddSubSimulator,
  codeconv: mountCodeConverterSimulator,
  comparator: mountComparatorSimulator,
  muxdemux: mountMuxDemuxSimulator,
  encdec: mountEncDecSimulator,
  integration: mountIntegrationSimulator,
  logicfamilies: mountLogicFamiliesSimulator,
  pld: mountPldSimulator,
  hdlstyles: mountHdlStylesSimulator,
  adc: mountAdcSimulator,
  boolalg: mountBoolAlgSimulator,
  kmap: mountKmapSimulator,
  qm: mountQmSimulator,
  combproblem: mountCombProblemSimulator,
};

const topicDataCache = new Map();

async function loadTopicJson(dataFile) {
  if (topicDataCache.has(dataFile)) {
    return topicDataCache.get(dataFile);
  }
  const resp = await fetch(dataFile);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} al cargar ${dataFile}`);
  }
  const json = await resp.json();
  topicDataCache.set(dataFile, json);
  return json;
}

export async function renderModularTopic({
  container,
  topicMeta,
  requestedTab,
  onProgressChange,
  onRegisterCleanup,
}) {
  container.innerHTML = `<div class="loading-card">Cargando subtema ${escapeHtml(topicMeta.codigo)}...</div>`;

  let topic;
  try {
    topic = await loadTopicJson(topicMeta.dataFile);
  } catch (err) {
    container.innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 8px;"><strong>No fue posible cargar <code>${escapeHtml(topicMeta.dataFile)}</code>.</strong></p>
        <p style="margin:0;font-size:13.5px;">Verifica que estás usando un servidor HTTP local (<code>python3 -m http.server 8080</code>) o GitHub Pages.</p>
        <p style="margin:8px 0 0;font-size:12px;color:var(--text-muted);">${escapeHtml(err.message)}</p>
      </div>
    `;
    return;
  }

  const validTabs = ['aprende', 'simula', 'evalua'];
  const activeTab = validTabs.includes(requestedTab) ? requestedTab : 'aprende';
  const totalQuiz = Array.isArray(topic.evalua) ? topic.evalua.length : topicMeta.quizCount || 3;

  if (activeTab === 'aprende') {
    const changed = markTopicFlag(topic.slug, 'aprendeDone');
    if (changed && typeof onProgressChange === 'function') onProgressChange();
  }

  const tm = computeTopicMetrics(topic.slug, totalQuiz);
  const gm = computeGlobalMetrics();

  container.innerHTML = `
    <section class="topic-banner">
      <div class="topic-meta-row">
        <span class="badge badge-navy">${escapeHtml(topic.badge)}</span>
        ${topic.isPilot ? `<span class="badge badge-pilot">★ Tema Piloto</span>` : ''}
        <span id="topic-unit-badge" class="badge badge-success">Unidad ${escapeHtml(topic.unitRoman)}: ${gm.unitsPercent[topic.unitId]} %</span>
      </div>
      <h1 class="section-heading">${escapeHtml(topic.titulo)}</h1>
      <p class="section-lead" style="margin-bottom:12px;">${escapeHtml(topic.subtitulo)}</p>
      <div>
        <div class="progress-row-label">
          <span>Avance de este subtema (${escapeHtml(topic.codigo)})</span>
          <span id="topic-progress-label">${tm.percent} %</span>
        </div>
        <div class="progress-track progress-track-sm" role="progressbar" aria-valuenow="${tm.percent}" aria-valuemin="0" aria-valuemax="100">
          <div id="topic-progress-bar" class="progress-fill" style="width:${tm.percent}%"></div>
        </div>
      </div>
    </section>

    <div class="triad-tabs" role="tablist" aria-label="Tríada pedagógica Aprende, Simula y Evalúa">
      <button type="button" class="triad-tab ${activeTab === 'aprende' ? 'active' : ''}" data-tab="aprende" role="tab" aria-selected="${activeTab === 'aprende'}">
        <div>
          <span class="triad-tab-title">1. Aprende</span>
          <span class="triad-tab-sub">Fundamento y referencia</span>
        </div>
        <span id="tab-check-aprende" class="triad-check ${tm.aprendeDone ? 'done' : ''}">
          ${tm.aprendeDone ? '✓ Leído' : 'Pendiente'}
        </span>
      </button>

      <button type="button" class="triad-tab ${activeTab === 'simula' ? 'active' : ''}" data-tab="simula" role="tab" aria-selected="${activeTab === 'simula'}">
        <div>
          <span class="triad-tab-title">2. Simula</span>
          <span class="triad-tab-sub">Estación interactiva</span>
        </div>
        <span id="tab-check-simula" class="triad-check ${tm.simulaDone ? 'done' : ''}">
          ${tm.simulaDone ? '✓ Probado' : 'Interactúa'}
        </span>
      </button>

      <button type="button" class="triad-tab ${activeTab === 'evalua' ? 'active' : ''}" data-tab="evalua" role="tab" aria-selected="${activeTab === 'evalua'}">
        <div>
          <span class="triad-tab-title">3. Evalúa</span>
          <span class="triad-tab-sub">${totalQuiz} reactivos con feedback</span>
        </div>
        <span id="tab-check-evalua" class="triad-check ${tm.correctCount === totalQuiz ? 'done' : ''}">
          ${tm.correctCount} / ${totalQuiz}
        </span>
      </button>
    </div>

    <div id="topic-tab-panel" role="tabpanel"></div>

    <nav class="topic-footer-nav" aria-label="Navegación entre subtemas de la Unidad ${escapeHtml(topic.unitRoman)}">
      <div>
        ${
          topic.prevRoute
            ? `<a class="btn btn-secondary btn-sm" href="${topic.prevRoute.href}">‹ Anterior: ${escapeHtml(topic.prevRoute.label)}</a>`
            : `<a class="btn btn-secondary btn-sm" href="#unidad/${topic.unitId}">‹ Panorama Unidad ${escapeHtml(topic.unitRoman)}</a>`
        }
      </div>
      <div>
        ${
          topic.nextRoute
            ? `<a class="btn btn-primary btn-sm" href="${topic.nextRoute.href}">Siguiente: ${escapeHtml(topic.nextRoute.label)} ›</a>`
            : `<a class="btn btn-primary btn-sm" href="#unidad/${topic.unitId}">Volver a Unidad ${escapeHtml(topic.unitRoman)} ›</a>`
        }
      </div>
    </nav>
  `;

  container.querySelectorAll('.triad-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === activeTab) return;
      window.location.hash = `#tema/${topic.slug}/${nextTab}`;
    });
  });

  function refreshTopicBars() {
    const nextTm = computeTopicMetrics(topic.slug, totalQuiz);
    const nextGm = computeGlobalMetrics();

    const unitBadge = container.querySelector('#topic-unit-badge');
    const progLabel = container.querySelector('#topic-progress-label');
    const progBar = container.querySelector('#topic-progress-bar');
    const checkA = container.querySelector('#tab-check-aprende');
    const checkS = container.querySelector('#tab-check-simula');
    const checkE = container.querySelector('#tab-check-evalua');

    if (unitBadge) unitBadge.textContent = `Unidad ${topic.unitRoman}: ${nextGm.unitsPercent[topic.unitId]} %`;
    if (progLabel) progLabel.textContent = `${nextTm.percent} %`;
    if (progBar) progBar.style.width = `${nextTm.percent}%`;
    if (checkA) {
      checkA.textContent = nextTm.aprendeDone ? '✓ Leído' : 'Pendiente';
      checkA.classList.toggle('done', nextTm.aprendeDone);
    }
    if (checkS) {
      checkS.textContent = nextTm.simulaDone ? '✓ Probado' : 'Interactúa';
      checkS.classList.toggle('done', nextTm.simulaDone);
    }
    if (checkE) {
      checkE.textContent = `${nextTm.correctCount} / ${totalQuiz}`;
      checkE.classList.toggle('done', nextTm.correctCount === totalQuiz);
    }
    if (typeof onProgressChange === 'function') {
      onProgressChange();
    }
  }

  const panel = container.querySelector('#topic-tab-panel');
  panel.classList.remove('panel-enter');
  void panel.offsetWidth;
  panel.classList.add('panel-enter');

  if (activeTab === 'aprende') {
    renderAprendePanel(panel, topic);
  } else if (activeTab === 'simula') {
    const mountFn = SIMULATORS[topic.simulatorId];
    if (mountFn) {
      const instance = mountFn(panel, {
        onInteract() {
          const changed = markTopicFlag(topic.slug, 'simulaDone');
          if (changed) refreshTopicBars();
        },
      });
      if (instance && typeof instance.destroy === 'function' && typeof onRegisterCleanup === 'function') {
        onRegisterCleanup(() => instance.destroy());
      }
    } else {
      panel.innerHTML = `<div class="empty-state">Simulador no registrado: <code>${escapeHtml(topic.simulatorId)}</code></div>`;
    }
  } else if (activeTab === 'evalua') {
    renderEvaluaPanel(panel, topic, refreshTopicBars);
  }
}

// ============================================================================
// Pestaña Aprende
// ============================================================================

function renderAprendePanel(panel, topic) {
  const a = topic.aprende || {};

  const conceptsHtml = Array.isArray(a.concepts) && a.concepts.length
    ? `
      <div class="concept-grid">
        ${a.concepts
          .map(
            (c) => `
              <div class="concept-box">
                <h4>${escapeHtml(c.title)}</h4>
                <p>${escapeHtml(c.text)}</p>
              </div>
            `
          )
          .join('')}
      </div>
    `
    : '';

  const formulasHtml = Array.isArray(a.formulas) && a.formulas.length
    ? `
      <h3 style="margin:20px 0 8px;color:var(--navy-900);">Ecuaciones clave de diseño</h3>
      <div class="formula-grid">
        ${a.formulas
          .map(
            (f) => `
              <div class="formula-card">
                <p class="formula-title">${escapeHtml(f.title)}</p>
                <div class="formula-expr">${escapeHtml(f.expr)}</div>
                <p class="formula-desc">${escapeHtml(f.desc)}</p>
              </div>
            `
          )
          .join('')}
      </div>
    `
    : '';

  const diagramHtml = a.svgDiagram ? renderAcademicDiagram(a.svgDiagram) : '';

  const tablesHtml = Array.isArray(a.tables) && a.tables.length
    ? a.tables
        .map(
          (tbl) => `
            <div class="table-section-card">
              <h4>${escapeHtml(tbl.title)}</h4>
              ${tbl.subtitle ? `<p>${escapeHtml(tbl.subtitle)}</p>` : ''}
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>${tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${tbl.rows
                      .map(
                        (row) => `
                          <tr>
                            ${row
                              .map((cell, i) => `<td class="${i === 0 ? 'mono-cell' : ''}">${escapeHtml(cell)}</td>`)
                              .join('')}
                          </tr>
                        `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `
        )
        .join('')
    : '';

  const codeHtml = Array.isArray(a.codeBlocks) && a.codeBlocks.length
    ? a.codeBlocks
        .map((blk, idx) => {
          const id = `code-${topic.slug}-${idx}`;
          const blockMarkup = renderCodeBlock(blk.filename, blk.code, id);
          if (blk.collapsible) {
            return `
              <details style="margin:14px 0 18px;">
                <summary style="cursor:pointer;font-weight:600;color:var(--navy-700);">
                  ${escapeHtml(blk.title)}
                </summary>
                ${blk.desc ? `<p style="margin:8px 0 4px;font-size:13.5px;color:var(--text-secondary);">${escapeHtml(blk.desc)}</p>` : ''}
                ${blockMarkup}
              </details>
            `;
          }
          return `
            <h3 style="margin:20px 0 6px;color:var(--navy-900);">${escapeHtml(blk.title)}</h3>
            ${blk.desc ? `<p style="margin:0 0 8px;font-size:14px;color:var(--text-secondary);">${escapeHtml(blk.desc)}</p>` : ''}
            ${blockMarkup}
          `;
        })
        .join('')
    : '';

  const calloutsHtml = Array.isArray(a.callouts) && a.callouts.length
    ? a.callouts
        .map((c) => {
          const cls = c.kind === 'warn' ? 'callout callout-warn' : c.kind === 'danger' ? 'callout callout-danger' : 'callout';
          return `<div class="${cls}">${c.html}</div>`;
        })
        .join('')
    : '';

  const nextStepHtml = a.nextStep
    ? `
      <div class="callout callout-warn">
        <strong>Siguiente paso:</strong>
        <a href="#tema/${topic.slug}/${a.nextStep.tab}"><strong>Ir a 2. Simula →</strong></a>
        ${escapeHtml(a.nextStep.text)}
      </div>
    `
    : '';

  panel.innerHTML = `
    <div class="card">
      <span class="badge badge-aprende" style="margin-bottom:10px;">${escapeHtml(a.eyebrow || 'Aprende')}</span>
      <h2 class="section-heading">${escapeHtml(a.heading || topic.titulo)}</h2>
      <p class="section-lead">${escapeHtml(a.lead || '')}</p>
      ${conceptsHtml}
      ${formulasHtml}
      ${diagramHtml}
      ${tablesHtml}
      ${codeHtml}
      ${calloutsHtml}
      ${nextStepHtml}
    </div>
  `;

  wireCopyButtons(panel);
}

// ============================================================================
// Diagramas SVG académicos integrados (4.1 y 4.2)
// ============================================================================

function renderAcademicDiagram(kind) {
  if (kind === 'multivibrator-modes') {
    return `
      <figure class="diagram-figure">
        <svg viewBox="0 0 760 220" role="img" aria-label="Comparativa visual de multivibradores monoestable, biestable y astable">
          <!-- Monoestable -->
          <rect x="8" y="10" width="236" height="200" rx="12" fill="#ffffff" stroke="#dbe3ee" stroke-width="1.5" />
          <text x="126" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2942">1. Monoestable (One-Shot)</text>
          <text x="126" y="51" text-anchor="middle" font-size="11" fill="#64748b">1 estado estable · pulso fijo T</text>
          <rect x="24" y="64" width="204" height="128" rx="8" fill="#0b1220" />
          <text x="34" y="90" fill="#fbbf24" font-family="monospace" font-size="10">TRIG</text>
          <polyline points="68,94 94,94 94,76 108,76 108,94 216,94" fill="none" stroke="#fbbf24" stroke-width="2" />
          <text x="34" y="150" fill="#34d399" font-family="monospace" font-size="10">Q</text>
          <polyline points="68,156 94,156 94,126 164,126 164,156 216,156" fill="none" stroke="#34d399" stroke-width="2.4" />
          <line x1="94" y1="116" x2="164" y2="116" stroke="#7dd3fc" stroke-width="1.2" />
          <text x="129" y="111" text-anchor="middle" fill="#7dd3fc" font-family="monospace" font-size="10">T (RC)</text>

          <!-- Biestable -->
          <rect x="262" y="10" width="236" height="200" rx="12" fill="#ffffff" stroke="#dbe3ee" stroke-width="1.5" />
          <text x="380" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2942">2. Biestable (Memoria)</text>
          <text x="380" y="51" text-anchor="middle" font-size="11" fill="#64748b">2 estados estables · retiene 0 o 1</text>
          <rect x="278" y="64" width="204" height="128" rx="8" fill="#0b1220" />
          <text x="288" y="90" fill="#fbbf24" font-family="monospace" font-size="10">TRIG</text>
          <polyline points="322,94 344,94 344,76 356,76 356,94 416,94 416,76 428,76 428,94 470,94" fill="none" stroke="#fbbf24" stroke-width="2" />
          <text x="288" y="150" fill="#34d399" font-family="monospace" font-size="10">Q</text>
          <polyline points="322,156 344,156 344,126 416,126 416,156 470,156" fill="none" stroke="#34d399" stroke-width="2.4" />
          <text x="380" y="116" text-anchor="middle" fill="#7dd3fc" font-family="monospace" font-size="10">Estable 1</text>
          <text x="446" y="176" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="9">Estable 0</text>

          <!-- Astable -->
          <rect x="516" y="10" width="236" height="200" rx="12" fill="#ffffff" stroke="#dbe3ee" stroke-width="1.5" />
          <text x="634" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2942">3. Astable (Oscilador)</text>
          <text x="634" y="51" text-anchor="middle" font-size="11" fill="#64748b">0 estados estables · reloj continuo</text>
          <rect x="532" y="64" width="204" height="128" rx="8" fill="#0b1220" />
          <text x="542" y="90" fill="#94a3b8" font-family="monospace" font-size="9">Sin disparo externo</text>
          <text x="542" y="150" fill="#34d399" font-family="monospace" font-size="10">Q</text>
          <polyline points="566,156 582,156 582,124 614,124 614,156 646,156 646,124 678,124 678,156 710,156 710,124 726,124" fill="none" stroke="#34d399" stroke-width="2.4" />
          <line x1="582" y1="112" x2="646" y2="112" stroke="#7dd3fc" stroke-width="1.2" />
          <text x="614" y="107" text-anchor="middle" fill="#7dd3fc" font-family="monospace" font-size="10">T = 1/f</text>
        </svg>
        <figcaption class="diagram-caption">
          Formas de onda características de los tres modos de multivibrador.
        </figcaption>
      </figure>
    `;
  }

  if (kind === 'timer555-pins') {
    return `
      <figure class="diagram-figure">
        <svg viewBox="0 0 720 235" role="img" aria-label="Diagrama conceptual de pines y bloques internos del Temporizador 555">
          <!-- Encapsulado DIP-8 a la izquierda -->
          <text x="165" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2942">Distribución de pines DIP-8 (NE555)</text>
          <rect x="112" y="38" width="106" height="176" rx="10" fill="#0f2942" />
          <path d="M150,38 A15,15 0 0,0 180,38" fill="#f8fafc" />
          <text x="165" y="132" text-anchor="middle" font-family="monospace" font-size="18" font-weight="800" fill="#ffffff">555</text>

          <!-- Pines izquierda (1-4) -->
          <rect x="92" y="58" width="20" height="12" fill="#94a3b8" /><text x="86" y="68" text-anchor="end" font-family="monospace" font-size="11.5" font-weight="700" fill="#0f2942">1 · GND</text>
          <rect x="92" y="98" width="20" height="12" fill="#fbbf24" /><text x="86" y="108" text-anchor="end" font-family="monospace" font-size="11.5" font-weight="700" fill="#b45309">2 · TRIG (&lt;1/3)</text>
          <rect x="92" y="138" width="20" height="12" fill="#34d399" /><text x="86" y="148" text-anchor="end" font-family="monospace" font-size="11.5" font-weight="700" fill="#059669">3 · OUT</text>
          <rect x="92" y="178" width="20" height="12" fill="#f87171" /><text x="86" y="188" text-anchor="end" font-family="monospace" font-size="11.5" font-weight="700" fill="#dc2626">4 · RESET_n</text>

          <!-- Pines derecha (8-5) -->
          <rect x="218" y="58" width="20" height="12" fill="#f87171" /><text x="245" y="68" font-family="monospace" font-size="11.5" font-weight="700" fill="#dc2626">8 · VCC</text>
          <rect x="218" y="98" width="20" height="12" fill="#38bdf8" /><text x="245" y="108" font-family="monospace" font-size="11.5" font-weight="700" fill="#1d4ed8">7 · DISCH</text>
          <rect x="218" y="138" width="20" height="12" fill="#fbbf24" /><text x="245" y="148" font-family="monospace" font-size="11.5" font-weight="700" fill="#b45309">6 · THRES (&gt;2/3)</text>
          <rect x="218" y="178" width="20" height="12" fill="#94a3b8" /><text x="245" y="188" font-family="monospace" font-size="11.5" font-weight="700" fill="#475569">5 · CTRL (2/3)</text>

          <!-- Bloques internos conceptuales a la derecha -->
          <rect x="372" y="16" width="336" height="202" rx="12" fill="#ffffff" stroke="#dbe3ee" stroke-width="1.5" />
          <text x="540" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2942">Arquitectura interna clave</text>

          <rect x="392" y="54" width="84" height="146" rx="8" fill="#eff6ff" stroke="#93c5fd" />
          <text x="434" y="78" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d4ed8">Divisor 3×5kΩ</text>
          <text x="434" y="106" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#0f2942">2/3 Vcc</text>
          <line x1="408" y1="126" x2="460" y2="126" stroke="#93c5fd" stroke-dasharray="3 3" />
          <text x="434" y="154" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#0f2942">1/3 Vcc</text>
          <text x="434" y="186" text-anchor="middle" font-size="10" fill="#64748b">Ref. interna</text>

          <rect x="498" y="58" width="94" height="58" rx="8" fill="#fffbeb" stroke="#fcd34d" />
          <text x="545" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">Comp. Sup.</text>
          <text x="545" y="101" text-anchor="middle" font-size="10" fill="#78350f">THRES &gt; 2/3 → R</text>

          <rect x="498" y="134" width="94" height="58" rx="8" fill="#fffbeb" stroke="#fcd34d" />
          <text x="545" y="159" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">Comp. Inf.</text>
          <text x="545" y="177" text-anchor="middle" font-size="10" fill="#78350f">TRIG &lt; 1/3 → S</text>

          <rect x="614" y="76" width="80" height="96" rx="8" fill="#ecfdf5" stroke="#6ee7b7" />
          <text x="654" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065f46">Flip-Flop</text>
          <text x="654" y="126" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065f46">SR + OUT</text>
          <text x="654" y="152" text-anchor="middle" font-family="monospace" font-size="10" fill="#059669">Pin 3 / Pin 7</text>

          <line x1="476" y1="88" x2="498" y2="88" stroke="#64748b" stroke-width="1.5" />
          <line x1="476" y1="162" x2="498" y2="162" stroke="#64748b" stroke-width="1.5" />
          <line x1="592" y1="96" x2="614" y2="108" stroke="#64748b" stroke-width="1.5" />
          <line x1="592" y1="156" x2="614" y2="144" stroke="#64748b" stroke-width="1.5" />
        </svg>
        <figcaption class="diagram-caption">
          Pines del circuito integrado NE555 y bloques internos responsables de las conmutaciones en 1/3 y 2/3 V<sub>CC</sub>.
        </figcaption>
      </figure>
    `;
  }
  return '';
}

// ============================================================================
// Pestaña Evalúa
// ============================================================================

function renderEvaluaPanel(panel, topic, onUpdated, justApprovedQid = null) {
  const questions = Array.isArray(topic.evalua) ? topic.evalua : [];
  const entry = getTopicProgress(topic.slug);
  const answers = entry.quizAnswers || {};
  const m = computeTopicMetrics(topic.slug, questions.length);
  const letters = ['A', 'B', 'C', 'D'];

  const questionsHtml = questions
    .map((q, idx) => {
      const saved = answers[q.id];
      const hasAnswered = Boolean(saved && typeof saved.selected === 'number');
      const chosen = hasAnswered ? saved.selected : null;
      const isCorrect = hasAnswered && chosen === q.correcta;
      const pulseCls = justApprovedQid === q.id && isCorrect ? 'pulse-feedback' : '';

      const optionsHtml = q.opciones
        .map((opt, optIdx) => {
          let cls = '';
          if (hasAnswered) {
            if (optIdx === chosen && isCorrect) cls = 'selected-correct';
            else if (optIdx === chosen && !isCorrect) cls = 'selected-wrong';
            else if (optIdx === q.correcta) cls = 'reveal-correct';
          }
          return `
            <button type="button" class="quiz-option-btn ${cls}" data-qid="${q.id}" data-opt="${optIdx}">
              <span class="quiz-opt-letter">${letters[optIdx]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `;
        })
        .join('');

      const feedbackHtml = hasAnswered
        ? `
          <div class="quiz-feedback ${isCorrect ? 'correct' : 'wrong'}" role="status">
            <strong>${isCorrect ? '✓ Respuesta correcta.' : '✕ Respuesta incorrecta.'}</strong>
            ${escapeHtml(q.explicacion)}
          </div>
        `
        : '';

      return `
        <article class="quiz-question-card ${pulseCls}">
          <div class="quiz-q-header">
            <span class="quiz-q-num">Reactivo ${idx + 1} de ${questions.length}</span>
            ${
              hasAnswered
                ? `<span class="badge ${isCorrect ? 'badge-success' : 'badge-evalua'}">${
                    isCorrect ? 'Aprobado' : 'Revisar'
                  }</span>`
                : `<span class="tag-mini tag-soon">Sin responder</span>`
            }
          </div>
          <p class="quiz-q-text">${escapeHtml(q.pregunta)}</p>
          <div class="quiz-options">${optionsHtml}</div>
          ${feedbackHtml}
        </article>
      `;
    })
    .join('');

  panel.innerHTML = `
    <div class="quiz-summary-bar">
      <div>
        <span class="badge badge-evalua" style="margin-bottom:6px;">Evalúa · Subtema ${escapeHtml(topic.codigo)}</span>
        <h2 style="margin:0;font-family:var(--font-serif);font-size:21px;color:var(--navy-900);">
          Aciertos: ${m.correctCount} de ${questions.length} (${Math.round((m.correctCount / Math.max(1, questions.length)) * 100)} %)
        </h2>
        <p style="margin:3px 0 0;font-size:13.5px;color:var(--text-secondary);">
          Tus aciertos se guardan en <code>localStorage</code> y recalculan el avance de la Unidad ${escapeHtml(topic.unitRoman)} y del curso.
        </p>
      </div>
      <button id="quiz-retry-btn" type="button" class="btn btn-secondary btn-sm">
        ↺ Limpiar respuestas
      </button>
    </div>

    ${questionsHtml}
  `;

  panel.querySelectorAll('.quiz-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      const optIdx = Number(btn.dataset.opt);
      const qObj = questions.find((item) => item.id === qid);
      if (!qObj) return;
      const isRight = optIdx === qObj.correcta;
      recordQuizAnswer(topic.slug, qid, optIdx, isRight);
      onUpdated();
      renderEvaluaPanel(panel, topic, onUpdated, isRight ? qid : null);
    });
  });

  const retryBtn = panel.querySelector('#quiz-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      clearTopicQuiz(topic.slug);
      onUpdated();
      renderEvaluaPanel(panel, topic, onUpdated);
    });
  }
}

// ============================================================================
// Resaltado sintáctico Verilog y copiado
// ============================================================================

function highlightVerilog(code) {
  const tokenRegex =
    /(\/\/[^\n]*|"[^"]*"|\b\d+'[bBhHdDoO][0-9a-fA-FxXzZ_]+\b|`[a-zA-Z_]\w*|\$[a-zA-Z_]\w*|\b(?:module|endmodule|input|output|inout|wire|reg|signed|integer|always|initial|begin|end|if|else|case|endcase|default|for|posedge|negedge|or|and|nand|nor|xor|xnor|not|assign|parameter|localparam)\b)/g;

  let result = '';
  let lastIndex = 0;

  for (const match of code.matchAll(tokenRegex)) {
    const idx = match.index ?? 0;
    result += escapeHtml(code.slice(lastIndex, idx));
    const tok = match[0];

    if (tok.startsWith('//')) {
      result += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
    } else if (tok.startsWith('"')) {
      result += `<span class="tok-str">${escapeHtml(tok)}</span>`;
    } else if (tok.startsWith('$') || tok.startsWith('`')) {
      result += `<span class="tok-sys">${escapeHtml(tok)}</span>`;
    } else if (/^\d+'/.test(tok)) {
      result += `<span class="tok-num">${escapeHtml(tok)}</span>`;
    } else {
      result += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
    }
    lastIndex = idx + tok.length;
  }

  result += escapeHtml(code.slice(lastIndex));
  return result;
}

function renderCodeBlock(filename, rawCode, id) {
  return `
    <div class="code-card">
      <div class="code-header">
        <span class="code-filename">${escapeHtml(filename)}</span>
        <button type="button" class="copy-btn" data-copy-target="${id}">Copiar código</button>
      </div>
      <pre class="code-pre"><code id="${id}">${highlightVerilog(rawCode)}</code></pre>
      <textarea data-raw-for="${id}" hidden readonly>${escapeHtml(rawCode)}</textarea>
    </div>
  `;
}

function wireCopyButtons(root) {
  root.querySelectorAll('.copy-btn[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.copyTarget;
      const rawEl = root.querySelector(`textarea[data-raw-for="${targetId}"]`);
      const text = rawEl ? rawEl.value : '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const temp = document.createElement('textarea');
          temp.value = text;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
        }
        const original = btn.textContent;
        btn.textContent = '✓ Copiado';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        btn.textContent = 'No se pudo copiar';
      }
    });
  });
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
