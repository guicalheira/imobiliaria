interface VendedorFormProps {
  action: (formData: FormData) => Promise<void>;
  initial?: {
    nome?: string;
    CPF?: string;
    telefone?: string;
    CRECI?: string;
  };
}

export default function VendedorForm({ action, initial }: VendedorFormProps) {
  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Dados do vendedor</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Nome completo *</label>
            <input
              required
              name="nome"
              defaultValue={initial?.nome ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">CPF *</label>
            <input
              required
              name="CPF"
              defaultValue={initial?.CPF ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">CRECI *</label>
            <input
              required
              name="CRECI"
              defaultValue={initial?.CRECI ?? ""}
              className="input"
            />
          </div>
          <div className="md:col-span-2">
            <label className="label">Telefone</label>
            <input
              name="telefone"
              defaultValue={initial?.telefone ?? ""}
              className="input"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <a href="/vendedores" className="btn-ghost">
          Cancelar
        </a>
        <button type="submit" className="btn-primary">
          Salvar
        </button>
      </div>
    </form>
  );
}
