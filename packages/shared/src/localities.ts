export async function getLocalities(
  base: string,
  signal: AbortSignal,
): Promise<string[]> {
  const response = await fetch(base.replace(/\/$/, "") + "/localities", {
    signal,
  });
  if (!response.ok) throw new Error("Localities unavailable");
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every((item) => typeof item === "string")) {
    throw new Error("Invalid locality response");
  }
  return data;
}
