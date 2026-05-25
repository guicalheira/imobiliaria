import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import Venda from "@/models/Venda";
import PageHeader from "@/components/PageHeader";
import DeleteButton from "@/components/DeleteButton";
import { serialize, formatCurrency, formatDate } from "@/lib/utils";
import { deleteVenda } from "./actions";

export const dynamic = "force-dynamic";

const STATUS_CLASS: Record<string, string> = {
  Financiado: "badge-blue",
  Liquidado: "badge-green",
  Distratado: "badge-red",
  Transferido: "badge-yellow",
};

interface ParcelaShape {
  numero_parcela: number;
  status_parcela: string;
}
interface ClienteShape {
  id_cliente: number;
  nome: string;
  responsavel_financeiro?: boolean;
}

export default async function VendasPage() {
  await dbConnect();
  const vendas = serialize(await Venda.find({}).sort({ id_venda: -1 }).lean());

  return (
    <div>
      <PageHeader
        title="Vendas"
        subtitle={`${vendas.length} venda(s) · centro do modelo MongoDB`}
        action={{ href: "/vendas/novo", label: "Nova venda" }}
      />

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-left text-xs uppercase text-slate-500">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Unidade</th>
              <th className="px-4 py-3">Vendedor</th>
              <th className="px-4 py-3">Clientes</th>
              <th className="px-4 py-3">Valor</th>
              <th className="px-4 py-3">Parcelas</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendas.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                  Nenhuma venda registrada.
                </td>
              </tr>
            )}
            {vendas.map((v) => {
              const totalParcelas = v.parcelas?.length ?? 0;
              const pagas =
                v.parcelas?.filter(
                  (p: ParcelaShape) => p.status_parcela === "Paga",
                ).length ?? 0;
              const responsavel =
                v.clientes?.find((c: ClienteShape) => c.responsavel_financeiro)
                  ?.nome ?? v.clientes?.[0]?.nome ?? "—";

              return (
                <tr key={v._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{v.id_venda}</td>
                  <td className="px-4 py-3">{formatDate(v.data_venda)}</td>
                  <td className="px-4 py-3">
                    <div className="text-primary-900 font-medium">
                      {v.unidade?.nome_empreendimento}
                    </div>
                    <div className="text-xs text-slate-500">
                      Unidade #{v.unidade?.id_unidade}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{v.vendedor?.nome}</td>
                  <td className="px-4 py-3">
                    <div className="text-slate-700">{responsavel}</div>
                    {v.clientes?.length > 1 && (
                      <div className="text-xs text-slate-400">
                        + {v.clientes.length - 1} co-comprador(es)
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {formatCurrency(v.unidade?.valor)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="text-emerald-700 font-semibold">{pagas}</span>
                    <span className="text-slate-400"> / {totalParcelas}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={STATUS_CLASS[v.status_venda] ?? "badge-gray"}>
                      {v.status_venda}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <Link
                      href={`/vendas/${v._id}`}
                      className="text-xs font-medium text-primary-500 hover:text-primary-700"
                    >
                      Detalhes
                    </Link>
                    <DeleteButton action={deleteVenda.bind(null, v._id)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
