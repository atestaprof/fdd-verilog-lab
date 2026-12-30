`timescale 1ns/1ps

module tb_code_converters;
    reg  [3:0] bin_in;
    wire [3:0] gray_out;
    wire [3:0] bin_back;
    wire [6:0] seg_out;

    integer i;
    integer errors;
    reg [3:0] prev_gray;
    reg [3:0] diff_bits;
    reg [6:0] exp_seg [0:9];

    bin2gray_4bit u_b2g (.bin(bin_in),   .gray(gray_out));
    gray2bin_4bit u_g2b (.gray(gray_out), .bin(bin_back));
    bcd_to_7seg   u_7s  (.bcd(bin_in),   .seg(seg_out));

    initial begin
        errors = 0;

        exp_seg[0] = 7'b1111110;
        exp_seg[1] = 7'b0110000;
        exp_seg[2] = 7'b1101101;
        exp_seg[3] = 7'b1111001;
        exp_seg[4] = 7'b0110011;
        exp_seg[5] = 7'b1011011;
        exp_seg[6] = 7'b1011111;
        exp_seg[7] = 7'b1110000;
        exp_seg[8] = 7'b1111111;
        exp_seg[9] = 7'b1111011;

        prev_gray = 4'b0000;

        for (i = 0; i < 16; i = i + 1) begin
            bin_in = i[3:0];
            #1;

            // 1. Verificar viaje redondo Binario -> Gray -> Binario
            if (bin_back !== bin_in) begin
                $display("ERROR [i=%0d]: bin_in=%b -> gray=%b -> bin_back=%b", i, bin_in, gray_out, bin_back);
                errors = errors + 1;
            end

            // 2. Verificar adyacencia de 1 bit en codigo Gray
            if (i > 0) begin
                diff_bits = gray_out ^ prev_gray;
                if ((diff_bits != 4'b0001) && (diff_bits != 4'b0010) &&
                    (diff_bits != 4'b0100) && (diff_bits != 4'b1000)) begin
                    $display("ERROR [i=%0d]: transicion Gray no adyacente %b -> %b", i, prev_gray, gray_out);
                    errors = errors + 1;
                end
            end
            prev_gray = gray_out;

            // 3. Verificar BCD a 7 segmentos (0..9 y apagado en 10..15)
            if (i < 10) begin
                if (seg_out !== exp_seg[i]) begin
                    $display("ERROR [bcd=%0d]: seg=%b, esperaba %b", i, seg_out, exp_seg[i]);
                    errors = errors + 1;
                end
            end else begin
                if (seg_out !== 7'b0000000) begin
                    $display("ERROR [bcd=%0d]: se esperaba 7'b0000000, obtuvo %b", i, seg_out);
                    errors = errors + 1;
                end
            end
        end

        if (errors == 0)
            $display("PASS: Todas las pruebas de code_converters aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en code_converters.", errors);

        $finish;
    end
endmodule
