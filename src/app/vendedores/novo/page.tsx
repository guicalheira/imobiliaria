import PageHeader from "@/components/PageHeader";
import VendedorForm from "../VendedorForm";
import { createVendedor } from "../actions";

export default function NovoVendedorPage() {
  return (
    <div>
      <PageHeader title="Novo vendedor" subtitle="Coleção independente · referenciada em vendas" />
      <VendedorForm action={createVendedor} />
    </div>
  );
}
