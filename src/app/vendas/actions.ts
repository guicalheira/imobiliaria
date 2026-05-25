"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dbConnect } from "@/lib/mongodb";
import Venda from "@/models/Venda";
import Vendedor from "@/models/Vendedor";
import Empreendimento from "@/models/Empreendimento";
import Cliente from "@/models/Cliente";

interface UnidadeDoc {
  id_unidade: number;
  valor: number;
}

export async function createVenda(formData: FormData) {
  await dbConnect();

  const idVendedor = parseInt(formData.get("id_vendedor") as string);
  const idEmpreendimento = parseInt(formData.get("id_empreendimento") as string);
  const idUnidade = parseInt(formData.get("id_unidade") as string);
  const clienteIds = formData
    .getAll("id_cliente")
    .map((s) => parseInt(s as string))
    .filter((n) => !isNaN(n));
  const respFinanceiro = parseInt(formData.get("responsavel_financeiro") as string);

  const vendedor = await Vendedor.findOne({ id_vendedor: idVendedor }).lean();
  if (!vendedor) throw new Error("Vendedor não encontrado");

  const emp = await Empreendimento.findOne({
    id_empreendimento: idEmpreendimento,
  }).lean();
  if (!emp) throw new Error("Empreendimento não encontrado");

  const unidade = emp.unidades.find(
    (u: UnidadeDoc) => u.id_unidade === idUnidade,
  ) as UnidadeDoc | undefined;
  if (!unidade) throw new Error("Unidade não encontrada");

  const clientesData = await Cliente.find({
    id_cliente: { $in: clienteIds },
  }).lean();

  const dataEntrada = formData.get("data_entrada") as string;
  const dataVenda = formData.get("data_venda") as string;
  const quantParcelas = parseInt(formData.get("quant_parcelas") as string) || 0;
  const valorEntrada = parseFloat(formData.get("valor_entrada") as string) || 0;
  const statusVenda = formData.get("status_venda") as string;

  const valorParcelado = Math.max(unidade.valor - valorEntrada, 0);
  const valorPorParcela = quantParcelas > 0 ? valorParcelado / quantParcelas : 0;

  const parcelas = [];
  const baseDate = new Date(dataVenda || new Date());
  for (let i = 1; i <= quantParcelas; i++) {
    const venc = new Date(baseDate);
    venc.setMonth(venc.getMonth() + i);
    parcelas.push({
      numero_parcela: i,
      valor: Number(valorPorParcela.toFixed(2)),
      data_vencimento: venc,
      status_parcela: "Em aberto",
      pagamento: null,
    });
  }

  const last = await Venda.findOne({}).sort({ id_venda: -1 }).lean();
  const id_venda = (last?.id_venda ?? 0) + 1;

  await Venda.create({
    id_venda,
    data_entrada: dataEntrada ? new Date(dataEntrada) : undefined,
    data_venda: new Date(dataVenda),
    quant_parcelas: quantParcelas,
    valor_entrada: valorEntrada,
    status_venda: statusVenda,
    vendedor: {
      id_vendedor: vendedor.id_vendedor,
      nome: vendedor.nome,
      CRECI: vendedor.CRECI,
    },
    unidade: {
      id_unidade: unidade.id_unidade,
      id_empreendimento: emp.id_empreendimento,
      nome_empreendimento: emp.nome,
      valor: unidade.valor,
    },
    clientes: clientesData.map((c) => ({
      id_cliente: c.id_cliente,
      nome: c.nome,
      responsavel_financeiro: c.id_cliente === respFinanceiro,
    })),
    parcelas,
  });

  // Atualiza status da unidade
  await Empreendimento.updateOne(
    { id_empreendimento: idEmpreendimento, "unidades.id_unidade": idUnidade },
    { $set: { "unidades.$.status_unidade": "Vendido" } },
  );

  revalidatePath("/vendas");
  revalidatePath(`/empreendimentos`);
  redirect("/vendas");
}

export async function updateVendaStatus(id: string, formData: FormData) {
  await dbConnect();
  const statusVenda = formData.get("status_venda") as string;
  const update: Record<string, unknown> = { status_venda: statusVenda };

  if (statusVenda === "Distratado") {
    const dataDistrato = formData.get("data_distrato") as string;
    update.data_distrato = dataDistrato ? new Date(dataDistrato) : new Date();
    update.motivo_distrato = (formData.get("motivo_distrato") as string) || "";
  }

  const venda = await Venda.findByIdAndUpdate(id, update, { new: true });
  if (venda && statusVenda === "Distratado") {
    await Empreendimento.updateOne(
      {
        id_empreendimento: venda.unidade.id_empreendimento,
        "unidades.id_unidade": venda.unidade.id_unidade,
      },
      { $set: { "unidades.$.status_unidade": "Distratado" } },
    );
  }

  revalidatePath(`/vendas/${id}`);
  revalidatePath("/vendas");
}

export async function deleteVenda(id: string) {
  await dbConnect();
  const venda = await Venda.findById(id);
  if (venda) {
    await Empreendimento.updateOne(
      {
        id_empreendimento: venda.unidade.id_empreendimento,
        "unidades.id_unidade": venda.unidade.id_unidade,
      },
      { $set: { "unidades.$.status_unidade": "Em aberto" } },
    );
    await venda.deleteOne();
  }
  revalidatePath("/vendas");
}

export async function registrarPagamento(
  vendaId: string,
  numeroParcela: number,
  formData: FormData,
) {
  await dbConnect();
  const venda = await Venda.findById(vendaId);
  if (!venda) throw new Error("Venda não encontrada");

  const parcela = venda.parcelas.find(
    (p) => p.numero_parcela === numeroParcela,
  );
  if (!parcela) throw new Error("Parcela não encontrada");

  parcela.pagamento = {
    data_pagamento: new Date(formData.get("data_pagamento") as string),
    valor_pago: parseFloat(formData.get("valor_pago") as string),
    forma_pagamento: formData.get("forma_pagamento") as
      | "Boleto"
      | "Cartao"
      | "Dinheiro"
      | "Transferencia"
      | "Outro",
    juros: parseFloat(formData.get("juros") as string) || 0,
  };
  parcela.status_parcela = "Paga";

  await venda.save();

  // Se todas as parcelas estão pagas, marca a venda como Liquidada
  const todasPagas = venda.parcelas.every((p) => p.status_parcela === "Paga");
  if (todasPagas) {
    venda.status_venda = "Liquidado";
    await venda.save();
  }

  revalidatePath(`/vendas/${vendaId}`);
}

export async function estornarPagamento(vendaId: string, numeroParcela: number) {
  await dbConnect();
  const venda = await Venda.findById(vendaId);
  if (!venda) throw new Error("Venda não encontrada");

  const parcela = venda.parcelas.find(
    (p) => p.numero_parcela === numeroParcela,
  );
  if (!parcela) throw new Error("Parcela não encontrada");

  parcela.pagamento = null;
  parcela.status_parcela = "Em aberto";

  if (venda.status_venda === "Liquidado") venda.status_venda = "Financiado";

  await venda.save();
  revalidatePath(`/vendas/${vendaId}`);
}
