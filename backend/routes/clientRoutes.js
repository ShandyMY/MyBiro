import express from "express";
import multer from "multer";
import { verifyToken } from "../middleware/auth.js";
import { getClientDocuments, uploadClientDocument } from "../controllers/clientController.js";

const router = express.Router();

// Konfigurasi Multer untuk menangani penyimpanan berkas sementara
const upload = multer({ dest: "uploads/" });

// 1. Endpoint mengambil daftar berkas berdasarkan tipe klaim & tindakan medis
router.get("/documents", verifyToken, getClientDocuments);

// 2. Endpoint mengunggah / memperbarui berkas (Ganti File) ke database MySQL
router.post("/documents/upload", verifyToken, upload.single("file"), uploadClientDocument);

export default router;