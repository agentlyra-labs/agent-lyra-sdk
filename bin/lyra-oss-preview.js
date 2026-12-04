#!/usr/bin/env node
import { initStandalone } from '../src/standalone/init.js';
import { runLocalMemory } from '../src/memory/local-cli.js';
import { runSkillProposals } from '../src/memory/skills-cli.js';
import { runLocalCli } from '../src/runtime/local-cli.js';
import { serveSavedRuns } from '../src/runtime/mcp-stdio.js';
import { runGraph } from '../src/intelligence/graph-setup.js';
const [command,...args]=process.argv.slice(2);
try {
 if (command==='init') await initStandalone(args);
 else if (command==='graph') await runGraph(args);
 else if (command==='memory') await runLocalMemory(args);
 else if (command==='skills') await runSkillProposals(args);
 else if (command==='mcp' && args[0]==='serve') await serveSavedRuns(args.slice(1));
 else if (await runLocalCli([command,...args])) {}
 else if (!command || command==='--help') console.log('Usage: agent-lyra init | graph | memory | skills | agent run | team run | run status | mcp serve');
 else throw new Error('Unsupported standalone command');
} catch(error) { console.error(error.message); process.exitCode=1; }
