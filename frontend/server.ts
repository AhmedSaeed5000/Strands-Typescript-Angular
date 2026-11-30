/**
 * ADDED: Copilot Runtime for this harness. The Angular quickstart only says "Configure Copilot Runtime
 * to register this backend as the `default` agent" and sends the reader to the backend's Copilot
 * Runtime guide, whose only server is a Next.js route that points back to the quickstart
 * (FINDINGS.md #1).
 * Shape: the Node listener from @copilotkit/runtime/v2/node (the runtime guide's "For a plain Node.js
 * HTTP server, use createCopilotNodeListener"), with an HttpAgent pointed at the Strands agent server in
 * ../backend (main.ts, createStrandsApp(aguiAgent, { path: "/" })).
 * Ports: runtime 8250 (doc: 8200), agent 8251 (doc: 8000). Override with PORT / AGENT_URL.
 * `support` resolves to the same agent so doc snippets with agentId="support" run verbatim.
 */
// quickstart : copilot runtime
import { createServer } from "node:http";
import { CopilotKitIntelligence, CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { HttpAgent } from "@ag-ui/client";
import { authApp } from "./auth-runtime"; // CHANGED: Authentication guide hook, served under /auth
import { createTranscriptionService } from "./lib/transcription-service"; // CHANGED: doc path src/lib/transcription-service.ts (generic /voice page); kept outside the Angular src tree

const agentUrl =
  process.env["AGENT_URL"] ?? "http://localhost:8251/"; // CHANGED: Strands agent server, port 8251 (doc: 8000)

// quickstart : copilot runtime start
const runtime = new CopilotRuntime({
  agents: {
    // quickstart : connect selected agent backend
    default: new HttpAgent({ url: agentUrl }),
    // chat ui : support agent
    support: new HttpAgent({ url: agentUrl }),
    // CHANGED: the Headless Interrupts page injects "ticketing", which no page registers or shows; no
    // page gives an agent that interrupts, so it gets the quickstart agent (FINDINGS.md).
    ticketing: new HttpAgent({ url: agentUrl }),
    // CHANGED: Sub-agents page agent (backend/subagents/agent.ts, mounted by backend/main.ts at /subagents).
    subagents: new HttpAgent({ url: "http://localhost:8251/subagents" }),
  },
  // a2ui : enable a2ui middleware start
  a2ui: {},
  // a2ui : enable a2ui middleware end
});
// quickstart : copilot runtime end

const port = Number(process.env["PORT"] ?? 8250); // CHANGED: runtime port 8250 (doc uses 8200; harness port)

// quickstart : create copilot node listener start
const copilotListener = createCopilotNodeListener({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});
// CHANGED: threads pages (Threads Drawer, Headless Threads) need CopilotKit Intelligence; neither page
// says where its key goes. Mounted under /threads only when CPK_INTELLIGENCE_API_KEY is set (QA-RULES 9a).
try { process.loadEnvFile(".env.intelligence"); } catch {} // CHANGED: local key file (gitignored); CI passes the env var
const threadsListener = process.env["CPK_INTELLIGENCE_API_KEY"]
  ? createCopilotNodeListener({
      runtime: new CopilotRuntime({
        agents: { default: new HttpAgent({ url: agentUrl }), support: new HttpAgent({ url: agentUrl }) },
        intelligence: new CopilotKitIntelligence({ apiKey: process.env["CPK_INTELLIGENCE_API_KEY"]! }),
        identifyUser: async () => ({ id: "sts-angular-qa-user", name: "STS Angular QA" }), // CHANGED: no auth here
      }),
      basePath: "/api/copilotkit",
      cors: true,
    })
  : null;
if (!threadsListener) console.warn("CPK_INTELLIGENCE_API_KEY not set: /threads runtime not mounted");

// CHANGED: Voice page backend, from the generic /voice page's Backend section (its only server is a
// Next.js route `app/api/copilotkit-voice/[[...slug]]/route.ts`; ported to this Node listener under /voice).
// The doc's `createBuiltInAgent()` demo helper is replaced by the quickstart agent ("replace them with your own agent").
try { process.loadEnvFile("../backend/.env"); } catch {} // CHANGED: OpenAI key lives in backend/.env
process.env["OPENAI_TRANSCRIPTION_API_KEY"] ??= process.env["OPENAI_API_KEY"]; // CHANGED: doc's key name, same OpenAI key
const voiceRuntime = new CopilotRuntime({
  agents: { default: new HttpAgent({ url: agentUrl }) },
  runner: new InMemoryAgentRunner(),
  transcriptionService: createTranscriptionService(),
});
const voiceListener = createCopilotNodeListener({
  runtime: voiceRuntime,
  basePath: "/api/copilotkit-voice",
  cors: true,
});

// CHANGED: /auth/* goes to the Authentication guide's hooked runtime (auth-runtime.ts).
createServer((req, res) => {
  if (threadsListener && req.url?.startsWith("/threads/")) {
    req.url = req.url.slice("/threads".length);
    threadsListener(req, res);
    return;
  }
  if (req.url?.startsWith("/voice/")) {
    req.url = req.url.slice("/voice".length);
    voiceListener(req, res);
    return;
  }
  if (req.url?.startsWith("/auth/")) {
    req.url = req.url.slice("/auth".length);
    authApp(req, res);
    return;
  }
  copilotListener(req, res);
}).listen(port, () => {
  console.log(
    `Copilot Runtime listening at http://localhost:${port}/api/copilotkit`,
  );
  console.log(`Strands agent: ${agentUrl}`);
});
// quickstart : create copilot node listener end
