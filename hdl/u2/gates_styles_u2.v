`timescale 1ns/1ps

// ============================================================================
// Practica 2 / Subtema 2.4: Compuertas logicas basicas en los 3 estilos HDL
// ============================================================================

// 1. Estilo ESTRUCTURAL: instanciacion directa de primitivas logicas
module gates_structural (
    input  wire a,
    input  wire b,
    output wire y_and,
    output wire y_or,
    output wire y_nand,
    output wire y_nor,
    output wire y_xor,
    output wire y_xnor
);
    and  u_and  (y_and,  a, b);
    or   u_or   (y_or,   a, b);
    nand u_nand (y_nand, a, b);
    nor  u_nor  (y_nor,  a, b);
    xor  u_xor  (y_xor,  a, b);
    xnor u_xnor (y_xnor, a, b);
endmodule

// 2. Estilo FLUJO DE DATOS (Dataflow): asignaciones continuas concurrentes
module gates_dataflow (
    input  wire a,
    input  wire b,
    output wire y_and,
    output wire y_or,
    output wire y_nand,
    output wire y_nor,
    output wire y_xor,
    output wire y_xnor
);
    assign y_and  = a & b;
    assign y_or   = a | b;
    assign y_nand = ~(a & b);
    assign y_nor  = ~(a | b);
    assign y_xor  = a ^ b;
    assign y_xnor = ~(a ^ b);
endmodule

// 3. Estilo CONDUCTUAL (Behavioral): bloque procedural combinacional sin latches
module gates_behavioral (
    input  wire a,
    input  wire b,
    output reg  y_and,
    output reg  y_or,
    output reg  y_nand,
    output reg  y_nor,
    output reg  y_xor,
    output reg  y_xnor
);
    always @(*) begin
        // Valores por defecto al inicio del bloque (cero latches)
        y_and  = 1'b0;
        y_or   = 1'b0;
        y_nand = 1'b1;
        y_nor  = 1'b1;
        y_xor  = 1'b0;
        y_xnor = 1'b1;

        y_and  = a & b;
        y_or   = a | b;
        y_nand = ~(a & b);
        y_nor  = ~(a | b);
        y_xor  = a ^ b;
        y_xnor = ~(a ^ b);
    end
endmodule

// Selector conductual de compuerta (ilustra case completo con default sin latches)
module gate_mux_behavioral (
    input  wire [2:0] op,
    input  wire       a,
    input  wire       b,
    output reg        y
);
    always @(*) begin
        // Inicializacion por defecto antes del case (garantiza cero latches)
        y = 1'b0;
        case (op)
            3'd0:    y = a & b;     // AND
            3'd1:    y = a | b;     // OR
            3'd2:    y = ~(a & b);  // NAND
            3'd3:    y = ~(a | b);  // NOR
            3'd4:    y = a ^ b;     // XOR
            3'd5:    y = ~(a ^ b);  // XNOR
            default: y = 1'b0;      // Codigos no usados (6, 7)
        endcase
    end
endmodule
