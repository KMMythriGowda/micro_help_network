import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { randomUUID } from "crypto";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME!;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { title, description, location, category, urgency } = body;

    if (!title || !description || !location || !category || !urgency) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Missing required fields" }),
      };
    }

    const now = Date.now();
    const item = {
      id: randomUUID(),
      title,
      description,
      location,
      category,
      urgency,
      status: "pending",
      volunteer: null,
      createdAt: now,
      expiresAt: now + 86400000,
      ttl: Math.floor(now / 1000) + 86400,
    };

    await client.send(new PutCommand({ TableName: TABLE, Item: item }));

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify(item),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Internal server error" }),
    };
  }
};