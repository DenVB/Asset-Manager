import { Router, type IRouter } from "express";
import { GetConfigResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/config", async (_req, res): Promise<void> => {
  const hasApiKey = Boolean(process.env.ROUTERAI_API_KEY);
  const model = process.env.ROUTERAI_MODEL ?? "gpt-4o";

  res.json(GetConfigResponse.parse({ hasApiKey, model }));
});

export default router;
