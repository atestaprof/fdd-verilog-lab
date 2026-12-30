`timescale 1ns/1ps

module tb_gates_styles_u2;
    reg        a;
    reg        b;
    reg  [2:0] op;

    wire [5:0] y_str;
    wire [5:0] y_df;
    wire [5:0] y_beh;
    wire       y_mux;

    integer i, j;
    integer errors;
    reg [5:0] exp_vec;
    reg       exp_mux;

    // Instanciacion por nombre de los 3 estilos para comprobar equivalencia exacta
    gates_structural u_str (
        .a(a), .b(b),
        .y_and(y_str[0]), .y_or(y_str[1]), .y_nand(y_str[2]),
        .y_nor(y_str[3]), .y_xor(y_str[4]), .y_xnor(y_str[5])
    );

    gates_dataflow u_df (
        .a(a), .b(b),
        .y_and(y_df[0]), .y_or(y_df[1]), .y_nand(y_df[2]),
        .y_nor(y_df[3]), .y_xor(y_df[4]), .y_xnor(y_df[5])
    );

    gates_behavioral u_beh (
        .a(a), .b(b),
        .y_and(y_beh[0]), .y_or(y_beh[1]), .y_nand(y_beh[2]),
        .y_nor(y_beh[3]), .y_xor(y_beh[4]), .y_xnor(y_beh[5])
    );

    gate_mux_behavioral u_mux (
        .op(op), .a(a), .b(b), .y(y_mux)
    );

    initial begin
        errors = 0;
        op = 3'd0;

        // 1. Verificar equivalencia exacta entre Estructural, Dataflow y Conductual
        for (i = 0; i < 4; i = i + 1) begin
            {a, b} = i[1:0];
            #1;
            exp_vec = {~(a ^ b), (a ^ b), ~(a | b), ~(a & b), (a | b), (a & b)};

            if (y_str !== exp_vec || y_df !== exp_vec || y_beh !== exp_vec) begin
                $display("ERROR [a=%b b=%b]: str=%b df=%b beh=%b exp=%b",
                         a, b, y_str, y_df, y_beh, exp_vec);
                errors = errors + 1;
            end

            // 2. Verificar las 8 operaciones del selector conductual (incluyendo default)
            for (j = 0; j < 8; j = j + 1) begin
                op = j[2:0];
                #1;
                if (j < 6)
                    exp_mux = exp_vec[j];
                else
                    exp_mux = 1'b0;

                if (y_mux !== exp_mux) begin
                    $display("ERROR MUX [op=%0d a=%b b=%b]: obtuvo %b, esperaba %b",
                             op, a, b, y_mux, exp_mux);
                    errors = errors + 1;
                end
            end
        end

        if (errors == 0)
            $display("PASS: Todas las pruebas de gates_styles_u2 aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en gates_styles_u2.", errors);

        $finish;
    end
endmodule
