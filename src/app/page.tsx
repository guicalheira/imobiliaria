import { dbConnect } from "@/lib/mongodb";
import Cliente from "@/models/Cliente";
import Vendedor from "@/models/Vendedor";
import Empreendimento from "@/models/Empreendimento";
import Venda from "@/models/Venda";
import { formatCurrency } from "@/lib/utils";

async function getStats() {
  try {
    await dbConnect();
    const [clientes, vendedores, empreendimentos, vendas] = await Promise.all([
      Cliente.countDocuments(),
      Vendedor.countDocuments(),
      Empreendimento.countDocuments(),
      Venda.find({}).lean(),
    ]);

    const totalUnidades = await Empreendimento.aggregate([
      { $unwind: "$unidades" },
      { $group: { _id: "$unidades.status_unidade", count: { $sum: 1 } } },
    ]);

    const statusMap: Record<string, number> = {};
    totalUnidades.forEach((u) => (statusMap[u._id] = u.count));

    const valorVendido = vendas
      .filter((v) => v.status_venda !== "Distratado")
      .reduce((acc, v) => acc + (v.unidade?.valor ?? 0), 0);

    return {
      clientes,
      vendedores,
      empreendimentos,
      vendas: vendas.length,
      statusUnidades: statusMap,
      valorVendido,
      connected: true,
    };
  } catch (err) {
    return {
      clientes: 0,
      vendedores: 0,
      empreendimentos: 0,
      vendas: 0,
      statusUnidades: {},
      valorVendido: 0,
      connected: false,
      error: (err as Error).message,
    };
  }
}

export default async function HomePage() {
  const stats = await getStats();

  return (
    <div>
      <div className="mb-8">
        <span className="text-xs font-semibold text-accent-500 uppercase tracking-wider">
          Projeto Imobiliária
        </span>
        <h1 className="text-3xl font-bold text-primary-900 mt-1">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          Visão geral do banco de dados — protótipo MongoDB
        </p>
      </div>

      {!stats.connected && (
        <div className="card mb-6 bg-red-50 border-red-200">
          <h3 className="font-semibold text-red-700 mb-2">MongoDB não conectado</h3>
          <p className="text-sm text-red-600">
            Verifique se o MongoDB está rodando e se <code>MONGODB_URI</code> está
            configurado em <code>.env.local</code>.
          </p>
          {stats.error && (
            <pre className="text-xs text-red-500 mt-2 overflow-auto">{stats.error}</pre>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Clientes" value={stats.clientes} accent="◆" />
        <StatCard label="Vendedores" value={stats.vendedores} accent="◇" />
        <StatCard label="Empreendimentos" value={stats.empreendimentos} accent="▲" />
        <StatCard label="Vendas" value={stats.vendas} accent="●" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Status das unidades
          </h3>
          <div className="space-y-3">
            {Object.entries(stats.statusUnidades).length === 0 && (
              <p className="text-sm text-slate-400">Nenhuma unidade cadastrada ainda.</p>
            )}
            {Object.entries(stats.statusUnidades).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span className="text-sm text-slate-600">{status}</span>
                <StatusBadge status={status} count={count} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Valor total comercializado
          </h3>
          <p className="text-3xl font-bold text-primary-900">
            {formatCurrency(stats.valorVendido)}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Soma de unidades vendidas (status ≠ Distratado)
          </p>
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Coleções MongoDB no protótipo
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <CollectionInfo
            name="empreendimentos"
            description="Documento + array embarcado de unidades"
          />
          <CollectionInfo
            name="clientes"
            description="Documento + array embarcado de endereços"
          />
          <CollectionInfo
            name="vendedores"
            description="Coleção independente (referenciada em vendas)"
          />
          <CollectionInfo
            name="vendas"
            description="Centro do modelo: clientes, parcelas e pagamentos embarcados"
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-slate-500 uppercase">{label}</span>
        <span className="text-accent-400 text-lg">{accent}</span>
      </div>
      <p className="text-3xl font-bold text-primary-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status, count }: { status: string; count: number }) {
  const cls =
    status === "Vendido"
      ? "badge-green"
      : status === "Reservado"
        ? "badge-yellow"
        : status === "Distratado"
          ? "badge-red"
          : "badge-blue";
  return <span className={cls}>{count}</span>;
}

function CollectionInfo({ name, description }: { name: string; description: string }) {
  return (
    <div className="border border-slate-200 rounded-md p-3">
      <code className="text-primary-500 font-semibold">{name}</code>
      <p className="text-xs text-slate-500 mt-1">{description}</p>
    </div>
  );
}
