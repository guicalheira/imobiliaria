# Protótipo Imobiliária — MongoDB

Protótipo da interface de gerenciamento da imobiliária descrita no projeto de
**Banco de Dados II** (IFBA, Campus Vitória da Conquista). A modelagem MongoDB
segue exatamente o que foi apresentado na apresentação parcial:

- 4 coleções com abordagem **híbrida** (embedding + referência)
- `empreendimentos` com array embarcado de `unidades`
- `clientes` com array embarcado de `enderecos`
- `vendedores` como coleção independente (referenciada em `vendas`)
- `vendas` como centro do modelo: agrega `vendedor` (ref), `unidade` (ref),
  `clientes` (embedded) e `parcelas` com `pagamento` aninhado

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Mongoose** para acesso ao MongoDB
- **Tailwind CSS** para o visual
- Server Actions para todas as mutações (sem API REST manual)

## Pré-requisitos

- Node.js 18.18 ou superior
- MongoDB rodando localmente (ou um Atlas) — porta padrão `27017`

## Instalação

```bash
npm install
```

Copie o arquivo de variáveis de ambiente e ajuste a string de conexão se
necessário:

```bash
cp .env.local.example .env.local
```

`.env.local`:

```
MONGODB_URI=mongodb://localhost:27017/imobiliaria
```

## Popular o banco com dados de exemplo

```bash
npm run seed
```

Isso cria 4 clientes, 2 vendedores, 3 empreendimentos (com unidades em vários
status) e 3 vendas — incluindo uma venda **financiada com pagamentos parciais**,
uma **liquidada** e uma **distratada com motivo registrado**.

## Rodar em desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx                  # Dashboard
│   ├── clientes/                 # CRUD de clientes (enderecos embedded)
│   ├── vendedores/               # CRUD de vendedores
│   ├── empreendimentos/          # CRUD de empreendimentos + unidades embedded
│   └── vendas/                   # CRUD de vendas + parcelas/pagamentos embedded
├── components/
│   ├── Sidebar.tsx
│   ├── PageHeader.tsx
│   └── DeleteButton.tsx
├── lib/
│   ├── mongodb.ts                # Conexão com cache global
│   ├── utils.ts                  # Helpers (formatação, serialização)
│   └── seed.ts                   # Script de seed
└── models/
    ├── Cliente.ts
    ├── Vendedor.ts
    ├── Empreendimento.ts
    └── Venda.ts
```

## O que o protótipo demonstra

| Funcionalidade | Onde ver |
|---|---|
| Dashboard com agregação `$group` por status das unidades | `/` |
| CRUD de clientes com array embarcado de endereços | `/clientes` |
| CRUD de vendedores (coleção independente) | `/vendedores` |
| Empreendimento com gerenciamento das unidades embarcadas | `/empreendimentos/[id]` |
| Venda completa: parcelas geradas automaticamente + registro de pagamentos | `/vendas/novo` e `/vendas/[id]` |
| Distrato com data e motivo (melhoria M3) | tela de detalhes de uma venda |
| Responsável financeiro entre múltiplos compradores (melhoria M2) | tela de nova venda |
| Visualização do documento JSON da venda | `/vendas/[id]` → "Ver documento MongoDB" |

## Notas técnicas

- A atualização de status da unidade (`Em aberto` → `Vendido`) acontece de
  forma transversal ao criar uma venda, demonstrando como a desnormalização
  do modelo MongoDB exige sincronização explícita.
- Quando todas as parcelas de uma venda são marcadas como `Paga`, a venda é
  automaticamente promovida para `status_venda: "Liquidado"`.
- IDs sequenciais (`id_cliente`, `id_venda` etc.) são gerados sob demanda
  procurando o maior valor existente — adequado para protótipo, não para
  produção concorrente.
