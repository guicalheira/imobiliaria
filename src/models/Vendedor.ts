import mongoose, { Schema, InferSchemaType } from "mongoose";

const VendedorSchema = new Schema(
  {
    id_vendedor: { type: Number, required: true, unique: true, index: true },
    nome: { type: String, required: true },
    CPF: { type: String, required: true, unique: true },
    telefone: String,
    CRECI: { type: String, required: true },
  },
  { timestamps: true, collection: "vendedores" },
);

export type Vendedor = InferSchemaType<typeof VendedorSchema>;

export default (mongoose.models.Vendedor as mongoose.Model<Vendedor>) ||
  mongoose.model<Vendedor>("Vendedor", VendedorSchema);
