import { readFile } from "node:fs/promises";
import { openMemoryStore } from "./index.js";

export async function runSkillProposals(args, output = process.stdout) {
  const [action, id, value] = args;
  if (!action || action === "--help") {
    output.write("Usage: agent-lyra skills evolve <context> <memory-id> | proposals | proposal <id> | approve <id> <regression.json> | reject <id> | withdraw <id>\n");
    return;
  }
  const expected = { evolve: 3, proposals: 1, proposal: 2, approve: 3, reject: 2, withdraw: 2 };
  if (!Object.hasOwn(expected, action) || args.length !== expected[action]) throw new Error("See agent-lyra skills --help.");
  const store = await openMemoryStore();
  try {
    let result;
    switch (action) {
      case "evolve": result = store.propose(id, value); break;
      case "proposals": result = store.proposals(); break;
      case "proposal": result = store.proposal(id); break;
      case "approve": result = store.decideProposal(id, "approved", JSON.parse((await readFile(value, "utf8")).replace(/^\uFEFF/, ""))); break;
      case "reject": result = store.decideProposal(id, "rejected"); break;
      case "withdraw": result = store.decideProposal(id, "withdrawn"); break;
    }
    if (result === null) throw new Error("Skill proposal was not found.");
    output.write(JSON.stringify(result, null, 2) + "\n");
  } finally { store.close(); }
}
