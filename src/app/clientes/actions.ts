"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dbConnect } from "@/lib/mongodb";
import Cliente from "@/models/Cliente";

function parseEnderecos(formData: FormData) {
  const enderecos: Record<string, string>[] = [];
  const tipos = formData.getAll("end_tipo") as string[];
  const logradouros = formData.getAll("end_logradouro") as string[];
  const numeros = formData.getAll("end_numero") as string[];
  const ceps = formData.getAll("end_cep") as string[];
  const bairros = formData.getAll("end_bairro") as string[];
  const cidades = formData.getAll("end_cidade") as string[];
  const estados = formData.getAll("end_estado") as string[];
  const complementos = formData.getAll("end_complemento") as string[];

  for (let i = 0; i < logradouros.length; i++) {
    if (!logradouros[i] || !ceps[i]) continue;
    enderecos.push({
      tipo: tipos[i] || "Residencial",
      logradouro: logradouros[i],
      numero: numeros[i],
      CEP: ceps[i],
      bairro: bairros[i] || "",
      cidade: cidades[i] || "",
      estado: estados[i] || "",
      complemento: complementos[i] || "",
    });
  }
  return enderecos;
}

function buildPayload(formData: FormData) {
  const dn = (formData.get("data_nascimento") as string) || "";
  return {
    nome: formData.get("nome") as string,
    CPF: formData.get("CPF") as string,
    RG: (formData.get("RG") as string) || undefined,
    data_nascimento: dn ? new Date(dn) : undefined,
    profissao: (formData.get("profissao") as string) || undefined,
    estado_civil: (formData.get("estado_civil") as string) || undefined,
    telefone_residencial: (formData.get("telefone_residencial") as string) || undefined,
    telefone_comercial: (formData.get("telefone_comercial") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    enderecos: parseEnderecos(formData).map((e) => ({
      ...e,
      numero: parseInt(e.numero) || 0,
    })),
  };
}

export async function createCliente(formData: FormData) {
  await dbConnect();
  const last = await Cliente.findOne({}).sort({ id_cliente: -1 }).lean();
  const id_cliente = (last?.id_cliente ?? 0) + 1;
  await Cliente.create({ id_cliente, ...buildPayload(formData) });
  revalidatePath("/clientes");
  redirect("/clientes");
}

export async function updateCliente(id: string, formData: FormData) {
  await dbConnect();
  await Cliente.findByIdAndUpdate(id, buildPayload(formData));
  revalidatePath("/clientes");
  redirect("/clientes");
}

export async function deleteCliente(id: string) {
  await dbConnect();
  await Cliente.findByIdAndDelete(id);
  revalidatePath("/clientes");
}
