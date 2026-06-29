import express from "express";
import { 
  getLawyers, 
  getLawyerProfile, 
  updateLawyerProfile, 
  getLawyerSchedule, 
  updateLawyerSchedule 
} from "../controllers/lawyerController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Menampilkan semua pengacara (untuk kebutuhan marketplace client)
router.get("/", getLawyers);

// Menampilkan & memperbarui profil pengacara yang sedang login
router.get("/profile", verifyToken, getLawyerProfile);
router.put("/profile/update", verifyToken, updateLawyerProfile);

// Menampilkan & memperbarui pengaturan jadwal operasional pengacara (Menjawab error 404 ProfilJadwal)
router.get("/schedule", verifyToken, getLawyerSchedule);
router.post("/schedule/update", verifyToken, updateLawyerSchedule);

export default router;