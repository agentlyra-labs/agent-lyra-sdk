import { randomUUID } from "node:crypto";

const frameworkFailures = {
  FRAMEWORK_TIMEOUT: ["timeout", "Framework run timed out."],
  FRAMEWORK_DEPENDENCY: ["missing_dependency", "Install the framework in the selected Python environment."],
  FRAMEWORK_ENDPOINT: ["endpoint_error", "Check the local MDA server, assistant ID, and authorization."],
  FRAMEWORK_OUTPUT: ["invalid_output", "Framework agent returned an invalid output."],
};

/**
 * @param {{
 *   agentId: string,
 *   request: import("./contracts.js").ModelRequest,
 *   provider: import("./contracts.js").ModelProvider,
 *   store: import("./contracts.js").RunStore,
 *   traceId?: string, framework?: string, revision?: string,
 *   signal?: AbortSignal,
 *   onStarted?: (runId: string) => void,
 * }} options
 */
export async function runAgent({ agentId, request, provider, store, onStarted, signal, traceId, framework, revision }) {
  const runId = randomUUID();
  const started = Date.now();
  /** @param {number} seq */
  const envelope = (seq) => ({ id: randomUUID(), run_id: runId, seq, ts: new Date().toISOString(), ...(traceId ? { schemaVersion: 1, trace_id: traceId } : {}) });
  await store.append({
    ...envelope(0),
    type: "run.started",
    data: { agentId, model: request.model, ...(framework ? { framework, revision, execution: "local" } : {}) },
  });
  onStarted?.(runId);

  /** @type {import("./contracts.js").ModelResult} */
  let result;
  try {
    signal?.throwIfAborted();
    result = await provider.complete(request, { signal });
    signal?.throwIfAborted();
  } catch (error) {
    if (signal?.aborted) {
      const cancelled = /** @type {const} */ ({ ...envelope(1), type: "run.cancelled", data: {} });
      await store.append(cancelled);
      return cancelled;
    }
    const [reason, message] = Object.hasOwn(frameworkFailures, error?.code)
      ? frameworkFailures[error.code] : ["execution_error", "Framework execution failed."];
    const failed = /** @type {const} */ ({
      ...envelope(1),
      type: "run.failed",
      data: { message: framework ? message : "Model request failed.", ...(framework ? { durationMs: Date.now() - started, reason } : {}) },
    });
    await store.append(failed);
    return failed;
  }
  const completed = /** @type {const} */ ({
    ...envelope(1),
    type: "run.completed",
    data: { result },
  });
  await store.append(framework ? { ...completed, data: { durationMs: Date.now() - started } } : completed);
  return completed;
}
