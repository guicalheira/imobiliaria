import mongoose, { Schema, InferSchemaType } from "mongoose";

const UnidadeSchema = new Schema(
  {
    id_unidade: { type: Number, required: true },
    numero: { type: Number, required: true },
    quadra: String,
    valor: { type: Number, required: true },
    area: Number,
    tipo: { type: String, enum: ["lote", "apartamento", "casa"], required: true },
    status_unidade: {
      type: String,
      enum: ["Vendido", "Em aberto", "Distratado", "Reservado"],
      default: "Em aberto",
    },
  },
  { _id: false },
);

const EmpreendimentoSchema = new Schema(
  {
    id_empreendimento: { type: Number, required: true, unique: true, index: true },
    nome: { type: String, required: true },
    unidades: { type: [UnidadeSchema], default: [] },
  },
  { timestamps: true, collection: "empreendimentos" },
);

export type Unidade = InferSchemaType<typeof UnidadeSchema>;
export type Empreendimento = InferSchemaType<typeof EmpreendimentoSchema>;

export default (mongoose.models.Empreendimento as mongoose.Model<Empreendimento>) ||
  mongoose.model<Empreendimento>("Empreendimento", EmpreendimentoSchema);
