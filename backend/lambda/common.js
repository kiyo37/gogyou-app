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
  const axisWeightSums = { EI: 0, SN: 0, TF: 0, JP: 0 };

  const elementKeys = ["wood", "fire", "earth", "metal", "water"];
  const elementScores = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const polarityScores = { yin: 0, yang: 0 };

  const safeAnswers = answers || {};

  for (const q of config.questions || []) {
    const w = Number(q.weight || 1);
    axisWeightSums[q.axis] += w;

    if (safeAnswers[q.id] === undefined || safeAnswers[q.id] === null) continue;

    const raw = Number(safeAnswers[q.id]);
    if (!Number.isFinite(raw)) continue;
    const normalized = Math.max(0, Math.min(4, raw));

    const centered = normalized - 2;
    const positive = axes[q.axis] && axes[q.axis][0] === q.direction;
    const signed = positive ? centered : -centered;
    axisScores[q.axis] += signed * w;

    if (elementKeys.includes(q.element)) {
      elementScores[q.element] += (normalized / 4) * w;
    }
    if (q.polarity === "yin" || q.polarity === "yang") {
      polarityScores[q.polarity] += (normalized / 4) * w;
    }
  }

  const mbti = ["EI", "SN", "TF", "JP"]
    .map((axis) => (axisScores[axis] >= 0 ? axes[axis][0] : axes[axis][1]))
    .join("");

  const axisConfidence = {};
  const borderlineAxes = [];
  let confidenceSum = 0;
  let confidenceCount = 0;

  for (const axis of ["EI", "SN", "TF", "JP"]) {
    const maxAbs = Math.max(1, axisWeightSums[axis] * 2);
    const ratio = Math.min(1, Math.abs(axisScores[axis]) / maxAbs);
    axisConfidence[axis] = Number(ratio.toFixed(3));
    confidenceSum += ratio;
    confidenceCount += 1;

    if (Math.abs(axisScores[axis]) <= Math.max(1, maxAbs * 0.2)) {
      borderlineAxes.push(axis);
    }
  }

  const confidence = Number((confidenceSum / Math.max(1, confidenceCount)).toFixed(3));
  let confidenceLabel = "low";
  if (confidence >= 0.67) confidenceLabel = "high";
  else if (confidence >= 0.34) confidenceLabel = "medium";

  const elementTotal = elementKeys.reduce((sum, k) => sum + elementScores[k], 0);
  const fiveElements = {};
  for (const k of elementKeys) {
    fiveElements[k] =
      elementTotal > 0 ? Number(((elementScores[k] / elementTotal) * 100).toFixed(1)) : 0;
  }
  const dominantElement = elementKeys.reduce((a, b) =>
    fiveElements[a] >= fiveElements[b] ? a : b
  );
  const weakestElement = elementKeys.reduce((a, b) =>
    fiveElements[a] <= fiveElements[b] ? a : b
  );

  const polarityTotal = polarityScores.yin + polarityScores.yang;
  const yinRatio =
    polarityTotal > 0 ? Number(((polarityScores.yin / polarityTotal) * 100).toFixed(1)) : 0;
  const yangRatio =
    polarityTotal > 0 ? Number(((polarityScores.yang / polarityTotal) * 100).toFixed(1)) : 0;
  const yinYang = {
    yin: yinRatio,
    yang: yangRatio,
    balance:
      Math.abs(yinRatio - yangRatio) <= 10
        ? "balanced"
        : yinRatio > yangRatio
          ? "yin"
          : "yang"
  };

  return {
    mbti,
    scores: axisScores,
    text: (config.templates && config.templates[mbti]) || "",
    confidence,
    confidence_label: confidenceLabel,
    axis_confidence: axisConfidence,
    borderline_axes: borderlineAxes,
    five_elements: fiveElements,
    dominant_element: dominantElement,
    weakest_element: weakestElement,
    yin_yang: yinYang
  };
};
