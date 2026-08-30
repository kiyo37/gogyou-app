"use client";

import { useEffect, useMemo, useState } from "react";
import { getResult } from "../../lib/api";

type ResultItem = {
  result_id: string;
  mbti: string;
  text: string;
  created_at: string;
  confidence?: number;
  confidence_label?: string;
  axis_confidence?: Record<string, number>;
  borderline_axes?: string[];
  five_elements?: Record<string, number>;
  dominant_element?: string;
  weakest_element?: string;
  yin_yang?: { yin?: number; yang?: number; balance?: "yin" | "yang" | "balanced" };
};

const MBTI_TEXT_JA: Record<string, string> = {
  INTJ: "\u6226\u7565\u6027\u304c\u9ad8\u304f\u3001\u5148\u3092\u898b\u901a\u3057\u3066\u69cb\u9020\u5316\u3059\u308b\u3053\u3068\u304c\u5f97\u610f\u306a\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  INTP: "\u5206\u6790\u529b\u3068\u63a2\u7a76\u5fc3\u304c\u5f37\u304f\u3001\u4ed5\u7d44\u307f\u3092\u6df1\u304f\u7406\u89e3\u3059\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ENTJ: "\u76ee\u6a19\u9054\u6210\u306b\u5411\u3051\u3066\u610f\u601d\u6c7a\u5b9a\u3057\u3001\u5b9f\u884c\u3092\u524d\u306b\u9032\u3081\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ENTP: "\u767a\u60f3\u529b\u304c\u9ad8\u304f\u3001\u65b0\u3057\u3044\u8996\u70b9\u3067\u8ab2\u984c\u306b\u5207\u308a\u8fbc\u3080\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  INFJ: "\u6d1e\u5bdf\u529b\u304c\u9ad8\u304f\u3001\u4fa1\u5024\u89b3\u3092\u8ef8\u306b\u4eba\u3068\u672a\u6765\u3092\u8003\u3048\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  INFP: "\u7406\u60f3\u3084\u4fe1\u5ff5\u3092\u5927\u5207\u306b\u3057\u3001\u5185\u7701\u3092\u901a\u3058\u3066\u6210\u9577\u3059\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ENFJ: "\u5468\u56f2\u3092\u652f\u3048\u306a\u304c\u3089\u65b9\u5411\u6027\u3092\u793a\u3057\u3001\u5354\u529b\u3092\u751f\u3080\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ENFP: "\u597d\u5947\u5fc3\u3068\u5171\u611f\u529b\u3067\u4eba\u3092\u3064\u306a\u304e\u3001\u5834\u3092\u524d\u5411\u304d\u306b\u52d5\u304b\u3059\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ISTJ: "\u73fe\u5b9f\u7684\u3067\u8cac\u4efb\u611f\u304c\u5f37\u304f\u3001\u5b89\u5b9a\u3057\u305f\u904b\u7528\u3092\u5f97\u610f\u3068\u3059\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ISFJ: "\u4e01\u5be7\u3067\u601d\u3044\u3084\u308a\u304c\u3042\u308a\u3001\u5b9f\u52d9\u3092\u7740\u5b9f\u306b\u652f\u3048\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ESTJ: "\u5224\u65ad\u304c\u901f\u304f\u3001\u7269\u4e8b\u3092\u6574\u7406\u3057\u3066\u524d\u9032\u3055\u305b\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ESFJ: "\u5354\u8abf\u6027\u304c\u9ad8\u304f\u3001\u5468\u56f2\u306e\u8abf\u548c\u3092\u4fdd\u3061\u306a\u304c\u3089\u6210\u679c\u3092\u51fa\u3059\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ISTP: "\u89b3\u5bdf\u529b\u3068\u5b9f\u8df5\u529b\u304c\u3042\u308a\u3001\u73fe\u5834\u3067\u67d4\u8edf\u306b\u554f\u984c\u89e3\u6c7a\u3059\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ISFP: "\u611f\u6027\u304c\u8c4a\u304b\u3067\u3001\u9759\u304b\u306b\u4fa1\u5024\u3092\u5f62\u306b\u3057\u3066\u3044\u304f\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ESTP: "\u884c\u52d5\u529b\u304c\u9ad8\u304f\u3001\u5909\u5316\u306b\u7d20\u65e9\u304f\u5bfe\u5fdc\u3057\u3066\u7d50\u679c\u3092\u51fa\u3059\u30bf\u30a4\u30d7\u3067\u3059\u3002",
  ESFP: "\u8868\u73fe\u529b\u3068\u89aa\u3057\u307f\u3084\u3059\u3055\u3067\u3001\u4eba\u3084\u5834\u3092\u660e\u308b\u304f\u3059\u308b\u30bf\u30a4\u30d7\u3067\u3059\u3002"
};

const AXIS_META = [
  { key: "EI", i: 0, leftCode: "E", rightCode: "I", left: "\u5916\u5411", right: "\u5185\u5411", label: "\u5916\u5411/\u5185\u5411", className: "axis-ei" },
  { key: "SN", i: 1, leftCode: "S", rightCode: "N", left: "\u611f\u899a", right: "\u76f4\u89b3", label: "\u611f\u899a/\u76f4\u89b3", className: "axis-sn" },
  { key: "TF", i: 2, leftCode: "T", rightCode: "F", left: "\u601d\u8003", right: "\u611f\u60c5", label: "\u601d\u8003/\u611f\u60c5", className: "axis-tf" },
  { key: "JP", i: 3, leftCode: "J", rightCode: "P", left: "\u5224\u65ad", right: "\u77e5\u899a", label: "\u5224\u65ad/\u77e5\u899a", className: "axis-jp" }
];

const ELEMENT_LABEL: Record<string, string> = {
  wood: "\u6728",
  fire: "\u706b",
  earth: "\u571f",
  metal: "\u91d1",
  water: "\u6c34"
};

const AXIS_DESCRIPTION: Record<string, string> = {
  EI: "\u5916\u5411/\u5185\u5411: \u4eba\u3084\u5834\u304b\u3089\u30a8\u30cd\u30eb\u30ae\u30fc\u3092\u5f97\u308b\u304b\u3001\u5185\u7701\u3067\u6574\u3048\u308b\u304b\u306e\u50be\u5411\u3067\u3059\u3002",
  SN: "\u611f\u899a/\u76f4\u89b3: \u4e8b\u5b9f\u30fb\u7d4c\u9a13\u3092\u91cd\u8996\u3059\u308b\u304b\u3001\u53ef\u80fd\u6027\u30fb\u30d1\u30bf\u30fc\u30f3\u3092\u91cd\u8996\u3059\u308b\u304b\u306e\u50be\u5411\u3067\u3059\u3002",
  TF: "\u601d\u8003/\u611f\u60c5: \u8ad6\u7406\u30fb\u57fa\u6e96\u3067\u5224\u65ad\u3059\u308b\u304b\u3001\u4eba\u3078\u306e\u5f71\u97ff\u30fb\u8abf\u548c\u3092\u512a\u5148\u3059\u308b\u304b\u306e\u50be\u5411\u3067\u3059\u3002",
  JP: "\u5224\u65ad/\u77e5\u899a: \u8a08\u753b\u7684\u306b\u6c7a\u3081\u3066\u9032\u3081\u308b\u304b\u3001\u72b6\u6cc1\u306b\u5408\u308f\u305b\u3066\u67d4\u8edf\u306b\u5bfe\u5fdc\u3059\u308b\u304b\u306e\u50be\u5411\u3067\u3059\u3002"
};

const ELEMENT_DESCRIPTION: Record<string, string> = {
  wood: "\u6728: \u6210\u9577\u30fb\u62e1\u5927\u30fb\u6311\u6226\u3002\u65b0\u3057\u3044\u65b9\u5411\u3078\u9032\u3080\u529b\u306b\u95a2\u4fc2\u3057\u307e\u3059\u3002",
  fire: "\u706b: \u8868\u73fe\u30fb\u63a8\u9032\u30fb\u5f71\u97ff\u529b\u3002\u5834\u3092\u52d5\u304b\u3057\u4eba\u3092\u5dfb\u304d\u8fbc\u3080\u529b\u306b\u95a2\u4fc2\u3057\u307e\u3059\u3002",
  earth: "\u571f: \u5b89\u5b9a\u30fb\u8abf\u6574\u30fb\u7d99\u7d9a\u3002\u5168\u4f53\u3092\u652f\u3048\u3066\u30d0\u30e9\u30f3\u30b9\u3092\u4fdd\u3064\u529b\u306b\u95a2\u4fc2\u3057\u307e\u3059\u3002",
  metal: "\u91d1: \u6574\u7406\u30fb\u898f\u5f8b\u30fb\u5206\u6790\u3002\u57fa\u6e96\u3092\u660e\u78ba\u306b\u3057\u3066\u8cea\u3092\u9ad8\u3081\u308b\u529b\u306b\u95a2\u4fc2\u3057\u307e\u3059\u3002",
  water: "\u6c34: \u6d1e\u5bdf\u30fb\u9069\u5fdc\u30fb\u6df1\u6398\u308a\u3002\u5909\u5316\u3092\u8aad\u3093\u3067\u5185\u9762\u3092\u6574\u3048\u308b\u529b\u306b\u95a2\u4fc2\u3057\u307e\u3059\u3002"
};

function confidenceLabelJa(label?: string): string {
  if (label === "high") return "\u9ad8";
  if (label === "medium") return "\u4e2d";
  return "\u4f4e";
}

function balanceLabel(balance?: string): string {
  if (balance === "yin") return "\u9670\u5bc4\u308a";
  if (balance === "yang") return "\u967d\u5bc4\u308a";
  return "\u5747\u8861";
}

function elementClassName(key?: string): string {
  if (!key) return "";
  return `element-${key}`;
}

function axisStrengthText(ratio: number): string {
  if (ratio >= 0.67) return "\u660e\u78ba";
  if (ratio >= 0.34) return "\u4e2d\u9593";
  return "\u62ee\u6297";
}

function buildDetailedText(result: ResultItem) {
  const dominant = ELEMENT_LABEL[result.dominant_element || ""] || "\u4e0d\u660e";
  const weakest = ELEMENT_LABEL[result.weakest_element || ""] || "\u4e0d\u660e";
  const yy = balanceLabel(result.yin_yang?.balance);
  const base = MBTI_TEXT_JA[result.mbti] || result.text || "\u8aac\u660e\u6587\u304c\u3042\u308a\u307e\u305b\u3093";
  const conf = confidenceLabelJa(result.confidence_label);

  return {
    summary: `${base} \u3055\u3089\u306b\u4e94\u884c\u3067\u306f${dominant}\u304c\u4e3b\u8ef8\u3067\u3001${weakest}\u3092\u88dc\u3046\u3068\u884c\u52d5\u306e\u5b89\u5b9a\u611f\u304c\u4e0a\u304c\u308a\u307e\u3059\u3002`,
    work: `\u4ed5\u4e8b: ${result.mbti}\u306e\u5224\u65ad\u30d1\u30bf\u30fc\u30f3\u306f\u3001\u512a\u5148\u9806\u4f4d\u3092\u660e\u78ba\u306b\u3057\u3066\u9032\u884c\u3059\u308b\u5834\u9762\u3067\u5f37\u307f\u304c\u51fa\u3084\u3059\u3044\u3067\u3059\u3002\u78ba\u4fe1\u5ea6\u306f${conf}\u306a\u306e\u3067\u3001\u91cd\u8981\u306a\u6848\u4ef6\u307b\u3069\u3001\u9006\u306e\u8996\u70b9\u3067\u306e\u78ba\u8a8d\u30921\u56de\u5165\u308c\u308b\u3068\u5224\u65ad\u7cbe\u5ea6\u304c\u4e0a\u304c\u308a\u307e\u3059\u3002`,
    relation: `\u5bfe\u4eba: ${yy}\u306e\u72b6\u614b\u3067\u3059\u3002\u76f8\u624b\u304c\u5373\u65ad\u578b\u304b\u614e\u91cd\u578b\u304b\u3092\u898b\u6975\u3081\u3066\u3001\u8aac\u660e\u306e\u9806\u756a\u3092\u5408\u308f\u305b\u308b\u3068\u3001\u8a8d\u8b58\u306e\u3059\u308c\u9055\u3044\u3092\u6e1b\u3089\u305b\u307e\u3059\u3002`,
    risk: `\u6ce8\u610f\u70b9: \u4e0d\u8db3\u5143\u7d20\u304c${weakest}\u306e\u3068\u304d\u306f\u3001\u5224\u65ad\u304c\u504f\u308a\u3084\u3059\u304f\u306a\u308a\u307e\u3059\u3002\u696d\u52d9\u7d42\u4e86\u524d\u306b5\u5206\u306e\u632f\u308a\u8fd4\u308a\u3092\u884c\u3046\u3060\u3051\u3067\u3001\u7fcc\u65e5\u306e\u5224\u65ad\u306e\u5b89\u5b9a\u6027\u304c\u9ad8\u307e\u308a\u307e\u3059\u3002`,
    actions: [
      `${dominant}\u306e\u5f37\u307f\u304c\u751f\u304d\u308b\u5f79\u5272\uff08\u4f01\u753b\u30fb\u8abf\u6574\u30fb\u63a8\u9032\u30fb\u5206\u6790\u306a\u3069\uff09\u3092\u3001\u62c5\u5f53\u696d\u52d9\u306b\u610f\u56f3\u7684\u306b\u7d44\u307f\u8fbc\u3080`,
      `\u91cd\u8981\u306a\u610f\u601d\u6c7a\u5b9a\u3067\u306f\u3001\u5f97\u610f\u8ef8\u3067\u4e00\u5ea6\u7d50\u8ad6\u3092\u4f5c\u3063\u3066\u304b\u3089\u3001\u9006\u8ef8\u306e\u89b3\u70b9\u30921\u3064\u8ffd\u52a0\u3057\u3066\u898b\u76f4\u3059`,
      `${weakest}\u3092\u88dc\u3046\u884c\u52d5\u3092\u9031\u6b21\u30eb\u30fc\u30c6\u30a3\u30f3\u5316\u3057\u3001\u632f\u308a\u8fd4\u308a\u30fb\u76f8\u8ac7\u30fb\u60c5\u5831\u6574\u7406\u306e\u3044\u305a\u308c\u304b\u3092\u6bce\u9031\u5b9f\u65bd\u3059\u308b`
    ]
  };
}

export default function ResultPage() {
  const [result, setResult] = useState<ResultItem | null>(null);
  const [error, setError] = useState("");

  const id = useMemo(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("id") || "";
  }, []);

  useEffect(() => {
    if (!id) {
      setError("\u7d50\u679cID\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093");
      return;
    }
    getResult(id)
      .then((r) => {
        if (!r?.result) throw new Error("not_found");
        setResult(r.result);
      })
      .catch(() => setError("\u7d50\u679c\u306e\u8aad\u307f\u8fbc\u307f\u306b\u5931\u6557\u3057\u307e\u3057\u305f"));
  }, [id]);

  if (error) return <main className="container">{error}</main>;
  if (!result) return <main className="container">{"\u8aad\u307f\u8fbc\u307f\u4e2d..."}</main>;

  const confidence = result.confidence ?? 0;
  const borderline = result.borderline_axes || [];
  const five = result.five_elements || {};
  const axes = result.axis_confidence || {};
  const detail = buildDetailedText(result);

  return (
    <main className="container">
      <section className="hero">
        <p className="eyebrow">RESULT DASHBOARD</p>
        <h1 className="heroTitle">{result.mbti}</h1>
        <p className="lead">{detail.summary}</p>
        <div className="pillRow">
          <span className="pill">{"\u78ba\u4fe1\u5ea6"}: {confidenceLabelJa(result.confidence_label)} ({Math.round(confidence * 100)}%)</span>
          <span className="pill">{"\u9670\u967d"}: {balanceLabel(result.yin_yang?.balance)}</span>
          <span className={`pill elementTag ${elementClassName(result.dominant_element)}`}>
            {"\u4e3b\u5143\u7d20"}: {ELEMENT_LABEL[result.dominant_element || ""] || "\u4e0d\u660e"}
          </span>
        </div>
      </section>

      <section className="resultGrid">
        <div className="card">
          <h3>{"MBTI\u30d0\u30e9\u30f3\u30b9"}</h3>
          {AXIS_META.map((axis) => {
            const value = Math.round((axes[axis.key] || 0) * 100);
            const mbtiChar = result.mbti?.[axis.i];
            const side = mbtiChar === axis.leftCode ? axis.left : axis.right;
            return (
              <div key={axis.key} className="metricRow">
                <div className="metricHeader">
                  <span>{axis.label}</span>
                  <span>{`${side} (${axisStrengthText((axes[axis.key] || 0) as number)}) ${value}%`}</span>
                </div>
                <div className="progressWrap">
                  <div className={`progressBar ${axis.className}`} style={{ width: `${value}%` }} />
                </div>
              </div>
            );
          })}
          {borderline.length > 0 ? (
            <p className="small">{"\u5883\u754c\u306b\u8fd1\u3044\u8ef8"}: {borderline.map((b) => AXIS_META.find((x) => x.key === b)?.label || b).join(" / ")}</p>
          ) : (
            <p className="small">{"\u8ef8\u306e\u504f\u308a\u306f\u6bd4\u8f03\u7684\u306f\u3063\u304d\u308a\u3057\u3066\u3044\u307e\u3059\u3002"}</p>
          )}
          <p className="small" style={{ marginTop: "10px" }}>{"\u25cf MBTI\u5404\u8ef8\u306e\u610f\u5473"}</p>
          {Object.keys(AXIS_DESCRIPTION).map((k) => (
            <p key={k} className="small">{AXIS_DESCRIPTION[k]}</p>
          ))}
        </div>

        <div className="card">
          <h3>{"\u4e94\u884c\u30d0\u30e9\u30f3\u30b9"}</h3>
          {Object.entries(ELEMENT_LABEL).map(([key, label]) => {
            const value = Number(five[key] || 0);
            return (
              <div key={key} className="metricRow">
                <div className="metricHeader">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="progressWrap">
                  <div className={`progressBar ${elementClassName(key)}`} style={{ width: `${value}%` }} />
                </div>
              </div>
            );
          })}
          <p className="small">{"\u9670\u967d"}: {"\u9670"} {result.yin_yang?.yin ?? 0}% / {"\u967d"} {result.yin_yang?.yang ?? 0}%</p>
          <p className="small">{"\u4e0d\u8db3\u5143\u7d20"}: {ELEMENT_LABEL[result.weakest_element || ""] || "\u4e0d\u660e"}</p>
          <p className="small" style={{ marginTop: "10px" }}>{"\u25cf \u4e94\u884c\u5404\u9805\u76ee\u306e\u610f\u5473"}</p>
          {Object.keys(ELEMENT_DESCRIPTION).map((k) => (
            <p key={k} className="small">{ELEMENT_DESCRIPTION[k]}</p>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>{"\u3088\u308a\u5177\u4f53\u7684\u306a\u89e3\u91c8"}</h3>
        <p className="small">{detail.work}</p>
        <p className="small">{detail.relation}</p>
        <p className="small">{detail.risk}</p>
      </section>

      <section className="card">
        <h3>{"\u5b9f\u8df5\u30a2\u30af\u30b7\u30e7\u30f3\uff083\u3064\uff09"}</h3>
        {detail.actions.map((a, i) => (
          <p key={i} className="small">{`${i + 1}. ${a}`}</p>
        ))}
        <p className="small">{result.created_at}</p>
      </section>
    </main>
  );
}
