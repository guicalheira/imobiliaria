import { notFound } from "next/navigation";
import { Fragment } from "react";
import PageHeader from "@/components/PageHeader";
import { dbConnect } from "@/lib/mongodb";
import Venda from "@/models/Venda";
import { serialize, formatCurrency, formatDate, toInputDate } from "@/lib/utils";
import DeleteButton from "@/components/DeleteButton";
import {
  updateVendaStatus,
  registrarPagamento,
  estornarPagamento,
} from "../actions";

const STATUS_VENDA_CLASS: Record<string, string> = {
  Financiado: "badge-blue",
  Liquidado: "badge-green",
  Distratado: "badge-red",
  Transferido: "badge-yellow",
};

const STATUS_PARCELA_CLASS: Record<string, string> = {
  Paga: "badge-green",
  "Em aberto": "badge-yellow",
  Atrasada: "badge-red",
};

export default async function VendaDetalhePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pay?: string }>;
}) {
  const { id } = await params;
  const { pay } = await searchParams;
  await dbConnect();
  const venda = serialize(await Venda.findById(id).lean());
  if (!venda) notFound();

  const payParcela = pay ? parseInt(pay) : null;

  const totalPago = venda.parcelas
    ?.filter((p: any) => p.pagamento)
    .reduce((acc: number, p: any) => acc + (p.pagamento?.valor_pago ?? 0), 0);
  const totalParcelas = venda.parcelas?.length ?? 0;
  const pagas =
    venda.parcelas?.filter((p: any) => p.status_parcela === "Paga").length ?? 0;
  const progresso = totalParcelas > 0 ? (pagas / totalParcelas) * 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Venda #${venda.id_venda}`}
        subtitle={`${venda.unidade?.nome_empreendimento} · Unidade ${venda.unidade?.id_unidade}`}
      >
        <span className={STATUS_VENDA_CLASS[venda.status_venda] ?? "badge-gray"}>
          {venda.status_venda}
        </span>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoCard title="Vendedor">
          <p className="font-semibold">{venda.vendedor?.nome}</p>
          <p className="text-xs text-slate-500">CRECI {venda.vendedor?.CRECI}</p>
        </InfoCard>
        <InfoCard title="Unidade">
          <p className="font-semibold">{venda.unidade?.nome_empreendimento}</p>
          <p className="text-xs text-slate-500">
            Valor: {formatCurrency(venda.unidade?.valor)}
          </p>
        </InfoCard>
        <InfoCard title="Datas">
          <p className="text-sm">
            <span className="text-slate-500">Venda:</span> {formatDate(venda.data_venda)}
          </p>
          <p className="text-sm">
            <span className="text-slate-500">Entrada:</span>{" "}
            {formatDate(venda.data_entrada)}
          </p>
        </InfoCard>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Clientes compradores (array embarcado)
        </h3>
        <div className="space-y-2">
          {venda.clientes?.map((c: any) => (
            <div
              key={c.id_cliente}
              className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0"
            >
              <div>
                <span className="font-medium text-primary-900">{c.nome}</span>
                <span className="text-xs text-slate-400 ml-2">
                  id_cliente: {c.id_cliente}
                </span>
              </div>
              {c.responsavel_financeiro && (
                <span className="badge-green">Responsável financeiro</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Status da venda · Distrato
        </h3>
        <form
          action={updateVendaStatus.bind(null, id)}
          className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="label">Status</label>
            <select
              name="status_venda"
              defaultValue={venda.status_venda}
              className="input"
            >
              <option>Financiado</option>
              <option>Liquidado</option>
              <option>Transferido</option>
              <option>Distratado</option>
            </select>
          </div>
          <div>
            <label className="label">Data do distrato</label>
            <input
              type="date"
              name="data_distrato"
              defaultValue={toInputDate(venda.data_distrato)}
              className="input"
            />
          </div>
          <div className="md:col-span-2">
            <label className="label">Motivo do distrato</label>
            <input
              name="motivo_distrato"
              defaultValue={venda.motivo_distrato ?? ""}
              className="input"
              placeholder="Preencha caso esteja registrando distrato"
            />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <button type="submit" className="btn-primary">
              Atualizar status
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-700">
              Parcelas e pagamentos (embarcados)
            </h3>
            <p className="text-xs text-slate-500">
              {pagas} de {totalParcelas} pagas · Total recebido:{" "}
              {formatCurrency(totalPago)}
            </p>
          </div>
          <div className="w-48">
            <div className="bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-2 rounded-full"
                style={{ width: `${progresso}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-1 text-right">
              {progresso.toFixed(0)}%
            </p>
          </div>
        </div>

        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-left text-xs uppercase text-slate-500">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Vencimento</th>
              <th className="px-3 py-2">Valor</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Pagamento</th>
              <th className="px-3 py-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {venda.parcelas?.map((p: any) => (
              <Fragment key={p.numero_parcela}>
                <tr className="hover:bg-slate-50">
                  <td className="px-3 py-2 text-slate-500">{p.numero_parcela}</td>
                  <td className="px-3 py-2">{formatDate(p.data_vencimento)}</td>
                  <td className="px-3 py-2 font-medium">
                    {formatCurrency(p.valor)}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        STATUS_PARCELA_CLASS[p.status_parcela] ?? "badge-gray"
                      }
                    >
                      {p.status_parcela}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs">
                    {p.pagamento ? (
                      <>
                        <div>
                          {formatDate(p.pagamento.data_pagamento)} ·{" "}
                          {p.pagamento.forma_pagamento}
                        </div>
                        <div className="text-slate-500">
                          {formatCurrency(p.pagamento.valor_pago)}
                          {p.pagamento.juros
                            ? ` (juros ${formatCurrency(p.pagamento.juros)})`
                            : ""}
                        </div>
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right space-x-3">
                    {p.pagamento ? (
                      <DeleteButton
                        action={estornarPagamento.bind(null, id, p.numero_parcela)}
                        label="Estornar"
                        confirmText="Confirma estornar este pagamento?"
                      />
                    ) : (
                      <a
                        href={`/vendas/${id}?pay=${p.numero_parcela}`}
                        className="text-xs font-medium text-primary-500 hover:text-primary-700"
                      >
                        Registrar pagamento
                      </a>
                    )}
                  </td>
                </tr>
                {payParcela === p.numero_parcela && !p.pagamento && (
                  <tr className="bg-primary-50/40">
                    <td colSpan={6} className="px-3 py-3">
                      <form
                        action={registrarPagamento.bind(null, id, p.numero_parcela)}
                        className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end"
                      >
                        <div>
                          <label className="label">Data do pagamento</label>
                          <input
                            required
                            type="date"
                            name="data_pagamento"
                            defaultValue={new Date().toISOString().slice(0, 10)}
                            className="input"
                          />
                        </div>
                        <div>
                          <label className="label">Valor pago</label>
                          <input
                            required
                            type="number"
                            step="0.01"
                            name="valor_pago"
                            defaultValue={p.valor}
                            className="input"
                          />
                        </div>
                        <div>
                          <label className="label">Juros</label>
                          <input
                            type="number"
                            step="0.01"
                            name="juros"
                            defaultValue={0}
                            className="input"
                          />
                        </div>
                        <div>
                          <label className="label">Forma</label>
                          <select name="forma_pagamento" className="input">
                            <option>Boleto</option>
                            <option>Cartao</option>
                            <option>Dinheiro</option>
                            <option>Transferencia</option>
                            <option>Outro</option>
                          </select>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <a href={`/vendas/${id}`} className="btn-ghost">
                            Cancelar
                          </a>
                          <button type="submit" className="btn-primary">
                            Pagar
                          </button>
                        </div>
                      </form>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <details className="card">
        <summary className="text-xs font-semibold text-slate-500 cursor-pointer">
          Ver documento MongoDB
        </summary>
        <pre className="mt-3 bg-slate-900 text-slate-100 p-4 rounded-md text-xs overflow-x-auto">
          {JSON.stringify(venda, null, 2)}
        </pre>
      </details>
    </div>
  );
}

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card">
      <span className="text-xs font-semibold text-slate-500 uppercase">{title}</span>
      <div className="mt-2">{children}</div>
    </div>
  );
}
