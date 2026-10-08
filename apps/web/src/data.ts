import type { Structure, LogEntry } from "@ember/schemas";
export type Data = { structures: Structure[]; log: LogEntry[] };
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export async function loadData(): Promise<Data> {
  const g = async <T,>(n: string) => (await fetch(`${base}/data/${n}.json`)).json() as Promise<T>;
  const [structures, log] = await Promise.all([g<Structure[]>("structures"), g<LogEntry[]>("log")]);
  return { structures, log };
}
