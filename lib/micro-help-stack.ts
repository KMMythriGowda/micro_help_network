import * as cdk from "aws-cdk-lib";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as lambdaNodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import { Construct } from "constructs";
import * as path from "path";

export class MicroHelpNetworkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ─── DynamoDB Table ───
    const table = new dynamodb.Table(this, "RequestsTable", {
      tableName: "micro-help-requests",
      partitionKey: { name: "id", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: "ttl",
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // ─── Lambda Defaults ───
    const lambdaDefaults = {
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(10),
      memorySize: 256,
      environment: { TABLE_NAME: table.tableName },
      bundling: { minify: true },
    };

    // ─── Lambda Functions ───
    const createFn = new lambdaNodejs.NodejsFunction(this, "CreateRequestFn", {
      ...lambdaDefaults,
      entry: path.join(__dirname, "../lambda/createRequest/index.ts"),
      functionName: "micro-help-createRequest",
    });

    const getFn = new lambdaNodejs.NodejsFunction(this, "GetRequestsFn", {
      ...lambdaDefaults,
      entry: path.join(__dirname, "../lambda/getRequests/index.ts"),
      functionName: "micro-help-getRequests",
    });

    const updateFn = new lambdaNodejs.NodejsFunction(this, "UpdateRequestFn", {
      ...lambdaDefaults,
      entry: path.join(__dirname, "../lambda/updateRequest/index.ts"),
      functionName: "micro-help-updateRequest",
    });

    const deleteFn = new lambdaNodejs.NodejsFunction(this, "DeleteRequestFn", {
      ...lambdaDefaults,
      entry: path.join(__dirname, "../lambda/deleteRequest/index.ts"),
      functionName: "micro-help-deleteRequest",
    });

    // ─── Permissions ───
    table.grantWriteData(createFn);
    table.grantReadData(getFn);
    table.grantReadWriteData(updateFn);
    table.grantReadWriteData(deleteFn);

    // ─── API Gateway ───
    const api = new apigateway.RestApi(this, "MicroHelpApi", {
      restApiName: "Micro Help Network API",
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ["Content-Type"],
      },
    });

    const requests = api.root.addResource("requests");
    requests.addMethod("GET", new apigateway.LambdaIntegration(getFn));
    requests.addMethod("POST", new apigateway.LambdaIntegration(createFn));

    const requestById = requests.addResource("{id}");
    requestById.addMethod("PUT", new apigateway.LambdaIntegration(updateFn));
    requestById.addMethod("DELETE", new apigateway.LambdaIntegration(deleteFn));

    // ─── Outputs ───
    new cdk.CfnOutput(this, "ApiUrl", {
      value: api.url,
      description: "API Gateway URL",
    });

    new cdk.CfnOutput(this, "TableName", {
      value: table.tableName,
      description: "DynamoDB Table Name",
    });
  }
}