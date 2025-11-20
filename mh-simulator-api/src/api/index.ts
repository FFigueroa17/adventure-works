import express from "express";

import dte from "@/api/dte";
// import firms from "@/api/firms"; // Comentado: requiere base de datos

const router = express.Router();

// router.use("/firms", firms); // Comentado: requiere base de datos
router.use("/dte", dte);

export default router;
