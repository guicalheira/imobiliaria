import mongoose, { Schema, InferSchemaType } from "mongoose";

const EnderecoSchema = new Schema(
  {
    logradouro: { type: String, required: true },
    numero: { type: Number, required: true },
    CEP: { type: String, required: true },
    bairro: String,
    cidade: String,
    estado: String,
    complemento: String,
    tipo: { type: String, enum: ["Residencial", "Comercial"], default: "Residencial" },
  },
  { _id: false },
);

const ClienteSchema = new Schema(
  {
    id_cliente: { type: Number, required: true, unique: true, index: true },
    nome: { type: String, required: true },
    CPF: { type: String, required: true, unique: true },
    RG: String,
    data_nascimento: Date,
    profissao: String,
    estado_civil: {
      type: String,
      enum: ["Solteiro", "Casado", "Divorciado", "Viuvo"],
    },
    telefone_residencial: String,
    telefone_comercial: String,
    email: String,
    enderecos: { type: [EnderecoSchema], default: [] },
  },
  { timestamps: true, collection: "clientes" },
);

export type Cliente = InferSchemaType<typeof ClienteSchema>;
export type Endereco = InferSchemaType<typeof EnderecoSchema>;

export default (mongoose.models.Cliente as mongoose.Model<Cliente>) ||
  mongoose.model<Cliente>("Cliente", ClienteSchema);
