export async function api<T = void>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch("/api/" + path, init);
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const detail = data?.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : (detail?.[0]?.msg ?? "Request failed. Check the backend and retry."),
    );
  }
  if (res.status === 204 || res.status === 205) return undefined as T;
  return res.json();
}
