import express from "express";

import firms from "@/api/firms";

const router = express.Router();

router.use("/firms", firms);

export default router;
