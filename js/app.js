import { UNITS, PRACTICAS, VERILOG_PILOT, PILOT_QUIZ } from './data-temario.js';
import { mountDffSimulator } from './sim-dff.js';

const STORAGE_KEY = 'fdd_verilog_lab_v1';

const appShell = document.getElementById('app-shell');
const appView = document.getElementById('app-view');
const sidebarUnitsEl = document.getElementById('sidebar-units');
const sidebarToggleBtn = document.getElementById('sidebar-toggle');
const sidebarCloseBtn = document.getElementById('sidebar-close');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const topbarBreadcrumb = document.getElementById('topbar-breadcrumb');
const topbarProgressText = document.getElementById('topbar-progress-text');

const resetModal = document.getElementById('reset-modal');
const resetCancelBtn = document.getElementById('reset-cancel-btn');
const resetConfirmBtn = document.getElementById('reset-confirm-btn');

let activeCleanup = null;
let glossaryCache = null;
let glossaryState = { query: '', unit: 'all' };
let activePilotTab = 'aprende';

// ============================================================================
// Estado y persistencia en localStorage
// ============================================================================

function getDefaultProgress() {
  return {
    pilot: {
      aprendeDone: false,
      simulaDone: false,
      quizAnswers: {},
    },
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    return {
      pilot: {
        aprendeDone: Boolean(parsed?.pilot?.aprendeDone),
        simulaDone: Boolean(parsed?.pilot?.simulaDone),
        quizAnswers:
          parsed?.pilot?.quizAnswers && typeof parsed.pilot.quizAnswers === 'object'
            ? parsed.pilot.quizAnswers
            : {},
      },
    };
  } catch {
    return getDefaultProgress();
  }
}

let progress = loadProgress();

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignorar errores de cuota o modo privado estricto
  }
  updateProgressChrome();
}

function computeMetrics() {
  const answers = progress.pilot.quizAnswers || {};
  let correctCount = 0;
  let answeredCount = 0;

  PILOT_QUIZ.forEach((q) => {
    if (Object.prototype.hasOwnProperty.call(answers, q.id)) {
      answeredCount += 1;
      if (answers[q.id] === q.correcta) {
        correctCount += 1;
      }
    }
  });

  const aprendePts = progress.pilot.aprendeDone ? 10 : 0;
  const simulaPts = progress.pilot.simulaDone ? 10 : 0;
  const quizPts = Math.round((correctCount / PILOT_QUIZ.length) * 80);
  const pilotPercent = Math.min(100, aprendePts + simulaPts + quizPts);

  const unitsPercent = {
    1: 0,
    2: 0,
    3: 0,
    4: pilotPercent,
  };

  const overallPercent = Math.round(
    (unitsPercent[1] + unitsPercent[2] + unitsPercent[3] + unitsPercent[4]) / 4
  );

  return {
    correctCount,
    answeredCount,
    totalQuiz: PILOT_QUIZ.length,
    pilotPercent,
    unitsPercent,
    overallPercent,
  };
}

function updateProgressChrome() {
  const m = computeMetrics();
  topbarProgressText.textContent = `Avance ${m.overallPercent} %`;
  renderSidebarUnits();
}

// ============================================================================
// Menú lateral colapsable
// ============================================================================

function isMobileViewport() {
  return window.matchMedia('(max-width: 900px)').matches;
}

function closeMobileSidebar() {
  appShell.classList.remove('sidebar-open');
  sidebarToggleBtn.setAttribute('aria-expanded', 'false');
}

function toggleSidebar() {
  if (isMobileViewport()) {
    const opening = !appShell.classList.contains('sidebar-open');
    appShell.classList.toggle('sidebar-open', opening);
    sidebarToggleBtn.setAttribute('aria-expanded', String(opening));
  } else {
    const collapsed = appShell.classList.toggle('sidebar-collapsed');
    sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed));
  }
}

sidebarToggleBtn.addEventListener('click', toggleSidebar);
sidebarCloseBtn.addEventListener('click', () => {
  if (isMobileViewport()) {
    closeMobileSidebar();
  } else {
    appShell.classList.add('sidebar-collapsed');
    sidebarToggleBtn.setAttribute('aria-expanded', 'false');
  }
});
sidebarBackdrop.addEventListener('click', closeMobileSidebar);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!resetModal.hidden) {
      closeResetModal();
    } else if (isMobileViewport() && appShell.classList.contains('sidebar-open')) {
      closeMobileSidebar();
    }
  }
});

function renderSidebarUnits() {
  const m = computeMetrics();
  const currentHash = window.location.hash || '#portada';

  // Preservar estado abierto de las unidades si ya estaban renderizadas
  const openMap = new Map();
  sidebarUnitsEl.querySelectorAll('details[data-unit-id]').forEach((d) => {
    openMap.set(Number(d.dataset.unitId), d.open);
  });

  sidebarUnitsEl.innerHTML = UNITS.map((u) => {
    const pct = m.unitsPercent[u.id] || 0;
    const isUnitRoute = currentHash === `#unidad/${u.id}`;
    const isPilotRoute = u.id === 4 && currentHash.startsWith('#tema/4-4-dff');
    const isOpen = openMap.has(u.id) ? openMap.get(u.id) : u.id === 4 || isUnitRoute || isPilotRoute;

    const subItems = u.subtemas
      .map((s) => {
        const href = s.disponible && s.route ? s.route : `#unidad/${u.id}`;
        const active = s.isPilot && isPilotRoute;
        const badge = s.isPilot
          ? `<span class="tag-mini tag-pilot">★ Piloto</span>`
          : `<span class="tag-mini tag-soon">Pronto</span>`;
        return `
          <li>
            <a class="sidebar-sublink ${s.isPilot ? 'pilot-item' : ''} ${active ? 'active' : ''}" href="${href}">
              <span><strong>${escapeHtml(s.codigo)}</strong> ${escapeHtml(s.titulo)}</span>
              ${badge}
            </a>
          </li>
        `;
      })
      .join('');

    return `
      <details class="sidebar-unit" data-unit-id="${u.id}" ${isOpen ? 'open' : ''}>
        <summary>
          <span class="sidebar-unit-left">
            <span class="unit-roman-chip">${u.roman}</span>
            <span>Unidad ${u.roman}</span>
          </span>
          <span class="sidebar-unit-pct ${pct > 0 ? 'has-progress' : ''}">${pct} %</span>
        </summary>
        <ul class="sidebar-sublist">
          <li>
            <a class="sidebar-sublink ${isUnitRoute ? 'active' : ''}" href="#unidad/${u.id}">
              <span>Panorama de la Unidad ${u.roman}</span>
              <span aria-hidden="true">→</span>
            </a>
          </li>
          ${subItems}
        </ul>
      </details>
    `;
  }).join('');

  // Resaltar enlaces principales
  document.querySelectorAll('.nav-link[data-route]').forEach((link) => {
    const r = link.dataset.route;
    const isActive =
      (r === 'portada' && (currentHash === '' || currentHash === '#' || currentHash === '#portada')) ||
      (r === 'practicas' && currentHash === '#practicas') ||
      (r === 'glosario' && currentHash === '#glosario');
    link.classList.toggle('active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

// ============================================================================
// Modal de reinicio de avance
// ============================================================================

function openResetModal() {
  resetModal.hidden = false;
  resetCancelBtn.focus();
}

function closeResetModal() {
  resetModal.hidden = true;
}

resetCancelBtn.addEventListener('click', closeResetModal);
resetModal.addEventListener('click', (e) => {
  if (e.target === resetModal) closeResetModal();
});
resetConfirmBtn.addEventListener('click', () => {
  progress = getDefaultProgress();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
  closeResetModal();
  updateProgressChrome();
  route();
});

// ============================================================================
// Vistas
// ============================================================================

function renderPortada() {
  const m = computeMetrics();
  topbarBreadcrumb.textContent = 'Portada';

  const unitCardsHtml = UNITS.map((u) => {
    const pct = m.unitsPercent[u.id] || 0;
    const hasPilot = u.id === 4;
    const listHtml = u.subtemas
      .map((s) => {
        if (s.isPilot) {
          return `
            <li class="unit-subtopic-item pilot">
              <span><strong>${escapeHtml(s.codigo)}</strong> · ${escapeHtml(s.titulo)}</span>
              <a href="${s.route}" class="badge badge-pilot">★ Abrir</a>
            </li>
          `;
        }
        return `
          <li class="unit-subtopic-item">
            <span><strong>${escapeHtml(s.codigo)}</strong> · ${escapeHtml(s.titulo)}</span>
            <span class="tag-mini tag-soon">Próximo</span>
          </li>
        `;
      })
      .join('');

    return `
      <article class="unit-card">
        <div class="unit-card-header ${hasPilot ? 'has-pilot' : ''}">
          <div>
            <div class="unit-card-num">Unidad temática ${u.roman}</div>
            <h3 class="unit-card-title">${escapeHtml(u.titulo)}</h3>
          </div>
          <span class="badge ${hasPilot ? 'badge-pilot' : 'badge-navy'}">${pct} %</span>
        </div>

        <div class="unit-card-body">
          <p class="unit-card-comp">${escapeHtml(u.competencia)}</p>

          <div>
            <div class="progress-row-label">
              <span>Avance de Unidad ${u.roman}</span>
              <span>${pct} %</span>
            </div>
            <div class="progress-track progress-track-sm" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <ul class="unit-subtopic-list">${listHtml}</ul>

          <div class="unit-card-footer">
            <a class="btn btn-secondary btn-sm" href="#unidad/${u.id}">Ver temario de Unidad ${u.roman}</a>
            ${
              hasPilot
                ? `<a class="btn btn-primary btn-sm" href="#tema/4-4-dff">Ir al Tema Piloto →</a>`
                : ''
            }
          </div>
        </div>
      </article>
    `;
  }).join('');

  appView.innerHTML = `
    <section class="hero-card section-block">
      <div>
        <div class="hero-eyebrow">ESCOM · IPN · Plan 2020 · Verilog HDL</div>
        <h1 class="hero-title">Laboratorio Interactivo de Fundamentos de Diseño Digital</h1>
        <p class="hero-desc">
          Implementa sistemas lógicos combinacionales y de memoria a partir de su representación Booleana,
          Verilog HDL sintetizable y dispositivos lógicos programables bajo el modelo <strong>Aprende · Simula · Evalúa</strong>.
        </p>
        <div class="hero-actions">
          <a href="#tema/4-4-dff" class="btn btn-gold">★ Abrir Tema Piloto (4.4 / 4.5 Flip-Flop D)</a>
          <a href="#glosario" class="btn btn-ghost-light">Explorar Glosario (30 términos)</a>
          <a href="#practicas" class="btn btn-ghost-light">Ver 9 Prácticas</a>
        </div>
        <div class="hero-pills">
          <span class="hero-pill">4 Unidades temáticas</span>
          <span class="hero-pill">9 Prácticas oficiales</span>
          <span class="hero-pill">100 % estático · Sin servidor</span>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <svg viewBox="0 0 280 175" width="100%" height="100%">
          <rect x="6" y="6" width="268" height="163" rx="12" fill="#0b1220" stroke="rgba(148,163,184,0.3)" />
          <text x="20" y="28" fill="#94a3b8" font-family="monospace" font-size="10">CLK</text>
          <polyline points="52,32 76,32 76,18 106,18 106,32 136,32 136,18 166,18 166,32 196,32 196,18 226,18 226,32 258,32" fill="none" stroke="#38bdf8" stroke-width="2" />
          <text x="20" y="66" fill="#94a3b8" font-family="monospace" font-size="10">RST</text>
          <polyline points="52,70 184,70 184,56 210,56 210,70 258,70" fill="none" stroke="#f87171" stroke-width="2" />
          <text x="20" y="104" fill="#94a3b8" font-family="monospace" font-size="10">D</text>
          <polyline points="52,108 66,108 66,94 148,94 148,108 220,108 220,94 258,94" fill="none" stroke="#fbbf24" stroke-width="2" />
          <text x="20" y="142" fill="#94a3b8" font-family="monospace" font-size="10">Q</text>
          <polyline points="52,146 76,146 76,132 184,132 184,146 258,146" fill="none" stroke="#34d399" stroke-width="2.4" />
          <line x1="76" y1="16" x2="76" y2="154" stroke="rgba(56,189,248,0.4)" stroke-dasharray="3 3" />
          <line x1="184" y1="50" x2="184" y2="154" stroke="rgba(248,113,113,0.75)" stroke-dasharray="3 3" />
          <text x="188" y="160" fill="#fca5a5" font-family="monospace" font-size="9">async rst</text>
        </svg>
      </div>
    </section>

    <section class="card section-block" aria-labelledby="progress-heading">
      <div class="progress-header-row">
        <div>
          <h2 id="progress-heading" class="section-heading">Tu avance en el laboratorio</h2>
          <p class="section-lead" style="margin-bottom:0;">
            El progreso se calcula y guarda automáticamente en este navegador (<code>localStorage</code>).
          </p>
        </div>
        <button id="portada-reset-btn" type="button" class="btn btn-outline-danger btn-sm">
          ↺ Reiniciar mi avance
        </button>
      </div>

      <div class="progress-stats-grid">
        <div class="stat-tile">
          <span class="stat-value">${m.overallPercent} %</span>
          <span class="stat-label">Avance general (4 unidades)</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${m.unitsPercent[4]} %</span>
          <span class="stat-label">Unidad IV (Piloto 4.4 / 4.5)</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${m.correctCount} / ${m.totalQuiz}</span>
          <span class="stat-label">Reactivos aprobados</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${progress.pilot.simulaDone ? 'Activa' : 'Pendiente'}</span>
          <span class="stat-label">Estación Simula 4.4 / 4.5</span>
        </div>
      </div>

      <div>
        <div class="progress-row-label">
          <span>Progreso global del laboratorio</span>
          <span>${m.overallPercent} %</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${m.overallPercent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width:${m.overallPercent}%"></div>
        </div>
      </div>
    </section>

    <section class="section-block" aria-labelledby="units-heading">
      <h2 id="units-heading" class="section-heading">Las cuatro unidades temáticas</h2>
      <p class="section-lead">
        Selecciona una unidad para revisar sus subtemas o entra directamente al tema piloto interactivo de la Unidad IV.
      </p>
      <div class="units-grid">${unitCardsHtml}</div>
    </section>
  `;

  document.getElementById('portada-reset-btn').addEventListener('click', openResetModal);
}

function renderUnitView(unitId) {
  const unit = UNITS.find((u) => u.id === unitId);
  if (!unit) {
    renderPortada();
    return;
  }

  const m = computeMetrics();
  const pct = m.unitsPercent[unit.id] || 0;
  topbarBreadcrumb.textContent = `Unidad ${unit.roman}`;

  const subtopicsHtml = unit.subtemas
    .map((s) => {
      if (s.isPilot) {
        return `
          <article class="card" style="border-top:4px solid var(--simula-accent);">
            <div class="topic-meta-row">
              <span class="badge badge-navy">Subtema ${escapeHtml(s.codigo)}</span>
              <span class="badge badge-pilot">★ Tema Piloto Funcional</span>
              <span class="badge badge-success">Avance: ${m.pilotPercent} %</span>
            </div>
            <h3 style="margin:0 0 8px;font-family:var(--font-serif);color:var(--navy-900);">${escapeHtml(s.titulo)}</h3>
            <p style="margin:0 0 14px;color:var(--text-secondary);">${escapeHtml(s.simulador)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <a class="btn btn-primary btn-sm" href="#tema/4-4-dff/aprende">1. Aprende</a>
              <a class="btn btn-gold btn-sm" href="#tema/4-4-dff/simula">2. Simula (Waveform)</a>
              <a class="btn btn-secondary btn-sm" href="#tema/4-4-dff/evalua">3. Evalúa (5 reactivos)</a>
            </div>
          </article>
        `;
      }

      return `
        <article class="card">
          <div class="topic-meta-row">
            <span class="badge badge-navy">Subtema ${escapeHtml(s.codigo)}</span>
            <span class="tag-mini tag-soon">En hoja de ruta (Fase 3)</span>
          </div>
          <h3 style="margin:0 0 6px;font-family:var(--font-serif);color:var(--navy-900);">${escapeHtml(s.titulo)}</h3>
          <p style="margin:0;font-size:14px;color:var(--text-secondary);">
            <strong>Estación Simula planificada:</strong> ${escapeHtml(s.simulador)}.
          </p>
        </article>
      `;
    })
    .join('');

  appView.innerHTML = `
    <section class="topic-banner">
      <div class="topic-meta-row">
        <span class="badge badge-navy">Unidad temática ${unit.roman}</span>
        <span class="badge ${pct > 0 ? 'badge-success' : 'badge-aprende'}">Avance: ${pct} %</span>
      </div>
      <h1 class="section-heading">${escapeHtml(unit.titulo)}</h1>
      <p class="section-lead" style="margin-bottom:14px;">${escapeHtml(unit.competencia)}</p>
      <div class="progress-track progress-track-sm">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </section>

    <section class="section-block" style="display:flex;flex-direction:column;gap:14px;">
      ${subtopicsHtml}
    </section>
  `;
}

// ============================================================================
// Tema Piloto 4.4 / 4.5 — Tríada Aprende · Simula · Evalúa
// ============================================================================

function renderPilotTopic(requestedTab) {
  if (requestedTab && ['aprende', 'simula', 'evalua'].includes(requestedTab)) {
    activePilotTab = requestedTab;
  }

  if (activePilotTab === 'aprende' && !progress.pilot.aprendeDone) {
    progress.pilot.aprendeDone = true;
    saveProgress();
  }

  const m = computeMetrics();
  topbarBreadcrumb.textContent = 'Unidad IV › Tema 4.4 / 4.5 (Piloto)';

  appView.innerHTML = `
    <section class="topic-banner">
      <div class="topic-meta-row">
        <span class="badge badge-navy">Unidad IV · Subtemas 4.4 / 4.5</span>
        <span class="badge badge-pilot">★ Tema Piloto</span>
        <span id="pilot-unit4-badge" class="badge badge-success">Unidad IV: ${m.unitsPercent[4]} %</span>
      </div>
      <h1 class="section-heading">Flip-Flop D con reset asíncrono en Verilog (<code>dff_async_rst</code>)</h1>
      <p class="section-lead" style="margin-bottom:12px;">
        Comprende el disparo por flanco (<code>posedge clk</code>), la prioridad inmediata del reset asíncrono y la síntesis segura con asignación no bloqueante (<code>&lt;=</code>).
      </p>
      <div>
        <div class="progress-row-label">
          <span>Progreso de la Unidad IV (Tema Piloto)</span>
          <span id="pilot-progress-label">${m.unitsPercent[4]} %</span>
        </div>
        <div class="progress-track progress-track-sm" role="progressbar" aria-valuenow="${m.unitsPercent[4]}" aria-valuemin="0" aria-valuemax="100">
          <div id="pilot-progress-bar" class="progress-fill" style="width:${m.unitsPercent[4]}%"></div>
        </div>
      </div>
    </section>

    <div class="triad-tabs" role="tablist" aria-label="Tríada pedagógica del tema piloto">
      <button type="button" class="triad-tab ${activePilotTab === 'aprende' ? 'active' : ''}" data-tab="aprende" role="tab" aria-selected="${activePilotTab === 'aprende'}">
        <div>
          <span class="triad-tab-title">1. Aprende</span>
          <span class="triad-tab-sub">Teoría, módulo y testbench</span>
        </div>
        <span id="tab-check-aprende" class="triad-check ${progress.pilot.aprendeDone ? 'done' : ''}">
          ${progress.pilot.aprendeDone ? '✓ Leído' : 'Pendiente'}
        </span>
      </button>

      <button type="button" class="triad-tab ${activePilotTab === 'simula' ? 'active' : ''}" data-tab="simula" role="tab" aria-selected="${activePilotTab === 'simula'}">
        <div>
          <span class="triad-tab-title">2. Simula</span>
          <span class="triad-tab-sub">Interruptores y waveform</span>
        </div>
        <span id="tab-check-simula" class="triad-check ${progress.pilot.simulaDone ? 'done' : ''}">
          ${progress.pilot.simulaDone ? '✓ Probado' : 'Interactúa'}
        </span>
      </button>

      <button type="button" class="triad-tab ${activePilotTab === 'evalua' ? 'active' : ''}" data-tab="evalua" role="tab" aria-selected="${activePilotTab === 'evalua'}">
        <div>
          <span class="triad-tab-title">3. Evalúa</span>
          <span class="triad-tab-sub">5 reactivos con feedback</span>
        </div>
        <span id="tab-check-evalua" class="triad-check ${m.correctCount === m.totalQuiz ? 'done' : ''}">
          ${m.correctCount} / ${m.totalQuiz}
        </span>
      </button>
    </div>

    <div id="pilot-tab-panel" role="tabpanel"></div>
  `;

  appView.querySelectorAll('.triad-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === activePilotTab) return;
      window.location.hash = `#tema/4-4-dff/${nextTab}`;
    });
  });

  renderPilotTabContent();
}

function refreshPilotProgressUI() {
  const m = computeMetrics();
  const badge = document.getElementById('pilot-unit4-badge');
  const label = document.getElementById('pilot-progress-label');
  const bar = document.getElementById('pilot-progress-bar');
  const checkAprende = document.getElementById('tab-check-aprende');
  const checkSimula = document.getElementById('tab-check-simula');
  const checkEvalua = document.getElementById('tab-check-evalua');

  if (badge) badge.textContent = `Unidad IV: ${m.unitsPercent[4]} %`;
  if (label) label.textContent = `${m.unitsPercent[4]} %`;
  if (bar) bar.style.width = `${m.unitsPercent[4]}%`;
  if (checkAprende) {
    checkAprende.textContent = progress.pilot.aprendeDone ? '✓ Leído' : 'Pendiente';
    checkAprende.classList.toggle('done', progress.pilot.aprendeDone);
  }
  if (checkSimula) {
    checkSimula.textContent = progress.pilot.simulaDone ? '✓ Probado' : 'Interactúa';
    checkSimula.classList.toggle('done', progress.pilot.simulaDone);
  }
  if (checkEvalua) {
    checkEvalua.textContent = `${m.correctCount} / ${m.totalQuiz}`;
    checkEvalua.classList.toggle('done', m.correctCount === m.totalQuiz);
  }
}

function renderPilotTabContent() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const panel = document.getElementById('pilot-tab-panel');
  if (!panel) return;

  if (activePilotTab === 'aprende') {
    panel.innerHTML = `
      <div class="card">
        <span class="badge badge-aprende" style="margin-bottom:10px;">Aprende · Fundamento teórico y Verilog-2001</span>
        <h2 class="section-heading">¿Cómo opera un Flip-Flop D con reset asíncrono?</h2>
        <p class="section-lead">
          El Flip-Flop tipo D (<em>Data / Delay</em>) almacena 1 bit y actualiza su salida <code>Q</code> con el valor de <code>D</code>
          <strong>únicamente</strong> en el instante del flanco ascendente de reloj (<code>posedge clk</code>).
          Cuando cuenta con <strong>reset asíncrono</strong>, una señal de reinicio (<code>rst</code> activo en alto o <code>rst_n</code> activo en bajo)
          fuerza <code>Q = 0</code> de inmediato, sin esperar al reloj.
        </p>

        <div class="concept-grid">
          <div class="concept-box">
            <h4>Disparo por flanco vs. Latch</h4>
            <p>
              Un <em>latch</em> D es transparente mientras <code>EN = 1</code>. Un <strong>Flip-Flop D</strong> solo muestrea <code>D</code>
              en la transición <code>0 → 1</code> de <code>clk</code>, ignorando cambios posteriores hasta el siguiente flanco.
            </p>
          </div>
          <div class="concept-box">
            <h4>Prioridad del reset asíncrono</h4>
            <p>
              Al incluir <code>or posedge rst</code> (o <code>or negedge rst_n</code>) en la lista de sensibilidad,
              el circuito responde de inmediato para garantizar un estado inicial conocido al encender la FPGA.
            </p>
          </div>
          <div class="concept-box">
            <h4>Asignación no bloqueante (<code>&lt;=</code>)</h4>
            <p>
              En bloques secuenciales sincronizados por flanco siempre se usa <code>&lt;=</code> para modelar transferencias
              simultáneas entre registros y evitar condiciones de carrera en simulación y síntesis.
            </p>
          </div>
          <div class="concept-box">
            <h4>Restricciones temporales (<code>t_su</code> y <code>t_h</code>)</h4>
            <p>
              En hardware real, <code>D</code> debe permanecer estable un tiempo mínimo antes del flanco (<em>setup</em>)
              y después del flanco (<em>hold</em>) para evitar estados metaestables.
            </p>
          </div>
        </div>

        <h3 style="margin:20px 0 8px;color:var(--navy-900);">Módulo Verilog-2001 sintetizable (<code>dff_async_rst</code>)</h3>
        ${renderCodeBlock(VERILOG_PILOT.moduleFilename, VERILOG_PILOT.moduleCode, 'copy-mod')}

        <div class="callout">
          <strong>Variante activa en bajo (<code>rst_n</code>):</strong> muchas tarjetas FPGA (como Digilent Nexys/Basys)
          entregan señales de reinicio activas en bajo. En ese caso, sustituye la lista de sensibilidad por
          <code>always @(posedge clk or negedge rst_n)</code> y la condición por <code>if (!rst_n)</code>.
        </div>

        <details style="margin:12px 0 20px;">
          <summary style="cursor:pointer;font-weight:600;color:var(--navy-700);">
            Ver variante equivalente con reset activo en bajo (<code>dff_async_rst_n</code>)
          </summary>
          ${renderCodeBlock('dff_async_rst_n.v', VERILOG_PILOT.activeLowSnippet, 'copy-mod-low')}
        </details>

        <h3 style="margin:20px 0 8px;color:var(--navy-900);">Banco de pruebas auto-verificable (<em>Testbench</em>)</h3>
        <p style="margin:0 0 10px;color:var(--text-secondary);font-size:14px;">
          Copia ambos archivos y simúlalos con Icarus Verilog (<code>iverilog -g2001 -Wall -o sim.vvp dff_async_rst.v tb_dff_async_rst.v &amp;&amp; vvp sim.vvp</code>)
          para comprobar reset inicial, captura en <code>posedge clk</code>, rechazo de cambios fuera de flanco y reset a mitad de ciclo:
        </p>
        ${renderCodeBlock(VERILOG_PILOT.testbenchFilename, VERILOG_PILOT.testbenchCode, 'copy-tb')}

        <div class="callout callout-warn">
          <strong>Siguiente paso:</strong> abre la pestaña <a href="#tema/4-4-dff/simula"><strong>2. Simula</strong></a> para
          accionar los interruptores <code>D</code>, <code>CLK</code> y <code>RST</code>/<code>RST_n</code> y observar el diagrama de tiempo en vivo.
        </div>
      </div>
    `;

    wireCopyButtons(panel);
    return;
  }

  if (activePilotTab === 'simula') {
    const simInstance = mountDffSimulator(panel, {
      onInteract() {
        if (!progress.pilot.simulaDone) {
          progress.pilot.simulaDone = true;
          saveProgress();
          refreshPilotProgressUI();
        }
      },
    });
    activeCleanup = () => simInstance.destroy();
    return;
  }

  if (activePilotTab === 'evalua') {
    renderPilotQuiz(panel);
  }
}

function renderPilotQuiz(panel) {
  const m = computeMetrics();
  const answers = progress.pilot.quizAnswers || {};
  const letters = ['A', 'B', 'C', 'D'];

  const questionsHtml = PILOT_QUIZ.map((q, idx) => {
    const hasAnswered = Object.prototype.hasOwnProperty.call(answers, q.id);
    const chosen = hasAnswered ? answers[q.id] : null;
    const isCorrect = hasAnswered && chosen === q.correcta;

    const optionsHtml = q.opciones
      .map((opt, optIdx) => {
        let cls = '';
        if (hasAnswered) {
          if (optIdx === chosen && isCorrect) cls = 'selected-correct';
          else if (optIdx === chosen && !isCorrect) cls = 'selected-wrong';
          else if (optIdx === q.correcta) cls = 'reveal-correct';
        }
        return `
          <button
            type="button"
            class="quiz-option-btn ${cls}"
            data-qid="${q.id}"
            data-opt="${optIdx}"
          >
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
      <article class="quiz-question-card">
        <div class="quiz-q-header">
          <span class="quiz-q-num">Reactivo ${idx + 1} de ${PILOT_QUIZ.length}</span>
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
  }).join('');

  panel.innerHTML = `
    <div class="quiz-summary-bar">
      <div>
        <span class="badge badge-evalua" style="margin-bottom:6px;">Evalúa · Verificación inmediata</span>
        <h2 style="margin:0;font-family:var(--font-serif);font-size:21px;color:var(--navy-900);">
          Aciertos: ${m.correctCount} de ${m.totalQuiz} (${Math.round((m.correctCount / m.totalQuiz) * 100)} %)
        </h2>
        <p style="margin:3px 0 0;font-size:13.5px;color:var(--text-secondary);">
          Cada reactivo correcto actualiza automáticamente tu avance en <code>localStorage</code> y en la barra de la Unidad IV.
        </p>
      </div>
      <button id="quiz-retry-btn" type="button" class="btn btn-secondary btn-sm">
        ↺ Limpiar respuestas del cuestionario
      </button>
    </div>

    ${questionsHtml}
  `;

  panel.querySelectorAll('.quiz-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      const optIdx = Number(btn.dataset.opt);
      progress.pilot.quizAnswers[qid] = optIdx;
      saveProgress();
      refreshPilotProgressUI();
      renderPilotQuiz(panel);
    });
  });

  const retryBtn = panel.querySelector('#quiz-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      progress.pilot.quizAnswers = {};
      saveProgress();
      refreshPilotProgressUI();
      renderPilotQuiz(panel);
    });
  }
}

// ============================================================================
// Prácticas oficiales (1 a 9)
// ============================================================================

function renderPracticas() {
  topbarBreadcrumb.textContent = 'Prácticas de laboratorio';

  const cardsHtml = PRACTICAS.map((p) => `
    <article class="practice-card ${p.isPilot ? 'is-pilot' : ''}">
      <div class="topic-meta-row" style="margin-bottom:2px;">
        <span class="badge badge-navy">Práctica ${p.numero}</span>
        <span class="badge badge-aprende">${escapeHtml(p.unidades)}</span>
        ${
          p.isPilot
            ? `<span class="badge badge-pilot">★ Disponible ahora</span>`
            : `<span class="tag-mini tag-soon">Próximamente</span>`
        }
      </div>
      <h3 style="margin:0;font-family:var(--font-serif);font-size:17px;color:var(--navy-900);">
        ${escapeHtml(p.titulo)}
      </h3>
      <p style="margin:0;font-size:13.8px;color:var(--text-secondary);">${escapeHtml(p.estacion)}</p>
      ${
        p.disponible && p.route
          ? `<div style="margin-top:auto;padding-top:8px;">
              <a class="btn btn-primary btn-sm" href="${p.route}">Abrir estación interactiva →</a>
            </div>`
          : ''
      }
    </article>
  `).join('');

  appView.innerHTML = `
    <section class="card section-block">
      <h1 class="section-heading">Prácticas oficiales de laboratorio (1 a 9)</h1>
      <p class="section-lead" style="margin-bottom:0;">
        Catálogo oficial del programa de Fundamentos de Diseño Digital (ESCOM-IPN, 27 horas prácticas).
        La <strong>Práctica 9</strong> ya cuenta con la estación piloto interactiva del Flip-Flop D con reset asíncrono.
      </p>
    </section>

    <section class="practices-grid section-block">${cardsHtml}</section>
  `;
}

// ============================================================================
// Glosario dinámico desde ./data/glosario.json
// ============================================================================

async function loadGlossaryData() {
  if (glossaryCache) return glossaryCache;
  const response = await fetch('./data/glosario.json');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} al cargar ./data/glosario.json`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Formato inválido en data/glosario.json');
  }
  glossaryCache = data;
  return glossaryCache;
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

async function renderGlosario() {
  topbarBreadcrumb.textContent = 'Glosario';

  appView.innerHTML = `
    <section class="card section-block">
      <h1 class="section-heading">Glosario de Fundamentos de Diseño Digital y Verilog</h1>
      <p class="section-lead" style="margin-bottom:16px;">
        Catálogo cargado dinámicamente desde <code>data/glosario.json</code>. Busca por término, definición o filtra por unidad temática.
      </p>

      <div class="glossary-controls">
        <div class="search-wrap">
          <input
            id="glossary-search"
            class="search-input"
            type="search"
            placeholder="Buscar término (ej. Flip-Flop, Karnaugh, Verilog, Shannon...)"
            value="${escapeAttr(glossaryState.query)}"
            aria-label="Buscar en el glosario"
          />
          <button id="glossary-clear" class="search-clear" type="button" aria-label="Limpiar búsqueda" ${
            glossaryState.query ? '' : 'hidden'
          }>✕</button>
        </div>

        <div class="filter-pills" role="group" aria-label="Filtrar glosario por unidad">
          <button type="button" class="filter-pill ${glossaryState.unit === 'all' ? 'active' : ''}" data-unit="all">Todas</button>
          <button type="button" class="filter-pill ${glossaryState.unit === '1' ? 'active' : ''}" data-unit="1">Unidad 1</button>
          <button type="button" class="filter-pill ${glossaryState.unit === '2' ? 'active' : ''}" data-unit="2">Unidad 2</button>
          <button type="button" class="filter-pill ${glossaryState.unit === '3' ? 'active' : ''}" data-unit="3">Unidad 3</button>
          <button type="button" class="filter-pill ${glossaryState.unit === '4' ? 'active' : ''}" data-unit="4">Unidad 4</button>
        </div>
      </div>

      <div id="glossary-count" style="font-size:13px;color:var(--text-muted);font-weight:600;">
        Cargando términos desde data/glosario.json...
      </div>
    </section>

    <section id="glossary-results" class="section-block">
      <div class="loading-card">Cargando glosario...</div>
    </section>
  `;

  const searchInput = document.getElementById('glossary-search');
  const clearBtn = document.getElementById('glossary-clear');
  const countEl = document.getElementById('glossary-count');
  const resultsEl = document.getElementById('glossary-results');

  let items = [];
  try {
    items = await loadGlossaryData();
  } catch (err) {
    countEl.textContent = 'Error al cargar el glosario';
    resultsEl.innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 8px;"><strong>No fue posible leer <code>./data/glosario.json</code>.</strong></p>
        <p style="margin:0;font-size:13.5px;">
          Si abriste <code>index.html</code> directamente con <code>file://</code>, el navegador bloquea <code>fetch()</code> por seguridad.
          Ejecuta un servidor local (<code>python3 -m http.server 8080</code>) y abre <code>http://localhost:8080</code>.
        </p>
        <p style="margin:8px 0 0;font-size:12px;color:var(--text-muted);">${escapeHtml(err.message)}</p>
      </div>
    `;
    return;
  }

  function drawFiltered() {
    const qNorm = normalizeText(glossaryState.query.trim());
    const filtered = items.filter((item) => {
      const unitOk = glossaryState.unit === 'all' || String(item.unidad) === glossaryState.unit;
      if (!unitOk) return false;
      if (!qNorm) return true;
      return (
        normalizeText(item.termino).includes(qNorm) ||
        normalizeText(item.definicion).includes(qNorm) ||
        normalizeText(item.tema_relacionado).includes(qNorm)
      );
    });

    const unitSuffix = glossaryState.unit === 'all' ? 'en las 4 unidades' : `en la Unidad ${glossaryState.unit}`;
    countEl.textContent = `Mostrando ${filtered.length} de ${items.length} términos ${unitSuffix}`;
    clearBtn.hidden = !glossaryState.query;

    if (filtered.length === 0) {
      resultsEl.innerHTML = `
        <div class="empty-state">
          No se encontraron términos que coincidan con <strong>«${escapeHtml(glossaryState.query)}»</strong>.
        </div>
      `;
      return;
    }

    resultsEl.innerHTML = `
      <div class="glossary-grid">
        ${filtered
          .map((item) => {
            const isPilotTopic =
              item.unidad === 4 &&
              (item.tema_relacionado.startsWith('4.4') || item.tema_relacionado.startsWith('4.5'));
            return `
              <article class="glossary-card">
                <div class="glossary-card-top">
                  <h3 class="glossary-term">${escapeHtml(item.termino)}</h3>
                  <span class="badge badge-navy">U. ${item.unidad}</span>
                </div>
                <p class="glossary-def">${escapeHtml(item.definicion)}</p>
                <div class="glossary-topic">
                  Tema: <strong>${escapeHtml(item.tema_relacionado)}</strong>
                  ${
                    isPilotTopic
                      ? ` · <a href="#tema/4-4-dff"><strong>Abrir Tema Piloto →</strong></a>`
                      : ''
                  }
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  searchInput.addEventListener('input', () => {
    glossaryState.query = searchInput.value;
    drawFiltered();
  });

  clearBtn.addEventListener('click', () => {
    glossaryState.query = '';
    searchInput.value = '';
    searchInput.focus();
    drawFiltered();
  });

  appView.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      glossaryState.unit = pill.dataset.unit;
      appView.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      drawFiltered();
    });
  });

  drawFiltered();
}

// ============================================================================
// Utilidades de código Verilog, resaltado y copiado
// ============================================================================

function highlightVerilog(code) {
  const tokenRegex =
    /(\/\/[^\n]*|"[^"]*"|\b\d+'[bBhHdDoO][0-9a-fA-FxXzZ_]+\b|`[a-zA-Z_]\w*|\$[a-zA-Z_]\w*|\b(?:module|endmodule|input|output|inout|wire|reg|integer|always|initial|begin|end|if|else|posedge|negedge|or|assign|parameter|localparam)\b)/g;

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

function escapeAttr(text) {
  return escapeHtml(text).replaceAll('"', '&quot;');
}

// ============================================================================
// Enrutador por hash
// ============================================================================

function route() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const rawHash = (window.location.hash || '#portada').replace(/^#/, '');
  const parts = rawHash.split('/').filter(Boolean);
  const head = parts[0] || 'portada';

  if (head === 'portada') {
    renderPortada();
  } else if (head === 'unidad' && parts[1]) {
    renderUnitView(Number(parts[1]));
  } else if (head === 'tema' && parts[1] === '4-4-dff') {
    renderPilotTopic(parts[2] || activePilotTab);
  } else if (head === 'practicas') {
    renderPracticas();
  } else if (head === 'glosario') {
    renderGlosario();
  } else {
    renderPortada();
  }

  renderSidebarUnits();

  if (isMobileViewport()) {
    closeMobileSidebar();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', route);

// Inicialización
updateProgressChrome();
route();
