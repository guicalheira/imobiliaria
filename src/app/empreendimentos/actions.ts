"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dbConnect } from "@/lib/mongodb";
import Empreendimento from "@/models/Empreendimento";

export async function createEmpreendimento(formData: FormData) {
  await dbConnect();
  const last = await Empreendimento.findOne({}).sort({ id_empreendimento: -1 }).lean();
  const id_empreendimento = (last?.id_empreendimento ?? 0) + 1;
  await Empreendimento.create({
    id_empreendimento,
    nome: formData.get("nome") as string,
    unidades: [],
  });
  revalidatePath("/empreendimentos");
  redirect("/empreendimentos");
}

export async function updateEmpreendimento(id: string, formData: FormData) {
  await dbConnect();
  await Empreendimento.findByIdAndUpdate(id, {
    nome: formData.get("nome") as string,
  });
  revalidatePath("/empreendimentos");
  redirect(`/empreendimentos/${id}`);
}

export async function deleteEmpreendimento(id: string) {
  await dbConnect();
  await Empreendimento.findByIdAndDelete(id);
  revalidatePath("/empreendimentos");
}

export async function addUnidade(empId: string, formData: FormData) {
  await dbConnect();
  const emp = await Empreendimento.findById(empId);
  if (!emp) throw new Error("Empreendimento não encontrado");

  const maxId = emp.unidades.reduce(
    (max: number, u) => Math.max(max, (u.id_unidade as number) ?? 0),
    0,
  );

  emp.unidades.push({
    id_unidade: maxId + 1,
    numero: parseInt(formData.get("numero") as string) || 0,
    quadra: (formData.get("quadra") as string) || undefined,
    valor: parseFloat(formData.get("valor") as string) || 0,
    area: parseFloat(formData.get("area") as string) || undefined,
    tipo: formData.get("tipo") as "lote" | "apartamento" | "casa",
    status_unidade: (formData.get("status_unidade") as
      | "Vendido"
      | "Em aberto"
      | "Distratado"
      | "Reservado") || "Em aberto",
  });

  await emp.save();
  revalidatePath(`/empreendimentos/${empId}`);
}

export async function updateUnidade(
  empId: string,
  idUnidade: number,
  formData: FormData,
) {
  await dbConnect();
  const emp = await Empreendimento.findById(empId);
  if (!emp) throw new Error("Empreendimento não encontrado");

  const unidade = emp.unidades.find((u) => u.id_unidade === idUnidade);
  if (!unidade) throw new Error("Unidade não encontrada");

  unidade.numero = parseInt(formData.get("numero") as string) || 0;
  unidade.quadra = (formData.get("quadra") as string) || undefined;
  unidade.valor = parseFloat(formData.get("valor") as string) || 0;
  unidade.area = parseFloat(formData.get("area") as string) || undefined;
  unidade.tipo = formData.get("tipo") as "lote" | "apartamento" | "casa";
  unidade.status_unidade = formData.get("status_unidade") as
    | "Vendido"
    | "Em aberto"
    | "Distratado"
    | "Reservado";

  await emp.save();
  revalidatePath(`/empreendimentos/${empId}`);
}

export async function deleteUnidade(empId: string, idUnidade: number) {
  await dbConnect();
  await Empreendimento.findByIdAndUpdate(empId, {
    $pull: { unidades: { id_unidade: idUnidade } },
  });
  revalidatePath(`/empreendimentos/${empId}`);
}
