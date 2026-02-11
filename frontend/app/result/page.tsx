"use client";

import { useEffect, useMemo, useState } from "react";
import { getResult } from "../../lib/api";

type ResultItem = {
  result_id: string;
  mbti: string;
  text: string;
  created_at: string;
  scores?: Record<string, number>;
};

export default function ResultPage() {
  const [result, setResult] = useState<ResultItem | null>(null);
  const [error, setError] = useState("");

  const id = useMemo(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("id") || "";
  }, []);

  useEffect(() => {
    if (!id) {
      setError("Missing id");
      return;
    }
    getResult(id)
      .then((r) => {
        if (!r?.result) throw new Error("not_found");
        setResult(r.result);
      })
      .catch(() => setError("Failed to load result"));
  }, [id]);

  if (error) return <main className="container">{error}</main>;
  if (!result) return <main className="container">loading...</main>;

  return (
    <main className="container">
      <h1>Result</h1>
      <div className="card">
        <h2>{result.mbti}</h2>
        <p>{result.text || "No template text"}</p>
        <p className="small">{result.created_at}</p>
      </div>
    </main>
  );
}