// ADDED: the Sub-agents page's prose shows no supervisor. Its Code tab's agent.ts (showcase
// `buildShowcaseAgent`) attaches the hooks as `toolBehaviors: { research_agent: { stateFromResult:
// makeSubagentStateFromResult("research_agent") }, ... }`, but builds the agent from ./model-factory,
// ./prompts (SYSTEM_PROMPT), SHOWCASE_TOOLS and ./todo-state-sync, which are never shown. This file
// wires the page's own pieces (tools.ts, state.ts) the same way, with the quickstart's model and a
// short supervisor prompt of the harness's own.
// Served by main.ts at /subagents (FINDINGS.md: Sub-agents).
import { Agent } from "@strands-agents/sdk";
import { OpenAIModel } from "@strands-agents/sdk/models/openai";
import { StrandsAgent } from "@ag-ui/aws-strands";

import { critiqueAgent, researchAgent, writingAgent } from "./tools.js";
import { makeSubagentStateFromResult } from "./state.js";

const model = new OpenAIModel({
  apiKey: process.env.OPENAI_API_KEY ?? "",
  modelId: "gpt-6-luna", // the quickstart's model
});

const supervisor = new Agent({
  model,
  systemPrompt:
    "You are a supervisor. For research, drafting or critique, delegate to research_agent, writing_agent and critique_agent (in that order for a full deliverable), passing what each needs in `task`.",
  tools: [researchAgent, writingAgent, critiqueAgent],
});

await supervisor.initialize();

export const subagentsAgent = new StrandsAgent({
  agent: supervisor,
  name: "subagents",
  config: {
    toolBehaviors: {
      research_agent: { stateFromResult: makeSubagentStateFromResult("research_agent") },
      writing_agent: { stateFromResult: makeSubagentStateFromResult("writing_agent") },
      critique_agent: { stateFromResult: makeSubagentStateFromResult("critique_agent") },
    },
  },
});
