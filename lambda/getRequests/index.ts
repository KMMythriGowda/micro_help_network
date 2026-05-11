import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME!;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const { category, urgency, status } = event.queryStringParameters || {};

    const filters: string[] = [];
    const names: Record<string, string> = {};
    const values: Record<string, any> = {};

    if (category && category !== "All") {
      filters.push("#cat = :cat");
      names["#cat"] = "category";
      values[":cat"] = category;
    }
    if (urgency && urgency !== "all") {
      filters.push("#urg = :urg");
      names["#urg"] = "urgency";
      values[":urg"] = urgency;
    }
    if (status && status !== "all") {
      filters.push("#st = :st");
      names["#st"] = "status";
      values[":st"] = status;
    }

    const params: any = { TableName: TABLE };
    if (filters.length) {
      params.FilterExpression = filters.join(" AND ");
      params.ExpressionAttributeNames = names;
      params.ExpressionAttributeValues = values;
    }

    const result = await client.send(new ScanCommand(params));
    const items = (result.Items || []).sort((a, b) => b.createdAt - a.createdAt);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(items),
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