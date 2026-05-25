// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Plain = any;

export function serialize<T>(doc: T): T extends null ? null : T extends Array<unknown> ? Plain[] : Plain {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return JSON.parse(JSON.stringify(doc)) as any;
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "—";
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR");
}

export function toInputDate(value: Date | string | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export async function nextId<T extends { [key: string]: unknown }>(
  Model: { findOne: (filter: object) => { sort: (s: object) => { lean: () => Promise<T | null> } } },
  field: string,
): Promise<number> {
  const last = await Model.findOne({}).sort({ [field]: -1 }).lean();
  const current = last && typeof last[field] === "number" ? (last[field] as number) : 0;
  return current + 1;
}
