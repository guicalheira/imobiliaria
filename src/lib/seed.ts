import "dotenv/config";
import mongoose from "mongoose";
import Cliente from "../models/Cliente";
import Vendedor from "../models/Vendedor";
import Empreendimento from "../models/Empreendimento";
import Venda from "../models/Venda";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/imobiliaria";

async function run() {
  console.log("Conectando em", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  console.log("Limpando coleções existentes…");
  await Promise.all([
    Cliente.deleteMany({}),
    Vendedor.deleteMany({}),
    Empreendimento.deleteMany({}),
    Venda.deleteMany({}),
  ]);

  console.log("Inserindo clientes…");
  const clientes = await Cliente.insertMany([
    {
      id_cliente: 1,
      nome: "João Silva",
      CPF: "12345678901",
      RG: "MG1234567",
      data_nascimento: new Date("1985-06-15"),
      profissao: "Engenheiro",
      estado_civil: "Casado",
      telefone_residencial: "7733331111",
      email: "joao.silva@email.com",
      enderecos: [
        {
          tipo: "Residencial",
          logradouro: "Rua das Flores",
          numero: 123,
          CEP: "45000000",
          bairro: "Centro",
          cidade: "Vitória da Conquista",
          estado: "BA",
        },
      ],
    },
    {
      id_cliente: 2,
      nome: "Maria Silva",
      CPF: "23456789012",
      data_nascimento: new Date("1988-09-20"),
      profissao: "Médica",
      estado_civil: "Casado",
      email: "maria.silva@email.com",
      enderecos: [
        {
          tipo: "Residencial",
          logradouro: "Rua das Flores",
          numero: 123,
          CEP: "45000000",
          bairro: "Centro",
          cidade: "Vitória da Conquista",
          estado: "BA",
        },
      ],
    },
    {
      id_cliente: 3,
      nome: "Carlos Mendes",
      CPF: "34567890123",
      data_nascimento: new Date("1975-03-10"),
      profissao: "Empresário",
      estado_civil: "Divorciado",
      email: "carlos.mendes@email.com",
      enderecos: [
        {
          tipo: "Residencial",
          logradouro: "Av. Brasil",
          numero: 800,
          CEP: "45010000",
          bairro: "Recreio",
          cidade: "Vitória da Conquista",
          estado: "BA",
        },
        {
          tipo: "Comercial",
          logradouro: "Praça Tancredo Neves",
          numero: 50,
          CEP: "45020000",
          bairro: "Centro",
          cidade: "Vitória da Conquista",
          estado: "BA",
        },
      ],
    },
    {
      id_cliente: 4,
      nome: "Ana Souza",
      CPF: "45678901234",
      data_nascimento: new Date("1990-12-05"),
      profissao: "Advogada",
      estado_civil: "Solteiro",
      email: "ana.souza@email.com",
      enderecos: [
        {
          tipo: "Residencial",
          logradouro: "Rua dos Ipês",
          numero: 47,
          CEP: "45030000",
          bairro: "Candeias",
          cidade: "Vitória da Conquista",
          estado: "BA",
        },
      ],
    },
  ]);

  console.log("Inserindo vendedores…");
  const vendedores = await Vendedor.insertMany([
    {
      id_vendedor: 1,
      nome: "Lúcia Pereira",
      CPF: "11111111111",
      telefone: "77999990000",
      CRECI: "BA1234",
    },
    {
      id_vendedor: 2,
      nome: "Roberto Lima",
      CPF: "22222222222",
      telefone: "77998880000",
      CRECI: "BA5678",
    },
  ]);

  console.log("Inserindo empreendimentos…");
  const empreendimentos = await Empreendimento.insertMany([
    {
      id_empreendimento: 1,
      nome: "Residencial Vista Bella",
      unidades: [
        {
          id_unidade: 1,
          numero: 101,
          quadra: "A",
          valor: 350000,
          area: 75,
          tipo: "apartamento",
          status_unidade: "Vendido",
        },
        {
          id_unidade: 2,
          numero: 102,
          quadra: "A",
          valor: 380000,
          area: 80,
          tipo: "apartamento",
          status_unidade: "Reservado",
        },
        {
          id_unidade: 3,
          numero: 201,
          quadra: "A",
          valor: 420000,
          area: 95,
          tipo: "apartamento",
          status_unidade: "Em aberto",
        },
        {
          id_unidade: 4,
          numero: 202,
          quadra: "A",
          valor: 420000,
          area: 95,
          tipo: "apartamento",
          status_unidade: "Em aberto",
        },
      ],
    },
    {
      id_empreendimento: 2,
      nome: "Condomínio Serra Verde",
      unidades: [
        {
          id_unidade: 1,
          numero: 1,
          quadra: "B1",
          valor: 180000,
          area: 360,
          tipo: "lote",
          status_unidade: "Vendido",
        },
        {
          id_unidade: 2,
          numero: 2,
          quadra: "B1",
          valor: 180000,
          area: 360,
          tipo: "lote",
          status_unidade: "Em aberto",
        },
        {
          id_unidade: 3,
          numero: 3,
          quadra: "B1",
          valor: 200000,
          area: 400,
          tipo: "lote",
          status_unidade: "Em aberto",
        },
        {
          id_unidade: 4,
          numero: 4,
          quadra: "B2",
          valor: 220000,
          area: 450,
          tipo: "lote",
          status_unidade: "Distratado",
        },
      ],
    },
    {
      id_empreendimento: 3,
      nome: "Jardim das Acácias",
      unidades: [
        {
          id_unidade: 1,
          numero: 10,
          valor: 480000,
          area: 220,
          tipo: "casa",
          status_unidade: "Em aberto",
        },
        {
          id_unidade: 2,
          numero: 12,
          valor: 510000,
          area: 240,
          tipo: "casa",
          status_unidade: "Em aberto",
        },
      ],
    },
  ]);

  console.log("Inserindo vendas…");

  // Venda 1: Vista Bella unidade 101 — financiada, com 3 parcelas (1 paga)
  await Venda.create({
    id_venda: 1,
    data_entrada: new Date("2024-03-20"),
    data_venda: new Date("2024-03-20"),
    quant_parcelas: 3,
    valor_entrada: 50000,
    status_venda: "Financiado",
    vendedor: {
      id_vendedor: vendedores[0].id_vendedor,
      nome: vendedores[0].nome,
      CRECI: vendedores[0].CRECI,
    },
    unidade: {
      id_unidade: 1,
      id_empreendimento: 1,
      nome_empreendimento: "Residencial Vista Bella",
      valor: 350000,
    },
    clientes: [
      {
        id_cliente: clientes[0].id_cliente,
        nome: clientes[0].nome,
        responsavel_financeiro: true,
      },
      {
        id_cliente: clientes[1].id_cliente,
        nome: clientes[1].nome,
        responsavel_financeiro: false,
      },
    ],
    parcelas: [
      {
        numero_parcela: 1,
        valor: 100000,
        data_vencimento: new Date("2024-04-20"),
        status_parcela: "Paga",
        pagamento: {
          data_pagamento: new Date("2024-04-18"),
          valor_pago: 100000,
          forma_pagamento: "Transferencia",
        },
      },
      {
        numero_parcela: 2,
        valor: 100000,
        data_vencimento: new Date("2024-05-20"),
        status_parcela: "Em aberto",
        pagamento: null,
      },
      {
        numero_parcela: 3,
        valor: 100000,
        data_vencimento: new Date("2024-06-20"),
        status_parcela: "Em aberto",
        pagamento: null,
      },
    ],
  });

  // Venda 2: Serra Verde lote — liquidada
  await Venda.create({
    id_venda: 2,
    data_entrada: new Date("2024-01-10"),
    data_venda: new Date("2024-01-10"),
    quant_parcelas: 1,
    valor_entrada: 0,
    status_venda: "Liquidado",
    vendedor: {
      id_vendedor: vendedores[1].id_vendedor,
      nome: vendedores[1].nome,
      CRECI: vendedores[1].CRECI,
    },
    unidade: {
      id_unidade: 1,
      id_empreendimento: 2,
      nome_empreendimento: "Condomínio Serra Verde",
      valor: 180000,
    },
    clientes: [
      {
        id_cliente: clientes[2].id_cliente,
        nome: clientes[2].nome,
        responsavel_financeiro: true,
      },
    ],
    parcelas: [
      {
        numero_parcela: 1,
        valor: 180000,
        data_vencimento: new Date("2024-01-10"),
        status_parcela: "Paga",
        pagamento: {
          data_pagamento: new Date("2024-01-10"),
          valor_pago: 180000,
          forma_pagamento: "Transferencia",
        },
      },
    ],
  });

  // Venda 3: Serra Verde lote 4 — DISTRATADA
  await Venda.create({
    id_venda: 3,
    data_entrada: new Date("2023-08-15"),
    data_venda: new Date("2023-08-15"),
    quant_parcelas: 12,
    valor_entrada: 22000,
    status_venda: "Distratado",
    data_distrato: new Date("2024-02-10"),
    motivo_distrato: "Inadimplência do cliente (3 parcelas atrasadas)",
    vendedor: {
      id_vendedor: vendedores[0].id_vendedor,
      nome: vendedores[0].nome,
      CRECI: vendedores[0].CRECI,
    },
    unidade: {
      id_unidade: 4,
      id_empreendimento: 2,
      nome_empreendimento: "Condomínio Serra Verde",
      valor: 220000,
    },
    clientes: [
      {
        id_cliente: clientes[3].id_cliente,
        nome: clientes[3].nome,
        responsavel_financeiro: true,
      },
    ],
    parcelas: Array.from({ length: 12 }, (_, i) => ({
      numero_parcela: i + 1,
      valor: 16500,
      data_vencimento: new Date(2023, 8 + i, 15),
      status_parcela: i < 3 ? "Paga" : "Em aberto",
      pagamento:
        i < 3
          ? {
              data_pagamento: new Date(2023, 8 + i, 14),
              valor_pago: 16500,
              forma_pagamento: "Boleto",
            }
          : null,
    })),
  });

  console.log("Seed concluído ✔");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
