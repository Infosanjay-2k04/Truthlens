import { Router, type IRouter } from "express";
import healthRouter from "./health";
import detectionRouter from "./detection";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(detectionRouter);

export default router;
