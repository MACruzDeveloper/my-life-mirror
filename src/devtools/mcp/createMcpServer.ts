import { McpServer } from "@modelcontextprotocol/server";
import { JsonIdeaTexts } from "#modules/recommendations/infrastructure/JsonIdeaTexts.js";
import { createMcpTools, toMcpResult } from "./mcpTools.js";

/**
 * DEV-01: el servidor MCP local (stdio), para Claude Code y Claude Desktop en el
 * ordenador del autor. Un servidor nuevo en cada llamada, como pide `serveStdio`.
 */
export function createMcpServer(): McpServer {
  const server = new McpServer({ name: "mylifemirror", version: "1.0.0" }, { capabilities: { tools: {} } });
  for (const tool of createMcpTools(new JsonIdeaTexts())) {
    server.registerTool(
      tool.name,
      { description: tool.description, inputSchema: tool.input, annotations: { readOnlyHint: true, openWorldHint: false } },
      (input: unknown) => toMcpResult(tool, input),
    );
  }
  return server;
}
