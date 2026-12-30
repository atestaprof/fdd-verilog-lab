`timescale 1ns/1ps

module tb_alarm_majority_4in;
    reg  a, b, c, d;
    wire alarm_spec;
    wire alarm_min;

    integer i;
    integer errors;
    reg exp_alarm;

    alarm_majority_spec u_spec (.a(a), .b(b), .c(c), .d(d), .alarm(alarm_spec));
    alarm_majority_min  u_min  (.a(a), .b(b), .c(c), .d(d), .alarm(alarm_min));

    initial begin
        errors = 0;

        // Verificacion exhaustiva de las 16 combinaciones (m0..m15)
        for (i = 0; i < 16; i = i + 1) begin
            {a, b, c, d} = i[3:0];
            #1;

            exp_alarm = (i == 7 || i == 11 || i == 12 || i == 13 || i == 14 || i == 15) ? 1'b1 : 1'b0;

            if (alarm_spec !== exp_alarm || alarm_min !== exp_alarm) begin
                $display("ERROR [m%0d abcd=%b]: spec=%b min=%b esperaba=%b",
                         i, i[3:0], alarm_spec, alarm_min, exp_alarm);
                errors = errors + 1;
            end
        end

        if (errors == 0)
            $display("PASS: Todas las 16 pruebas de alarm_majority_4in aprobadas (0 errores).");
        else
            $display("FAIL: Se detectaron %0d errores en alarm_majority_4in.", errors);

        $finish;
    end
endmodule
