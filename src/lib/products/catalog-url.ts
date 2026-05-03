export function catalogHref(page: number, q?: string | null) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (q && q.trim()) params.set("q", q.trim());
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
