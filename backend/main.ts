// ADDED: header. The Angular quickstart gives no Strands agent (FINDINGS.md #1); this file is the
// TypeScript tab of "Expose your agent via AG-UI" on the React Strands quickstart
// (https://docs.copilotkit.ai/strands-typescript), verbatim apart from the lines tagged below.
// Install (same page): @ag-ui/aws-strands @strands-agents/sdk express @modelcontextprotocol/sdk,
// -D typescript @types/node tsx @types/express; ADDED: `openai`, which the page never installs and
// "@strands-agents/sdk/models/openai" needs (ERR_MODULE_NOT_FOUND: Cannot find package 'openai').
// Run: start-all.sh (`npx tsx --env-file=.env main.ts`).
import { Agent } from "@strands-agents/sdk";
import { OpenAIModel } from "@strands-agents/sdk/models/openai";
import { StrandsAgent } from "@ag-ui/aws-strands";
import { createStrandsApp } from "@ag-ui/aws-strands/server";
import { addStrandsExpressEndpoint } from "@ag-ui/aws-strands/server"; // ADDED: second endpoint for the Sub-agents page
import { subagentsAgent } from "./subagents/agent.js"; // ADDED: Sub-agents page supervisor (never shown on the page)

// Setup your Strands agent
const model = new OpenAIModel({
  apiKey: process.env.OPENAI_API_KEY ?? "",
  modelId: "gpt-6-luna",
});

const agent = new Agent({
  model,
  systemPrompt: "You are a helpful AI assistant.",
});

await agent.initialize();

// Wrap with AG-UI integration
const aguiAgent = new StrandsAgent({
  agent,
  name: "strands_agent",
});

// Create the Express app
const app = await createStrandsApp(aguiAgent, { path: "/" });
addStrandsExpressEndpoint(app, subagentsAgent, { path: "/subagents" }); // ADDED: Sub-agents page agent at /subagents

app.listen(8251, () => { // CHANGED: harness port 8251 (doc: 8000, no override given; QA-RULES §4)
  console.log("Agent listening on http://localhost:8000");
});
