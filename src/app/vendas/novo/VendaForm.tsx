"use client";

import { useMemo, useState } from "react";

interface Vendedor {
  id_vendedor: number;
  nome: string;
  CRECI?: string;
}

interface Unidade {
  id_unidade: number;
  numero: number;
  tipo: string;
  valor: number;
  status_unidade: string;
}

interface Empreendimento {
  id_empreendimento: number;
  nome: string;
  unidades: Unidade[];
}

interface Cliente {
  id_cliente: number;
  nome: string;
  CPF: string;
}

interface Props {
  action: (formData: FormData) => Promise<void>;
  vendedores: Vendedor[];
  empreendimentos: Empreendimento[];
  clientes: Cliente[];
}

export default function VendaForm({
  action,
  vendedores,
  empreendimentos,
  clientes,
}: Props) {
  const [empId, setEmpId] = useState<number | "">("");
  const [selectedClientes, setSelectedClientes] = useState<number[]>([]);
  const [respFinanceiro, setRespFinanceiro] = useState<number | "">("");

  const empSelecionado = useMemo(
    () => empreendimentos.find((e) => e.id_empreendimento === empId),
    [empId, empreendimentos],
  );
  const unidadesDisponiveis = useMemo(
    () =>
      empSelecionado?.unidades.filter(
        (u) => u.status_unidade === "Em aberto" || u.status_unidade === "Reservado",
      ) ?? [],
    [empSelecionado],
  );

  function toggleCliente(id: number) {
    setSelectedClientes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    if (respFinanceiro === id) setRespFinanceiro("");
  }

  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Empreendimento e unidade
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Empreendimento *</label>
            <select
              required
              name="id_empreendimento"
              value={empId}
              onChange={(e) =>
                setEmpId(e.target.value ? parseInt(e.target.value) : "")
              }
              className="input"
            >
              <option value="">Selecione…</option>
              {empreendimentos.map((emp) => (
                <option key={emp.id_empreendimento} value={emp.id_empreendimento}>
                  {emp.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Unidade *</label>
            <select required name="id_unidade" className="input" disabled={!empId}>
              <option value="">Selecione…</option>
              {unidadesDisponiveis.map((u) => (
                <option key={u.id_unidade} value={u.id_unidade}>
                  #{u.id_unidade} · {u.tipo} nº {u.numero} ·{" "}
                  {u.valor.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </option>
              ))}
            </select>
            {empId && unidadesDisponiveis.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                Sem unidades disponíveis neste empreendimento.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Vendedor e clientes
        </h3>
        <div className="mb-4">
          <label className="label">Vendedor *</label>
          <select required name="id_vendedor" className="input">
            <option value="">Selecione…</option>
            {vendedores.map((v) => (
              <option key={v.id_vendedor} value={v.id_vendedor}>
                {v.nome} {v.CRECI && `· CRECI ${v.CRECI}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">
            Clientes compradores * (marque um responsável financeiro)
          </label>
          <div className="border border-slate-200 rounded-md divide-y max-h-64 overflow-y-auto">
            {clientes.length === 0 && (
              <p className="px-3 py-2 text-sm text-slate-400">
                Nenhum cliente cadastrado.
              </p>
            )}
            {clientes.map((c) => {
              const checked = selectedClientes.includes(c.id_cliente);
              return (
                <label
                  key={c.id_cliente}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    name="id_cliente"
                    value={c.id_cliente}
                    checked={checked}
                    onChange={() => toggleCliente(c.id_cliente)}
                  />
                  <div className="flex-1 text-sm">
                    <div className="font-medium text-primary-900">{c.nome}</div>
                    <div className="text-xs text-slate-500">CPF {c.CPF}</div>
                  </div>
                  {checked && (
                    <label className="text-xs text-slate-600 flex items-center gap-1">
                      <input
                        type="radio"
                        name="responsavel_financeiro"
                        value={c.id_cliente}
                        checked={respFinanceiro === c.id_cliente}
                        onChange={() => setRespFinanceiro(c.id_cliente)}
                      />
                      Responsável
                    </label>
                  )}
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Condições da venda
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Data da venda *</label>
            <input
              required
              type="date"
              name="data_venda"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Data de entrada</label>
            <input
              type="date"
              name="data_entrada"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status_venda" defaultValue="Financiado" className="input">
              <option>Financiado</option>
              <option>Liquidado</option>
              <option>Transferido</option>
            </select>
          </div>
          <div>
            <label className="label">Valor de entrada</label>
            <input
              type="number"
              step="0.01"
              name="valor_entrada"
              defaultValue={0}
              className="input"
            />
          </div>
          <div>
            <label className="label">Quantidade de parcelas</label>
            <input
              type="number"
              name="quant_parcelas"
              defaultValue={12}
              className="input"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          As parcelas serão geradas automaticamente com vencimento mensal a partir
          da data da venda, divididas igualmente sobre (valor da unidade − entrada).
        </p>
      </div>

      <div className="flex justify-end gap-3">
        <a href="/vendas" className="btn-ghost">
          Cancelar
        </a>
        <button type="submit" className="btn-primary">
          Registrar venda
        </button>
      </div>
    </form>
  );
}
