"use strict";

const AWS = require("aws-sdk");
const { json, getUserId } = require("./common");

const ddb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  const userId = getUserId(event);
  if (!userId) return json(401, { error: "unauthorized" });

  try {
    const res = await ddb.query({
      TableName: process.env.RESULTS_TABLE,
      IndexName: process.env.RESULTS_GSI || "gsi_user_created",
      KeyConditionExpression: "user_id = :uid",
      ExpressionAttributeValues: {
        ":uid": userId
      },
      ScanIndexForward: false
    }).promise();

    return json(200, { items: res.Items || [] });
  } catch (err) {
    return json(500, { error: err.message || "internal_error" });
  }
};