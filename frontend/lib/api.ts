const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

async function toJson(res: Response) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((body && body.error) || "request_failed");
  return body;
}

export async function postDiagnose(payload: unknown) {
  const res = await fetch(`${API_BASE}/diagnose`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  return toJson(res);
}

export async function getResult(id: string) {
  const res = await fetch(`${API_BASE}/result/${encodeURIComponent(id)}`);
  return toJson(res);
}

export async function getHistory(token: string) {
  const res = await fetch(`${API_BASE}/me/history`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return toJson(res);
}