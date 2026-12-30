`timescale 1ns/1ps

module tb_mux_demux_shannon;
    reg        en;
    reg  [1:0] sel;
    reg  [3:0] d;
    reg        din;
    wire       y_mux;
    wire [3:0] y_demux;

    reg        a, b, c;
    wire       f_out;

    integer i, j;
    integer errors;
    reg [3:0] exp_demux;
    reg       exp_f;

    mux4_1         u_mux (.en(en), .sel(sel), .d(d),   .y(y_mux));
    demux1_4       u_dmx (.en(en), .sel(sel), .din(din), .y(y_demux));
    f_shannon_mux4 u_shn (.a(a), .b(b), .c(c), .f(f_out));

    initial begin
        errors = 0;

        // 1. Verificar MUX 4:1 y DEMUX 1:4 con en=0 y en=1
        d = 4'b1010;
        for (i = 0; i < 2; i = i + 1) begin
            en = i[0];
            for (j = 0; j < 4; j = j + 1) begin
                sel = j[1:0];
                din = 1'b1;
                #1;
                if (y_mux !== (en ? d[sel] : 1'b0)) begin
                    $display("ERROR MUX [en=%b sel=%b d=%b]: y=%b", en, sel, d, y_mux);
                    errors = errors + 1;
                end
                exp_demux = en ? (4'b0001 << sel) : 4'b0000;
                if (y_demux !== exp_demux) begin
                    $display("ERROR DEMUX [en=%b sel=%b]: y=%b, esperaba %b", en, sel, y_demux, exp_demux);
                    errors = errors + 1;
                end
            end
        end

        // 2. Verificar Expansion de Shannon F(A,B,C) = Sum m(1, 2, 4, 7)
        for (i = 0; i < 8; i = i + 1) begin
            {a, b, c} = i[2:0];
            #1;
            exp_f = (i == 1 || i == 2 || i == 4 || i == 7) ? 1'b1 : 1'b0;
            if (f_out !== exp_f) begin
                $display("ERROR SHANNON [abc=%b]: f=%b, esperaba %b", i[2:0], f_out, exp_f);
                errors = errors + 1;
            end
        end

        if (errors == 0)
            $display("PASS: Todas las pruebas de mux_demux_shannon aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en mux_demux_shannon.", errors);

        $finish;
    end
endmodule
