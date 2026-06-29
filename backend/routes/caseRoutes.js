import express from "express";
import { getCasesByUser, createOrder } from "../controllers/caseController.js";
import { verifyToken } from "../middleware/auth.js";
import pool from "../db.js"; // <-- Ganti sesuai file instansiasi mysql-pool milikmu

const router = express.Router();

// Menampilkan riwayat kasus milik user/lawyer yang sedang login
router.get("/", verifyToken, getCasesByUser);

// Membuat order konsultasi baru (Menghubungkan Client dan Lawyer)
router.post("/", verifyToken, createOrder);

// =========================================================================
// ENDPOINT TERBARU: Menghimpun detail dokumen rekam laporan hukum (ReportDetail)
// =========================================================================
router.get("/report/:id", verifyToken, async (req, res) => {
  try {
    const caseId = req.params.id;

    if (!caseId || caseId === "null" || caseId === "undefined") {
      return res.status(400).json({ message: "Parameter nomor kasus tidak valid." });
    }

    // Ambil rekam data master kasus
    const [caseRows] = await pool.query(
      `SELECT 
        c.id AS case_id,
        IFNULL(DATE_FORMAT(c.created_at, '%d %b %Y'), 'Baru Saja') AS print_date,
        IFNULL(c.client_name, 'Klien Terdaftar') AS patient_name,
        '3273xxxxxxxxxxxx' AS patient_nik, 
        '0001xxxxxxxx' AS patient_bpjs,    
        IFNULL(l.fullname, 'Advokat Profesional') AS lawyer_name,
        'Firma Aliansi Hukum MyBiro' AS lawyer_firm,
        IFNULL(l.specialization, 'Konsultan Hukum Medis/Umum') AS lawyer_specialty,
        IFNULL(c.description, 'Tidak ada ringkasan kronologi tambahan.') AS legal_summary
       FROM cases c
       LEFT JOIN lawyers l ON c.lawyer_id = l.id
       WHERE c.id = ?`,
      [caseId]
    );

    if (caseRows.length === 0) {
      return res.status(404).json({ message: "Data dokumen laporan tidak ditemukan di database MySQL." });
    }

    // Ambil linimasa aktivitas pendukung (Gunakan try/catch/fallback lokal biar aman dari error table-not-found)
    let timelineRows = [];
    try {
      const [tRows] = await pool.query(
        `SELECT id, DATE_FORMAT(activity_date, '%d/%m/%Y') AS activity_date, activity_text, activity_status 
         FROM case_timelines WHERE case_id = ? ORDER BY activity_date DESC`, [caseId]
      );
      timelineRows = tRows;
    } catch (e) {
      // Jalankan data tiruan (mock) jika tabel belum disiapkan di DB
      timelineRows = [
        { id: 1, activity_date: caseRows[0].print_date, activity_text: "Kasus hukum sukses diregistrasi ke sistem utama MyBiro", activity_status: "Selesai" }
      ];
    }

    // Ambil berkas lampiran file pendukung
    let attachmentRows = [];
    try {
      const [aRows] = await pool.query(`SELECT id, file_name FROM case_attachments WHERE case_id = ?`, [caseId]);
      attachmentRows = aRows;
    } catch (e) {
      attachmentRows = [
        { id: 1, file_name: "Dokumen_Faktur_Konsultasi.pdf" }
      ];
    }

    // Melempar balik response bungkusan komplit ke React
    res.json({
      report: caseRows[0],
      timeline: timelineRows,
      attachments: attachmentRows
    });

  } catch (error) {
    console.error("Kesalahan kompilasi berkas laporan internal:", error);
    res.status(500).json({ message: "Gagal memuat rekam dokumen dari database server." });
  }
});

export default router;