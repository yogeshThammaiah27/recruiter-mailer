// Small fetch helper for the /api routes. Throws an Error with .status and .data on failure.
export async function api(path, { body, headers = {}, method } = {}) {
  const init =
    body !== undefined
      ? {
          method: method || "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify(body),
        }
      : { method: method || "GET", headers };
  const res = await fetch(`/api/${path}`, init);
  const data = await res.json().catch(() => ({ error: `Server returned ${res.status}` }));
  if (!res.ok) {
    const err = new Error(data.error || `Server returned ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
