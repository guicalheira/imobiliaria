import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { dbConnect } from "@/lib/mongodb";
import Cliente from "@/models/Cliente";
import { serialize } from "@/lib/utils";
import ClienteForm from "../ClienteForm";
import { updateCliente } from "../actions";

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await dbConnect();
  const cliente = serialize(await Cliente.findById(id).lean());
  if (!cliente) notFound();

  return (
    <div>
      <PageHeader
        title={`Editar cliente · ${cliente.nome}`}
        subtitle={`id_cliente: ${cliente.id_cliente}`}
      />
      <ClienteForm action={updateCliente.bind(null, id)} initial={cliente} />
    </div>
  );
}
