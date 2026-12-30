`timescale 1ns/1ps

module tb_add_sub_4bit;
    reg  [3:0] a;
    reg  [3:0] b;
    reg        sub;
    wire [3:0] s;
    wire       cout;
    wire       ovf;

    integer ia, ib, isub;
    integer errors;
    reg [4:0] exp_sum;
    reg [3:0] b_eff;
    reg       exp_ovf;

    add_sub_4bit dut (
        .a    (a),
        .b    (b),
        .sub  (sub),
        .s    (s),
        .cout (cout),
        .ovf  (ovf)
    );

    initial begin
        errors = 0;

        // Prueba exhaustiva de las 512 combinaciones (16 x 16 x 2)
        for (isub = 0; isub < 2; isub = isub + 1) begin
            for (ia = 0; ia < 16; ia = ia + 1) begin
                for (ib = 0; ib < 16; ib = ib + 1) begin
                    sub = isub[0];
                    a   = ia[3:0];
                    b   = ib[3:0];
                    #1;

                    b_eff   = b ^ {4{sub}};
                    exp_sum = {1'b0, a} + {1'b0, b_eff} + {4'b0000, sub};
                    exp_ovf = (a[3] == b_eff[3]) && (exp_sum[3] != a[3]);

                    if (s !== exp_sum[3:0] || cout !== exp_sum[4] || ovf !== exp_ovf) begin
                        $display("ERROR [sub=%b a=%b b=%b]: obtuvo s=%b cout=%b ovf=%b, esperaba s=%b cout=%b ovf=%b",
                                 sub, a, b, s, cout, ovf, exp_sum[3:0], exp_sum[4], exp_ovf);
                        errors = errors + 1;
                    end
                end
            end
        end

        if (errors == 0)
            $display("PASS: Todas las 512 pruebas de add_sub_4bit aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en add_sub_4bit.", errors);

        $finish;
    end
endmodule
