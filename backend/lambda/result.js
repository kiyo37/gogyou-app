"use strict";

const AWS = require("aws-sdk");
const { json } = require("./common");

const ddb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  try {
    const id = event?.pathParameters?.id;
    if (!id) return json(400, { error: "id_required" });

    const res = await ddb.get({
      TableName: process.env.RESULTS_TABLE,
      Key: { result_id: id }
    }).promise();

    if (!res.Item) return json(404, { error: "not_found" });
    return json(200, { result: res.Item });
  } catch (err) {
    return json(500, { error: err.message || "internal_error" });
  }
};