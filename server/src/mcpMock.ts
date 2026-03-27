/** In-process MCP mock: satisfies testing-and-ci offline path. */

export type McpTool = { name: string; description: string };

export async function mcpListTools(): Promise<McpTool[]> {
  return [{ name: "mock.echo", description: "Echo args as JSON text" }];
}

export async function mcpCallTool(
  name: string,
  args: unknown,
): Promise<{ ok: true; text: string } | { ok: false; code: "MCP_UNAVAILABLE"; message: string }> {
  if (name !== "mock.echo") {
    return { ok: false, code: "MCP_UNAVAILABLE", message: `Unknown tool: ${name}` };
  }
  return { ok: true, text: typeof args === "string" ? args : JSON.stringify(args) };
}
