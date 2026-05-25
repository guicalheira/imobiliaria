import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { dbConnect } from "@/lib/mongodb";
import Vendedor from "@/models/Vendedor";
import { serialize } from "@/lib/utils";
import VendedorForm from "../VendedorForm";
import { updateVendedor } from "../actions";

export default async function EditarVendedorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await dbConnect();
  const vendedor = serialize(await Vendedor.findById(id).lean());
  if (!vendedor) notFound();

  return (
    <div>
      <PageHeader
        title={`Editar vendedor · ${vendedor.nome}`}
        subtitle={`id_vendedor: ${vendedor.id_vendedor}`}
      />
      <VendedorForm action={updateVendedor.bind(null, id)} initial={vendedor} />
    </div>
  );
}
