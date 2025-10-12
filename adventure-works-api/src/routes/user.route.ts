import { Router } from "express";

import { login } from "../controllers/user.controller.ts";
import { validateBody } from "../middleware/validations.ts";
import { userLoginSchema } from "../schemas/user.schema.ts";

const router = Router();

router.post(
  "/login",
  validateBody(userLoginSchema),
  login,
);

export default router;
