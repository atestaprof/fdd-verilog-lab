`timescale 1ns/1ps

module tb_mag_comparator_4bit;
    reg        en;
    reg  [3:0] a;
    reg  [3:0] b;
    wire       a_gt_b;
    wire       a_eq_b;
    wire       a_lt_b;

    integer ien, ia, ib;
    integer errors;
    reg exp_gt, exp_eq, exp_lt;

    mag_comparator_4bit dut (
        .en     (en),
        .a      (a),
        .b      (b),
        .a_gt_b (a_gt_b),
        .a_eq_b (a_eq_b),
        .a_lt_b (a_lt_b)
    );

    initial begin
        errors = 0;

        for (ien = 0; ien < 2; ien = ien + 1) begin
            for (ia = 0; ia < 16; ia = ia + 1) begin
                for (ib = 0; ib < 16; ib = ib + 1) begin
                    en = ien[0];
                    a  = ia[3:0];
                    b  = ib[3:0];
                    #1;

                    exp_gt = en && (a > b);
                    exp_eq = en && (a == b);
                    exp_lt = en && (a < b);

                    if (a_gt_b !== exp_gt || a_eq_b !== exp_eq || a_lt_b !== exp_lt) begin
                        $display("ERROR [en=%b a=%0d b=%0d]: obtuvo %b%b%b, esperaba %b%b%b",
                                 en, a, b, a_gt_b, a_eq_b, a_lt_b, exp_gt, exp_eq, exp_lt);
                        errors = errors + 1;
                    end
                end
            end
        end

        if (errors == 0)
            $display("PASS: Todas las 512 pruebas de mag_comparator_4bit aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en mag_comparator_4bit.", errors);

        $finish;
    end
endmodule
