#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { MicroHelpNetworkStack } from "../lib/micro-help-stack";

const app = new cdk.App();
new MicroHelpNetworkStack(app, "MicroHelpNetworkStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || "ap-south-1",
  },
  tags: {
    Project: "micro-help-network",
    Environment: "production",
  },
});