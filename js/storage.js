/**
 * Gestión de persistencia en localStorage y cálculo dinámico de progreso
 * Soporta migración transparente del esquema inicial (pilot -> topics['4-4-dff'])
 */

import { UNITS, getAvailableTopics } from './data-temario.js';

const STORAGE_KEY = 'fdd_verilog_lab_v1';

// Clave de respuestas del tema piloto original para migración limpia desde Fase 2
const LEGACY_PILOT_KEY = {
  'q1-async-priority': 0,
  'q2-sensitivity': 2,
  'q3-nonblocking': 1,
  'q4-edge-vs-latch': 1,
  'q5-active-low': 1,
};

function makeEmptyTopicProgress() {
  return {
    aprendeDone: false,
    simulaDone: false,
    quizAnswers: {}, // { [questionId]: { selected: number, correct: boolean } }
  };
}

function normalizeQuizAnswers(rawAnswers, slug) {
  const out = {};
  if (!rawAnswers || typeof rawAnswers !== 'object') return out;

  Object.entries(rawAnswers).forEach(([qid, val]) => {
    if (val && typeof val === 'object' && typeof val.selected === 'number') {
      out[qid] = {
        selected: val.selected,
        correct: Boolean(val.correct),
      };
    } else if (typeof val === 'number') {
      const legacyCorrect =
        slug === '4-4-dff' && Object.prototype.hasOwnProperty.call(LEGACY_PILOT_KEY, qid)
          ? LEGACY_PILOT_KEY[qid] === val
          : false;
      out[qid] = { selected: val, correct: legacyCorrect };
    }
  });
  return out;
}

function createDefaultStore() {
  const topics = {};
  getAvailableTopics().forEach((t) => {
    topics[t.slug] = makeEmptyTopicProgress();
  });
  return { topics };
}

function loadStore() {
  const base = createDefaultStore();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);

    // Migración desde esquema antiguo { pilot: {...} }
    if (parsed && parsed.pilot && !parsed.topics) {
      base.topics['4-4-dff'] = {
        aprendeDone: Boolean(parsed.pilot.aprendeDone),
        simulaDone: Boolean(parsed.pilot.simulaDone),
        quizAnswers: normalizeQuizAnswers(parsed.pilot.quizAnswers, '4-4-dff'),
      };
      return base;
    }

    if (parsed && parsed.topics && typeof parsed.topics === 'object') {
      // Preservar cualquier tema guardado previamente (U4, U3, etc.) sin sobrescribirlo al agregar nuevos temas
      const allSlugs = new Set([...Object.keys(base.topics), ...Object.keys(parsed.topics)]);
      allSlugs.forEach((slug) => {
        const saved = parsed.topics[slug];
        if (saved && typeof saved === 'object') {
          base.topics[slug] = {
            aprendeDone: Boolean(saved.aprendeDone),
            simulaDone: Boolean(saved.simulaDone),
            quizAnswers: normalizeQuizAnswers(saved.quizAnswers, slug),
          };
        }
      });
    }
    return base;
  } catch {
    return base;
  }
}

let store = loadStore();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

export function getTopicProgress(slug) {
  if (!store.topics[slug]) {
    store.topics[slug] = makeEmptyTopicProgress();
  }
  return store.topics[slug];
}

export function markTopicFlag(slug, flag) {
  const entry = getTopicProgress(slug);
  if (entry[flag]) return false;
  entry[flag] = true;
  persist();
  return true;
}

export function recordQuizAnswer(slug, questionId, selectedIdx, isCorrect) {
  const entry = getTopicProgress(slug);
  entry.quizAnswers[questionId] = {
    selected: selectedIdx,
    correct: Boolean(isCorrect),
  };
  persist();
}

export function clearTopicQuiz(slug) {
  const entry = getTopicProgress(slug);
  entry.quizAnswers = {};
  persist();
}

export function resetAllProgress() {
  store = createDefaultStore();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

export function computeTopicMetrics(slug, totalQuiz) {
  const entry = getTopicProgress(slug);
  const answers = entry.quizAnswers || {};
  let correctCount = 0;
  let answeredCount = 0;

  Object.values(answers).forEach((ans) => {
    if (ans && typeof ans.selected === 'number') {
      answeredCount += 1;
      if (ans.correct) correctCount += 1;
    }
  });

  const denom = Math.max(1, totalQuiz || 1);
  const aprendePts = entry.aprendeDone ? 10 : 0;
  const simulaPts = entry.simulaDone ? 10 : 0;
  const quizPts = Math.round((Math.min(correctCount, denom) / denom) * 80);
  const percent = Math.min(100, aprendePts + simulaPts + quizPts);

  return {
    aprendeDone: entry.aprendeDone,
    simulaDone: entry.simulaDone,
    correctCount: Math.min(correctCount, denom),
    answeredCount,
    totalQuiz: denom,
    percent,
  };
}

export function computeGlobalMetrics() {
  const topicsMetrics = {};
  const unitsPercent = {};
  let totalCorrect = 0;
  let totalQuiz = 0;
  let completedTopics = 0;
  let activeTopicsCount = 0;

  UNITS.forEach((u) => {
    let unitSum = 0;
    u.subtemas.forEach((s) => {
      if (s.disponible && s.slug) {
        activeTopicsCount += 1;
        const tm = computeTopicMetrics(s.slug, s.quizCount || 3);
        topicsMetrics[s.slug] = tm;
        unitSum += tm.percent;
        totalCorrect += tm.correctCount;
        totalQuiz += tm.totalQuiz;
        if (tm.percent === 100) completedTopics += 1;
      }
    });
    unitsPercent[u.id] = u.subtemas.length > 0 ? Math.round(unitSum / u.subtemas.length) : 0;
  });

  const overallPercent = Math.round(
    UNITS.reduce((acc, u) => acc + (unitsPercent[u.id] || 0), 0) / UNITS.length
  );

  return {
    topicsMetrics,
    unitsPercent,
    overallPercent,
    totalCorrect,
    totalQuiz,
    completedTopics,
    activeTopicsCount,
  };
}
