export type WorkflowContext = Record<string, unknown>;
export type TaskHandler = (context: WorkflowContext) => unknown;

export interface Task {
  id: string;
  handler: TaskHandler;
}

export interface Workflow {
  tasks: Map<string, TaskHandler>;
  add(task: Task): this;
  list(): string[];
}

export function createTask(id: string, handler: TaskHandler): Task;
export function createWorkflow(tasks?: Iterable<Task>): Workflow;
export function createLinearWorkflow(...handlers: TaskHandler[]): Workflow;
export function runWorkflow(workflow: Workflow, initialContext?: WorkflowContext): Promise<WorkflowContext>;

export interface Document {
  id: string;
  text: string;
  metadata?: Record<string, unknown>;
}

export interface SearchOptions {
  topK?: number;
}

export interface VectorStore {
  add(document: Document): Promise<string>;
  search(query: string, options?: SearchOptions): Promise<Array<Document & { vector: number[]; score: number }>>;
  size(): number;
}

export interface KeywordRetriever<T extends Document = Document> {
  add(document: T): string;
  search(query: string, options?: SearchOptions): Array<T & { score: number }>;
  size(): number;
}

export function chunkText(text: string, options?: { chunkSize?: number; overlap?: number }): string[];
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number;
export function createInMemoryVectorStore(embedder: (text: string) => number[] | Promise<number[]>): VectorStore;
export function createKeywordRetriever<T extends Document = Document>(documents?: Iterable<T>): KeywordRetriever<T>;
