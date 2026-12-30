`timescale 1ns/1ps

// Multiplexor 4:1 con habilitacion (libre de latches)
module mux4_1 (
    input  wire       en,
    input  wire [1:0] sel,
    input  wire [3:0] d,
    output reg        y
);
    always @(*) begin
        y = 1'b0;
        if (en) begin
            case (sel)
                2'b00:   y = d[0];
                2'b01:   y = d[1];
                2'b10:   y = d[2];
                2'b11:   y = d[3];
                default: y = 1'b0;
            endcase
        end
    end
endmodule

// Demultiplexor 1:4 con habilitacion (libre de latches)
module demux1_4 (
    input  wire       en,
    input  wire [1:0] sel,
    input  wire       din,
    output reg  [3:0] y
);
    always @(*) begin
        y = 4'b0000;
        if (en) begin
            case (sel)
                2'b00:   y[0] = din;
                2'b01:   y[1] = din;
                2'b10:   y[2] = din;
                2'b11:   y[3] = din;
                default: y    = 4'b0000;
            endcase
        end
    end
endmodule

// Sintesis de F(A,B,C) = Sum m(1, 2, 4, 7) usando Expansion de Shannon y MUX 4:1
// Con S1=A, S0=B: I0 = C, I1 = ~C, I2 = ~C, I3 = C
module f_shannon_mux4 (
    input  wire a,
    input  wire b,
    input  wire c,
    output wire f
);
    mux4_1 u_mux (
        .en  (1'b1),
        .sel ({a, b}),
        .d   ({c, ~c, ~c, c}),
        .y   (f)
    );
endmodule
