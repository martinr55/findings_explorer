import express from "express";
import { createApiRouter } from "./api/routes.js";
import { mcpPlaceholderHandler } from "./mcp/server.js";

const PORT = Number(process.env.PORT) || 3000;

export function createApp() {
  const app = express();

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "findings_explorer" });
  });

  app.use("/api", createApiRouter());
  app.all("/mcp", mcpPlaceholderHandler);

  return app;
}

const app = createApp();

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`findings_explorer listening on http://localhost:${PORT}`);
  });
}

export default app;
