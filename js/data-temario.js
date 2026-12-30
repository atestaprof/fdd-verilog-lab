/**
 * Catálogo maestro del programa oficial (ESCOM-IPN, Plan 2020)
 * El contenido detallado de cada tema activo vive en ./data/temas/*.json
 */

export const UNITS = [
  {
    id: 1,
    roman: 'I',
    titulo: 'Principios del diseño de sistemas digitales',
    competencia:
      'Resuelve problemas de diseño de sistemas digitales combinatorios a partir del álgebra de Boole y las técnicas de minimización.',
    subtemas: [
      {
        codigo: '1.1',
        titulo: 'Estado del arte de Sistemas Digitales',
        simulador: 'Comparador analógico/digital y conversor de bases/Gray',
        disponible: false,
      },
      {
        codigo: '1.2',
        titulo: 'Álgebra de Boole',
        simulador: 'Tabla de verdad, leyes de De Morgan y compuertas equivalentes',
        disponible: false,
      },
      {
        codigo: '1.3',
        titulo: 'Método gráfico de Mapa de Karnaugh',
        simulador: 'Mapa de Karnaugh interactivo (3 y 4 variables)',
        disponible: false,
      },
      {
        codigo: '1.4',
        titulo: 'Método tabular de Quine-McCluskey',
        simulador: 'Trazador paso a paso e implicantes primos esenciales',
        disponible: false,
      },
      {
        codigo: '1.5',
        titulo: 'Circuitos digitales combinatorios: problemas',
        simulador: 'Diseño completo desde especificación hasta tabla de verdad',
        disponible: false,
      },
    ],
  },
  {
    id: 2,
    roman: 'II',
    titulo: 'Tecnología y lenguajes de programación de dispositivos reconfigurables',
    competencia:
      'Utiliza los dispositivos lógicos programables y lenguajes de descripción de hardware considerando las características tecnológicas de los circuitos integrados digitales.',
    subtemas: [
      {
        codigo: '2.1',
        slug: '2-1-escala-integracion',
        titulo: 'Escala de Integración de los Circuitos Integrados (CI)',
        simulador: 'Línea de tiempo interactiva y gráfica SVG logarítmica SSI → ULSI',
        disponible: true,
        route: '#tema/2-1-escala-integracion',
        dataFile: './data/temas/u2_t1.json',
        quizCount: 3,
      },
      {
        codigo: '2.2',
        slug: '2-2-familias-logicas',
        titulo: 'Características de las Familias Lógicas',
        simulador: 'Niveles TTL/CMOS/LVCMOS, slider Vin, márgenes de ruido y Driver → Receptor',
        disponible: true,
        route: '#tema/2-2-familias-logicas',
        dataFile: './data/temas/u2_t2.json',
        quizCount: 3,
      },
      {
        codigo: '2.3',
        slug: '2-3-pld',
        titulo: 'Dispositivos Lógicos Programables (PLD)',
        simulador: 'Matriz programable interactiva PROM / PAL / PLA y flujo FPGA',
        disponible: true,
        route: '#tema/2-3-pld',
        dataFile: './data/temas/u2_t3.json',
        quizCount: 3,
      },
      {
        codigo: '2.4',
        slug: '2-4-hdl-verilog',
        titulo: 'Lenguajes HDL (2.4.1 Estructura, 2.4.2 Estilos y 2.4.3 Concurrencia)',
        simulador: 'Comparador interactivo Estructural / Dataflow / Conductual (Práctica 2)',
        disponible: true,
        route: '#tema/2-4-hdl-verilog',
        dataFile: './data/temas/u2_t4.json',
        quizCount: 4,
      },
    ],
  },
  {
    id: 3,
    roman: 'III',
    titulo: 'Lógica combinacional',
    competencia:
      'Desarrolla circuitos de lógica combinacional a partir de su representación booleana y su descripción en dispositivos lógicos programables.',
    subtemas: [
      {
        codigo: '3.1',
        slug: '3-1-sumador-restador',
        titulo: 'Circuito sumador/restador y su descripción en HDL',
        simulador: 'Sumador/restador de 4 bits en complemento a 2 con acarreos, Cout y overflow (V)',
        disponible: true,
        route: '#tema/3-1-sumador-restador',
        dataFile: './data/temas/u3_t1.json',
        quizCount: 3,
      },
      {
        codigo: '3.2',
        slug: '3-2-convertidor-codigo',
        titulo: 'Circuito convertidor de código y su descripción en HDL',
        simulador: 'Binario ↔ Gray, Exceso-3 y BCD a display SVG de 7 segmentos',
        disponible: true,
        route: '#tema/3-2-convertidor-codigo',
        dataFile: './data/temas/u3_t2.json',
        quizCount: 3,
      },
      {
        codigo: '3.3',
        slug: '3-3-comparador-magnitud',
        titulo: 'Circuito comparador de magnitud y su descripción en HDL',
        simulador: 'Comparador de 4 bits con análisis MSB → LSB y expresión booleana activa',
        disponible: true,
        route: '#tema/3-3-comparador-magnitud',
        dataFile: './data/temas/u3_t3.json',
        quizCount: 3,
      },
      {
        codigo: '3.4',
        slug: '3-4-mux-demux',
        titulo: 'Circuitos multiplexor y demultiplexor (Shannon y HDL)',
        simulador: 'Ruteo SVG de MUX 4:1, DEMUX 1:4 y síntesis por Expansión de Shannon',
        disponible: true,
        route: '#tema/3-4-mux-demux',
        dataFile: './data/temas/u3_t4.json',
        quizCount: 3,
      },
      {
        codigo: '3.5',
        slug: '3-5-codificador-decodificador',
        titulo: 'Circuitos codificador y decodificador y su descripción en HDL',
        simulador: 'Codificador 4:2 con prioridad (valid) y Decodificador 3:8 con habilitación',
        disponible: true,
        route: '#tema/3-5-codificador-decodificador',
        dataFile: './data/temas/u3_t5.json',
        quizCount: 3,
      },
    ],
  },
  {
    id: 4,
    roman: 'IV',
    titulo: 'Elementos básicos de memoria digital',
    competencia:
      'Implementa circuitos digitales con elementos básicos de memoria a partir de su funcionamiento temporal, tablas características y descripción en lenguajes de descripción de hardware.',
    subtemas: [
      {
        codigo: '4.1',
        slug: '4-1-multivibradores',
        titulo: 'Multivibradores monoestable, biestable y astable',
        simulador: 'Selector de modo, botón TRIGGER y forma de onda en vivo',
        disponible: true,
        route: '#tema/4-1-multivibradores',
        dataFile: './data/temas/u4_t1.json',
        quizCount: 3,
      },
      {
        codigo: '4.2',
        slug: '4-2-timer-555',
        titulo: 'Configuraciones Monoestable y Astable del Temporizador 555',
        simulador: 'Calculadora RC con sliders (R1, R2, C) y gráfica Vc(t) / Vout(t)',
        disponible: true,
        route: '#tema/4-2-timer-555',
        dataFile: './data/temas/u4_t2.json',
        quizCount: 3,
      },
      {
        codigo: '4.3',
        slug: '4-3-latches',
        titulo: 'Elementos de memoria tipo Latch SR, JK, T y D',
        simulador: 'Selector SR/JK/T/D, habilitación EN, tabla de estado y waveform',
        disponible: true,
        route: '#tema/4-3-latches',
        dataFile: './data/temas/u4_t3.json',
        quizCount: 4,
      },
      {
        codigo: '4.4 / 4.5',
        slug: '4-4-dff',
        titulo: 'Flip-Flop D con reset asíncrono en Verilog',
        simulador: 'Estación interactiva con controles, tabla de estado y waveform en vivo',
        disponible: true,
        isPilot: true,
        route: '#tema/4-4-dff',
        dataFile: './data/temas/u4_t4.json',
        quizCount: 5,
      },
    ],
  },
];

export const PRACTICAS = [
  {
    numero: 1,
    titulo: 'Método de minimización de Quine-McCluskey',
    unidades: 'U. I',
    estacion: 'Trazador tabular paso a paso y matriz de implicantes primos (Tema 1.4).',
    disponible: false,
  },
  {
    numero: 2,
    titulo: 'Compuertas Lógicas básicas en PLD',
    unidades: 'U. I, II',
    estacion: 'Matriz PROM/PAL/PLA y compuertas básicas en los 3 estilos de Verilog-2001 (Temas 2.3 y 2.4).',
    disponible: true,
    route: '#tema/2-4-hdl-verilog',
  },
  {
    numero: 3,
    titulo: 'Circuito sumador/restador en PLD',
    unidades: 'U. II, III',
    estacion: 'Simulador de sumador/restador de 4 bits en complemento a 2 con banderas cout y ovf (Tema 3.1).',
    disponible: true,
    route: '#tema/3-1-sumador-restador',
  },
  {
    numero: 4,
    titulo: 'Circuito convertidor de código en PLD',
    unidades: 'U. II, III',
    estacion: 'Convertidor interactivo Binario ↔ Gray y BCD a display virtual de 7 segmentos (Tema 3.2).',
    disponible: true,
    route: '#tema/3-2-convertidor-codigo',
  },
  {
    numero: 5,
    titulo: 'Circuito comparador de magnitud en PLD',
    unidades: 'U. II, III',
    estacion: 'Comparador interactivo de 4 bits con indicación del MSB decisivo y salidas >, =, < (Tema 3.3).',
    disponible: true,
    route: '#tema/3-3-comparador-magnitud',
  },
  {
    numero: 6,
    titulo: 'Circuito multiplexor en PLD',
    unidades: 'U. II, III',
    estacion: 'Simulador de ruteo MUX/DEMUX y asistente de Expansión de Shannon en Verilog (Tema 3.4).',
    disponible: true,
    route: '#tema/3-4-mux-demux',
  },
  {
    numero: 7,
    titulo: 'Circuito decodificador en PLD',
    unidades: 'U. II, III',
    estacion: 'Decodificador 3:8 con habilitación y síntesis de funciones con OR + codificador de prioridad (Tema 3.5).',
    disponible: true,
    route: '#tema/3-5-codificador-decodificador',
  },
  {
    numero: 8,
    titulo: 'Aplicaciones con circuitos lógicos combinacionales en PLD',
    unidades: 'U. II, III',
    estacion: 'Reto integrador combinacional que combina bloques de Unidad III.',
    disponible: false,
  },
  {
    numero: 9,
    titulo: 'Elementos de memoria tipo Flip-Flop SR, JK, T y D en PLD',
    unidades: 'U. II, IV',
    estacion: 'Estación completa de Unidad IV: Latches (4.3) y Flip-Flop D con reset asíncrono en Verilog (4.4 / 4.5).',
    disponible: true,
    isPilot: true,
    route: '#tema/4-4-dff',
  },
];

export function getAvailableTopics() {
  const list = [];
  UNITS.forEach((u) => {
    u.subtemas.forEach((s) => {
      if (s.disponible && s.slug) {
        list.push({ ...s, unitId: u.id, unitRoman: u.roman });
      }
    });
  });
  return list;
}

export function getTopicMetaBySlug(slug) {
  return getAvailableTopics().find((t) => t.slug === slug) || null;
}

export function getRouteForGlossaryTopic(temaRelacionado) {
  const text = String(temaRelacionado || '');
  if (text.startsWith('2.1')) return '#tema/2-1-escala-integracion';
  if (text.startsWith('2.2')) return '#tema/2-2-familias-logicas';
  if (text.startsWith('2.3')) return '#tema/2-3-pld';
  if (text.startsWith('2.4')) return '#tema/2-4-hdl-verilog';
  if (text.startsWith('3.1')) return '#tema/3-1-sumador-restador';
  if (text.startsWith('3.2')) return '#tema/3-2-convertidor-codigo';
  if (text.startsWith('3.3')) return '#tema/3-3-comparador-magnitud';
  if (text.startsWith('3.4')) return '#tema/3-4-mux-demux';
  if (text.startsWith('3.5')) return '#tema/3-5-codificador-decodificador';
  if (text.startsWith('4.1')) return '#tema/4-1-multivibradores';
  if (text.startsWith('4.2')) return '#tema/4-2-timer-555';
  if (text.startsWith('4.3')) return '#tema/4-3-latches';
  if (text.startsWith('4.4') || text.startsWith('4.5')) return '#tema/4-4-dff';
  return null;
}
