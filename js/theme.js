/**
 * Controlador de apariencia (Modo de vista + Tonalidad de acento)
 * Persiste preferencias independientemente del progreso bajo `fdd_verilog_lab_prefs`.
 */

const PREFS_KEY = 'fdd_verilog_lab_prefs';

const VALID_THEMES = ['light', 'sepia', 'dark'];
const VALID_ACCENTS = ['escom', 'ipn', 'fpga'];

const THEME_LABELS = {
  light: 'Claro',
  sepia: 'Lectura',
  dark: 'Oscuro',
};

const ACCENT_LABELS = {
  escom: 'Azul ESCOM',
  ipn: 'Guinda IPN',
  fpga: 'Esmeralda FPGA',
};

export function loadThemePrefs() {
  const defaults = { theme: 'light', accent: 'escom' };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      theme: VALID_THEMES.includes(parsed?.theme) ? parsed.theme : 'light',
      accent: VALID_ACCENTS.includes(parsed?.accent) ? parsed.accent : 'escom',
    };
  } catch {
    return defaults;
  }
}

export function applyThemePrefs(prefs) {
  const theme = VALID_THEMES.includes(prefs?.theme) ? prefs.theme : 'light';
  const accent = VALID_ACCENTS.includes(prefs?.accent) ? prefs.accent : 'escom';
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.accent = accent;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme, accent }));
  } catch {
    // Ignorar errores en modo privado estricto
  }
  return { theme, accent };
}

export function initThemeMenu() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const popover = document.getElementById('theme-popover');
  const statusEl = document.getElementById('theme-status-label');

  let current = applyThemePrefs(loadThemePrefs());

  if (!toggleBtn || !popover) return;

  function syncUi() {
    popover.querySelectorAll('button[data-set-theme]').forEach((btn) => {
      const active = btn.dataset.setTheme === current.theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    popover.querySelectorAll('button[data-set-accent]').forEach((btn) => {
      const active = btn.dataset.setAccent === current.accent;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (statusEl) {
      statusEl.textContent = `${THEME_LABELS[current.theme]} · ${ACCENT_LABELS[current.accent]}`;
    }
  }

  function closePopover(returnFocus = false) {
    if (popover.hidden) return;
    popover.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggleBtn.focus();
  }

  function openPopover() {
    popover.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (popover.hidden) openPopover();
    else closePopover(false);
  });

  popover.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  popover.querySelectorAll('button[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current = applyThemePrefs({ ...current, theme: btn.dataset.setTheme });
      syncUi();
    });
  });

  popover.querySelectorAll('button[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current = applyThemePrefs({ ...current, accent: btn.dataset.setAccent });
      syncUi();
    });
  });

  document.addEventListener('click', () => closePopover(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popover.hidden) {
      closePopover(true);
    }
  });

  syncUi();
}
