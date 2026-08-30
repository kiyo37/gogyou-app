"use client";

import { useEffect, useMemo, useState } from "react";
import { postDiagnose } from "../../lib/api";
import { loadConfig } from "../../lib/config";

type Question = { id: string; text: string };
type Config = { questions: Question[] };

const LEVEL_TEXT = [
  "まったく当てはまらない",
  "あまり当てはまらない",
  "どちらかといえば当てはまらない",
  "どちらかといえば当てはまる",
  "とても当てはまる"
];

const QUESTION_TEXT_JA: Record<string, string> = {
  q1: "初対面でも自分から話しかけるほうだ",
  q2: "一人で過ごす時間があると元気が戻る",
  q3: "会議や雑談で自分から発言することが多い",
  q4: "大人数の場に長くいると疲れやすい",
  q5: "考えをまとめるときはまず話してみることが多い",
  q6: "直感よりも、具体的な事実を重視する",
  q7: "目の前の現実より、可能性や未来の話に惹かれる",
  q8: "手順が明確な説明のほうが理解しやすい",
  q9: "比喩や抽象表現から意味を読み取るのが得意だ",
  q10: "過去にうまくいった方法を使うと安心できる",
  q11: "判断するときは感情よりも論理を優先する",
  q12: "判断するときは合理性よりも人への配慮を優先する",
  q13: "意見が対立したら、調和より正しさを重視する",
  q14: "結論だけでなく、伝え方も同じくらい重要だ",
  q15: "ルールは全員に同じ基準で適用すべきだと思う",
  q16: "予定を立てて計画的に進めるのが好きだ",
  q17: "状況に合わせて柔軟に進めるほうが合っている",
  q18: "締切前に余裕を持って終わらせることが多い",
  q19: "計画が途中で変わってもあまりストレスを感じない",
  q20: "選択肢を残すより早めに決めたい"
};

export default function DiagnosePage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadConfig()
      .then((loaded) => {
        setConfig(loaded);
        const initial: Record<string, number> = {};
        for (const q of loaded.questions) initial[q.id] = 2;
        setAnswers(initial);
      })
      .catch(() => setError("質問の読み込みに失敗しました"));
  }, []);

  const nonNeutralCount = useMemo(
    () => Object.values(answers).filter((v) => v !== 2).length,
    [answers]
  );

  if (!config) return <main className="container">読み込み中...</main>;

  const total = config.questions.length;
  const current = config.questions[currentIndex];
  const currentValue = answers[current.id] ?? 2;
  const progress = ((currentIndex + 1) / total) * 100;

  async function onSubmit() {
    if (nonNeutralCount < 3) {
      setError("回答が中立に偏っています。少なくとも3問は 0/1/3/4 を選んでください。");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const result = await postDiagnose({ answers });
      if (!result?.result_id) throw new Error("missing_result_id");
      window.location.href = `/result/?id=${encodeURIComponent(result.result_id)}`;
    } catch {
      setError("診断の送信に失敗しました");
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <section className="card">
        <p className="eyebrow">DIAGNOSE FLOW</p>
        <h1 style={{ marginTop: 0 }}>診断フォーム</h1>
        <div className="progressWrap">
          <div className="progressBar" style={{ width: `${progress}%` }} />
        </div>
        <p className="small">
          質問 {currentIndex + 1} / {total} ・ 非中立回答 {nonNeutralCount} / {total}
        </p>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, lineHeight: 1.5 }}>{QUESTION_TEXT_JA[current.id] || current.text}</h2>
        <p className="small">現在の回答: {currentValue}（{LEVEL_TEXT[currentValue]}）</p>
        <div className="optionGrid">
          {[0, 1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              className={`optionBtn ${currentValue === n ? "active" : ""}`}
              onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: n }))}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: "14px" }}>
          <button
            type="button"
            className="button secondary"
            onClick={() => setCurrentIndex((v) => Math.max(0, v - 1))}
            disabled={currentIndex === 0}
          >
            前の質問
          </button>
          {currentIndex < total - 1 ? (
            <button
              type="button"
              className="button"
              onClick={() => setCurrentIndex((v) => Math.min(total - 1, v + 1))}
            >
              次の質問
            </button>
          ) : (
            <button type="button" className="button" onClick={onSubmit} disabled={loading}>
              {loading ? "送信中..." : "診断結果を見る"}
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <p className="small">0: まったく当てはまらない / 4: とても当てはまる</p>
        <p className="small">迷った時は 2 以外を選ぶと判定が明確になります。</p>
        {error ? <p className="small">{error}</p> : null}
      </section>
    </main>
  );
}
