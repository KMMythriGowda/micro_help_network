import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME!;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const id = event.pathParameters?.id;
    if (!id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Missing id" }),
      };
    }

    const body = JSON.parse(event.body || "{}");
    const { action, volunteerName } = body;

    if (!["accept", "close"].includes(action)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "action must be accept or close" }),
      };
    }

    const existing = await client.send(
      new GetCommand({ TableName: TABLE, Key: { id } })
    );
    if (!existing.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: "Request not found" }),
      };
    }

    let updateExpr: string;
    let attrValues: Record<string, any>;

    if (action === "accept") {
      if (!volunteerName) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "volunteerName required" }),
        };
      }
      updateExpr = "SET #st = :status, volunteer = :vol, acceptedAt = :ts";
      attrValues = {
        ":status": "accepted",
        ":vol": { name: volunteerName },
        ":ts": Date.now(),
      };
    } else {
      updateExpr = "SET #st = :status, closedAt = :ts";
      attrValues = {
        ":status": "closed",
        ":ts": Date.now(),
      };
    }

    const result = await client.send(
      new UpdateCommand({
        TableName: TABLE,
        Key: { id },
        UpdateExpression: updateExpr,
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: attrValues,
        ReturnValues: "ALL_NEW",
      })
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result.Attributes),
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