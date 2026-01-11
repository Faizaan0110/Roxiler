const API = import.meta.env.VITE_API_URL;

export async function api(path, { method = "GET", token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error || "RequestFailed";
    const details = data?.details ? JSON.stringify(data.details) : "";
    throw new Error(details ? `${msg}: ${details}` : msg);
  }
  return data;
}
