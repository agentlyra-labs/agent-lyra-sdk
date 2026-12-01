export function createTask(id, handler) {
  if (!id || typeof id !== "string") {
    throw new Error("Task id must be a non-empty string.");
  }
  if (typeof handler !== "function") {
    throw new Error("Task handler must be a function.");
  }

  return { id, handler };
}

export function createWorkflow(tasks = []) {
  const map = new Map();

  for (const task of tasks) {
    if (!task?.id || typeof task.handler !== "function") {
      throw new Error("Each task must contain id and handler.");
    }
    map.set(task.id, task.handler);
  }

  return {
    tasks: map,
    add(task) {
      if (!task?.id || typeof task.handler !== "function") {
        throw new Error("Each task must contain id and handler.");
      }
      map.set(task.id, task.handler);
      return this;
    },
    list() {
      return [...map.keys()];
    },
  };
}

export async function runWorkflow(workflow, initialContext = {}) {
  if (!workflow?.tasks || !(workflow.tasks instanceof Map)) {
    throw new Error("workflow must come from createWorkflow().");
  }

  const context = { ...initialContext };

  for (const [taskId, handler] of workflow.tasks) {
    context[taskId] = await handler(context);
  }

  return context;
}

export function createLinearWorkflow(...handlers) {
  const workflow = createWorkflow();

  handlers.forEach((handler, index) => {
    workflow.add(createTask(`step_${index + 1}`, handler));
  });

  return workflow;
}
