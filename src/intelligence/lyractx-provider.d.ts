export class LyraCtxProvider {
  constructor(options?: { root: string; executable?: string; timeout?: number });
  call(name: "lyractx_pack" | "lyractx_find" | "lyractx_symbol" | "lyractx_impact" | "lyractx_outline", args?: Record<string, unknown>): Promise<{content: string; source: "lyractx"; trusted: false}>;
  pack(task: string, budget?: number): Promise<{content: string; source: "lyractx"; trusted: false}>;
}
