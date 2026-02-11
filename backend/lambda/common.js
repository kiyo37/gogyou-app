"use strict";

exports.json = function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS"
    },
    body: JSON.stringify(body)
  };
};

exports.getUserId = function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
};

exports.newId = function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for runtimes where randomUUID is unavailable.
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
};

exports.score = function score(config, answers) {
  const axes = {
    EI: ["E", "I"],
    SN: ["S", "N"],
    TF: ["T", "F"],
    JP: ["J", "P"]
  };
  const axisScores = { EI: 0, SN: 0, TF: 0, JP: 0 };
  const safeAnswers = answers || {};

  for (const q of config.questions || []) {
    if (safeAnswers[q.id] === undefined || safeAnswers[q.id] === null) continue;
    const raw = Number(safeAnswers[q.id]);
    if (!Number.isFinite(raw)) continue;
    const centered = raw - 2;
    const positive = axes[q.axis] && axes[q.axis][0] === q.direction;
    const signed = positive ? centered : -centered;
    axisScores[q.axis] += signed * (q.weight || 1);
  }

  const mbti = ["EI", "SN", "TF", "JP"]
    .map((axis) => (axisScores[axis] >= 0 ? axes[axis][0] : axes[axis][1]))
    .join("");

  return {
    mbti,
    scores: axisScores,
    text: (config.templates && config.templates[mbti]) || ""
  };
};