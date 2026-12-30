`timescale 1ns/1ps

// Sumador completo de 1 bit (estilo flujo de datos)
module full_adder (
    input  wire a,
    input  wire b,
    input  wire cin,
    output wire s,
    output wire cout
);
    assign s    = a ^ b ^ cin;
    assign cout = (a & b) | (cin & (a ^ b));
endmodule

// Sumador/Restador de 4 bits en complemento a 2 (acarreo en cascada)
// sub = 0 -> S = A + B
// sub = 1 -> S = A - B = A + (~B) + 1
module add_sub_4bit (
    input  wire [3:0] a,
    input  wire [3:0] b,
    input  wire       sub,
    output wire [3:0] s,
    output wire       cout,
    output wire       ovf
);
    wire [3:0] b_eff;
    wire       c1, c2, c3;

    assign b_eff = b ^ {4{sub}};

    full_adder fa0 (.a(a[0]), .b(b_eff[0]), .cin(sub), .s(s[0]), .cout(c1));
    full_adder fa1 (.a(a[1]), .b(b_eff[1]), .cin(c1),  .s(s[1]), .cout(c2));
    full_adder fa2 (.a(a[2]), .b(b_eff[2]), .cin(c2),  .s(s[2]), .cout(c3));
    full_adder fa3 (.a(a[3]), .b(b_eff[3]), .cin(c3),  .s(s[3]), .cout(cout));

    // Desbordamiento con signo (complemento a 2): C3 XOR C4
    assign ovf = c3 ^ cout;
endmodule
