`timescale 1ns/1ps

// Comparador de magnitud sin signo de 4 bits con habilitacion (EN)
module mag_comparator_4bit (
    input  wire       en,
    input  wire [3:0] a,
    input  wire [3:0] b,
    output reg        a_gt_b,
    output reg        a_eq_b,
    output reg        a_lt_b
);
    always @(*) begin
        // Valores por defecto para garantizar cero latches
        a_gt_b = 1'b0;
        a_eq_b = 1'b0;
        a_lt_b = 1'b0;

        if (en) begin
            if (a > b)
                a_gt_b = 1'b1;
            else if (a < b)
                a_lt_b = 1'b1;
            else
                a_eq_b = 1'b1;
        end
    end
endmodule
