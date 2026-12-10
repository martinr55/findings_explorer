/**
 * MCP server stub.
 *
 * Uses official TypeScript MCP SDK v2 (`@modelcontextprotocol/server`),
 * which supports Streamable HTTP and MCP protocol revision 2026-07-28
 * (v1 `@modelcontextprotocol/sdk` only covers up to 2025-11-25).
 *
 * Wire `createMcpHandler` + Express/`toNodeHandler` in a later stage.
 * Tools/resources will expose findings search once the data layer exists.
 */
import type { Request, Response } from "express";

export function mcpPlaceholderHandler(_req: Request, res: Response): void {
  res.status(501).json({
    error: "MCP endpoint not implemented yet",
    sdk: "@modelcontextprotocol/server",
    protocol: "2026-07-28",
    transport: "streamable-http",
  });
}

/** Placeholder factory — real McpServer registration comes later. */
export function createFindingsMcpServer(): never {
  throw new Error("createFindingsMcpServer: not implemented yet");
}
