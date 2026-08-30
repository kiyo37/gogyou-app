"use strict";

const AWS = require("aws-sdk");
const { score, json, newId, getUserId } = require("./common");

const ddb = new AWS.DynamoDB.DocumentClient();
const s3 = new AWS.S3();

let cache = null;

async function loadConfig() {
  if (cache) return cache;
  const bucket = process.env.CONFIG_BUCKET;
  const key = process.env.CONFIG_KEY || "config.json";
  if (!bucket) throw new Error("CONFIG_BUCKET is required");

  const obj = await s3.getObject({ Bucket: bucket, Key: key }).promise();
  cache = JSON.parse(obj.Body.toString("utf-8"));
  return cache;
}

exports.handler = async (event) => {
  const userId = getUserId(event);
  if (!userId) return json(401, { error: "unauthorized" });

  try {
    const body = JSON.parse(event.body || "{}");
    const config = await loadConfig();
    const scored = score(config, body.answers || {});

    const item = {
      result_id: newId(),
      created_at: new Date().toISOString(),
      anon_id: newId(),
      user_id: userId,
      answers: body.answers || {},
      mbti: scored.mbti,
      scores: scored.scores,
      text: scored.text,
      confidence: scored.confidence,
      confidence_label: scored.confidence_label,
      axis_confidence: scored.axis_confidence,
      borderline_axes: scored.borderline_axes,
      five_elements: scored.five_elements,
      dominant_element: scored.dominant_element,
      weakest_element: scored.weakest_element,
      yin_yang: scored.yin_yang
    };

    await ddb.put({ TableName: process.env.RESULTS_TABLE, Item: item }).promise();
    return json(200, { result_id: item.result_id });
  } catch (err) {
    return json(500, { error: err.message || "internal_error" });
  }
};
