# Findings: CopilotKit docs, AWS Strands (TypeScript) + Angular

Open doc defects for https://docs.copilotkit.ai/angular/strands-typescript (Angular pages), found by following each page verbatim in this harness. Numbers are stable IDs (code cites `FINDINGS.md #N`); gaps are removed findings. The Angular guide pages are word-for-word the pages of the OpenAI Agents (Python) Angular section, so this harness reuses that reference's numbering for the same defects. Pages not probed yet (owner hold before OpenAI calls) have no findings yet; every entry below needs no model call (doc content and compile errors).

Stack: `@copilotkit/angular` 0.6.0, `@copilotkit/runtime` 1.90.2 (`@copilotkit/core` 1.90.2), `@ag-ui/client` 1.0.5, `@angular/core` 22.1.4 · `@strands-agents/sdk` 1.27.0, `@ag-ui/aws-strands` 1.0.2, `openai` 6.49.0, express 5, model gpt-6-luna · Node 24.21.0, npm 11 · Microsoft Windows 11 Pro · docs snapshot 2026-11-30. CI installs npm `latest` CopilotKit / AG-UI each run (`VERSIONS.md`).

## Dev blockers (seen with `ng serve` and normal use of the page)

### [Quickstart](https://docs.copilotkit.ai/angular/strands-typescript)
**#1 No Strands agent and no Angular runtime server anywhere in the Angular docs.**
- **Doc:** "When you select an agent backend in the sidebar, the backend step below changes with it", yet with Strands (TypeScript) selected, "Connect the selected agent backend" is only a callout: "Continue with the selected backend's Copilot Runtime guide for its runtime adapter, credentials, and server command." The run step: "Start the selected agent backend and Copilot Runtime with the commands from its runtime guide."
- **Result:** the linked Copilot Runtime guide shows only a Next.js route (`app/api/copilotkit/[[...slug]]/route.ts`, `agents: { // your agents go here }`), no Strands agent and no server command, and sends Express / Node readers back to the quickstart ("see the quickstart"). No page of the Angular Strands section (sidebar or in-content links, including the Strands "AWS AgentCore" and "Add to Existing Threads" pages) shows a Strands agent. The Strands TypeScript agent (`@ag-ui/aws-strands`, `createStrandsApp`) is only on the React quickstart (https://docs.copilotkit.ai/strands-typescript), which no Angular page links to. A reader has no working Angular + Strands setup.
- **Confirmed by harness:** `backend/main.ts` (the React quickstart's TypeScript agent, ADDED) and `frontend/server.ts` (ADDED: `CopilotRuntime` + `createCopilotNodeListener` + `HttpAgent` to `http://localhost:8251/`) register a `default` agent; the agent answers an AG-UI run sent straight to it (`RUN_FINISHED`, gpt-6-luna). The Angular chat itself is not probed yet.

### [Headless UI](https://docs.copilotkit.ai/angular/strands-typescript/custom-look-and-feel/headless-ui)
**#14 The page's headless chat does not compile with `ng serve` on today's packages.**
- **Doc:** `await this.copilotKit.core.runAgent({ agent });` (agent from `injectAgentStore("default")`), with the quickstart's `npm install @copilotkit/angular @angular/cdk @copilotkit/runtime`.
- **Error:** `TS2739: Type 'AbstractAgent' is missing the following properties from type 'AbstractAgent': _threadId, _maxEnforcedEntries, maxEnforcedEntries` at the `runAgent` line (`ng build`, `frontend-headless/`).
- Cause: `@copilotkit/angular` 0.6.0 pins `@ag-ui/client` 1.0.2, while `@copilotkit/core` (1.90.x) uses `@ag-ui/client` 1.0.5.
- HARNESS: the page runs in its own app (`frontend-headless/`, :4251, unpatched) so the compile error does not take the other pages down.

### [A2UI](https://docs.copilotkit.ai/angular/strands-typescript/generative-ui/a2ui)
**#6 The catalog the page requires is never defined.**
- **Doc:** "A catalog is required: without one, A2UI stays off even when the runtime enables it", then `catalog: productCatalog,`; the catalog snippets also use `dynamicString`, `AcmeBadge`, `PanelComponent` with no imports.
- **Error:** the verbatim files don't type-check (`npx tsc -p doc-verbatim/a2ui/tsconfig.json` from `frontend/`): `TS2304: Cannot find name 'productCatalog'` (also `dynamicString`, `AcmeBadge`, `PanelComponent`, `ChildListSchema`, `A2UICatalogDefinitions`, `createAngularCatalog`, `provideCopilotKit`). Without a catalog, A2UI stays off by the page's own statement.

### [Sub-agents](https://docs.copilotkit.ai/angular/strands-typescript/multi-agent/subagents)
**#13 The Angular delegation log is a fragment, the only full frontend is React, and the supervisor's pieces are never shown.**
- **Doc:** the Angular snippet calls `readDelegations(this.agentStore().state())` and `registerRenderToolCall(subAgentRendererConfig(name))` inside a class fragment. The Code tab has `agent.ts`, `tools.ts`, `state.ts`, `page.tsx`, `delegation-log.tsx` and a Next.js `route.ts` only; its `agent.ts` builds the supervisor from `./model-factory`, `./prompts`, `SHOWCASE_TOOLS` and `./todo-state-sync`, none of which is shown. The prose's `src/agent/tools.ts` uses `AIMOCK_CONTEXT` and `SUBAGENT_FAILURE_MARKER` with no imports.
- **Error:** `npx tsc -p doc-verbatim/multi-agent-subagents/tsconfig.json`: `TS1128: Declaration or statement expected` (a class body with no class); `readDelegations`, `subAgentRendererConfig`, `SubAgentName`, `this.agentId`, `this.feature` are never defined.
- **Result:** the page's main feature (the live delegation log) can't be built in Angular without writing the log and the supervisor yourself.
- HARNESS (not probed yet): `backend/subagents/` (the page's `state.ts` and `tools.ts` with ADDED imports, an ADDED supervisor in `agent.ts` wired like the Code tab's `toolBehaviors`, served at `/subagents`) and a HARNESS delegation log in `subagents-chat.component.ts`.

### [Open Generative UI](https://docs.copilotkit.ai/angular/strands-typescript/generative-ui/open-generative-ui)
**#15 The tool call is invoked and succeeds, but the UI itself does not render.**
- **Result (team status document, 2026-12-02 alignment):** ❌. Status set from the team's document (Flow A2); the page is not filmed.

## Minor notes

- Quickstart (agent from the React quickstart): the TypeScript install step never installs `openai`, which `@strands-agents/sdk/models/openai` needs: `npx tsx main.ts` stops with `ERR_MODULE_NOT_FOUND: Cannot find package 'openai'` (`npm install openai`, ADDED).
- Quickstart: `HttpAgent` comes from `@ag-ui/client`, which the install step never adds.
- WebMCP: `searchOrders` is never defined (TS2304, `doc-verbatim/webmcp`).
- Authentication: `readSessionToken()` is never defined (TS2304, `doc-verbatim/auth`).
- Sub-agents: "see State streaming" links to `/angular/strands-typescript/shared-state/streaming`, which redirects to the Shared State page (no streaming section).
- "Next steps" links drop `/strands-typescript` (e.g. `/angular/prebuilt-components`).

## Build-only

- Sub-agents: under the `npx tsc --init` config of the quickstart, `tools.ts` fails `tsc` with `TS2769` on `{ role: "system", content: systemPrompt }` (`string | undefined` under `exactOptionalPropertyTypes`); `tsx` runs it.
