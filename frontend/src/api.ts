export type Note = {
  id: number;
  title: string;
  summary: string;
  mode: string;
  created: string;
};
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch("/api/" + path, init);
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null)
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : (data?.detail?.[0]?.msg ??
            "Cannot reach the API. Check the backend and refresh."),
    );
  return data;
}
