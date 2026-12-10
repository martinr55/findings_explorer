/**
 * REST API routes (placeholder).
 * Later: GET /api/findings, search, by id — with Zod request validation.
 */
import { Router, type Request, type Response } from "express";

export function createApiRouter(): Router {
  const router = Router();

  router.get("/findings", (_req: Request, res: Response) => {
    res.status(501).json({ error: "Not implemented", stage: "placeholder" });
  });

  router.get("/findings/:id", (_req: Request, res: Response) => {
    res.status(501).json({ error: "Not implemented", stage: "placeholder" });
  });

  return router;
}
