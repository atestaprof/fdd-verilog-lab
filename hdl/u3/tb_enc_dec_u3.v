`timescale 1ns/1ps

module tb_enc_dec_u3;
    reg  [3:0] enc_in;
    wire [1:0] enc_code;
    wire       enc_valid;

    reg        dec_en;
    reg  [2:0] dec_a;
    wire [7:0] dec_y;

    integer i, j;
    integer errors;
    reg [1:0] exp_code;
    reg       exp_valid;
    reg [7:0] exp_y;

    priority_enc_4to2 u_enc (.in(enc_in), .code(enc_code), .valid(enc_valid));
    dec_3to8          u_dec (.en(dec_en), .a(dec_a),       .y(dec_y));

    initial begin
        errors = 0;

        // 1. Verificar todas las 16 combinaciones del codificador con prioridad 4:2
        for (i = 0; i < 16; i = i + 1) begin
            enc_in = i[3:0];
            #1;

            if (enc_in[3]) begin
                exp_code = 2'b11; exp_valid = 1'b1;
            end else if (enc_in[2]) begin
                exp_code = 2'b10; exp_valid = 1'b1;
            end else if (enc_in[1]) begin
                exp_code = 2'b01; exp_valid = 1'b1;
            end else if (enc_in[0]) begin
                exp_code = 2'b00; exp_valid = 1'b1;
            end else begin
                exp_code = 2'b00; exp_valid = 1'b0;
            end

            if (enc_code !== exp_code || enc_valid !== exp_valid) begin
                $display("ERROR ENC [in=%b]: obtuvo code=%b valid=%b, esperaba code=%b valid=%b",
                         enc_in, enc_code, enc_valid, exp_code, exp_valid);
                errors = errors + 1;
            end
        end

        // 2. Verificar todas las 16 combinaciones del decodificador 3:8 (en=0 y en=1)
        for (i = 0; i < 2; i = i + 1) begin
            dec_en = i[0];
            for (j = 0; j < 8; j = j + 1) begin
                dec_a = j[2:0];
                #1;
                exp_y = dec_en ? (8'b00000001 << dec_a) : 8'b00000000;
                if (dec_y !== exp_y) begin
                    $display("ERROR DEC [en=%b a=%0d]: obtuvo y=%b, esperaba %b", dec_en, dec_a, dec_y, exp_y);
                    errors = errors + 1;
                end
            end
        end

        if (errors == 0)
            $display("PASS: Todas las pruebas de enc_dec_u3 aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en enc_dec_u3.", errors);

        $finish;
    end
endmodule
