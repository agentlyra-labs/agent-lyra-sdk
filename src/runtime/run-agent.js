import { randomUUID } from "node:crypto";

/**
 * @param {{
 *   agentId: string,
 *   request: import("./contracts.js").ModelRequest,
 *   provider: import("./contracts.js").ModelProvider,
 *   store: import("./contracts.js").RunStore,
 *   onStarted?: (runId: string) => void,
 * }} options
 */
export async function runAgent({ agentId, request, provider, store, onStarted }) {
  const runId = randomUUID();
  /** @param {number} seq */
  const envelope = (seq) => ({ id: randomUUID(), run_id: runId, seq, ts: new Date().toISOString() });
  await store.append({
    ...envelope(0),
    type: "run.started",
    data: { agentId, model: request.model },
  });
  onStarted?.(runId);

  /** @type {import("./contracts.js").ModelResult} */
  let result;
  try {
    result = await provider.complete(request);
  } catch {
    const failed = /** @type {const} */ ({
      ...envelope(1),
      type: "run.failed",
      data: { message: "Model request failed." },
    });
    await store.append(failed);
    return failed;
  }
  const completed = /** @type {const} */ ({
    ...envelope(1),
    type: "run.completed",
    data: { result },
  });
  await store.append(completed);
  return completed;
}
