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
        <h1>履歴</h1>
        <a className="button" href={loginUrl()}>
          Googleでログイン
        </a>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>履歴</h1>
      {items.length === 0 ? <p>履歴はまだありません。</p> : null}
      {items.map((it) => (
        <div key={it.result_id} className="card">
          <a href={`/result/?id=${encodeURIComponent(it.result_id)}`}>{it.mbti || "不明"}</a>
          <div className="small">{it.created_at}</div>
        </div>
      ))}
    </main>
  );
}
