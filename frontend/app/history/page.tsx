"use client";

import { useEffect, useState } from "react";
import { getHistory } from "../../lib/api";
import { getToken, loginUrl } from "../../lib/auth";

type HistoryItem = {
  result_id: string;
  mbti: string;
  created_at: string;
};

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const token = getToken();

  useEffect(() => {
    if (!token) return;
    getHistory(token).then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, [token]);

  if (!token) {
    return (
      <main className="container">
        <h1>History</h1>
        <a className="button" href={loginUrl()}>
          Login with Google
        </a>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>History</h1>
      {items.length === 0 ? <p>No history yet.</p> : null}
      {items.map((it) => (
        <div key={it.result_id} className="card">
          <a href={`/result/?id=${encodeURIComponent(it.result_id)}`}>{it.mbti || "Unknown"}</a>
          <div className="small">{it.created_at}</div>
        </div>
      ))}
    </main>
  );
}