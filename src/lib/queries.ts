import "dotenv/config";
import mongoose from "mongoose";
import Empreendimento from "../models/Empreendimento";
import Venda from "../models/Venda";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/imobiliaria";

function titulo(n: number, texto: string) {
  console.log("\n" + "=".repeat(60));
  console.log(`  CONSULTA ${n} — ${texto}`);
  console.log("=".repeat(60));
}

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Conectado ao MongoDB:", MONGODB_URI);

  // ─────────────────────────────────────────────────────────────
  titulo(1, "Unidades por status em cada empreendimento");
  const c1 = await Empreendimento.aggregate([
    { $unwind: "$unidades" },
    {
      $group: {
        _id: { empreendimento: "$nome", status: "$unidades.status_unidade" },
        total: { $sum: 1 },
      },
    },
    { $sort: { "_id.empreendimento": 1, "_id.status": 1 } },
  ]);
  c1.forEach((r) =>
    console.log(`  ${r._id.empreendimento} | ${r._id.status}: ${r.total}`),
  );

  // ─────────────────────────────────────────────────────────────
  titulo(2, "Top empreendimentos por menor % de vendas");
  const c2 = await Empreendimento.aggregate([
    { $unwind: "$unidades" },
    {
      $group: {
        _id: "$nome",
        total: { $sum: 1 },
        vendidas: {
          $sum: { $cond: [{ $eq: ["$unidades.status_unidade", "Vendido"] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 1,
        total: 1,
        vendidas: 1,
        pct_vendido: {
          $round: [{ $multiply: [{ $divide: ["$vendidas", "$total"] }, 100] }, 1],
        },
      },
    },
    { $sort: { pct_vendido: 1 } },
    { $limit: 10 },
  ]);
  c2.forEach((r) =>
    console.log(
      `  ${r._id} | total: ${r.total} | vendidas: ${r.vendidas} | ${r.pct_vendido}% vendido`,
    ),
  );

  // ─────────────────────────────────────────────────────────────
  titulo(3, "Vendedores com mais vendas");
  const c3 = await Venda.aggregate([
    {
      $group: {
        _id: "$vendedor.id_vendedor",
        nome: { $first: "$vendedor.nome" },
        total: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);
  c3.forEach((r) => console.log(`  ${r.nome} (id ${r._id}): ${r.total} venda(s)`));

  // ─────────────────────────────────────────────────────────────
  titulo(4, "Parcelas em aberto de vendas distratadas");
  const c4 = await Venda.aggregate([
    { $match: { status_venda: "Distratado" } },
    { $unwind: "$parcelas" },
    { $match: { "parcelas.status_parcela": "Em aberto" } },
    {
      $project: {
        id_venda: 1,
        motivo_distrato: 1,
        data_distrato: 1,
        "parcelas.numero_parcela": 1,
        "parcelas.valor": 1,
        clientes: 1,
      },
    },
  ]);
  c4.forEach((r) => {
    const nomes = r.clientes.map((c: { nome: string }) => c.nome).join(", ");
    console.log(
      `  Venda #${r.id_venda} | Parcela ${r.parcelas.numero_parcela} | R$ ${r.parcelas.valor} | Motivo: ${r.motivo_distrato} | Clientes: ${nomes}`,
    );
  });
  if (c4.length === 0) console.log("  Nenhum resultado.");

  // ─────────────────────────────────────────────────────────────
  titulo(5, "Unidades com todas as parcelas quitadas (qtd e %)");
  const c5 = await Venda.aggregate([
    {
      $project: {
        id_venda: 1,
        "unidade.nome_empreendimento": 1,
        totalParcelas: { $size: "$parcelas" },
        parcelasPagas: {
          $size: {
            $filter: {
              input: "$parcelas",
              as: "p",
              cond: { $eq: ["$$p.status_parcela", "Paga"] },
            },
          },
        },
      },
    },
    {
      $project: {
        id_venda: 1,
        "unidade.nome_empreendimento": 1,
        totalParcelas: 1,
        parcelasPagas: 1,
        quitada: { $eq: ["$totalParcelas", "$parcelasPagas"] },
        pct: {
          $cond: [
            { $gt: ["$totalParcelas", 0] },
            {
              $round: [
                { $multiply: [{ $divide: ["$parcelasPagas", "$totalParcelas"] }, 100] },
                1,
              ],
            },
            0,
          ],
        },
      },
    },
    { $sort: { pct: -1 } },
  ]);
  const quitadas = c5.filter((r) => r.quitada).length;
  console.log(`  Total de vendas: ${c5.length} | Totalmente quitadas: ${quitadas}`);
  c5.forEach((r) =>
    console.log(
      `  Venda #${r.id_venda} | ${r.parcelasPagas}/${r.totalParcelas} parcelas pagas (${r.pct}%) ${r.quitada ? "✔ QUITADA" : ""}`,
    ),
  );

  // ─────────────────────────────────────────────────────────────
  titulo(6, "Top 10 clientes por unidades adquiridas");
  const c6 = await Venda.aggregate([
    { $unwind: "$clientes" },
    {
      $group: {
        _id: "$clientes.id_cliente",
        nome: { $first: "$clientes.nome" },
        total: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
    { $limit: 10 },
  ]);
  c6.forEach((r) =>
    console.log(`  ${r.nome} (id ${r._id}): ${r.total} unidade(s)`),
  );

  console.log("\n" + "=".repeat(60));
  console.log("  Todas as consultas executadas com sucesso.");
  console.log("=".repeat(60) + "\n");

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
