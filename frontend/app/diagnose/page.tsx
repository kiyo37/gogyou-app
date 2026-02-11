"use client";

import { useEffect, useState } from "react";
import { postDiagnose } from "../../lib/api";
import { loadConfig } from "../../lib/config";

type Question = { id: string; text: string };

type Config = { questions: Question[] };

export default function DiagnosePage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadConfig().then(setConfig).catch(() => setError("Failed to load questions"));
  }, []);

  async function onSubmit() {
    try {
      setLoading(true);
      setError("");
      const result = await postDiagnose({ answers });
      if (!result?.result_id) throw new Error("missing_result_id");
      window.location.href = `/result/?id=${encodeURIComponent(result.result_id)}`;
    } catch {
      setError("Failed to submit diagnose");
      setLoading(false);
    }
  }

  if (!config) {
    return <main className="container">loading...</main>;
  }

  return (
    <main className="container">
      <h1>Diagnose Form</h1>
      {config.questions.map((q) => (
        <div className="card" key={q.id}>
          <p>{q.text}</p>
          <input
            type="range"
            min="0"
            max="4"
            defaultValue={2}
            onChange={(e) => setAnswers({ ...answers, [q.id]: Number(e.target.value) })}
          />
        </div>
      ))}
      <div className="row">
        <button className="button" onClick={onSubmit} disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
      {error ? <p className="small">{error}</p> : null}
    </main>
  );
}