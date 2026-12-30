# Temario Oficial y Mapa Pedagógico — Fundamentos de Diseño Digital (Verilog HDL)

- **Institución:** Escuela Superior de Cómputo (ESCOM) — Instituto Politécnico Nacional (IPN)
- **Programa académico:** Ingeniería en Sistemas Computacionales (Plan 2020, vigente desde enero de 2021)
- **Semestre:** III
- **Unidad de aprendizaje:** Fundamentos de Diseño Digital
- **Propósito oficial:** *Implementa sistemas lógicos combinacionales y de memoria a partir de su representación Booleana, los lenguajes de descripción de hardware y dispositivos reconfigurables.*
- **Modelo pedagógico del laboratorio:** Tríada interactiva **Aprende · Simula · Evalúa** (arquitectura estática inspirada en `https://estructuras.eafranco.com/`).

---

## Índice Rápido

- [Unidad I: Principios del diseño de sistemas digitales](#unidad-i-principios-del-diseño-de-sistemas-digitales)
- [Unidad II: Tecnología y lenguajes de programación de dispositivos reconfigurables](#unidad-ii-tecnología-y-lenguajes-de-programación-de-dispositivos-reconfigurables)
- [Unidad III: Lógica combinacional](#unidad-iii-lógica-combinacional)
- [Unidad IV: Elementos básicos de memoria digital](#unidad-iv-elementos-básicos-de-memoria-digital)
- [Especificación del Tema Piloto (Subtemas 4.4 / 4.5)](#especificación-del-tema-piloto-subtemas-44--45)
- [Prácticas Oficiales de Laboratorio (1 a 9)](#prácticas-oficiales-de-laboratorio-1-a-9)

---

## Unidad I: Principios del diseño de sistemas digitales

**Unidad de competencia:** Resuelve problemas de diseño de sistemas digitales combinatorios a partir del álgebra de Boole y las técnicas de minimización.

### 1.1 Estado del arte de Sistemas Digitales
- **Objetivo breve:** Distinguir el procesamiento analógico frente al digital, reconocer la evolución tecnológica de los sistemas digitales modernos y ubicar el papel de los HDL y dispositivos reconfigurables en la ingeniería actual.
- **Aprende:**
  - Señales analógicas vs. digitales, muestreo, cuantización y niveles lógicos binarios (`0` y `1`).
  - Sistemas numéricos y códigos binarios básicos (binario, octal, hexadecimal, BCD y código Gray).
  - Panorama actual: microcontroladores, ASIC, CPLD, FPGA, SoC y flujo de diseño digital moderno (especificación → descripción HDL → simulación → síntesis → implementación).
- **Simula:** **Diagrama lógico / comparador de señales interactivo** que muestre en paralelo una señal analógica continua y su versión digitalizada con control de resolución en bits y umbral lógico, además de un conversor instantáneo entre bases numéricas y código Gray.
- **Evalúa:** *Reto 1.1:* Dado un conjunto de 5 especificaciones de sistemas reales (p. ej., filtro de audio, controlador de semáforo, acelerador de visión artificial), clasificar cuáles requieren procesamiento digital reconfigurable y convertir un valor decimal dado a binario de 8 bits, hexadecimal y código Gray.

### 1.2 Álgebra de Boole
- **Objetivo breve:** Aplicar postulados, teoremas del álgebra booleana y formas canónicas para analizar, transformar y simplificar funciones lógicas combinatorias.
- **Aprende:**
  - Postulados de Huntington, dualidad, leyes fundamentales (conmutativa, asociativa, distributiva, identidad, absorción, idempotencia) y teoremas de De Morgan.
  - Compuertas lógicas básicas (`AND`, `OR`, `NOT`, `NAND`, `NOR`, `XOR`, `XNOR`) y completitud funcional con compuertas universales (`NAND`/`NOR`).
  - Formas canónicas: Suma de Productos (SOP / minitérminos $\sum m$) y Producto de Sumas (POS / maxitérminos $\prod M$).
- **Simula:** **Tabla de verdad y diagrama lógico interactivo** donde el estudiante ingresa o alterna una expresión booleana, inspecciona la tabla de verdad generada automáticamente, comprueba equivalencia paso a paso con leyes de De Morgan y observa el circuito con compuertas equivalentes.
- **Evalúa:** *Reto 1.2:* Simplificar algebraicamente la función $F(A,B,C) = \overline{A}B\overline{C} + \overline{A}BC + AB\overline{C} + ABC$ hasta su mínima expresión e identificar su equivalente en minitérminos $\sum m(\dots)$ y con compuertas `NAND` únicamente.

### 1.3 Método gráfico de Mapa de Karnaugh
- **Objetivo breve:** Minimizar funciones booleanas de 2 a 5 variables (incluyendo condiciones *don't care*) mediante agrupaciones sistemáticas en mapas de Karnaugh.
- **Aprende:**
  - Ordenamiento en código Gray y adyacencia lógica en mapas de 2, 3, 4 y 5 variables.
  - Reglas de agrupamiento en potencias de dos ($1, 2, 4, 8, 16$), implicantes, implicantes primos e implicantes primos esenciales.
  - Uso de condiciones no importa (`X` / *don't care*) y obtención de formas mínimas SOP y POS.
- **Simula:** **Mapa de Karnaugh interactivo (3 y 4 variables)** donde el usuario hace clic en celdas para alternar `0`, `1` y `X`, dibuja lazos válidos con validación visual de adyacencia toroidal y visualiza en tiempo real la ecuación minimizada y su expresión equivalente en Verilog (`assign`).
- **Evalúa:** *Reto 1.3:* Minimizar en mapa de Karnaugh de 4 variables la función $F(A,B,C,D) = \sum m(0,2,5,7,8,10,13,15) + d(1,6)$, señalando todos los implicantes primos esenciales y escribiendo la expresión SOP mínima.

### 1.4 Método tabular de Quine-McCluskey
- **Objetivo breve:** Aplicar el algoritmo tabular de Quine-McCluskey y la tabla de implicantes primos para minimizar sistemáticamente funciones de 4 o más variables susceptibles de automatización.
- **Aprende:**
  - Agrupación inicial de minitérminos y términos *don't care* por número de unos (índice o peso de Hamming).
  - Combinaciones iterativas por diferencia de un solo bit (notación con guion `-`) hasta obtener todos los implicantes primos.
  - Construcción de la tabla de cobertura de implicantes primos, identificación de esenciales, dominancia de filas/columnas y método de Petrick para casos cíclicos.
- **Simula:** **Tabla de verdad y trazador paso a paso de Quine-McCluskey** que recibe una lista de minitérminos (4 o 5 variables), construye interactivamente las columnas de emparejamiento, resalta los pares que difieren en 1 bit y permite marcar implicantes primos esenciales en la matriz de cobertura.
- **Evalúa:** *Reto 1.4:* Ejecutar las rondas de combinación del método de Quine-McCluskey para $F(A,B,C,D) = \sum m(0,1,2,5,6,7,8,9,10,14)$, enumerar los implicantes primos resultantes y seleccionar el conjunto mínimo de cobertura.

### 1.5 Circuitos digitales combinatorios: problemas
- **Objetivo breve:** Plantear y resolver problemas completos de diseño combinacional desde una especificación verbal hasta el circuito lógico optimizado y verificado.
- **Aprende:**
  - Metodología de diseño combinacional: identificación de entradas/salidas, tabla de verdad, detección de estados no válidos (*don't care*), minimización (Karnaugh o Quine-McCluskey) y trazado del diagrama lógico.
  - Análisis de circuitos combinacionales existentes: obtención de la ecuación booleana y tabla de verdad a partir de un esquemático.
  - Consideraciones prácticas: retardo de propagación, número de niveles lógicos y compartición de términos en circuitos multisalida.
- **Simula:** **Diagrama lógico + tabla de verdad interactiva** para un caso real (p. ej., detector de mayoría de 3 o 4 sensores, o sistema de alarma industrial con prioridades), donde el alumno activa interruptores de entrada y valida las salidas esperadas contra el diseño minimizado.
- **Evalúa:** *Reto 1.5:* Diseñar un detector de números primos de 4 bits ($0$ a $15$): construir su tabla de verdad, obtener la función minimizada y validar las 16 combinaciones de entrada en el verificador de tabla de verdad.

---

## Unidad II: Tecnología y lenguajes de programación de dispositivos reconfigurables

**Unidad de competencia:** Utiliza los dispositivos lógicos programables y lenguajes de descripción de hardware considerando las características tecnológicas de los circuitos integrados digitales.

### 2.1 Escala de Integración de los Circuitos Integrados (CI)
- **Objetivo breve:** Clasificar los circuitos integrados digitales según su densidad de integración y comprender el impacto de la escala en costo, área, potencia y complejidad de diseño.
- **Aprende:**
  - Evolución histórica de los circuitos integrados: SSI (*Small*), MSI (*Medium*), LSI (*Large*), VLSI (*Very Large*) y ULSI (*Ultra Large Scale Integration*).
  - Relación entre número de compuertas/transistores por encapsulado y bloques típicos (compuertas discretas 74xx → sumadores/MUX → memorias/microprocesadores → SoC/FPGA modernos).
  - Criterios de selección entre lógica fija (CI discretos) y dispositivos reconfigurables.
- **Simula:** **Diagrama lógico / comparador visual de integración** que permite contrastar un mismo sistema (p. ej., sumador + decodificador de 7 segmentos) armado con múltiples CI SSI/MSI frente a su integración en un único PLD/FPGA, mostrando conteo estimado de encapsulados, pines y conexiones.
- **Evalúa:** *Reto 2.1:* Clasificar 6 componentes digitales clásicos y modernos (p. ej., `74LS00`, `74HC151`, microprocesador de 8 bits, FPGA moderna) en su escala de integración correspondiente (SSI, MSI, LSI o VLSI/ULSI) y justificar cuándo conviene migrar de MSI a PLD.

### 2.2 Características de las Familias Lógicas
- **Objetivo breve:** Comparar las características eléctricas y dinámicas de las familias lógicas TTL y CMOS para garantizar compatibilidad eléctrica e integridad de señal en circuitos digitales.
- **Aprende:**
  - Familias bipolares (TTL estándar, LS, ALS, S) y MOS (CMOS, HC, HCT, LVCMOS): tensiones de operación ($V_{CC}/V_{DD}$), umbrales ($V_{OH}, V_{OL}, V_{IH}, V_{IL}$).
  - Parámetros eléctricos clave: margen de ruido ($NM_H$, $NM_L$), *fan-out* / *fan-in*, disipación de potencia estática y dinámica, tiempo de retardo de propagación ($t_{pLH}, t_{pHL}$) y producto potencia-retardo.
  - Salidas especiales: tótem-pole, colector/drenador abierto (*open-collector / open-drain*) y lógica de tercer estado (*tri-state* `Z`), además de interconexión TTL ↔ CMOS.
- **Simula:** **Cronograma / diagrama de márgenes de ruido interactivo** donde el estudiante selecciona dos familias lógicas (emisor y receptor), ajusta voltaje de ruido inducido y carga capacitiva, y observa si se respetan $V_{OH} > V_{IH}$, $V_{OL} < V_{IL}$ y el *fan-out* máximo.
- **Evalúa:** *Reto 2.2:* Dadas las hojas de datos resumidas de dos compuertas (`74LS04` y `74HC04`), calcular los márgenes de ruido $NM_H$ y $NM_L$, determinar el *fan-out* máximo y diagnosticar si pueden interconectarse directamente sin circuito de adaptación.

### 2.3 Dispositivos Lógicos Programables (PLD)
- **Objetivo breve:** Diferenciar las arquitecturas internas de los dispositivos lógicos programables (PROM, PAL, PLA, GAL, CPLD y FPGA) y seleccionar el dispositivo adecuado según los requisitos del diseño.
- **Aprende:**
  - Arquitectura de arreglos programables `AND` y `OR`: PROM (AND fijo, OR programable), PAL (AND programable, OR fijo), PLA (ambos programables) y GAL (macroceldas OLMC reprogramables).
  - Transición hacia dispositivos de mayor densidad: CPLD (bloques de suma de productos + matriz de interconexión) y FPGA (bloques lógicos configurables CLB/LUT, flip-flops dedicados, *routing* programable, BRAM y DSP).
  - Tecnologías de configuración (fusible/antifusible, EEPROM/Flash, SRAM) y concepto de volatilidad en FPGA.
- **Simula:** **Diagrama lógico interactivo de matriz programable PAL/PLA y LUT** donde el usuario activa o desactiva fusibles virtuales en el plano `AND`/`OR` (o llena las entradas de una LUT de 4 entradas) para sintetizar en vivo una función booleana dada.
- **Evalúa:** *Reto 2.3:* Configurar las conexiones de una matriz PLA de 3 entradas y 2 salidas (o una LUT de 4 entradas) para implementar simultáneamente $F_1 = \sum m(1,2,4,7)$ y $F_2 = \sum m(3,5,6,7)$, eligiendo el tipo de PLD más adecuado entre PAL, CPLD y FPGA para un diseño secuencial complejo.

### 2.4 Lenguajes de Descripción de Hardware (HDL)
- **Objetivo breve:** Comprender los fundamentos de los Lenguajes de Descripción de Hardware, con énfasis en Verilog HDL (IEEE 1364 / sintetizable), diferenciando el diseño de hardware concurrente de la programación secuencial tradicional en software.
- **Aprende:**
  - Qué es un HDL (Verilog y VHDL), niveles de abstracción (arquitectónico/conductual, RTL, compuertas, transistores) y diferencia entre código **sintetizable** y código solo para **simulación** (*testbenches*).
  - Sistema de lógica de 4 valores en Verilog (`0`, `1`, `x`, `z`), literales con ancho y base (`4'b1010`, `8'hFF`), vectores/buses y operadores lógicos, bit a bit y de reducción.
- **Simula:** **Tabla de verdad y evaluador interactivo de expresiones Verilog** que compara operadores lógicos (`&&`, `||`, `!`) frente a operadores bit a bit (`&`, `|`, `~`) y de reducción (`&a`, `^a`) sobre vectores de 4 bits con valores `0`, `1`, `x`, `z`.
- **Evalúa:** *Reto 2.4:* Evaluar el resultado exacto en binario de 5 expresiones Verilog que combinan concatenación (`{}`), operadores bit a bit y valores desconocidos `x`, identificando qué construcciones son sintetizables en hardware.

#### 2.4.1 Estructura de un programa en HDL
- **Objetivo breve:** Escribir correctamente la interfaz y el cuerpo de un módulo en Verilog HDL, declarando puertos, parámetros, señales internas y jerarquía de instanciación.
- **Aprende:**
  - Anatomía de un `module ... endmodule` (estilo ANSI Verilog-2001): lista de puertos (`input`, `output`, `inout`), parámetros (`parameter`, `localparam`) y declaración de tipos `wire` vs. `reg`.
  - Instanciación jerárquica de submódulos por nombre (`.puerto(senal)`) vs. por posición y buenas prácticas de nombrado.
  - Estructura básica de un banco de pruebas (*testbench*): generación de estímulos y verificación de salidas.
- **Simula:** **Diagrama lógico de caja negra + constructor interactivo de encabezados `module`** donde al agregar puertos de entrada/salida y anchos de bus (`[3:0]`), el diagrama de bloques se actualiza dinámicamente junto con la plantilla de instanciación por nombre.
- **Evalúa:** *Reto 2.4.1:* Corregir 4 errores sintácticos y semánticos en una declaración de módulo Verilog (ancho de vector invertido, puerto `output` asignado en `always` sin `reg`, instanciación mal conectada y falta de `endmodule`).

#### 2.4.2 Estilos de programación
- **Objetivo breve:** Describir un mismo circuito digital usando los tres estilos principales de modelado en Verilog HDL: estructural, flujo de datos (*dataflow*) y conductual (*behavioral*).
- **Aprende:**
  - **Estilo estructural:** interconexión explícita de primitivas (`and`, `or`, `not`) o submódulos jerárquicos.
  - **Estilo flujo de datos (*dataflow*):** asignaciones continuas `assign` con ecuaciones booleanas y operador condicional ternario (`?:`).
  - **Estilo conductual (*behavioral*):** descripción algorítmica del comportamiento dentro de bloques `always` mediante `if-else` y `case`.
- **Simula:** **Diagrama lógico + vista comparativa en 3 columnas (Estructural / Dataflow / Conductual)** de un mismo circuito (p. ej., un multiplexor 2:1 o medio sumador), resaltando cómo los tres estilos producen exactamente la misma tabla de verdad y un esquemático equivalente tras la síntesis.
- **Evalúa:** *Reto 2.4.2:* Dado un módulo escrito en estilo estructural (con primitivas `xor` y `and`), reescribirlo en estilo flujo de datos (`assign`) y en estilo conductual (`always @(*)`), verificando que la tabla de verdad coincida en todas las combinaciones.

#### 2.4.3 Sentencias concurrentes y secuenciales
- **Objetivo breve:** Distinguir la ejecución concurrente del hardware real de la evaluación secuencial dentro de bloques procedimentales, evitando errores clásicos de simulación y síntesis (como *latches* no deseados o condiciones de carrera).
- **Aprende:**
  - **Sentencias concurrentes** (fuera de bloques procedimentales): `assign`, instanciación de módulos y bloques `always` en paralelo; el orden textual no altera el hardware sintetizado.
  - **Sentencias secuenciales** (dentro de `always` / `initial`): `if-else`, `case`, `for` desenrollable, evaluación ordenada de arriba hacia abajo.
  - Asignación **bloqueante (`=`)** para lógica combinacional (`always @(*)`) vs. asignación **no bloqueante (`<=`)** para lógica secuencial sincronizada por flanco (`always @(posedge clk)`), y prevención de *latches* inferidos.
- **Simula:** **Cronograma / waveform comparativo interactivo** que ejecuta lado a lado dos bloques `always @(posedge clk)` (uno con `=` y otro con `<=` en un registro de corrimiento de 2 etapas) para evidenciar en el tiempo la diferencia entre copia inmediata y transferencia simultánea en el flanco de reloj.
- **Evalúa:** *Reto 2.4.3:* Analizar un fragmento de Verilog con un `if` incompleto dentro de `always @(*)` y una asignación bloqueante dentro de un `always @(posedge clk)`, identificar ambos errores (latch inferido y condición de carrera) y proponer la versión corregida.

---

## Unidad III: Lógica combinacional

**Unidad de competencia:** Desarrolla circuitos de lógica combinacional a partir de su representación booleana y su descripción en dispositivos lógicos programables.

### 3.1 Circuito sumador/restador y su descripción en HDL
- **Objetivo breve:** Diseñar y describir en Verilog HDL circuitos aritméticos básicos (medio sumador, sumador completo y sumador/restador de $n$ bits en complemento a 2 con detección de desbordamiento).
- **Aprende:**
  - Medio sumador (*Half Adder*) y sumador completo (*Full Adder*): tabla de verdad, ecuaciones de suma ($S = A \oplus B \oplus C_{in}$) y acarreo ($C_{out} = AB + C_{in}(A \oplus B)$).
  - Sumador de acarreo en cascada (*Ripple-Carry Adder*) de 4 bits y conversión a sumador/restador mediante compuertas `XOR` controladas por `sub` y complemento a 2.
  - Detección de acarreo final (`cout`) y desbordamiento con signo (*overflow* `ovf`), más descripción en Verilog estructural (instanciando *full adders*) y por flujo de datos (`assign {cout, s} = a + b_xor + sub;`).
- **Simula:** **Diagrama lógico + tabla de verdad interactiva** de un sumador/restador de 4 bits donde el usuario selecciona operandos `A`, `B` y el bit de modo `M` (`0 = suma`, `1 = resta`), observando la propagación de cada acarreo intermedio $C_1, C_2, C_3, C_4$ y las banderas `cout` y `overflow`.
- **Evalúa:** *Reto 3.1:* Completar la descripción Verilog de un sumador/restador de 4 bits con bandera de *overflow* en complemento a 2 y predecir el resultado binario, `cout` y `ovf` para `A = 4'b0111`, `B = 4'b0010` en modo suma (`M = 0`) y en modo resta (`M = 1`).

### 3.2 Circuito convertidor de código y su descripción en HDL
- **Objetivo breve:** Diseñar e implementar en Verilog HDL convertidores entre códigos digitales estándar (Binario ↔ Gray, BCD ↔ Exceso-3 y BCD a display de 7 segmentos).
- **Aprende:**
  - Propiedades y aplicaciones de los códigos ponderados (BCD 8421) y no ponderados (Gray, Exceso-3), además de códigos de visualización (7 segmentos ánodo/cátodo común).
  - Diseño combinacional mediante tabla de verdad con estados *don't care* (entradas `1010` a `1111` en BCD) y minimización por Karnaugh.
  - Descripción en Verilog usando operador `^` para Binario ↔ Gray (`assign g = b ^ (b >> 1);`) y sentencia `case` con `default` para tablas de conversión (BCD a 7 segmentos).
- **Simula:** **Tabla de verdad interactiva + display virtual de 7 segmentos** que vincula un selector binario de 4 bits con su representación simultánea en Gray, Exceso-3 y los segmentos `a–g` encendidos en vivo, junto con el bloque `case` equivalente en Verilog.
- **Evalúa:** *Reto 3.2:* Escribir la tabla `case` en Verilog para un convertidor BCD a 7 segmentos (cátodo común) que muestre los dígitos `0–9` y apague todos los segmentos (`7'b0000000`) en el caso `default`, además de convertir `4'b1011` de binario a código Gray.

### 3.3 Circuito comparador de magnitud y su descripción en HDL
- **Objetivo breve:** Construir y describir en Verilog HDL comparadores de magnitud de 1 y $n$ bits (en cascada y por operadores relacionales) generando las salidas mayor (`>`), igual (`=`) y menor (`<`).
- **Aprende:**
  - Comparador de 1 bit: ecuaciones booleanas para $G = A\overline{B}$, $E = \overline{A \oplus B}$ (`XNOR`) y $L = \overline{A}B$.
  - Expansión a 2 y 4 bits mediante comparación jerárquica del MSB al LSB y entradas de cascada (estilo CI `74LS85`).
  - Descripción en Verilog con operadores relacionales (`>`, `==`, `<`) y diferencia entre comparación sin signo y con signo (`signed`).
- **Simula:** **Diagrama lógico + tabla de verdad interactiva** de un comparador de 4 bits donde se modifican `A[3:0]` y `B[3:0]` bit a bit y se ilumina el primer bit más significativo donde difieren, activando las salidas `A_gt_B`, `A_eq_B` o `A_lt_B`.
- **Evalúa:** *Reto 3.3:* Implementar en Verilog un comparador de magnitud de 4 bits con señal de habilitación `en` (cuando `en == 0`, todas las salidas son `0`) y verificar los 3 casos límite (`A > B`, `A == B`, `A < B`) sin inferir *latches*.

### 3.4 Circuitos multiplexor y demultiplexor
- **Objetivo breve:** Comprender el funcionamiento, diseño modular y aplicaciones de multiplexores (MUX) y demultiplexores (DEMUX) en el enrutamiento de datos y la síntesis de funciones lógicas.
- **Aprende:**
  - Estructura lógica de un MUX $2^n:1$ (entradas de datos, líneas de selección y salida única) y de un DEMUX $1:2^n$ (entrada única distribuida a una de $2^n$ salidas según selector).
  - Construcción jerárquica de MUX grandes a partir de MUX más pequeños (p. ej., MUX 8:1 con dos MUX 4:1 y un MUX 2:1) y uso de línea de habilitación (`en`).
- **Simula:** **Diagrama lógico interactivo de ruteo de señales (MUX 4:1 ↔ DEMUX 1:4)** donde el usuario cambia las entradas de datos `D0..D3` y el selector `S[1:0]` para visualizar el camino activo de la señal desde el transmisor hasta la salida seleccionada.
- **Evalúa:** *Reto 3.4:* Diseñar la conexión jerárquica de un MUX 8:1 utilizando únicamente MUX 4:1 y un MUX 2:1, indicando qué bits del selector `S[2:0]` controlan cada etapa.

#### 3.4.1 Teorema de Expansión de Shannon
- **Objetivo breve:** Aplicar el Teorema de Expansión de Shannon para descomponer funciones booleanas respecto a una o más variables y sintetizarlas directamente con multiplexores.
- **Aprende:**
  - Enunciado del teorema: $F(x_1, x_2, \dots, x_n) = \overline{x_1}\cdot F(0, x_2, \dots, x_n) + x_1\cdot F(1, x_2, \dots, x_n)$ y concepto de cofactores $F_{x=0}$ y $F_{x=1}$.
  - Expansión iterativa respecto a $k$ variables de selección para implementar una función de $n$ variables con un MUX $2^k:1$ (incluyendo el caso $k = n - 1$, donde las entradas del MUX toman valores `0`, `1`, $x_n$ o $\overline{x_n}$).
  - Relación del teorema de Shannon con las tablas de búsqueda (LUT) dentro de una FPGA.
- **Simula:** **Tabla de verdad + asistente interactivo de Expansión de Shannon** donde el estudiante elige qué variables conectar al selector de un MUX 4:1 para una función de 3 variables, calcula automáticamente cada cofactor (`0`, `1`, `C` o `~C`) y verifica la tabla de verdad resultante.
- **Evalúa:** *Reto 3.4.1:* Implementar $F(A,B,C) = \sum m(1,2,4,7)$ utilizando un único MUX 4:1 con `A` y `B` como líneas de selección, determinando el valor exacto (`0`, `1`, `C` o $\overline{C}$) para cada entrada `I0..I3`.

#### 3.4.2 Descripción en HDL
- **Objetivo breve:** Codificar multiplexores y demultiplexores parametrizables en Verilog HDL utilizando asignaciones continuas, indexación de vectores y sentencias `case` libres de *latches*.
- **Aprende:**
  - MUX en Verilog: operador ternario anidado (`assign y = s ? d1 : d0;`), indexación directa (`assign y = d[sel];`) y bloque `always @(*)` con `case (sel)`.
  - DEMUX en Verilog: asignación por defecto previa (`y = 4'b0000;`) antes de `case (sel)` o desplazamiento (`assign y = en ? (4'b0001 << sel) : 4'b0000;`).
  - Parametrización del ancho de bus con `parameter WIDTH = 4`.
- **Simula:** **Tabla de verdad + cronograma interactivo de MUX/DEMUX en Verilog** que permite alternar entre implementación con `assign` y `case`, probar estímulos sobre `sel` y `d`, y detectar visualmente si una rama faltante en `case` generaría un *latch* no deseado.
- **Evalúa:** *Reto 3.4.2:* Escribir un módulo Verilog parametrizable `mux4xN` (ancho por defecto `N = 4`) usando `always @(*)` y `case`, garantizando que no se infiera ningún *latch* e incluyendo una señal de habilitación `en` activa en alto.

### 3.5 Circuitos codificador y decodificador y su descripción en HDL
- **Objetivo breve:** Diseñar y describir en Verilog HDL decodificadores binarios $n:2^n$, codificadores binarios y codificadores con prioridad, aplicándolos a la síntesis de funciones combinacionales y selección de periféricos.
- **Aprende:**
  - Decodificador $n:2^n$ (activo en alto y activo en bajo, con entrada de habilitación `en`) e implementación de funciones booleanas mediante un decodificador + compuerta `OR`/`NOR` externa.
  - Codificador binario $2^n:n$ y su limitación ante múltiples entradas activas simultáneas; solución mediante **codificador con prioridad** (salida de código + bandera `valid`).
  - Descripción en Verilog con `case`, `casex`/`casez` (con precaución en síntesis) e `if / else if` escalonado para prioridad explícita.
- **Simula:** **Tabla de verdad + diagrama lógico interactivo** de un decodificador 3:8 con habilitación y un codificador con prioridad 4:2, donde el alumno activa simultáneamente varias entradas y verifica cuál entrada domina y el estado de la bandera `valid`.
- **Evalúa:** *Reto 3.5:* Diseñar en Verilog un codificador con prioridad 4:2 (donde `in[3]` tiene la mayor prioridad) con salida `code[1:0]` y bandera `valid`, y determinar qué salidas activas produce un decodificador 3:8 usado para sintetizar $F(A,B,C) = \sum m(0,3,5,6)$.

---

## Unidad IV: Elementos básicos de memoria digital

**Unidad de competencia:** Implementa circuitos digitales con elementos básicos de memoria a partir de su funcionamiento temporal, tablas características y descripción en lenguajes de descripción de hardware.

### 4.1 Multivibradores en configuración monoestable, biestable y astable
- **Objetivo breve:** Diferenciar los tres tipos de circuitos multivibradores según el número de estados estables y comprender su rol en la generación de pulsos, almacenamiento de 1 bit y señales de reloj.
- **Aprende:**
  - **Biestable:** dos estados estables (`0` y `1`); conserva su estado indefinidamente hasta recibir una señal de disparo (base de *latches* y *flip-flops*).
  - **Monoestable (*one-shot*):** un estado estable y uno cuasiestable; ante un pulso de disparo genera un pulso de salida de duración fija $T$ determinada por una red $RC$ (antirrebotes, retardos).
  - **Astable (oscilador libre):** cero estados estables; alterna continuamente entre alto y bajo generando una señal cuadrada periódica con periodo $T$, frecuencia $f = 1/T$ y ciclo de trabajo (*duty cycle*).
- **Simula:** **Cronograma / waveform interactivo** con selector de modo (**Monoestable / Biestable / Astable**) donde el usuario envía pulsos de disparo manuales o ajusta la constante de tiempo y observa en tiempo real la evolución de la forma de onda de salida.
- **Evalúa:** *Reto 4.1:* A partir de tres cronogramas de entrada/salida, identificar cuál corresponde a un multivibrador monoestable, cuál a un biestable y cuál a un astable, calculando la frecuencia y el ciclo de trabajo del caso astable.

### 4.2 Configuraciones Monoestable y Astable del Temporizador 555
- **Objetivo breve:** Analizar la arquitectura interna del circuito integrado 555 y calcular los componentes $R$ y $C$ para diseñar temporizadores monoestables y osciladores astables de reloj.
- **Aprende:**
  - Bloques internos del temporizador `NE555`: divisor resistivo ($1/3\,V_{CC}$ y $2/3\,V_{CC}$), dos comparadores analógicos, flip-flop SR interno, transistor de descarga (pin 7) y etapa de salida (pin 3).
  - **Modo Monoestable:** disparo por flanco de bajada por debajo de $1/3\,V_{CC}$ y ancho de pulso $t_w = 1.1 \cdot R \cdot C$.
  - **Modo Astable:** carga a través de $R_A + R_B$ y descarga por $R_B$; tiempos $t_H = 0.693(R_A + R_B)C$, $t_L = 0.693\,R_B C$, frecuencia $f = \frac{1.44}{(R_A + 2R_B)C}$ y ciclo de trabajo $D = \frac{R_A + R_B}{R_A + 2R_B}$.
- **Simula:** **Cronograma / calculadora interactiva del 555** con controles deslizantes para $R_A$, $R_B$ y $C$ que grafica simultáneamente el voltaje del capacitor $V_C(t)$ oscilando entre $\frac{1}{3}V_{CC}$ y $\frac{2}{3}V_{CC}$ y la onda cuadrada de salida $V_{out}(t)$, mostrando $f$, $T$ y ciclo de trabajo en vivo.
- **Evalúa:** *Reto 4.2:* Calcular valores comerciales de $R_A$, $R_B$ y $C$ para un 555 en modo astable que genere una señal de reloj de $1\text{ Hz}$ (útil para pruebas visuales en laboratorio con LEDs) con ciclo de trabajo cercano al $60\%$, y determinar el pulso $t_w$ de un monoestable con $R = 100\text{ k}\Omega$ y $C = 10\,\mu\text{F}$.

### 4.3 Elementos de memoria tipo Latch SR, JK, T y D
- **Objetivo breve:** Analizar el comportamiento sensible por nivel de los *latches* SR, JK, T y D, distinguiendo sus estados de retención, establecimiento, borrado y condiciones prohibidas o de oscilación.
- **Aprende:**
  - *Latch* SR básico con compuertas `NOR` (activo en alto) y `NAND` (activo en bajo), más versión controlada por habilitación (`EN`): tabla característica y estado prohibido ($S=R=1$).
  - *Latch* D transparente: eliminación del estado prohibido; mientras `EN = 1`, `Q` sigue a `D` (*transparencia*), y cuando `EN = 0`, retiene el último valor.
  - Comportamiento de *latches* JK y T habilitados por nivel y el problema de carrera (*race-around condition*) cuando el pulso de habilitación es más largo que el retardo de propagación.
- **Simula:** **Cronograma + tabla característica interactiva de Latches (SR, D, JK, T)** donde el usuario dibuja o alterna las señales `EN` y de control en el tiempo y observa la ventana de transparencia del *latch* D y el estado prohibido del *latch* SR.
- **Evalúa:** *Reto 4.3:* Completar el cronograma de salida `Q` de un *latch* D habilitado en alto frente a una entrada `D` que cambia dos veces mientras `EN = 1`, explicando por qué ocurre la transparencia y en qué se diferencia de un dispositivo disparado por flanco.

### 4.4 Elementos de memoria tipo Flip-Flop SR, JK, T y D — ★ TEMA PILOTO
> **★ TEMA PILOTO (junto con 4.5):** *"Flip-Flop D con reset asíncrono en Verilog"*. Ver la [Especificación del Tema Piloto](#especificación-del-tema-piloto-subtemas-44--45) al final de esta unidad.

- **Objetivo breve:** Comprender el disparo por flanco (*edge-triggered*) en los Flip-Flops SR, JK, T y D, sus tablas características y de excitación, entradas asíncronas (`preset`/`clear`) y restricciones temporales (*setup* y *hold*).
- **Aprende:**
  - Diferencia esencial entre *latch* (sensible por nivel) y *flip-flop* (disparado por flanco ascendente `posedge` o descendente `negedge`, estructura maestro-esclavo / detector de flanco).
  - Tablas características, ecuaciones de estado siguiente $Q(t+1)$ y tablas de excitación de los cuatro tipos:
    - **SR:** $Q^+ = S + \overline{R}Q$ (con $SR = 0$).
    - **JK:** $Q^+ = J\overline{Q} + \overline{K}Q$ (con $J=K=1$ en modo *toggle*).
    - **T:** $Q^+ = T \oplus Q$.
    - **D:** $Q^+ = D$.
  - Entradas asíncronas prioritarias (`reset`/`clear` y `set`/`preset`), tiempos de establecimiento ($t_{su}$), retención ($t_h$) y retardo reloj-a-salida ($t_{cq}$).
- **Simula:** **Cronograma / waveform interactivo disparado por flanco** que permite alternar entre Flip-Flop SR, JK, T y D (con el **Flip-Flop D con reset asíncrono** como vista piloto predeterminada), editar las entradas `D`, `clk` y `rst_n`/`rst` por ciclos de reloj y comparar la salida `Q` contra un *latch* D equivalente.
- **Evalúa:** *Reto 4.4 (Piloto):* Dado un cronograma de 8 ciclos con pulsos de `clk`, cambios en `D` (antes y después de cada flanco ascendente) y un pulso de `rst` asíncrono ocurrido a mitad de un ciclo, predecir el valor exacto de `Q` en cada instante y justificar qué ocurre si `rst` se activa sin esperar al reloj.

### 4.5 Descripción con HDL de Elementos de Memoria — ★ TEMA PILOTO
> **★ TEMA PILOTO (junto con 4.4):** *"Flip-Flop D con reset asíncrono en Verilog"*. Ver la [Especificación del Tema Piloto](#especificación-del-tema-piloto-subtemas-44--45) a continuación.

- **Objetivo breve:** Describir en Verilog HDL sintetizable *latches* y Flip-Flops (SR, JK, T y D) con reset síncrono y asíncrono, habilitación de reloj (`en`) y asignaciones no bloqueantes (`<=`).
- **Aprende:**
  - Plantillas sintetizables de Flip-Flop D en Verilog con reset asíncrono (`always @(posedge clk or posedge rst)`) vs. reset síncrono (`always @(posedge clk)`), y adición de `enable` (`if (en) q <= d;`).
  - Descripción conductual de Flip-Flops T y JK mediante `always @(posedge clk ...)` y uso obligatorio de asignación no bloqueante (`<=`) para lógica secuencial.
  - Diferencia en listas de sensibilidad y estructura de código entre un *latch* intencional y un *flip-flop*, además de cómo escribir un *testbench* que verifique el flanco de reloj y el reset asíncrono.
- **Simula:** **Editor / simulador interactivo de cronogramas Verilog (Estación Piloto)** donde el estudiante modifica la lista de sensibilidad (`posedge clk or posedge rst` vs. `posedge clk`), el nivel activo del reset (`rst` vs. `rst_n`) y los estímulos de `D`/`rst`, y observa al instante la forma de onda resultante de `q` y `q_n`.
- **Evalúa:** *Reto 4.5 (Piloto):* Completar y depurar un módulo Verilog `dff_async_rst` con puerto de habilitación `en` y reset asíncrono activo en alto, verificando 3 condiciones clave: (1) lista de sensibilidad correcta, (2) prioridad del reset sobre `en`/`d`, y (3) uso de asignación no bloqueante `<=`.

---

## Especificación del Tema Piloto (Subtemas 4.4 / 4.5)

> **★ TEMA PILOTO OFICIAL DEL LABORATORIO:** **Flip-Flop D con reset asíncrono en Verilog** (cubre la transición conceptual y de código entre los subtemas **4.4** y **4.5**).

Este módulo servirá como **vertical slice** (referencia completa de diseño UX/UI y motor de simulación estática en JavaScript) antes de escalar el frontend a los 18 subtemas restantes.

### 1. Módulo Verilog de referencia (Estación Aprende)
```verilog
module dff_async_rst (
    input  wire clk,
    input  wire rst,   // Reset asíncrono activo en alto
    input  wire d,
    output reg  q
);
    always @(posedge clk or posedge rst) begin
        if (rst)
            q <= 1'b0;
        else
            q <= d;
    end
endmodule
```

### 2. Especificación de la Estación Simula (Piloto)
- **Controles interactivos:** conmutadores para `d` (`0`/`1`), `rst` (`0`/`1`), botón de pulso de reloj (`Step posedge clk`) o reloj automático, y selector opcional de modo **Reset Asíncrono vs. Reset Síncrono** para contraste inmediato.
- **Visualización:**
  1. Diagrama de bloque del Flip-Flop D iluminando `clk`, `rst`, `d`, `q` y `q_n`.
  2. Cronograma (waveform) sincronizado en el tiempo con marcadores verticales en cada `posedge clk` y resaltado inmediato cuando `rst` limpia `q` fuera de flanco.
  3. Resaltado de la línea activa del código Verilog (`if (rst) q <= 1'b0;` vs. `else q <= d;`).

### 3. Especificación de la Estación Evalúa (Piloto)
- **Reto interactivo de 2 partes** (guardando avance en `localStorage`):
  1. **Cronograma predictivo:** completar el valor de `q` en 6 puntos de prueba (incluyendo un `rst = 1` entre flancos de reloj y un cambio de `d` justo después de `posedge clk`).
  2. **Depuración Verilog:** corregir un código defectuoso al que le falta `or posedge rst` en la lista de sensibilidad o que usa `=` en lugar de `<=`.

---

## Prácticas Oficiales de Laboratorio (1 a 9)

De acuerdo con el programa oficial de **Fundamentos de Diseño Digital (ESCOM-IPN)**, el curso contempla **9 prácticas de laboratorio** (27 horas prácticas totales). Cada práctica se enlazará directamente con las estaciones **Simula** y **Evalúa** correspondientes:

| No. | Nombre oficial de la práctica | Unidades temáticas | Estación interactiva asociada en el laboratorio |
| :-: | :--- | :---: | :--- |
| **1** | Método de minimización de Quine-McCluskey | U. I | Trazador tabular paso a paso y matriz de implicantes primos (Tema 1.4). |
| **2** | Compuertas Lógicas básicas en PLD | U. I, II | Tabla de verdad, matriz PLD/LUT y flujo básico de módulo Verilog (Temas 1.2, 2.3, 2.4). |
| **3** | Circuito sumador/restador en PLD | U. II, III | Simulador de sumador/restador de 4 bits en complemento a 2 con banderas `cout`/`ovf` (Tema 3.1). |
| **4** | Circuito convertidor de código en PLD | U. II, III | Convertidor interactivo Binario ↔ Gray y BCD a display virtual de 7 segmentos (Tema 3.2). |
| **5** | Circuito comparador de magnitud en PLD | U. II, III | Comparador interactivo de 4 bits con indicación del MSB decisivo y salida `>`, `=`, `<` (Tema 3.3). |
| **6** | Circuito multiplexor en PLD | U. II, III | Simulador de ruteo MUX/DEMUX y asistente de Expansión de Shannon en Verilog (Tema 3.4). |
| **7** | Circuito decodificador en PLD | U. II, III | Decodificador 3:8 con habilitación y síntesis de funciones con `OR` + codificador de prioridad (Tema 3.5). |
| **8** | Aplicaciones con circuitos lógicos combinacionales en PLD | U. II, III | Reto integrador combinacional que combina bloques de Unidad III (p. ej., ALU básica o display multiplexado). |
| **9** | Elementos de memoria tipo Flip-Flop SR, JK, T y D en PLD | U. II, IV | **★ Estación piloto ampliada:** cronogramas y descripción Verilog de Flip-Flops SR, JK, T y D con reset asíncrono (Temas 4.4, 4.5). |
