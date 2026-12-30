`timescale 1ns/1ps

// Codificador con prioridad 4:2 (in[3] tiene la mayor prioridad)
module priority_enc_4to2 (
    input  wire [3:0] in,
    output reg  [1:0] code,
    output reg        valid
);
    always @(*) begin
        // Valores por defecto para garantizar cero latches
        code  = 2'b00;
        valid = 1'b0;

        if (in[3]) begin
            code  = 2'b11;
            valid = 1'b1;
        end else if (in[2]) begin
            code  = 2'b10;
            valid = 1'b1;
        end else if (in[1]) begin
            code  = 2'b01;
            valid = 1'b1;
        end else if (in[0]) begin
            code  = 2'b00;
            valid = 1'b1;
        end
    end
endmodule

// Decodificador binario 3:8 activo en alto con habilitacion (EN)
module dec_3to8 (
    input  wire       en,
    input  wire [2:0] a,
    output reg  [7:0] y
);
    always @(*) begin
        // Valor por defecto antes del case para garantizar cero latches
        y = 8'b00000000;
        if (en) begin
            case (a)
                3'd0:    y = 8'b00000001;
                3'd1:    y = 8'b00000010;
                3'd2:    y = 8'b00000100;
                3'd3:    y = 8'b00001000;
                3'd4:    y = 8'b00010000;
                3'd5:    y = 8'b00100000;
                3'd6:    y = 8'b01000000;
                3'd7:    y = 8'b10000000;
                default: y = 8'b00000000;
            endcase
        end
    end
endmodule
