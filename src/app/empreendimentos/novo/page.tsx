import PageHeader from "@/components/PageHeader";
import { createEmpreendimento } from "../actions";

export default function NovoEmpreendimentoPage() {
  return (
    <div>
      <PageHeader
        title="Novo empreendimento"
        subtitle="Após criar, você poderá adicionar as unidades"
      />
      <form action={createEmpreendimento} className="space-y-6">
        <div className="card">
          <div>
            <label className="label">Nome do empreendimento *</label>
            <input
              required
              name="nome"
              className="input"
              placeholder="Ex.: Residencial Vista Bella"
            />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <a href="/empreendimentos" className="btn-ghost">
            Cancelar
          </a>
          <button type="submit" className="btn-primary">
            Criar empreendimento
          </button>
        </div>
      </form>
    </div>
  );
}
