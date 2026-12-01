# Agent Lyra SDK

Local-first JavaScript primitives for agent execution, workflows, retrieval, persistent project memory and application manifest validation.

**Status:** standalone source preview. The package is private in npm metadata and is not an npm release. No Lyra Cloud login is needed for the supported commands.

## Requirements and quick start

Node.js 22.13 or later, Git, and npm.

```sh
git clone https://github.com/agentlyra-labs/agent-lyra-sdk.git
cd agent-lyra-sdk
node bin/lyra-oss-preview.js --help
node bin/lyra-oss-preview.js memory init
```

Run memory commands in your own project directory. Use the absolute path to the cloned executable when working elsewhere.

## Workflow API

```js
import { createLinearWorkflow, runWorkflow } from './src/standalone/index.js';
const result = await runWorkflow(createLinearWorkflow(() => 42));
console.log(result);
```

## Local agent and team execution

Set OPENAI_API_KEY securely in your shell environment and choose a model available to your account.

```sh
node bin/lyra-oss-preview.js agent run --model YOUR_MODEL --prompt "Summarize this task"
node bin/lyra-oss-preview.js team run draft-review --model YOUR_MODEL --prompt "Draft a project plan"
node bin/lyra-oss-preview.js run status RUN_ID
```

Model calls send prompts and relevant retrieved memory to OpenAI and may incur provider charges. Local orchestration does not imply offline inference. Run events are stored locally in SQLite.

## Memory and skill proposals

Use memory --help and skills --help for commands. Memory supports candidate records, evidence-based verification, retrieval, archival and deletion. Skill proposals require explicit review and regression evidence. Historical memory is supplementary, not authoritative. Avoid recording secrets or sensitive data. Local SQLite files are not an encrypted vault.

## MCP

Run mcp serve --dir with an absolute project directory. The connected client can read saved run output through get_saved_run. Only connect trusted clients.

## Application contracts

The app-contract export validates version 1.0 manifests, capability IDs, execution modes and action references. It does not include Studio, hosted agents, app publishing or a visual designer.

## Scope and licensing

Included: workflow and retrieval primitives, local agent/team CLI, local memory and skill proposals, saved-run MCP, manifest validation. Excluded: hosted sync, Studio, gated agents, Cloud services and proprietary domain packages.

MIT license; see LICENSE. Report security concerns privately rather than posting credentials or sensitive data in public issues.
