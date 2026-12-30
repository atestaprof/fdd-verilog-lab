`timescale 1ns/1ps

// ============================================================================
// Subtema 1.5: Caso integrador — Sistema de Alarma por Mayoria de 4 Sensores
// Especificacion:
//   alarm = 1 si al menos 3 de los 4 sensores (a, b, c, d) estan activos,
//   O si los dos sensores criticos (a y b) se activan simultaneamente.
//   Minitermimos: Sum m(7, 11, 12, 13, 14, 15)
//   Ecuacion minima (K-Map / Quine-McCluskey):
//     alarm = (a & b) | (a & c & d) | (b & c & d)
// ============================================================================

// 1. Implementacion conductual directa desde la especificacion verbal (cero latches)
module alarm_majority_spec (
    input  wire a,
    input  wire b,
    input  wire c,
    input  wire d,
    output reg  alarm
);
    reg [2:0] active_count;

    always @(*) begin
        // Valores por defecto al inicio del bloque (garantiza cero latches)
        alarm        = 1'b0;
        active_count = {2'b00, a} + {2'b00, b} + {2'b00, c} + {2'b00, d};

        if ((active_count >= 3'd3) || (a && b))
            alarm = 1'b1;
    end
endmodule

// 2. Implementacion minimizada por Mapa de Karnaugh / Quine-McCluskey
module alarm_majority_min (
    input  wire a,
    input  wire b,
    input  wire c,
    input  wire d,
    output wire alarm
);
    assign alarm = (a & b) | (a & c & d) | (b & c & d);
endmodule
