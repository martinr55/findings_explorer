import express from "express";
import { createApiRouter } from "./api/routes.js";
import { findingsRepository } from "./data/repository.js";
import { mcpPlaceholderHandler } from "./mcp/server.js";

const PORT = Number(process.env.PORT) || 3000;

export function createApp() {
  const app = express();

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "findings_explorer",
      findingsLoaded: findingsRepository.isLoaded(),
      findingsCount: findingsRepository.size(),
    });
  });

  app.use("/api", createApiRouter());
  app.all("/mcp", mcpPlaceholderHandler);

  return app;
}

export const app = createApp();

export async function boot(port: number = PORT): Promise<ReturnType<typeof app.listen>> {
  await findingsRepository.load();
  return app.listen(port, () => {
    console.log(
      `findings_explorer listening on http://localhost:${port} (${findingsRepository.size()} findings, ${findingsRepository.caseCount()} cases)`,
    );
  });
}

if (process.env.NODE_ENV !== "test" && process.env.FINDINGS_SKIP_BOOT !== "1") {
  void boot().catch((err: unknown) => {
    console.error("Failed to boot findings_explorer:", err);
    process.exit(1);
  });
}

export default app;
