import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import Vendedor from "@/models/Vendedor";
import PageHeader from "@/components/PageHeader";
import DeleteButton from "@/components/DeleteButton";
import { serialize } from "@/lib/utils";
import { deleteVendedor } from "./actions";

export const dynamic = "force-dynamic";

export default async function VendedoresPage() {
  await dbConnect();
  const vendedores = serialize(
    await Vendedor.find({}).sort({ id_vendedor: 1 }).lean(),
  );

  return (
    <div>
      <PageHeader
        title="Vendedores"
        subtitle={`${vendedores.length} corretor(es) cadastrado(s)`}
        action={{ href: "/vendedores/novo", label: "Novo vendedor" }}
      />

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-left text-xs uppercase text-slate-500">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">CPF</th>
              <th className="px-4 py-3">CRECI</th>
              <th className="px-4 py-3">Telefone</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendedores.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Nenhum vendedor cadastrado.
                </td>
              </tr>
            )}
            {vendedores.map((v) => (
              <tr key={v._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{v.id_vendedor}</td>
                <td className="px-4 py-3 font-medium text-primary-900">{v.nome}</td>
                <td className="px-4 py-3 text-slate-600">{v.CPF}</td>
                <td className="px-4 py-3 text-slate-600">
                  <span className="badge-blue">{v.CRECI}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{v.telefone ?? "—"}</td>
                <td className="px-4 py-3 text-right space-x-3">
                  <Link
                    href={`/vendedores/${v._id}`}
                    className="text-xs font-medium text-primary-500 hover:text-primary-700"
                  >
                    Editar
                  </Link>
                  <DeleteButton action={deleteVendedor.bind(null, v._id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
