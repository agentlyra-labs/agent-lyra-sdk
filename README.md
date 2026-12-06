<img src="https://agentlyra.in/images/logo.png" width="80" height="80" alt="AgentLyra constellation mark">

# AgentLyra SDK

**Build agent workflows, design apps, and set up coding assistants from your project.**

[Get started](#get-started) · [SDK](#sdk-library) · [Coding setup](#coding-setup) · [Workbench](#lyra-workbench) · [App Builder](#lyra-app-builder) · [Memory](#project-memory-and-skill-proposals) · [Cloud](#agentlyra-cloud-and-marketplace)

[Documentation](https://agentlyra.in/docs) · [Website](https://agentlyra.in/) · [Cloud console](https://console.agentlyra.in/) · [GitHub](https://github.com/agentlyra-labs/agent-lyra-sdk) · [npm](https://www.npmjs.com/package/agent-lyra) · [PyPI](https://pypi.org/project/agent-lyra/)

## Choose your starting point

| | What you get |
| --- | --- |
| **GitHub source edition** | MIT-licensed JavaScript workflow and retrieval primitives, local execution and run history, evidence-based memory, manifest validation, and [technology skill guides](https://github.com/agentlyra-labs/agent-lyra-sdk/tree/main/src/coding/skills). |
| **SDK from npm or PyPI** | Coding stack detection, agent and skill generation, assistant exports, Workbench, App Builder, and optional Cloud access. The Python package also provides native Python workflow and memory APIs. |
| **AgentLyra Cloud** | A signed-in workspace for hosted agents, syncing selected project resources, and browsing the Marketplace. |

## Get started

**GitHub source edition · Node.js 22.13 or newer**

```sh
git clone https://github.com/agentlyra-labs/agent-lyra-sdk.git
cd agent-lyra-sdk
node bin/agent-lyra.js --help
```

Run project commands from your own project folder using the absolute path to the cloned CLI. Use the npm or PyPI install below to try Workbench, App Builder, coding setup, or Cloud commands.

**JavaScript · Node.js 22.13 or newer**

```sh
npm install agent-lyra
npx agent-lyra --help
npx agent-lyra setup coding --detect --preview
```

**Python · Python 3.9 or newer**

```sh
python -m pip install agent-lyra
python -m lyra --help
python -m lyra setup coding --detect --preview
```

Coding setup, Workbench, App Builder, Cloud commands, and skill proposals require Node.js 22.13 or newer. Native Python workflows and local Memory commands run with Python alone.

**Command prefixes used below**

| Edition | Prefix |
| --- | --- |
| JavaScript | `npx agent-lyra` |
| Python | `python -m lyra` |
| GitHub source | `node /absolute/path/to/agent-lyra-sdk/bin/agent-lyra.js` |

Values in angle brackets are placeholders. Use `--help` to check arguments for the command you’re running. On Windows PowerShell, use `npm.cmd` and `npx.cmd` if PowerShell blocks the script shims.

| Command | Availability | Purpose |
| --- | --- | --- |
| `--help` | All editions | Show the CLI entry points |
| `init [--dir <folder>]` | All editions | Initialize a workspace from your project folder |
| `init --domains <ids> [--stack <names> or --detect]` | npm, Python | Select domains and optionally configure a coding stack. The registry wizard also supports hosted setup |

Use `init --help` for advanced options. To connect Cloud after setup, run `connect-cloud` and enter your AgentLyra API key at the hidden prompt.

### Project folders

- `.lyra/agents/` contains agent source, generated coding agents, and framework registrations.
- `.lyra/skills/`, `.lyra/workflows/`, and `.lyra/teams/` hold their corresponding resources.
- `.lyra/state/` holds domain metadata, coding setup records, and pulled Cloud agent references. Workbench still reads existing agent registrations and Cloud reference files in their previous locations.

In Agent Registry, **Download agent definition** on a Cloud agent exports its prompt, description, and dependency IDs as JSON. The download requires an owned Cloud agent and an SDK key with resource sync permission. Skills, MCP connections, and credentials are configured separately for local execution.

### VS Code agent discovery

`agent-lyra init` registers `.lyra/agents` in the workspace's `.vscode/settings.json` under `chat.agentFilesLocations`, preserving unrelated settings. Newly generated registry SDK agents use `.agent.md` filenames. Reload VS Code after initialization. Existing agent files are not automatically migrated. Discovery does not guarantee a new entry in VS Code's agent creation location picker.

## SDK library

Use the SDK directly in your own code to compose workflows, run agents, and work with retrieval. Choose the runtime and provider that fit your app.

**JavaScript**

```js
import { standalone } from 'agent-lyra';

const workflow = standalone.createLinearWorkflow(() => 'Draft ready');
console.log(await standalone.runWorkflow(workflow));
```

**Python**

```python
import asyncio
from lyra.standalone import create_linear_workflow, run_workflow

async def draft(context):
    return "Draft ready"

print(asyncio.run(run_workflow(create_linear_workflow(draft))))
```

From the GitHub source edition, import the JavaScript primitives from `./src/standalone/index.js`. That edition also includes the [v1 manifest contract](https://github.com/agentlyra-labs/agent-lyra-sdk/blob/main/src/app-builder/manifest-contract.js).

| Command | Availability | Purpose |
| --- | --- | --- |
| `agent run --model <model> --prompt <text>` | Source, npm | Run the local assistant with an OpenAI model |
| `team run draft-review --model <model> --prompt <text>` | Source, npm | Run the built-in drafting and review sequence |
| `run status <run-id>` | Source, npm | Read the latest saved run event |
| `mcp serve --dir <absolute-project-directory>` | Source, npm | Expose `get_saved_run` over read-only stdio MCP |

Model-backed runs require `OPENAI_API_KEY`. The provider receives the prompt and any retrieved project memory included with it. AgentLyra records local run history in SQLite. The MCP tool can read saved run output by UUID.

## Coding setup

Generate editable agents and skills in `.lyra/` for the technology you use. Choose packs manually or let Lyra detect your stack from local project files. Review the preview before applying it. Existing files are preserved.

```sh
npx agent-lyra setup coding --detect --preview
npx agent-lyra setup coding --stack playwright-cucumber --yes
npx agent-lyra setup coding export --to claude,codex,copilot --preview
```

| Command | Purpose |
| --- | --- |
| `setup coding` | Choose technologies interactively |
| `setup coding --stack <names>` | Choose packs or presets such as `mern`, `python-fastapi`, and `playwright-cucumber` |
| `setup coding --detect` | Review detected technologies and the files that support each recommendation |
| `setup coding --stack <names> --catalog-version <number> --preview` | Preview a published Cloud catalog version. Without this option, setup uses the bundled catalog offline |
| `setup coding export --to claude,codex,copilot --preview` | Preview assistant-specific instructions. Replace `--preview` with `--yes` to write the files |

These commands are available in npm and Python. Both setup commands accept `--dir <folder>`. After setup, you can run `node .lyra/scripts/detect-stack.mjs` for a read-only JSON report. The GitHub source edition includes the guide files for reading and reuse.

## Register an existing agent

### TypeScript Managed Deep Agents

Start your existing Managed Deep Agents project with `npx mda dev` and leave that terminal running. In a second terminal in the same project, save `mda-registration.json` with the source export and the assistant or graph ID shown by the MDA dev server.

```json
{
  "name": "My Managed Deep Agent",
  "framework": "managed-deepagents",
  "entry": "agent.ts:agent",
  "assistantId": "my-agent"
}
```

Run `agent register mda-registration.json` using either SDK CLI, then open Workbench and choose **Agent Registry → Reload agents**. Select the new card and use **Run now**. Workbench sends a text run to the local MDA server. Set `LYRA_MDA_PORT` before launching Workbench if your server uses a port other than 2024. If the dev server requires an API key, set `LYRA_MDA_API_KEY` in Workbench's terminal environment for that trusted local server. The MDA server owns provider credentials and agent behavior. Workbench records the Lyra trace ID and sends it in run metadata. Continue any approval prompts in the MDA interface.

### Python framework agents

Keep the agent in its existing repository and install its framework in the Python environment Workbench uses. Set `LYRA_PYTHON` to that interpreter if needed.

| Framework in the descriptor | Python object to register |
| --- | --- |
| `langchain` | A LangChain agent with async `ainvoke` that accepts a messages state |
| `langgraph` | A compiled LangGraph graph with async `ainvoke` that accepts a messages state |
| `google-adk` | A Google ADK agent. Workbench creates a fresh in-memory session per run |
| `openai-agents` | An OpenAI Agents SDK agent |
| `custom` | A sync or async callable with signature `invoke(payload, context)` |

The named framework adapters receive text and return the final text. For a custom callable, set `"input": "json"` or `"output": "json"` in the descriptor to use structured values on that side. For example, an async callable can return `{"text": payload["text"].strip()}` with JSON input and output. In Workbench, provide a JSON value in the input component or pass valid JSON from the preceding step. The callable receives the Lyra trace ID as `context["trace_id"]`. Framework packages and model credentials stay in your project environment.

Create `agent-registration.json` in your project with a relative Python file and the name of an exported object:

```json
{
  "name": "Research agent",
  "framework": "langgraph",
  "entry": "agents/research.py:graph"
}
```

| Command | Purpose |
| --- | --- |
| `agent discover` | Read candidates from `langgraph.json` without importing project code |
| `agent register <descriptor.json>` | Save a stable registration under `.lyra/agents/` |
| `agent trace <run-id>` | Inspect the local run timeline and trace ID |
| `agent sync <registration-id>` | Preview the private registration |
| `agent sync <registration-id> --yes` | Sync the preview to **Cloud → Agents** as a local-only card |
| `app init --local <registration-id>` | Create a local Workbench manifest with input, agent, and output bindings |

These commands work in the npm and Python distributions. Launch Workbench and reload its catalog after registering. Run only code you trust and use text inputs and outputs for this adapter. Workbench returns run and trace IDs, and local run history stores status and duration for framework runs. Sync sends registration metadata. Agent code, local paths, and run contents remain in the project environment. The framework controls any external telemetry it emits.

## Lyra Workbench

Workbench is the local dashboard for running agents, inspecting executions, and building apps. Launch it from your project root.

| Install | Launch |
| --- | --- |
| npm | `npx agent-lyra workbench` |
| PyPI | `python -m lyra workbench` |

- **Mission Control** shows recent project runs, status, and duration. Open a run to inspect steps, activity, token counts when reported, and evaluations, or download its JSON report.
- **Agent Registry** lets you search and run agents from the project and connected account. Choose **Review and add** to register detected Lyra JavaScript, TypeScript, or Python agents. The scan reads source without importing it. One file can define several named agents. Workbench creates a readable local descriptor for each agent. See [register an existing agent](#register-an-existing-agent) for framework adapters.
- **Tools** inspects a local Streamable HTTP MCP server and saves selected tools for executable agents using the Workbench MCP helpers.
- **App Builder** contains the layout canvas and workflow editor.
- **Cloud Sync** lets you connect an account or pull selected resources. Local and Cloud-connected projects use the same dashboard.

Install from npm or PyPI to use Workbench. It opens at `http://127.0.0.1:4174/`. Set `LYRA_STUDIO_PORT` to change the port, or use `0` to select a free port.

### Preview a Node deployment artifact

From a registered JavaScript or TypeScript agent card, choose **Preview deployment** to review its source path, export, SDK version, and digest. Export packages one self-contained entry file for the authenticated Node adapter. In an isolated runtime with the matching npm SDK installed, use `agent serve-artifact <artifact.json>` with `LYRA_RUNTIME_AGENT_ID` and `LYRA_RUNTIME_TOKEN` configured. Connected pilot accounts can choose **Deploy to Cloud** in the preview to submit the reviewed artifact privately. Workbench checks the selected export in an isolated runtime before the agent appears as runnable in your private Cloud Agents tab. If the check fails, the submitted artifact is saved for retry. This pilot runs self-contained Node agents with the matching SDK and no outbound network access. For agents separately deployed through the authenticated Node adapter, `createCloudMcpTool` can use an explicitly selected read-only tool on an approved Cloud MCP connection. Configure the credential in Cloud MCP Servers and the grant in the agent's run dialog.

### Provider switching and run records

In Workbench's run drawer, select an execution provider for text agents. The **Execution steps** list shows where each step runs.

| Provider | Requirements |
| --- | --- |
| Local OpenAI API | Choose **Add OpenAI API key** in the run drawer or set `OPENAI_API_KEY` before launching Workbench |
| VS Code model | In a trusted local workspace, use the AgentLyra extension command **AgentLyra: Open Workbench with VS Code Model**, then select and authorize a model |
| Local model server | Set `LYRA_LOCAL_MODEL_URL` to a loopback OpenAI-compatible base URL ending in `/v1` and `LYRA_LOCAL_MODELS` to the installed model IDs |
| Lyra Cloud | Connect an SDK key and configure your own OpenAI key in Cloud Models |
| Codex CLI | Install the authenticated Codex CLI on PATH. Workbench requests a read-only sandbox |
| Claude Code CLI | Install the authenticated Claude Code CLI on PATH. Workbench requests tool-free execution |

On Windows, CLI providers are discovered as native executables on PATH. A terminal-provided OpenAI key takes precedence over a key saved by Workbench. A connected account with resource sync permission can fetch a saved Cloud text agent definition for local execution. Choosing **Lyra Cloud** sends the instructions and input to Cloud. Registered executable agents use the runtime configured by the agent.

Mission Control records run metadata such as status, duration, and trace IDs. SDK execution records omit prompts and replies.

In **Workflow**, create a sequence of agents between **Trigger** and **Output**. Give each step a task and optionally name its output so a later step can read it. Save to `.lyra/workflows`, test the sequence, then use **Layout** to bind a run button to the saved workflow. The run drawer shows each step's result, status, duration, and Workbench trace ID. Cloud-only workflows open for inspection and run in the Cloud console. Use **Duplicate locally** to customize a pulled workflow that can run in Workbench.

To sync a workflow through the existing Cloud commands, use two to eight steps with enabled Cloud text agents or local text agents already linked to Cloud.

Use **Test action** in the editor to try a bound action, or `app preview` to run the saved layout as an app user.

### CtxLoop in Workbench

For engineering memory, stop active writers and run `agent-lyra graph migrate-memory` before enabling the new store. The command makes a validated SQLite snapshot in the standalone Memory Engine namespace and retains the original Lyra database. If an independent database already exists, the command leaves both databases in place for review.

After migration, set `LYRA_CTXLOOP=on`, `LYRA_MEMORY=engineering`, and `LYRA_MEMORY_ENGINE_DIR` to the pinned independent checkout. Enable memory in the CtxLoop project configuration and install the local CLI from `@nithin-naubad/memory-engine@0.1.1`. Workbench sends completed-run learning candidates through CtxLoop. Verification, skill approval, and Cloud upload still require explicit review.

Choose **Build a local CtxLoop graph and report** during `agent-lyra init`, or pass `--with-graph` for explicit setup. On an existing project, run `npx agent-lyra graph setup` or `python -m lyra graph setup`. Setup reuses a compatible CtxLoop executable or installs CtxLoop 0.3.3 from PyPI into a project-local Python environment. To select an existing installation, set `LYRA_CTXLOOP_EXECUTABLE` to its full path. Workbench uses the same executable.

| Command after `npx agent-lyra` or `python -m lyra` | What it does |
| --- | --- |
| `graph setup` | Prepare CtxLoop and build the graph and report |
| `graph --help` | List all CtxLoop commands when installed |
| `graph build` | Build or incrementally refresh the graph |
| `graph report` | Generate the local dashboard |
| `graph stats --json` | Print the project token ledger |
| `graph <command> [options]` | Pass through any other CtxLoop command and its options |

Open **Intelligence → CtxLoop** in Workbench to use the live dashboard for the current project. Choose **Update project index** to refresh the knowledge graph. Workbench starts a private loopback dashboard session and closes it when Workbench shuts down. Use `graph report --open` to open an offline HTML report.

Set `LYRA_CTXLOOP=on` before launching Workbench to attach bounded repository context to supported model calls. Mission Control shows when context was attached and lists provider token usage when available. **Token Intelligence** in CtxLoop shows CtxLoop ledger estimates for project and benchmark activity. Those estimates compare CtxLoop's returned context with its baseline and do not measure provider billing.

## Lyra App Builder

Open **App Builder → Layout** in Workbench to build your app interface. Use **App Builder → Workflow** to design the workflow it runs. To scaffold a named manifest from a terminal, use `app init --name "My app"`. Add components, drag to reorder, or set component widths in the inspector. Bind agent cards and run buttons to agents or runnable workflows from your project. Save to `manifest.json`, then preview or export the same layout.

| Command | Purpose |
| --- | --- |
| `app init [manifest.json] [--name "My app"]` | Create a blank visual app and edit it in Workbench |
| `app init --template agent` | Start with a side-by-side input and result and a run button ready to bind |
| `app init --saved-agents [manifest.json]` | Create the guided Cloud chat using two saved agents |
| `app validate <manifest.json>` | Check the manifest |
| `app preview [manifest.json]` | Run the saved layout at `http://127.0.0.1:4173/`. Set `LYRA_PREVIEW_PORT` to override it, or use `0` to select a free port |
| `app export <manifest.json> <new-directory>` | Export editable source to a new directory |

These commands are available in npm and Python. To import an app or preview a public listing, see [Marketplace](#marketplace).

## Project Memory and Skill Proposals

Project Memory uses SQLite on your machine. Record a lesson, verify it against evidence, and retrieve it for later runs. The runtimes provide SQLite, so there is no separate database server to install.

### Local memory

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

See [memory types](https://github.com/agentlyra-labs/agent-lyra-sdk/blob/main/src/memory/index.d.ts) and [evidence validation](https://github.com/agentlyra-labs/agent-lyra-sdk/blob/main/src/memory/validation.js). Store evidence references and reusable lessons. Keep secrets and sensitive data in appropriate stores. Use `LYRA_MEMORY_CONTEXT=off` to disable historical retrieval for model-backed runs.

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

### Independent Memory Engine

Workbench includes Memory Engine 0.1.0 from the [pinned upstream revision](https://github.com/naubadnithinkumar/memory-engine/tree/befb5607a7109d8bcc8160a1947878de09a3d807) in both the npm and PyPI distributions. Launch Workbench from your project to use the existing `.lyra/memory/memory.db` database or create it on first use. Node.js 22.13 or newer provides the SQLite runtime for Workbench. Python applications can also use the native memory API, which uses Python’s built-in SQLite module. Maintainers testing the pinned upstream checkout can set `LYRA_MEMORY_ENGINE_DIR` to its directory. Lyra verifies the checkout before loading it.

In **Mission Control**, select a completed run and choose **Record learning**. Workbench links the run ID as provenance and saves your write-up as a candidate. Evidence review is a separate action in **Memory & Learnings** before a record can be retrieved for future work.

## AgentLyra Cloud and Marketplace

[Open the AgentLyra console](https://console.agentlyra.in/) to run hosted agents, manage a workspace, and view synced records. Create one AgentLyra API key under [API Keys](https://console.agentlyra.in/mcp-servers). Enable the permissions you need for hosted runs, resource sync, and verified memory sync.

| Command | Purpose |
| --- | --- |
| `connect-cloud [--replace-key]` | Connect once from the IDE. Use `--replace-key` to enter a new key |
| `work-locally` | Pause Cloud actions while keeping project files |

These commands are available in npm and Python. Hosted models may require a separate model provider credential.

### Sync project resources

These commands work in the npm and Python distributions with a key that has Cloud resource sync permission.

| Command | Purpose |
| --- | --- |
| `workbench pull` | Pull the workspace catalog from Cloud |
| `workbench push <agent-id>` | Push a local agent to Cloud |
| `workbench pull-agent <agent-id>` | Pull changes to a linked agent |
| `workbench push-workflow <workflow-id>` | Push a local workflow |
| `workbench pull-workflow <workflow-id>` | Pull changes to a linked workflow |
| `workbench push-team <team-id>` | Push a local team |
| `workbench pull-team <team-id>` | Pull changes to a linked team |
| `workbench push-skill <skill-id>` | Push a local text skill |
| `workbench pull-skill <skill-id>` | Pull changes to a linked text skill |

### Run a registered agent in Cloud

Syncing a framework registration creates a private Cloud card. Cloud execution requires an authenticated HTTPS runtime configured for that registration. Keep provider credentials in the runtime. The Cloud integration uses a JSON POST and passes a trace ID for correlating runs. See the [AgentLyra documentation](https://agentlyra.in/docs) for Cloud setup.

### Sync verified memories

Cloud memory commands work in the npm and Python distributions. They require an AgentLyra API key with Memory sync permission.

| Command | Purpose |
| --- | --- |
| `memory cloud list [cursor]` | List your synced records |
| `memory cloud preview <id>` | Review what would be sent |
| `memory cloud push <id> --yes` | Upload the reviewed record |
| `memory cloud pull <id>` | Import a Cloud copy for local review |

A verified record stays local until you choose to upload it. Preview the payload before confirming a push. The Cloud copy is private to your account.

### Marketplace

Browse [published apps](https://agentlyra.in/marketplace/apps). Sign in to import or submit an app.

| Command | Purpose |
| --- | --- |
| `app use <listing-id> [new-manifest.json]` | Import a published app manifest. Requires `LYRA_SESSION_TOKEN` |
| `app publish <manifest.json> --dry-run` | Preview the listing payload. Submit the listing through Cloud |

## License

The public source edition is available under the [MIT License](https://github.com/agentlyra-labs/agent-lyra-sdk/blob/main/LICENSE). For questions and reproducible bugs, use [GitHub Issues](https://github.com/agentlyra-labs/agent-lyra-sdk/issues). Report security issues privately and keep credentials out of issue reports.
