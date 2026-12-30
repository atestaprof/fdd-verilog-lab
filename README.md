# `fdd-verilog-lab` — Laboratorio Interactivo de Fundamentos de Diseño Digital (Verilog HDL)

Laboratorio web interactivo, abierto y gratuito de **Verilog HDL** alineado al programa oficial de la unidad de aprendizaje **Fundamentos de Diseño Digital** (**Ingeniería en Sistemas Computacionales, Semestre III, ESCOM-IPN**, Plan 2020 vigente desde enero de 2021).

> **Propósito oficial de la unidad de aprendizaje:**
> *Implementa sistemas lógicos combinacionales y de memoria a partir de su representación Booleana, los lenguajes de descripción de hardware y dispositivos reconfigurables.*

---

## Modelo Pedagógico y Arquitectura Estática

El proyecto replica la filosofía educativa abierta, el diseño estático ligero y la tríada **Aprende · Simula · Evalúa** de [`estructuras.eafranco.com`](https://estructuras.eafranco.com/):

1. **Aprende:** explicación clara, ecuaciones booleanas, tablas características y código Verilog HDL sintetizable de referencia.
2. **Simula:** estación visual interactiva 100 % en el navegador (mapas de Karnaugh interactivos, tablas de verdad, diagramas lógicos y cronogramas/*waveforms*) sin requerir servidores ni instalación previa.
3. **Evalúa:** retos verificables por subtema con retroalimentación inmediata y seguimiento de progreso guardado localmente en el navegador mediante `localStorage`.

El despliegue objetivo es **100 % estático sobre GitHub Pages** (HTML5, CSS3 y JavaScript modular sin backend obligatorio), lo que garantiza acceso gratuito, alta disponibilidad y uso sin conexión tras la carga inicial.

---

## Estado Actual del Repositorio (Fase 1 — Base Documental y Datos)

En esta primera fase se establece únicamente la columna vertebral académica y de datos (sin archivos HTML/CSS/JS todavía):

- [`docs/TEMARIO.md`](docs/TEMARIO.md): desglose completo de las **4 Unidades Temáticas** exactas del programa oficial, las **9 Prácticas oficiales de laboratorio**, la tríada **Aprende · Simula · Evalúa** para cada subtema y la especificación del **tema piloto (4.4 / 4.5: Flip-Flop D con reset asíncrono en Verilog)**.
- [`data/glosario.json`](data/glosario.json): catálogo JSON validado con **30 términos esenciales** distribuidos equilibradamente en las 4 unidades, listo para alimentar el buscador de glosario y los *tooltips* interactivos del frontend.

---

## Estructura de Carpetas Propuesta (Versión Web Estática)

```text
fdd-verilog-lab/
├── README.md                    # [Fase 1 ✓] Resumen, arquitectura, bibliografía y hoja de ruta
├── docs/
│   └── TEMARIO.md               # [Fase 1 ✓] Programa oficial (4 unidades, 9 prácticas y tema piloto)
├── data/
│   ├── glosario.json            # [Fase 1 ✓] 30 términos clave en formato JSON estructurado
│   ├── temario.json             # [Fase 2]   Índice navegable de unidades, subtemas y retos
│   └── practicas.json           # [Fase 2]   Guías estructuradas de las 9 prácticas oficiales
├── index.html                   # [Fase 2]   Portada, mapa de unidades y progreso (localStorage)
├── glosario.html                # [Fase 2]   Buscador filtrable por unidad sobre data/glosario.json
├── temas/
│   └── u4-dff-async-rst.html    # [Piloto]   Vertical slice 4.4 / 4.5: Aprende · Simula · Evalúa
├── assets/
│   ├── css/
│   │   ├── tokens.css           # [Fase 2]   Variables de diseño, tipografía y tema claro/oscuro
│   │   └── layout.css           # [Fase 2]   Rejilla responsiva y componentes de la tríada
│   └── js/
│       ├── storage.js           # [Fase 2]   Persistencia de progreso y retos en localStorage
│       ├── glossary.js          # [Fase 2]   Carga y búsqueda instantánea de data/glosario.json
│       └── simulators/
│           ├── waveform.js      # [Piloto]   Motor de cronogramas (Flip-Flop D con reset asíncrono)
│           ├── kmap.js          # [Fase 3]   Mapa de Karnaugh interactivo (3 y 4 variables)
│           ├── truth-table.js   # [Fase 3]   Evaluador de tablas de verdad y expresiones Verilog
│           └── logic-diagram.js # [Fase 3]   Diagramas lógicos interactivos (MUX, sumador, PLD)
└── .nojekyll                    # [Fase 2]   Publicación directa en GitHub Pages
```

---

## Tema Piloto (Primer Vertical Slice)

El desarrollo interactivo arrancará con el **tema piloto definido en [`docs/TEMARIO.md`](docs/TEMARIO.md)**:

- **Subtemas 4.4 / 4.5:** *Flip-Flop D con reset asíncrono en Verilog (`dff_async_rst`)*.
- **Por qué este piloto:** integra en una sola estación los tres pilares clave del curso —diagrama de bloques, cronograma disparado por flanco (`posedge clk` / `posedge rst`) y depuración de Verilog sintetizable (`<=` vs. `=`)— validando toda la arquitectura visual y de evaluación antes de replicarla en el resto del temario.

---

## Bibliografía Básica Sugerida

1. **Mano, M. Morris & Ciletti, Michael D.** *Diseño Digital* (5.ª ed. o superior). Pearson Educación. *(Fundamentos de álgebra de Boole, mapas de Karnaugh, circuitos combinacionales, latches, flip-flops y ejemplos en Verilog HDL).*
2. **Tocci, Ronald J., Widmer, Neal S. & Moss, Gregory L.** *Sistemas Digitales: Principios y Aplicaciones* (10.ª–12.ª ed.). Pearson Educación. *(Familias lógicas TTL/CMOS, escalas de integración, temporizador 555, PLD y fundamentos prácticos).*
3. **Brown, Stephen & Vranesic, Zvonko.** *Fundamentos de Lógica Digital con Diseño VHDL* / *Fundamentals of Digital Logic with Verilog Design* (3.ª ed.). McGraw-Hill. *(Teorema de expansión de Shannon, minimización, diseño modular combinacional y secuencial orientado a FPGA).*
4. **Pardo, Fernando & Boluda, José A.** *VHDL: Lenguaje para síntesis y modelado de circuitos* (3.ª ed.). Alfaomega / Ra-Ma. *(Referencia oficial del programa ESCOM-IPN para conceptos de síntesis, concurrencia y estilos de modelado en HDL).*
5. **Pedroni, Volnei A.** *Circuit Design and Simulation with VHDL* / *Digital Electronics and Design with VHDL*. MIT Press / Morgan Kaufmann. *(Metodología de descripción sintetizable, temporización y pruebas de circuitos combinacionales y elementos de memoria).*

---

## Próximos Pasos (Continuación del Frontend en Escritorio)

1. **Clonar el repositorio en escritorio:**
   ```bash
   git clone https://github.com/atestaprof/fdd-verilog-lab.git
   cd fdd-verilog-lab
   ```
2. **Crear el cascarón estático (`index.html`, `assets/css/`, `assets/js/storage.js`):** navegación por las 4 unidades y 9 prácticas, vista de glosario alimentada por `data/glosario.json` y barra de avance respaldada por `localStorage`.
3. **Construir el tema piloto (`temas/u4-dff-async-rst.html` + `assets/js/simulators/waveform.js`):** implementar las 3 pestañas **Aprende · Simula · Evalúa** para el Flip-Flop D con reset asíncrono y validar la experiencia de usuario.
4. **Publicar en GitHub Pages:** activar Pages desde la rama `main` (`Settings → Pages`) para probar el piloto en dispositivos reales con estudiantes de ESCOM.
5. **Escalar por unidades y prácticas:** incorporar progresivamente los simuladores interactivos de Mapa de Karnaugh (U. I), matriz PLD/LUT (U. II), bloques combinacionales y Expansión de Shannon (U. III) y temporizador 555 / Latches / Flip-Flops SR, JK, T y D (U. IV).
