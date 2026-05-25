"use client";

import { useState } from "react";
import { toInputDate } from "@/lib/utils";

interface Endereco {
  tipo?: string | null;
  logradouro?: string | null;
  numero?: number | null;
  CEP?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  estado?: string | null;
  complemento?: string | null;
}

interface ClienteFormProps {
  action: (formData: FormData) => Promise<void>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initial?: any;
}

export default function ClienteForm({ action, initial }: ClienteFormProps) {
  const [enderecos, setEnderecos] = useState<Endereco[]>(
    initial?.enderecos?.length ? initial.enderecos : [{ tipo: "Residencial" }],
  );

  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Dados pessoais</h3>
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
            <label className="label">RG</label>
            <input name="RG" defaultValue={initial?.RG ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Data de nascimento</label>
            <input
              type="date"
              name="data_nascimento"
              defaultValue={toInputDate(initial?.data_nascimento)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Profissão</label>
            <input
              name="profissao"
              defaultValue={initial?.profissao ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Estado civil</label>
            <select
              name="estado_civil"
              defaultValue={initial?.estado_civil ?? ""}
              className="input"
            >
              <option value="">—</option>
              <option>Solteiro</option>
              <option>Casado</option>
              <option>Divorciado</option>
              <option>Viuvo</option>
            </select>
          </div>
          <div>
            <label className="label">E-mail</label>
            <input
              type="email"
              name="email"
              defaultValue={initial?.email ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Telefone residencial</label>
            <input
              name="telefone_residencial"
              defaultValue={initial?.telefone_residencial ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Telefone comercial</label>
            <input
              name="telefone_comercial"
              defaultValue={initial?.telefone_comercial ?? ""}
              className="input"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-700">
            Endereços{" "}
            <span className="text-xs font-normal text-slate-400">
              (array embarcado)
            </span>
          </h3>
          <button
            type="button"
            onClick={() => setEnderecos([...enderecos, { tipo: "Comercial" }])}
            className="btn-secondary text-xs"
          >
            + Adicionar endereço
          </button>
        </div>

        <div className="space-y-4">
          {enderecos.map((end, idx) => (
            <div key={idx} className="border border-slate-200 rounded-md p-4 bg-slate-50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-primary-500">
                  Endereço #{idx + 1}
                </span>
                {enderecos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setEnderecos(enderecos.filter((_, i) => i !== idx))}
                    className="text-xs text-red-600 hover:text-red-700"
                  >
                    Remover
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <div className="md:col-span-2">
                  <label className="label">Tipo</label>
                  <select
                    name="end_tipo"
                    defaultValue={end.tipo ?? "Residencial"}
                    className="input"
                  >
                    <option>Residencial</option>
                    <option>Comercial</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="label">Logradouro</label>
                  <input
                    name="end_logradouro"
                    defaultValue={end.logradouro ?? ""}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Número</label>
                  <input
                    name="end_numero"
                    defaultValue={end.numero ?? ""}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">CEP</label>
                  <input
                    name="end_cep"
                    defaultValue={end.CEP ?? ""}
                    className="input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Bairro</label>
                  <input
                    name="end_bairro"
                    defaultValue={end.bairro ?? ""}
                    className="input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Cidade</label>
                  <input
                    name="end_cidade"
                    defaultValue={end.cidade ?? ""}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Estado</label>
                  <input
                    name="end_estado"
                    defaultValue={end.estado ?? ""}
                    className="input"
                  />
                </div>
                <div className="md:col-span-6">
                  <label className="label">Complemento</label>
                  <input
                    name="end_complemento"
                    defaultValue={end.complemento ?? ""}
                    className="input"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <a href="/clientes" className="btn-ghost">
          Cancelar
        </a>
        <button type="submit" className="btn-primary">
          Salvar
        </button>
      </div>
    </form>
  );
}
