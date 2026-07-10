import express from "express";
import { getMessages, postMessage } from "../controllers/consultationController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Riwayat & pengiriman pesan chat untuk satu case (dipakai customer & lawyer)
router.get("/:id/messages", verifyToken, getMessages);
router.post("/:id/messages", verifyToken, postMessage);

export default router;
