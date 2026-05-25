import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import Cliente from "@/models/Cliente";
import PageHeader from "@/components/PageHeader";
import DeleteButton from "@/components/DeleteButton";
import { serialize, formatDate } from "@/lib/utils";
import { deleteCliente } from "./actions";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  await dbConnect();
  const clientes = serialize(
    await Cliente.find({}).sort({ id_cliente: 1 }).lean(),
  );

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle={`${clientes.length} cliente(s) cadastrado(s)`}
        action={{ href: "/clientes/novo", label: "Novo cliente" }}
      />

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-left text-xs uppercase text-slate-500">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">CPF</th>
              <th className="px-4 py-3">Estado civil</th>
              <th className="px-4 py-3">Nascimento</th>
              <th className="px-4 py-3">Endereços</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clientes.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Nenhum cliente cadastrado.
                </td>
              </tr>
            )}
            {clientes.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{c.id_cliente}</td>
                <td className="px-4 py-3 font-medium text-primary-900">{c.nome}</td>
                <td className="px-4 py-3 text-slate-600">{c.CPF}</td>
                <td className="px-4 py-3 text-slate-600">{c.estado_civil ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">
                  {formatDate(c.data_nascimento)}
                </td>
                <td className="px-4 py-3">
                  <span className="badge-blue">{c.enderecos?.length ?? 0}</span>
                </td>
                <td className="px-4 py-3 text-right space-x-3">
                  <Link
                    href={`/clientes/${c._id}`}
                    className="text-xs font-medium text-primary-500 hover:text-primary-700"
                  >
                    Editar
                  </Link>
                  <DeleteButton action={deleteCliente.bind(null, c._id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
