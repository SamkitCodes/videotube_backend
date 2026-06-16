import { Router } from "express";
import { healthCheck } from "../controllers/healtchCheck.controller.js";

const healthRouter = Router();

healthRouter.route("/").get(healthCheck);
//healthRouter.get("/", healthCheck);

export default healthRouter;
