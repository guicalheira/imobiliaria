import PageHeader from "@/components/PageHeader";
import ClienteForm from "../ClienteForm";
import { createCliente } from "../actions";

export default function NovoClientePage() {
  return (
    <div>
      <PageHeader
        title="Novo cliente"
        subtitle="Cadastro com endereços embarcados no documento"
      />
      <ClienteForm action={createCliente} />
    </div>
  );
}
