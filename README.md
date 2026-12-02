<p align="center">
  <img src="https://agentlyra.in/images/logo.png" width="88" height="88" alt="AgentLyra constellation mark">
</p>

<h1 align="center">AgentLyra SDK</h1>

<p align="center">
  <strong>Build agent workflows, keep project memory, and set up coding assistants from your IDE.</strong>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#command-reference">Commands</a> ·
  <a href="#use-the-javascript-api">JavaScript API</a> ·
  <a href="https://agentlyra.in/">Website</a> ·
  <a href="https://console.agentlyra.in/">Console</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/agent-lyra"><img alt="npm release" src="https://img.shields.io/npm/v/agent-lyra?label=npm&color=24634f"></a>
  <a href="https://pypi.org/project/agent-lyra/"><img alt="PyPI release" src="https://img.shields.io/pypi/v/agent-lyra?label=PyPI&color=24634f"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-66766f"></a>
</p>

## Choose how to work

| | What you get |
| --- | --- |
| **GitHub source edition** | MIT-licensed JavaScript workflow and retrieval primitives, local execution and run history, evidence-based memory, manifest validation, and [32 technology skill guides](src/coding/skills). |
| **SDK from npm or PyPI** | Coding stack detection, agent and skill generation, assistant exports, Studio, App Builder, and optional Cloud access. The Python package also provides native Python workflow and memory APIs. |
| **AgentLyra Cloud** | A signed-in workspace for hosted agents, syncing selected project resources, and browsing the Marketplace. |

## Quick start

Use Node.js **22.13 or newer** for the JavaScript CLI. Run these commands in your own project folder.

```sh
npm install agent-lyra
npx agent-lyra setup coding --detect --preview
npx agent-lyra setup coding --stack playwright-cucumber --yes
```

Setup writes editable agents and skills into `.lyra/` and preserves existing files. Open the generated Markdown to tailor guidance for your project. Use `--preview` to see what will be created. Add `--catalog-version 3` to use the published catalog, or leave it out to use the bundled guides offline.

**Python 3.9 or newer**

```sh
python -m pip install agent-lyra
python -m lyra setup coding --detect --preview
```

Python's native Memory commands run with Python alone. The shared coding setup, Studio, and App Builder commands use Node.js 22.13 or newer.

**Run the GitHub source edition**

```sh
git clone https://github.com/agentlyra-labs/agent-lyra-sdk.git
cd agent-lyra-sdk
node bin/agent-lyra.js --help
```

From your own project folder, invoke the cloned executable by absolute path. Use the source command tables below for its supported operations.

## Command reference

In these tables, prepend `npx agent-lyra` for the npm SDK. For commands marked **Source**, you can also prepend `node /absolute/path/to/agent-lyra-sdk/bin/agent-lyra.js`. Use `python -m lyra` for the Python commands noted in each section. Values in angle brackets are placeholders.

### Setup, run, and inspect

| Command | Availability | Purpose |
| --- | --- | --- |
| `--help` | Source, npm, Python | Show CLI entry points |
| `init [--mode standalone] [--dir <folder>]` | Source, npm, Python | Initialize a project. The registry SDK also offers Cloud mode and domain selection |
| `setup coding [--stack <names> \| --detect] [--catalog-version <number>] [--preview \| --yes] [--dir <folder>]` | npm, Python | Choose or detect technologies and generate agents and skills |
| `setup coding export [--to claude,codex,copilot] [--preview \| --yes] [--dir <folder>]` | npm, Python | Export project instructions into assistant-specific formats |
| `connect-cloud [--replace-key]` | npm, Python | Connect the workspace using an AgentLyra API key |
| `work-locally` | npm, Python | Pause Cloud actions in this workspace |
| `agent run --model <model> --prompt <text>` | Source, npm | Run the local assistant with an OpenAI model |
| `team run draft-review --model <model> --prompt <text>` | Source, npm | Run the built-in drafting and review sequence |
| `run status <run-id>` | Source, npm | Inspect the latest event for a saved run |
| `mcp serve --dir <absolute-project-directory>` | Source, npm | Serve the read-only `get_saved_run` tool over stdio |

Registry `init` also accepts `--domains`, `--stack`, `--detect`, `--api-key`, `--api-base-url`, and `--force`. Prefer the hidden `connect-cloud` prompt for credentials. The compatibility aliases `gated` and `standalone` remain available for switching modes.

Model-backed runs require `OPENAI_API_KEY`. They can send the prompt and relevant retrieved memory to the model provider. Run history is stored in SQLite in the project. The MCP tool can read saved run output by UUID, so connect clients that are authorized to see that output.

### Project memory

Local memory commands work in Source, npm, and Python. `consolidate` uses the shared Node CLI from Python.

| Command | Purpose |
| --- | --- |
| `memory --help` | List memory commands |
| `memory init` | Initialize the SQLite memory store |
| `memory record <json-file>` | Record a candidate lesson |
| `memory list` | List project memories |
| `memory search <query>` | Search project memory |
| `memory inspect <id>` | Read a record and its evidence references |
| `memory verify <id> <evidence.json>` | Verify a candidate against reviewed evidence |
| `memory archive <id>` | Archive a memory |
| `memory consolidate <context>` | Find recurring lessons for a context |
| `memory stats` | Show store counts and search mode |
| `memory forget <id> --yes` | Permanently remove a local record |

Cloud memory commands work in the npm and Python distributions. They require an AgentLyra API key with Memory sync permission.

| Command | Purpose |
| --- | --- |
| `memory cloud list [cursor]` | List your synced records |
| `memory cloud preview <id>` | Review what would be sent |
| `memory cloud push <id> --yes` | Upload the reviewed record |
| `memory cloud pull <id>` | Import a Cloud copy for local review |

See [memory types](src/memory/index.d.ts) and [evidence validation](src/memory/validation.js). Store evidence references and reusable lessons. Keep secrets and sensitive data in appropriate stores. Use `LYRA_MEMORY_CONTEXT=off` to disable historical retrieval for model-backed runs.

### Skill proposals

These commands work in Source, npm, and Python. Approving a proposal requires independent regression evidence.

| Command | Purpose |
| --- | --- |
| `skills --help` | List skill proposal commands |
| `skills evolve <context> <memory-id>` | Draft an improvement from verified memory |
| `skills proposals` | List proposals |
| `skills proposal <id>` | Inspect a proposal and its sources |
| `skills approve <id> <regression.json>` | Approve a proposal with evidence |
| `skills reject <id>` | Reject a pending proposal |
| `skills withdraw <id>` | Withdraw an approval |

### Studio and Cloud sync

These commands work in the npm and Python distributions. Open Studio to arrange components on a canvas, connect them to agents, and inspect results.

| Command | Purpose |
| --- | --- |
| `studio` | Open the local canvas |
| `studio pull` | Pull the workspace catalog from Cloud |
| `studio push <agent-id>` | Push a local agent to Cloud |
| `studio pull-agent <agent-id>` | Pull changes to a linked agent |
| `studio push-workflow <workflow-id>` | Push a local workflow |
| `studio pull-workflow <workflow-id>` | Pull changes to a linked workflow |
| `studio push-team <team-id>` | Push a local team |
| `studio pull-team <team-id>` | Pull changes to a linked team |
| `studio push-skill <skill-id>` | Push a local text skill |
| `studio pull-skill <skill-id>` | Pull changes to a linked text skill |

### App Builder and Marketplace

These commands work in the npm and Python distributions.

| Command | Purpose |
| --- | --- |
| `app init [manifest.json]` | Create a manifest using your saved Cloud agents |
| `app validate <manifest.json>` | Validate the app definition |
| `app preview <manifest.json>` | Open a local browser preview |
| `app export <manifest.json> <new-directory>` | Export editable application source |
| `app publish <manifest.json> --dry-run` | Preview a Marketplace listing payload. Submit the listing through Cloud |
| `app use <listing-id> [new-manifest.json]` | Import a published app manifest using a Cloud session token |

Use `--help` on command groups such as `init`, `studio`, `setup coding`, `setup coding export`, `memory`, `memory cloud`, `skills`, `agent run`, `team run`, `run status`, and `mcp serve` for usage details.

## Use the JavaScript API

From the cloned source edition:

```js
import { createLinearWorkflow, runWorkflow } from './src/standalone/index.js';

const workflow = createLinearWorkflow(
  () => ({ title: 'Release checklist', ready: true }),
);
const result = await runWorkflow(workflow);

console.log(result);
```

The source edition also includes the [application manifest contract](src/app-builder/manifest-contract.js) for version 1.0 manifests and the [project memory API](src/memory/index.d.ts). Use the registry SDK for the current App Builder command workflow.

## License

The public source edition is available under the [MIT License](LICENSE). For questions and reproducible bugs, use [GitHub Issues](https://github.com/agentlyra-labs/agent-lyra-sdk/issues). Report security issues privately and keep credentials out of issue reports.
