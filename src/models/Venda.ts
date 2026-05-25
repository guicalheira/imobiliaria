import mongoose, { Schema, InferSchemaType } from "mongoose";

const PagamentoSchema = new Schema(
  {
    data_pagamento: { type: Date, required: true },
    valor_pago: { type: Number, required: true },
    forma_pagamento: {
      type: String,
      enum: ["Boleto", "Cartao", "Dinheiro", "Transferencia", "Outro"],
      default: "Boleto",
    },
    juros: { type: Number, default: 0 },
  },
  { _id: false },
);

const ParcelaSchema = new Schema(
  {
    numero_parcela: { type: Number, required: true },
    valor: { type: Number, required: true },
    data_vencimento: Date,
    status_parcela: {
      type: String,
      enum: ["Paga", "Em aberto", "Atrasada"],
      default: "Em aberto",
    },
    pagamento: { type: PagamentoSchema, default: null },
  },
  { _id: false },
);

const VendedorRefSchema = new Schema(
  {
    id_vendedor: { type: Number, required: true },
    nome: { type: String, required: true },
    CRECI: String,
  },
  { _id: false },
);

const UnidadeRefSchema = new Schema(
  {
    id_unidade: { type: Number, required: true },
    id_empreendimento: { type: Number, required: true },
    nome_empreendimento: String,
    valor: { type: Number, required: true },
  },
  { _id: false },
);

const ClienteVendaSchema = new Schema(
  {
    id_cliente: { type: Number, required: true },
    nome: { type: String, required: true },
    responsavel_financeiro: { type: Boolean, default: false },
  },
  { _id: false },
);

const VendaSchema = new Schema(
  {
    id_venda: { type: Number, required: true, unique: true, index: true },
    data_entrada: Date,
    data_venda: { type: Date, required: true },
    quant_parcelas: { type: Number, default: 0 },
    valor_entrada: { type: Number, default: 0 },
    status_venda: {
      type: String,
      enum: ["Liquidado", "Transferido", "Distratado", "Financiado"],
      default: "Financiado",
    },
    data_distrato: Date,
    motivo_distrato: String,
    vendedor: { type: VendedorRefSchema, required: true },
    unidade: { type: UnidadeRefSchema, required: true },
    clientes: { type: [ClienteVendaSchema], default: [] },
    parcelas: { type: [ParcelaSchema], default: [] },
  },
  { timestamps: true, collection: "vendas" },
);

export type Venda = InferSchemaType<typeof VendaSchema>;
export type Parcela = InferSchemaType<typeof ParcelaSchema>;
export type Pagamento = InferSchemaType<typeof PagamentoSchema>;

export default (mongoose.models.Venda as mongoose.Model<Venda>) ||
  mongoose.model<Venda>("Venda", VendaSchema);
