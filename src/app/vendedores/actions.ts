"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dbConnect } from "@/lib/mongodb";
import Vendedor from "@/models/Vendedor";

function buildPayload(formData: FormData) {
  return {
    nome: formData.get("nome") as string,
    CPF: formData.get("CPF") as string,
    telefone: (formData.get("telefone") as string) || undefined,
    CRECI: formData.get("CRECI") as string,
  };
}

export async function createVendedor(formData: FormData) {
  await dbConnect();
  const last = await Vendedor.findOne({}).sort({ id_vendedor: -1 }).lean();
  const id_vendedor = (last?.id_vendedor ?? 0) + 1;
  await Vendedor.create({ id_vendedor, ...buildPayload(formData) });
  revalidatePath("/vendedores");
  redirect("/vendedores");
}

export async function updateVendedor(id: string, formData: FormData) {
  await dbConnect();
  await Vendedor.findByIdAndUpdate(id, buildPayload(formData));
  revalidatePath("/vendedores");
  redirect("/vendedores");
}

export async function deleteVendedor(id: string) {
  await dbConnect();
  await Vendedor.findByIdAndDelete(id);
  revalidatePath("/vendedores");
}
