import "dotenv/config";
import mongoose from "mongoose";
import Cliente from "../models/Cliente";
import Vendedor from "../models/Vendedor";
import Empreendimento from "../models/Empreendimento";
import Venda from "../models/Venda";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/imobiliaria";

function titulo(n: number, colecao: string, texto: string) {
  console.log("\n" + "=".repeat(65));
  console.log(`  CONSULTA ${n} [${colecao}] — ${texto}`);
  console.log("=".repeat(65));
}

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Conectado:", MONGODB_URI);

  // ═══════════════════════════════════════════════════════════════
  titulo(1, "clientes", "Clientes com mais de um endereço cadastrado");
  /*
  SQL equivalente:
    SELECT c.nome, COUNT(e.id_endereco) AS total_enderecos
    FROM cliente c
    JOIN endereco e ON e.fk_cliente_id_cliente = c.id_cliente
    GROUP BY c.id_cliente, c.nome
    HAVING COUNT(e.id_endereco) > 1
    ORDER BY total_enderecos DESC;
  */
  const c1 = await Cliente.aggregate([
    { $project: { nome: 1, total_enderecos: { $size: "$enderecos" } } },
    { $match: { total_enderecos: { $gt: 1 } } },
    { $sort: { total_enderecos: -1 } },
  ]);
  if (c1.length === 0) console.log("  Nenhum resultado.");
  c1.forEach((r) => console.log(`  ${r.nome} — ${r.total_enderecos} endereços`));

  // ═══════════════════════════════════════════════════════════════
  titulo(2, "vendedores", "Vendedores com suas respectivas vendas");
  /*
  SQL equivalente:
    SELECT v.nome, v.CRECI, COUNT(vd.id_venda) AS total_vendas
    FROM vendedor v
    LEFT JOIN venda vd ON vd.fk_vendedor_id_vendedor = v.id_vendedor
    GROUP BY v.id_vendedor, v.nome, v.CRECI
    ORDER BY total_vendas DESC;
  */
  const vendedores = await Vendedor.find({}).lean();
  const vendasPorVendedor = await Venda.aggregate([
    { $group: { _id: "$vendedor.id_vendedor", total: { $sum: 1 } } },
  ]);
  const mapVendas = Object.fromEntries(
    vendasPorVendedor.map((v) => [v._id, v.total]),
  );
  vendedores.forEach((v) =>
    console.log(
      `  ${v.nome} (CRECI ${v.CRECI}) — ${mapVendas[v.id_vendedor] ?? 0} venda(s)`,
    ),
  );

  // ═══════════════════════════════════════════════════════════════
  titulo(3, "empreendimentos", "Status das unidades por empreendimento");
  /*
  SQL equivalente:
    SELECT e.nome, ui.status_unidade, COUNT(*) AS total
    FROM empreendimento e
    JOIN unidade_imobiliaria ui ON ui.fk_empreendimento_id = e.id_empreendimento
    GROUP BY e.id_empreendimento, e.nome, ui.status_unidade
    ORDER BY e.nome, ui.status_unidade;
  */
  const c3 = await Empreendimento.aggregate([
    { $unwind: "$unidades" },
    {
      $group: {
        _id: { empreendimento: "$nome", status: "$unidades.status_unidade" },
        total: { $sum: 1 },
      },
    },
    { $sort: { "_id.empreendimento": 1, "_id.status": 1 } },
  ]);
  c3.forEach((r) =>
    console.log(`  ${r._id.empreendimento} | ${r._id.status}: ${r.total}`),
  );

  // ═══════════════════════════════════════════════════════════════
  titulo(4, "vendas", "Todas as vendas com parcelas em aberto");
  /*
  SQL equivalente:
    SELECT vd.id_venda, vd.status_venda, c.nome AS cliente,
           v.nome AS vendedor, COUNT(p.id_parcela) AS parcelas_abertas
    FROM venda vd
    JOIN realizа r ON r.fk_venda_id_venda = vd.id_venda
    JOIN cliente c ON c.id_cliente = r.fk_cliente_id_cliente
    JOIN vendedor v ON v.id_vendedor = vd.fk_vendedor_id_vendedor
    JOIN parcela p ON p.fk_venda_id_venda = vd.id_venda
    WHERE p.status_parcela = 'Em aberto'
    GROUP BY vd.id_venda, vd.status_venda, c.nome, v.nome
    ORDER BY parcelas_abertas DESC;
  */
  const c4 = await Venda.aggregate([
    {
      $project: {
        id_venda: 1,
        status_venda: 1,
        vendedor: "$vendedor.nome",
        clientes: 1,
        parcelas_abertas: {
          $size: {
            $filter: {
              input: "$parcelas",
              as: "p",
              cond: { $eq: ["$$p.status_parcela", "Em aberto"] },
            },
          },
        },
      },
    },
    { $match: { parcelas_abertas: { $gt: 0 } } },
    { $sort: { parcelas_abertas: -1 } },
  ]);
  if (c4.length === 0) console.log("  Nenhum resultado.");
  c4.forEach((r) => {
    const nomes = r.clientes.map((c: { nome: string }) => c.nome).join(", ");
    console.log(
      `  Venda #${r.id_venda} | ${r.status_venda} | Vendedor: ${r.vendedor} | Clientes: ${nomes} | Parcelas em aberto: ${r.parcelas_abertas}`,
    );
  });

  // ═══════════════════════════════════════════════════════════════
  titulo(5, "vendas", "Vendas feitas por vendedor específico (ex: Lúcia)");
  /*
  SQL equivalente:
    SELECT vd.id_venda, vd.data_venda, vd.status_venda,
           ui.valor, e.nome AS empreendimento
    FROM venda vd
    JOIN vendedor v ON v.id_vendedor = vd.fk_vendedor_id_vendedor
    JOIN unidade_imobiliaria ui ON ui.id_unidade = vd.fk_unidade_imobiliaria_id_unidade
    JOIN empreendimento e ON e.id_empreendimento = ui.fk_empreendimento_id
    WHERE v.nome LIKE '%Lúcia%'
    ORDER BY vd.data_venda DESC;
  */
  const c5 = await Venda.find({ "vendedor.nome": /Lúcia/i })
    .sort({ data_venda: -1 })
    .lean();
  if (c5.length === 0) console.log("  Nenhum resultado.");
  c5.forEach((r) =>
    console.log(
      `  Venda #${r.id_venda} | ${r.data_venda?.toISOString().slice(0, 10)} | ${r.status_venda} | Empreendimento: ${r.unidade.nome_empreendimento}`,
    ),
  );

  // ═══════════════════════════════════════════════════════════════
  titulo(6, "vendas", "Top clientes por unidades adquiridas");
  /*
  SQL equivalente:
    SELECT c.nome, COUNT(r.fk_venda_id_venda) AS total_compras
    FROM cliente c
    JOIN realiza r ON r.fk_cliente_id_cliente = c.id_cliente
    JOIN venda vd ON vd.id_venda = r.fk_venda_id_venda
    WHERE vd.status_venda != 'Distratado'
    GROUP BY c.id_cliente, c.nome
    ORDER BY total_compras DESC
    LIMIT 10;
  */
  const c6 = await Venda.aggregate([
    { $match: { status_venda: { $ne: "Distratado" } } },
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
    console.log(`  ${r.nome} — ${r.total} unidade(s) adquirida(s)`),
  );

  console.log("\n" + "=".repeat(65));
  console.log("  Todas as consultas executadas.");
  console.log("=".repeat(65) + "\n");

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
