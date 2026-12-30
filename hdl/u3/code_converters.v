`timescale 1ns/1ps

// Convertidor Binario de 4 bits a Codigo Gray
module bin2gray_4bit (
    input  wire [3:0] bin,
    output wire [3:0] gray
);
    assign gray = bin ^ (bin >> 1);
endmodule

// Convertidor Codigo Gray de 4 bits a Binario
module gray2bin_4bit (
    input  wire [3:0] gray,
    output wire [3:0] bin
);
    assign bin[3] = gray[3];
    assign bin[2] = bin[3] ^ gray[2];
    assign bin[1] = bin[2] ^ gray[1];
    assign bin[0] = bin[1] ^ gray[0];
endmodule

// Convertidor BCD a Display de 7 segmentos (Catodo comun, activo en alto)
// Orden de bits: seg = {a, b, c, d, e, f, g}
// Nota FPGA (Anodo comun, activo en bajo): invertir la salida con assign seg_anodo = ~seg;
module bcd_to_7seg (
    input  wire [3:0] bcd,
    output reg  [6:0] seg
);
    always @(*) begin
        // Valor por defecto antes del case para garantizar cero latches
        seg = 7'b0000000;
        case (bcd)
            4'd0:    seg = 7'b1111110; // 0
            4'd1:    seg = 7'b0110000; // 1
            4'd2:    seg = 7'b1101101; // 2
            4'd3:    seg = 7'b1111001; // 3
            4'd4:    seg = 7'b0110011; // 4
            4'd5:    seg = 7'b1011011; // 5
            4'd6:    seg = 7'b1011111; // 6
            4'd7:    seg = 7'b1110000; // 7
            4'd8:    seg = 7'b1111111; // 8
            4'd9:    seg = 7'b1111011; // 9
            default: seg = 7'b0000000; // Codigos 10..15 apagados
        endcase
    end
endmodule
