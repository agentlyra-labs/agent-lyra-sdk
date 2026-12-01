/** A provider adapter owns authentication, transport, and response normalization. */
export interface ModelProvider {
  complete(request: ModelRequest, options?: { signal?: AbortSignal }): Promise<ModelResult>;
}

export interface ModelRequest {
  model: string;
  messages: readonly { role: "system" | "user" | "assistant"; content: string }[];
}

export interface ModelResult {
  text: string;
  usage?: { inputTokens?: number; outputTokens?: number };
}

interface RunEventData {
  "run.started": { agentId: string; model: string };
  "run.completed": { result: ModelResult };
  "run.failed": { message: string };
  "run.cancelled": { reason?: string };
}

/** Local events share the cloud event names. A cloud adapter supplies tenant metadata. */
export type RunEvent = {
  [Type in keyof RunEventData]: {
    id: string;
    run_id: string;
    /** Contiguous sequence, starting at zero within each run. */
    seq: number;
    /** ISO 8601 timestamp. */
    ts: string;
    type: Type;
    data: RunEventData[Type];
  };
}[keyof RunEventData];

/** A run's ordered event stream is the source of truth for its status. */
export interface RunStore {
  /**
   * Atomically append an event. Require started at seq 0, reject sequence
   * conflicts and appends after a terminal event, and accept exact retries
   * of already stored events without creating duplicates.
   */
  append(event: RunEvent): Promise<void>;
  /** Read events in sequence order. Unknown runs return an empty array. */
  list(runId: string): Promise<readonly RunEvent[]>;
}
