import PageHeader from "@/components/PageHeader";
import { dbConnect } from "@/lib/mongodb";
import Vendedor from "@/models/Vendedor";
import Empreendimento from "@/models/Empreendimento";
import Cliente from "@/models/Cliente";
import { serialize } from "@/lib/utils";
import { createVenda } from "../actions";
import VendaForm from "./VendaForm";

export const dynamic = "force-dynamic";

export default async function NovaVendaPage() {
  await dbConnect();
  const [vendedores, empreendimentos, clientes] = await Promise.all([
    Vendedor.find({}).sort({ nome: 1 }).lean(),
    Empreendimento.find({}).sort({ nome: 1 }).lean(),
    Cliente.find({}).sort({ nome: 1 }).lean(),
  ]);

  return (
    <div>
      <PageHeader
        title="Nova venda"
        subtitle="Documento agrega vendedor (ref), unidade (ref), clientes e parcelas embarcados"
      />
      <VendaForm
        action={createVenda}
        vendedores={serialize(vendedores)}
        empreendimentos={serialize(empreendimentos)}
        clientes={serialize(clientes)}
      />
    </div>
  );
}
