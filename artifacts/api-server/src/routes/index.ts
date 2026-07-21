import { Router, type IRouter } from "express";
import healthRouter from "./health";
import configRouter from "./config";
import auditRouter from "./audit";

const router: IRouter = Router();

router.use(healthRouter);
router.use(configRouter);
router.use(auditRouter);

export default router;
