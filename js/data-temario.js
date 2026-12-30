/**
 * Datos estructurados del programa oficial (ESCOM-IPN, Plan 2020)
 * Sincronizados con docs/TEMARIO.md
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
        titulo: 'Escala de Integración de los Circuitos Integrados (CI)',
        simulador: 'Comparador visual SSI / MSI / LSI / VLSI / FPGA',
        disponible: false,
      },
      {
        codigo: '2.2',
        titulo: 'Características de las Familias Lógicas',
        simulador: 'Márgenes de ruido TTL/CMOS y compatibilidad eléctrica',
        disponible: false,
      },
      {
        codigo: '2.3',
        titulo: 'Dispositivos Lógicos Programables (PLD)',
        simulador: 'Matriz programable PAL/PLA y LUT interactiva',
        disponible: false,
      },
      {
        codigo: '2.4',
        titulo: 'Lenguajes de Descripción de Hardware (HDL)',
        simulador: 'Evaluador de lógica de 4 valores (0, 1, x, z) y operadores Verilog',
        disponible: false,
      },
      {
        codigo: '2.4.1',
        titulo: 'Estructura de un programa en HDL',
        simulador: 'Constructor interactivo de módulos e instanciaciones ANSI',
        disponible: false,
      },
      {
        codigo: '2.4.2',
        titulo: 'Estilos de programación (estructural, dataflow, conductual)',
        simulador: 'Vista comparativa en 3 columnas del mismo circuito',
        disponible: false,
      },
      {
        codigo: '2.4.3',
        titulo: 'Sentencias concurrentes y secuenciales',
        simulador: 'Cronograma comparativo entre asignación = y <=',
        disponible: false,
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
        titulo: 'Circuito sumador/restador y su descripción en HDL',
        simulador: 'Sumador/restador de 4 bits en complemento a 2 (cout y ovf)',
        disponible: false,
      },
      {
        codigo: '3.2',
        titulo: 'Circuito convertidor de código y su descripción en HDL',
        simulador: 'Binario ↔ Gray y BCD a display virtual de 7 segmentos',
        disponible: false,
      },
      {
        codigo: '3.3',
        titulo: 'Circuito comparador de magnitud y su descripción en HDL',
        simulador: 'Comparador de 4 bits con detección de MSB decisivo',
        disponible: false,
      },
      {
        codigo: '3.4',
        titulo: 'Circuitos multiplexor y demultiplexor (Shannon y HDL)',
        simulador: 'Ruteo MUX/DEMUX y asistente de Expansión de Shannon',
        disponible: false,
      },
      {
        codigo: '3.5',
        titulo: 'Circuitos codificador y decodificador y su descripción en HDL',
        simulador: 'Decodificador 3:8 y codificador con prioridad 4:2',
        disponible: false,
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
        titulo: 'Multivibradores monoestable, biestable y astable',
        simulador: 'Cronograma interactivo por modo de operación',
        disponible: false,
      },
      {
        codigo: '4.2',
        titulo: 'Configuraciones Monoestable y Astable del Temporizador 555',
        simulador: 'Calculadora y gráfica de voltaje Vc(t) / Vout(t)',
        disponible: false,
      },
      {
        codigo: '4.3',
        titulo: 'Elementos de memoria tipo Latch SR, JK, T y D',
        simulador: 'Ventana de transparencia y estado prohibido',
        disponible: false,
      },
      {
        codigo: '4.4 / 4.5',
        titulo: 'Flip-Flop D con reset asíncrono en Verilog',
        simulador: 'Estación interactiva con controles, tabla de estado y waveform en vivo',
        disponible: true,
        isPilot: true,
        route: '#tema/4-4-dff',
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
    estacion: 'Tabla de verdad, matriz PLD/LUT y flujo básico de módulo Verilog (Temas 1.2, 2.3, 2.4).',
    disponible: false,
  },
  {
    numero: 3,
    titulo: 'Circuito sumador/restador en PLD',
    unidades: 'U. II, III',
    estacion: 'Simulador de sumador/restador de 4 bits en complemento a 2 con banderas cout y ovf (Tema 3.1).',
    disponible: false,
  },
  {
    numero: 4,
    titulo: 'Circuito convertidor de código en PLD',
    unidades: 'U. II, III',
    estacion: 'Convertidor interactivo Binario ↔ Gray y BCD a display virtual de 7 segmentos (Tema 3.2).',
    disponible: false,
  },
  {
    numero: 5,
    titulo: 'Circuito comparador de magnitud en PLD',
    unidades: 'U. II, III',
    estacion: 'Comparador interactivo de 4 bits con indicación del MSB decisivo y salidas >, =, < (Tema 3.3).',
    disponible: false,
  },
  {
    numero: 6,
    titulo: 'Circuito multiplexor en PLD',
    unidades: 'U. II, III',
    estacion: 'Simulador de ruteo MUX/DEMUX y asistente de Expansión de Shannon en Verilog (Tema 3.4).',
    disponible: false,
  },
  {
    numero: 7,
    titulo: 'Circuito decodificador en PLD',
    unidades: 'U. II, III',
    estacion: 'Decodificador 3:8 con habilitación y síntesis de funciones con OR + codificador de prioridad (Tema 3.5).',
    disponible: false,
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
    estacion: 'Estación piloto: Flip-Flop D con reset asíncrono en Verilog, cronograma y verificación (Temas 4.4 / 4.5).',
    disponible: true,
    isPilot: true,
    route: '#tema/4-4-dff',
  },
];

export const VERILOG_PILOT = {
  moduleFilename: 'dff_async_rst.v',
  moduleCode: `module dff_async_rst (
    input  wire clk,
    input  wire rst,   // Reset asincrono activo en alto
    input  wire d,
    output reg  q
);
    always @(posedge clk or posedge rst) begin
        if (rst)
            q <= 1'b0;
        else
            q <= d;
    end
endmodule`,
  activeLowSnippet: `module dff_async_rst_n (
    input  wire clk,
    input  wire rst_n, // Reset asincrono activo en bajo
    input  wire d,
    output reg  q
);
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            q <= 1'b0;
        else
            q <= d;
    end
endmodule`,
  testbenchFilename: 'tb_dff_async_rst.v',
  testbenchCode: `\`timescale 1ns/1ps

module tb_dff_async_rst;
    reg  clk;
    reg  rst;
    reg  d;
    wire q;
    integer errors;

    // Instanciacion por nombre (Verilog-2001)
    dff_async_rst dut (
        .clk (clk),
        .rst (rst),
        .d   (d),
        .q   (q)
    );

    // Reloj de 100 MHz (periodo = 10 ns)
    initial clk = 1'b0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("dff_async_rst.vcd");
        $dumpvars(0, tb_dff_async_rst);

        errors = 0;
        rst = 1'b1;
        d   = 1'b1;

        // 1. Verificar reset asincrono inmediato sin esperar reloj
        #2;
        if (q !== 1'b0) begin
            $display("ERROR [t=%0t]: se esperaba q=0 tras reset asincrono, obtuvo %b", $time, q);
            errors = errors + 1;
        end

        // 2. Liberar reset y capturar d=1 en el siguiente flanco ascendente
        rst = 1'b0;
        @(posedge clk);
        #1;
        if (q !== 1'b1) begin
            $display("ERROR [t=%0t]: se esperaba q=1 tras posedge clk con d=1, obtuvo %b", $time, q);
            errors = errors + 1;
        end

        // 3. Cambiar d=0 fuera del flanco: q debe conservar 1 hasta el proximo posedge
        #2 d = 1'b0;
        #1;
        if (q !== 1'b1) begin
            $display("ERROR [t=%0t]: q cambio sin flanco de reloj (comportamiento de latch)", $time);
            errors = errors + 1;
        end

        // 4. Activar reset asincrono a mitad de ciclo (con clk=0)
        #3 rst = 1'b1;
        #1;
        if (q !== 1'b0) begin
            $display("ERROR [t=%0t]: reset asincrono no limpio q de inmediato", $time);
            errors = errors + 1;
        end

        // 5. Liberar reset y confirmar captura de d=0 en posedge clk
        #2 rst = 1'b0;
        @(posedge clk);
        #1;
        if (q !== 1'b0) begin
            $display("ERROR [t=%0t]: se esperaba q=0 con d=0, obtuvo %b", $time, q);
            errors = errors + 1;
        end

        if (errors == 0)
            $display("PASS: Todas las pruebas de dff_async_rst aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores.", errors);

        $finish;
    end
endmodule`,
};

export const PILOT_QUIZ = [
  {
    id: 'q1-async-priority',
    pregunta:
      'En el módulo dff_async_rst (reset activo en alto), si Q = 1, D = 1 y CLK = 0 (entre flancos), y en ese instante RST cambia de 0 a 1, ¿qué ocurre con la salida Q?',
    opciones: [
      'Q pasa a 0 de forma inmediata, sin esperar al siguiente flanco ascendente de CLK.',
      'Q permanece en 1 hasta que ocurra el siguiente flanco ascendente de CLK.',
      'Q mantiene el valor de D (1) porque D tiene mayor prioridad que RST.',
      'Q entra en estado indeterminado (x) por cambiar RST mientras CLK está en 0.',
    ],
    correcta: 0,
    explicacion:
      'Al incluir posedge rst en la lista de sensibilidad (always @(posedge clk or posedge rst)) y evaluar if (rst) primero, el reset es asíncrono y prioritario: limpia Q a 0 inmediatamente sin depender del reloj.',
  },
  {
    id: 'q2-sensitivity',
    pregunta:
      '¿Qué encabezado always sintetiza correctamente un Flip-Flop D con reset asíncrono activo en alto (rst)?',
    opciones: [
      'always @(clk or rst)',
      'always @(posedge clk)',
      'always @(posedge clk or posedge rst)',
      'always @(*)',
    ],
    correcta: 2,
    explicacion:
      'Para un Flip-Flop disparado por flanco ascendente con reset asíncrono activo en alto deben listarse ambos eventos de flanco: posedge clk or posedge rst. Usar solo always @(posedge clk) convierte el reset en síncrono.',
  },
  {
    id: 'q3-nonblocking',
    pregunta:
      '¿Por qué debe utilizarse asignación no bloqueante (<=) en lugar de bloqueante (=) dentro de bloques secuenciales como always @(posedge clk or posedge rst)?',
    opciones: [
      'Porque el operador = no está permitido por la sintaxis de Verilog dentro de bloques always.',
      'Porque <= evalúa primero todos los lados derechos y actualiza las salidas al final del paso de simulación, evitando condiciones de carrera entre registros en cascada.',
      'Porque <= reduce a la mitad la frecuencia del reloj en la FPGA.',
      'Porque <= infiere automáticamente un latch transparente para ahorrar área.',
    ],
    correcta: 1,
    explicacion:
      'La asignación no bloqueante (<=) modela fielmente el comportamiento simultáneo de los flip-flops en el flanco de reloj y evita condiciones de carrera (race conditions) cuando varios registros se conectan en cadena.',
  },
  {
    id: 'q4-edge-vs-latch',
    pregunta:
      'Supón RST = 0 y Q = 0. Justo después de un flanco ascendente de CLK (cuando CLK todavía está en nivel alto 1), la entrada D cambia de 0 a 1. ¿Cuál será el valor de Q mientras no llegue otro flanco ascendente?',
    opciones: [
      'Q cambia inmediatamente a 1 porque CLK sigue en nivel alto.',
      'Q permanece en 0, ya que un Flip-Flop D muestrea D únicamente en el flanco ascendente de CLK.',
      'Q conmuta (toggle) cada vez que D cambia.',
      'Q se pone en alta impedancia (z) hasta el flanco descendente.',
    ],
    correcta: 1,
    explicacion:
      'Cambiar Q mientras la habilitación está en 1 es propio de un Latch D (sensible por nivel / transparente). Un Flip-Flop D es disparado por flanco (edge-triggered): solo captura D en el instante de posedge clk.',
  },
  {
    id: 'q5-active-low',
    pregunta:
      'Si tu tarjeta FPGA entrega un botón de reset activo en bajo llamado rst_n (se reinicia cuando rst_n = 0), ¿qué modificación es correcta en Verilog?',
    opciones: [
      'always @(posedge clk or posedge rst_n) con if (!rst_n) q <= 1\'b0;',
      'always @(posedge clk or negedge rst_n) con if (!rst_n) q <= 1\'b0;',
      'always @(negedge clk or posedge rst_n) con if (rst_n) q <= 1\'b0;',
      'always @(posedge clk) con if (rst_n == 1\'b0) q = 1\'b0;',
    ],
    correcta: 1,
    explicacion:
      'Un reset asíncrono activo en bajo se dispara en el flanco descendente (negedge rst_n) y verifica la condición activa en bajo if (!rst_n) (o rst_n == 1\'b0) usando asignación no bloqueante <=.',
  },
];
