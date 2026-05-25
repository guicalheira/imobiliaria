import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { dbConnect } from "@/lib/mongodb";
import Empreendimento from "@/models/Empreendimento";
import { serialize, formatCurrency } from "@/lib/utils";
import DeleteButton from "@/components/DeleteButton";
import {
  updateEmpreendimento,
  addUnidade,
  updateUnidade,
  deleteUnidade,
} from "../actions";

const STATUS_CLASS: Record<string, string> = {
  Vendido: "badge-green",
  Reservado: "badge-yellow",
  Distratado: "badge-red",
  "Em aberto": "badge-blue",
};

interface UnidadeShape {
  id_unidade: number;
  numero: number;
  quadra?: string | null;
  valor: number;
  area?: number | null;
  tipo: "lote" | "apartamento" | "casa";
  status_unidade: "Vendido" | "Em aberto" | "Distratado" | "Reservado";
}

export default async function EmpreendimentoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const { id } = await params;
  const { edit } = await searchParams;
  await dbConnect();
  const emp = serialize(await Empreendimento.findById(id).lean());
  if (!emp) notFound();

  const editId = edit ? parseInt(edit) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={emp.nome}
        subtitle={`Empreendimento #${emp.id_empreendimento} · ${emp.unidades?.length ?? 0} unidade(s)`}
      />

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Editar nome</h3>
        <form
          action={updateEmpreendimento.bind(null, id)}
          className="flex gap-2 items-end"
        >
          <div className="flex-1">
            <label className="label">Nome</label>
            <input required name="nome" defaultValue={emp.nome} className="input" />
          </div>
          <button type="submit" className="btn-primary">
            Salvar
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          {editId != null ? "Editar unidade" : "Adicionar unidade"}
        </h3>
        {editId != null ? (
          <UnidadeForm
            empId={id}
            action={updateUnidade.bind(null, id, editId)}
            initial={(emp.unidades as UnidadeShape[])?.find(
              (u) => u.id_unidade === editId,
            )}
            cancelHref={`/empreendimentos/${id}`}
          />
        ) : (
          <UnidadeForm empId={id} action={addUnidade.bind(null, id)} />
        )}
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-left text-xs uppercase text-slate-500">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Número</th>
              <th className="px-4 py-3">Quadra</th>
              <th className="px-4 py-3">Área (m²)</th>
              <th className="px-4 py-3">Valor</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(!emp.unidades || emp.unidades.length === 0) && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  Nenhuma unidade. Adicione acima.
                </td>
              </tr>
            )}
            {emp.unidades?.map((u: UnidadeShape) => (
              <tr key={u.id_unidade} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{u.id_unidade}</td>
                <td className="px-4 py-3 capitalize">{u.tipo}</td>
                <td className="px-4 py-3">{u.numero}</td>
                <td className="px-4 py-3">{u.quadra ?? "—"}</td>
                <td className="px-4 py-3">{u.area ?? "—"}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(u.valor)}</td>
                <td className="px-4 py-3">
                  <span className={STATUS_CLASS[u.status_unidade] ?? "badge-gray"}>
                    {u.status_unidade}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-3">
                  <a
                    href={`/empreendimentos/${id}?edit=${u.id_unidade}`}
                    className="text-xs font-medium text-primary-500 hover:text-primary-700"
                  >
                    Editar
                  </a>
                  <DeleteButton
                    action={deleteUnidade.bind(null, id, u.id_unidade)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UnidadeForm({
  action,
  initial,
  cancelHref,
}: {
  empId: string;
  action: (formData: FormData) => Promise<void>;
  initial?: UnidadeShape;
  cancelHref?: string;
}) {
  return (
    <form action={action} className="grid grid-cols-1 md:grid-cols-6 gap-3">
      <div>
        <label className="label">Tipo *</label>
        <select required name="tipo" defaultValue={initial?.tipo ?? "lote"} className="input">
          <option value="lote">Lote</option>
          <option value="apartamento">Apartamento</option>
          <option value="casa">Casa</option>
        </select>
      </div>
      <div>
        <label className="label">Número *</label>
        <input
          required
          type="number"
          name="numero"
          defaultValue={initial?.numero ?? ""}
          className="input"
        />
      </div>
      <div>
        <label className="label">Quadra</label>
        <input name="quadra" defaultValue={initial?.quadra ?? ""} className="input" />
      </div>
      <div>
        <label className="label">Área (m²)</label>
        <input
          type="number"
          step="0.01"
          name="area"
          defaultValue={initial?.area ?? ""}
          className="input"
        />
      </div>
      <div>
        <label className="label">Valor *</label>
        <input
          required
          type="number"
          step="0.01"
          name="valor"
          defaultValue={initial?.valor ?? ""}
          className="input"
        />
      </div>
      <div>
        <label className="label">Status</label>
        <select
          name="status_unidade"
          defaultValue={initial?.status_unidade ?? "Em aberto"}
          className="input"
        >
          <option>Em aberto</option>
          <option>Reservado</option>
          <option>Vendido</option>
          <option>Distratado</option>
        </select>
      </div>
      <div className="md:col-span-6 flex justify-end gap-2">
        {cancelHref && (
          <a href={cancelHref} className="btn-ghost">
            Cancelar edição
          </a>
        )}
        <button type="submit" className="btn-primary">
          {initial ? "Salvar alterações" : "+ Adicionar unidade"}
        </button>
      </div>
    </form>
  );
}
