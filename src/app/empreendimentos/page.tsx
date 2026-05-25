import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import Empreendimento from "@/models/Empreendimento";
import PageHeader from "@/components/PageHeader";
import DeleteButton from "@/components/DeleteButton";
import { serialize, formatCurrency } from "@/lib/utils";
import { deleteEmpreendimento } from "./actions";

export const dynamic = "force-dynamic";

export default async function EmpreendimentosPage() {
  await dbConnect();
  const empreendimentos = serialize(
    await Empreendimento.find({}).sort({ id_empreendimento: 1 }).lean(),
  );

  return (
    <div>
      <PageHeader
        title="Empreendimentos"
        subtitle={`${empreendimentos.length} empreendimento(s) · unidades embarcadas`}
        action={{ href: "/empreendimentos/novo", label: "Novo empreendimento" }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {empreendimentos.length === 0 && (
          <div className="card col-span-2 text-center text-slate-400">
            Nenhum empreendimento cadastrado.
          </div>
        )}
        {empreendimentos.map((e) => {
          const totalUnidades = e.unidades?.length ?? 0;
          const vendidas = e.unidades?.filter((u: { status_unidade?: string }) => u.status_unidade === "Vendido").length ?? 0;
          const reservadas = e.unidades?.filter((u: { status_unidade?: string }) => u.status_unidade === "Reservado").length ?? 0;
          const abertas = e.unidades?.filter((u: { status_unidade?: string }) => u.status_unidade === "Em aberto").length ?? 0;
          const valorTotal = e.unidades?.reduce(
            (acc: number, u: { valor?: number }) => acc + (u.valor ?? 0),
            0,
          ) ?? 0;

          return (
            <div key={e._id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-xs text-slate-400">
                    #{e.id_empreendimento}
                  </span>
                  <h3 className="text-lg font-bold text-primary-900">{e.nome}</h3>
                </div>
                <div className="flex flex-col gap-1 items-end">
                  <Link
                    href={`/empreendimentos/${e._id}`}
                    className="text-xs font-medium text-primary-500 hover:text-primary-700"
                  >
                    Gerenciar →
                  </Link>
                  <DeleteButton action={deleteEmpreendimento.bind(null, e._id)} />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-3">
                <Stat label="Total" value={totalUnidades} cls="badge-gray" />
                <Stat label="Vendidas" value={vendidas} cls="badge-green" />
                <Stat label="Reservadas" value={reservadas} cls="badge-yellow" />
                <Stat label="Abertas" value={abertas} cls="badge-blue" />
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">Valor total do estoque</span>
                <p className="text-sm font-bold text-primary-900">
                  {formatCurrency(valorTotal)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, cls }: { label: string; value: number; cls: string }) {
  return (
    <div className="text-center">
      <div className={cls + " text-base px-3 py-1 w-full justify-center"}>{value}</div>
      <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wide">{label}</p>
    </div>
  );
}
