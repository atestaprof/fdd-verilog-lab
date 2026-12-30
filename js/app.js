import { UNITS, PRACTICAS, getTopicMetaBySlug, getRouteForGlossaryTopic } from './data-temario.js';
import { computeGlobalMetrics, resetAllProgress } from './storage.js';
import { renderModularTopic } from './topic-view.js';
import { initThemeMenu } from './theme.js';

const appShell = document.getElementById('app-shell');
const appView = document.getElementById('app-view');
const sidebarUnitsEl = document.getElementById('sidebar-units');
const sidebarToggleBtn = document.getElementById('sidebar-toggle');
const sidebarCloseBtn = document.getElementById('sidebar-close');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const topbarBreadcrumb = document.getElementById('topbar-breadcrumb');
const topbarProgressPill = document.getElementById('topbar-progress-pill');
const topbarProgressText = document.getElementById('topbar-progress-text');

const resetModal = document.getElementById('reset-modal');
const resetCancelBtn = document.getElementById('reset-cancel-btn');
const resetConfirmBtn = document.getElementById('reset-confirm-btn');

let activeCleanup = null;
let glossaryCache = null;
let glossaryState = { query: '', unit: 'all' };
let lastOverallPercent = null;

function triggerPulse(el) {
  if (!el) return;
  el.classList.remove('pulse-feedback');
  void el.offsetWidth;
  el.classList.add('pulse-feedback');
}

// ============================================================================
// Chrome global y menú lateral colapsable
// ============================================================================

function updateProgressChrome() {
  const m = computeGlobalMetrics();
  topbarProgressText.textContent = `Avance ${m.overallPercent} %`;
  if (lastOverallPercent !== null && m.overallPercent > lastOverallPercent) {
    triggerPulse(topbarProgressPill);
  }
  lastOverallPercent = m.overallPercent;
  renderSidebarUnits();
}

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
  const m = computeGlobalMetrics();
  const currentHash = window.location.hash || '#portada';

  const openMap = new Map();
  sidebarUnitsEl.querySelectorAll('details[data-unit-id]').forEach((d) => {
    openMap.set(Number(d.dataset.unitId), d.open);
  });

  sidebarUnitsEl.innerHTML = UNITS.map((u) => {
    const pct = m.unitsPercent[u.id] || 0;
    const isUnitRoute = currentHash === `#unidad/${u.id}`;
    const hasActiveTopic = u.subtemas.some((s) => s.slug && currentHash.startsWith(`#tema/${s.slug}`));
    const isOpen = openMap.has(u.id)
      ? openMap.get(u.id)
      : u.id === 1 || isUnitRoute || hasActiveTopic;

    const subItems = u.subtemas
      .map((s) => {
        const href = s.disponible && s.route ? s.route : `#unidad/${u.id}`;
        const active = Boolean(s.slug && currentHash.startsWith(`#tema/${s.slug}`));
        const tm = s.slug ? m.topicsMetrics[s.slug] : null;
        let badge = `<span class="tag-mini tag-soon">Pronto</span>`;
        if (s.disponible && tm) {
          badge =
            tm.percent > 0
              ? `<span class="tag-mini" style="background:var(--success-soft);color:var(--success);">${tm.percent} %</span>`
              : s.isPilot
                ? `<span class="tag-mini tag-pilot">★ Piloto</span>`
                : `<span class="tag-mini" style="background:var(--aprende-soft);color:var(--aprende);">Activo</span>`;
        }

        const subPct = tm ? tm.percent : 0;

        return `
          <li>
            <a class="sidebar-sublink ${s.isPilot ? 'pilot-item' : ''} ${active ? 'active' : ''}" href="${href}">
              <span class="sidebar-sublink-body">
                <span><strong>${escapeHtml(s.codigo)}</strong> ${escapeHtml(s.titulo)}</span>
                ${
                  s.disponible
                    ? `<span class="sidebar-micro-track" aria-hidden="true"><span class="sidebar-micro-fill" style="width:${subPct}%"></span></span>`
                    : ''
                }
              </span>
              ${badge}
            </a>
          </li>
        `;
      })
      .join('');

    return `
      <details class="sidebar-unit" data-unit-id="${u.id}" ${isOpen ? 'open' : ''}>
        <summary>
          <span class="sidebar-unit-summary-wrap">
            <span class="sidebar-unit-summary-top">
              <span class="sidebar-unit-left">
                <span class="unit-roman-chip">${u.roman}</span>
                <span>Unidad ${u.roman}</span>
              </span>
              <span class="sidebar-unit-pct ${pct > 0 ? 'has-progress' : ''}">${pct} %</span>
            </span>
            <span class="sidebar-micro-track" aria-hidden="true">
              <span class="sidebar-micro-fill" style="width:${pct}%"></span>
            </span>
          </span>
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
  resetAllProgress();
  closeResetModal();
  updateProgressChrome();
  route();
});

// ============================================================================
// Portada y Unidades
// ============================================================================

function renderPortada() {
  const m = computeGlobalMetrics();
  topbarBreadcrumb.textContent = 'Portada';

  const unitCardsHtml = UNITS.map((u) => {
    const pct = m.unitsPercent[u.id] || 0;
    const hasInteractive = u.subtemas.some((s) => s.disponible);

    const listHtml = u.subtemas
      .map((s) => {
        if (s.disponible && s.route) {
          const tm = s.slug ? m.topicsMetrics[s.slug] : null;
          const pctChip =
            tm && tm.percent > 0
              ? `<a href="${s.route}" class="badge badge-success">${tm.percent} %</a>`
              : s.isPilot
                ? `<a href="${s.route}" class="badge badge-pilot">★ Abrir</a>`
                : `<a href="${s.route}" class="badge badge-aprende">Abrir →</a>`;
          return `
            <li class="unit-subtopic-item ${s.isPilot ? 'pilot' : 'available'}">
              <a href="${s.route}"><strong>${escapeHtml(s.codigo)}</strong> · ${escapeHtml(s.titulo)}</a>
              ${pctChip}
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
        <div class="unit-card-header ${hasInteractive ? 'has-pilot' : ''}">
          <div>
            <div class="unit-card-num">Unidad temática ${u.roman}</div>
            <h3 class="unit-card-title">${escapeHtml(u.titulo)}</h3>
          </div>
          <span class="badge ${hasInteractive ? 'badge-pilot' : 'badge-navy'}">${pct} %</span>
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
              u.id === 1
                ? `<a class="btn btn-primary btn-sm" href="#tema/1-1-estado-del-arte">Iniciar Unidad I →</a>`
                : u.id === 2
                  ? `<a class="btn btn-primary btn-sm" href="#tema/2-1-escala-integracion">Iniciar Unidad II →</a>`
                  : u.id === 3
                    ? `<a class="btn btn-primary btn-sm" href="#tema/3-1-sumador-restador">Iniciar Unidad III →</a>`
                    : u.id === 4
                      ? `<a class="btn btn-primary btn-sm" href="#tema/4-1-multivibradores">Iniciar Unidad IV →</a>`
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
          <a href="#unidad/1" class="btn btn-gold">★ Iniciar Unidad I (1.1 – 1.5)</a>
          <a href="#practicas" class="btn btn-ghost-light">9 Prácticas activas</a>
          <a href="#glosario" class="btn btn-ghost-light">Glosario (30 términos)</a>
        </div>
        <div class="hero-pills">
          <span class="hero-pill">4 Unidades completas (18 estaciones)</span>
          <span class="hero-pill">58 reactivos autocalificables</span>
          <span class="hero-pill">100 % estático · GitHub Pages</span>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <svg viewBox="0 0 280 175" width="100%" height="100%">
          <defs>
            <clipPath id="hero-wave-clip">
              <rect x="52" y="12" width="212" height="150" rx="4" />
            </clipPath>
          </defs>
          <rect x="6" y="6" width="268" height="163" rx="12" fill="#0b1220" stroke="rgba(148,163,184,0.3)" />
          <text x="18" y="28" fill="#94a3b8" font-family="monospace" font-size="10" font-weight="700">CLK</text>
          <text x="18" y="66" fill="#94a3b8" font-family="monospace" font-size="10" font-weight="700">RST</text>
          <text x="18" y="104" fill="#94a3b8" font-family="monospace" font-size="10" font-weight="700">D</text>
          <text x="18" y="142" fill="#94a3b8" font-family="monospace" font-size="10" font-weight="700">Q</text>

          <g clip-path="url(#hero-wave-clip)">
            <g class="hero-wave-track">
              <!-- Trazas repetibles (periodo visual 120px) tipo analizador lógico -->
              <polyline points="52,32 72,32 72,18 92,18 92,32 112,32 112,18 132,18 132,32 152,32 152,18 172,18 172,32 192,32 192,18 212,18 212,32 232,32 232,18 252,18 252,32 272,32 272,18 292,18 292,32 312,32 312,18 332,18 332,32 352,32 352,18 372,18 372,32 392,32" fill="none" stroke="var(--hero-wave-clk)" stroke-width="2" />
              <polyline points="52,70 156,70 156,56 172,56 172,70 276,70 276,56 292,56 292,70 392,70" fill="none" stroke="#f87171" stroke-width="2" />
              <polyline points="52,108 64,108 64,94 128,94 128,108 184,108 184,94 248,94 248,108 304,108 304,94 368,94 368,108 392,108" fill="none" stroke="#fbbf24" stroke-width="2" />
              <polyline points="52,146 72,146 72,132 156,132 156,146 192,146 192,132 276,132 276,146 312,146 312,132 392,132" fill="none" stroke="var(--hero-wave-q)" stroke-width="2.4" />
              <line x1="72" y1="16" x2="72" y2="154" stroke="rgba(148,163,184,0.28)" stroke-dasharray="3 3" />
              <line x1="156" y1="50" x2="156" y2="154" stroke="rgba(248,113,113,0.65)" stroke-dasharray="3 3" />
              <line x1="192" y1="16" x2="192" y2="154" stroke="rgba(148,163,184,0.28)" stroke-dasharray="3 3" />
              <line x1="276" y1="50" x2="276" y2="154" stroke="rgba(248,113,113,0.65)" stroke-dasharray="3 3" />
            </g>
            <!-- Línea de barrido sutil del analizador lógico -->
            <line class="hero-scanline" x1="56" y1="14" x2="56" y2="158" stroke="var(--hero-scan-color)" stroke-width="1.8" />
          </g>
          <text x="256" y="162" text-anchor="end" fill="#94a3b8" font-family="monospace" font-size="8.5">logic analyzer · live</text>
        </svg>
      </div>
    </section>

    <section class="card section-block" aria-labelledby="progress-heading">
      <div class="progress-header-row">
        <div>
          <h2 id="progress-heading" class="section-heading">Tu avance en el laboratorio</h2>
          <p class="section-lead" style="margin-bottom:0;">
            El progreso de cada tema y el avance general se guardan automáticamente en <code>localStorage</code>.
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
          <span class="stat-value" style="font-size:15px;white-space:nowrap;">${m.unitsPercent[1]}·${m.unitsPercent[2]}·${m.unitsPercent[3]}·${m.unitsPercent[4]}%</span>
          <span class="stat-label">Unidades I · II · III · IV</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${m.totalCorrect} / ${m.totalQuiz}</span>
          <span class="stat-label">Reactivos aprobados</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${m.completedTopics} / ${m.activeTopicsCount}</span>
          <span class="stat-label">Temas al 100 %</span>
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
        Temario oficial completo: las <strong>4 Unidades Temáticas</strong> cuentan con sus <strong>18 estaciones interactivas</strong> (Aprende · Simula · Evalúa).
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

  const m = computeGlobalMetrics();
  const pct = m.unitsPercent[unit.id] || 0;
  topbarBreadcrumb.textContent = `Unidad ${unit.roman}`;

  const subtopicsHtml = unit.subtemas
    .map((s) => {
      if (s.disponible && s.slug) {
        const tm = m.topicsMetrics[s.slug];
        return `
          <article class="card" style="border-top:4px solid ${s.isPilot ? 'var(--simula-accent)' : 'var(--aprende)'};">
            <div class="topic-meta-row">
              <span class="badge badge-navy">Subtema ${escapeHtml(s.codigo)}</span>
              ${
                s.isPilot
                  ? `<span class="badge badge-pilot">★ Tema Piloto</span>`
                  : `<span class="badge badge-aprende">Estación interactiva</span>`
              }
              <span class="badge badge-success">Avance: ${tm ? tm.percent : 0} %</span>
            </div>
            <h3 style="margin:0 0 6px;font-family:var(--font-serif);color:var(--navy-900);">${escapeHtml(s.titulo)}</h3>
            <p style="margin:0 0 14px;color:var(--text-secondary);font-size:14px;">${escapeHtml(s.simulador)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <a class="btn btn-primary btn-sm" href="#tema/${s.slug}/aprende">1. Aprende</a>
              <a class="btn btn-gold btn-sm" href="#tema/${s.slug}/simula">2. Simula</a>
              <a class="btn btn-secondary btn-sm" href="#tema/${s.slug}/evalua">3. Evalúa (${s.quizCount} reactivos)</a>
            </div>
          </article>
        `;
      }

      return `
        <article class="card">
          <div class="topic-meta-row">
            <span class="badge badge-navy">Subtema ${escapeHtml(s.codigo)}</span>
            <span class="tag-mini tag-soon">En hoja de ruta</span>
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
// Prácticas oficiales (1 a 9)
// ============================================================================

function renderPracticas() {
  topbarBreadcrumb.textContent = 'Prácticas de laboratorio';

  const cardsHtml = PRACTICAS.map((p) => `
    <article class="practice-card ${p.disponible ? 'is-pilot' : ''}">
      <div class="topic-meta-row" style="margin-bottom:2px;">
        <span class="badge badge-navy">Práctica ${p.numero}</span>
        <span class="badge badge-aprende">${escapeHtml(p.unidades)}</span>
        ${
          p.disponible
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
          ? `<div style="margin-top:auto;padding-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
              <a class="btn btn-primary btn-sm" href="${p.route}">Abrir estación interactiva →</a>
              ${p.numero === 1 ? `<a class="btn btn-secondary btn-sm" href="#tema/1-3-karnaugh">Mapa de Karnaugh (1.3)</a>` : ''}
              ${p.numero === 2 ? `<a class="btn btn-secondary btn-sm" href="#tema/2-3-pld">Matriz PLD (2.3)</a>` : ''}
              ${p.numero === 8 ? `<a class="btn btn-secondary btn-sm" href="#unidad/3">Bloques U. III</a>` : ''}
              ${p.numero === 9 ? `<a class="btn btn-secondary btn-sm" href="#tema/4-3-latches">Latches (4.3)</a>` : ''}
            </div>`
          : ''
      }
    </article>
  `).join('');

  appView.innerHTML = `
    <section class="card section-block">
      <h1 class="section-heading">Prácticas oficiales de laboratorio (1 a 9)</h1>
      <p class="section-lead" style="margin-bottom:0;">
        Catálogo oficial completo del programa de Fundamentos de Diseño Digital (ESCOM-IPN, 27 horas prácticas).
        Las <strong>9 prácticas oficiales</strong> ya enlazan directamente con sus estaciones interactivas.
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
            placeholder="Buscar término (ej. Flip-Flop, 555, Latch, Karnaugh, Verilog...)"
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
            const topicHref = getRouteForGlossaryTopic(item.tema_relacionado);
            return `
              <article class="glossary-card">
                <div class="glossary-card-top">
                  <h3 class="glossary-term">${escapeHtml(item.termino)}</h3>
                  <span class="badge badge-navy">U. ${item.unidad}</span>
                </div>
                <p class="glossary-def">${escapeHtml(item.definicion)}</p>
                <div class="glossary-topic">
                  Tema: <strong>${escapeHtml(item.tema_relacionado)}</strong>
                  ${topicHref ? ` · <a href="${topicHref}"><strong>Ir al tema →</strong></a>` : ''}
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
// Utilidades y enrutador por hash
// ============================================================================

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeAttr(text) {
  return escapeHtml(text).replaceAll('"', '&quot;');
}

async function route() {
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
  } else if (head === 'tema' && parts[1]) {
    const meta = getTopicMetaBySlug(parts[1]);
    if (meta) {
      topbarBreadcrumb.textContent = `Unidad ${meta.unitRoman} › Tema ${meta.codigo}`;
      await renderModularTopic({
        container: appView,
        topicMeta: meta,
        requestedTab: parts[2] || 'aprende',
        onProgressChange: updateProgressChrome,
        onRegisterCleanup(fn) {
          activeCleanup = fn;
        },
      });
    } else {
      renderPortada();
    }
  } else if (head === 'practicas') {
    renderPracticas();
  } else if (head === 'glosario') {
    await renderGlosario();
  } else {
    renderPortada();
  }

  renderSidebarUnits();

  appView.classList.remove('view-enter');
  void appView.offsetWidth;
  appView.classList.add('view-enter');

  if (isMobileViewport()) {
    closeMobileSidebar();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', route);

initThemeMenu();
updateProgressChrome();
route();
