# Agent Lyra SDK

Local-first JavaScript primitives for agent execution, workflows, retrieval, persistent project memory and application manifest validation.

**Status:** standalone source preview. The package is private in npm metadata and is not an npm release. No Lyra Cloud login is needed for the supported commands.

## Requirements and quick start

Node.js 22.13 or later, Git, and npm.

```sh
git clone https://github.com/agentlyra-labs/agent-lyra-sdk.git
cd agent-lyra-sdk
node bin/agent-lyra.js --help
node bin/agent-lyra.js memory init
```

Run memory commands in your own project directory. Use the absolute path to the cloned executable when working elsewhere.

## Install and CLI reference

The existing npm distribution is installed with `npm install agent-lyra` and invoked with `npx agent-lyra`. This GitHub source edition uses the same name and shared command syntax, but is a subset of that distribution; it is not a replacement npm release.

For convenience, install the cloned source locally (not from the npm registry):

```sh
npm link
mkdir -p ~/lyra-demo
cd ~/lyra-demo
agent-lyra --help
agent-lyra init
agent-lyra memory init
```

Run the following commands from your project directory. Alternatively, replace `agent-lyra` with `node /absolute/path/to/agent-lyra-sdk/bin/agent-lyra.js`. Arguments in angle brackets are placeholders, not literal shell syntax.

### Agent execution and orchestration

| Command (after agent-lyra) | Purpose |
| --- | --- |
| `--help` | List command groups |
| `init [--mode standalone] [--dir <directory>]` | Initialize local project folders without overwriting existing files |
| `agent run --model <model> --prompt <text>` | Execute the local assistant |
| `team run draft-review --model <model> --prompt <text>` | Run writer and reviewer sequentially |
| `run status <run-id>` | Read the latest saved run event |
| `agent run --help` | Show agent arguments |
| `team run --help` | Show team arguments |
| `run status --help` | Show status arguments |

### Persistent memory

| Command | Purpose |
| --- | --- |
| `memory --help` | Show memory usage |
| `memory init` | Initialize the project memory database |
| `memory record <json-file>` | Record a candidate memory |
| `memory list` | List memory records |
| `memory search <query>` | Search project memory |
| `memory inspect <id>` | Inspect a record |
| `memory verify <id> <evidence.json>` | Validate a record against evidence |
| `memory archive <id>` | Archive a record |
| `memory consolidate <context>` | Consolidate memories for a context |
| `memory stats` | Show memory statistics |
| `memory forget <id> --yes` | Permanently delete a record |

```sh
agent-lyra memory init
agent-lyra memory list
agent-lyra memory search "GraphQL"
agent-lyra memory stats
```

See [memory types](src/memory/index.d.ts) and [validation](src/memory/validation.js) for record and evidence formats. Set `LYRA_MEMORY_CONTEXT=off` to disable historical memory injection into agent requests.

### Skill evolution

| Command | Purpose |
| --- | --- |
| `skills --help` | Show skill proposal usage |
| `skills evolve <context> <memory-id>` | Propose a skill improvement |
| `skills proposals` | List proposals |
| `skills proposal <id>` | Inspect a proposal |
| `skills approve <id> <regression.json>` | Approve with regression evidence |
| `skills reject <id>` | Reject a proposal |
| `skills withdraw <id>` | Withdraw a proposal |

### MCP integration

| Command | Purpose |
| --- | --- |
| `mcp serve --dir <absolute-project-directory>` | Start the saved-run stdio MCP server |
| `mcp serve --help` | Show MCP arguments |

Example MCP client configuration (replace both absolute paths):

```json
{
  "mcpServers": {
    "lyra": {
      "command": "node",
      "args": [
        "/absolute/path/to/agent-lyra-sdk/bin/agent-lyra.js",
        "mcp", "serve", "--dir", "/absolute/path/to/project"
      ]
    }
  }
}
```

The exposed tool is `get_saved_run`, accepting a UUID in `runId`. It is read-only.

### Troubleshooting

| Problem | Resolution |
| --- | --- |
| SQLite unavailable | Use Node.js 22.13 or newer |
| Missing API key | Set OPENAI_API_KEY securely in your environment |
| Model request failed | Check provider model access, key and network |
| Run not found | Use the original project directory and run ID |
| Unsupported command | Check the command tables; hosted features are excluded |

This source edition supports basic non-destructive project initialization, but not the full npm distribution's domain packs, custom team CLI, Studio or cloud synchronization. Programmatic workflows are available through the workflow API below.

## Workflow API

```js
import { createLinearWorkflow, runWorkflow } from './src/standalone/index.js';
const result = await runWorkflow(createLinearWorkflow(() => 42));
console.log(result);
```

## Local agent and team execution

Set OPENAI_API_KEY securely in your shell environment and choose a model available to your account.

```sh
node bin/agent-lyra.js agent run --model YOUR_MODEL --prompt "Summarize this task"
node bin/agent-lyra.js team run draft-review --model YOUR_MODEL --prompt "Draft a project plan"
node bin/agent-lyra.js run status RUN_ID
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
