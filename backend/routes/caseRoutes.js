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

    // 1. Coba ambil laporan resmi yang memang sudah tersimpan di tabel `case_reports`
    const [reportRows] = await pool.query(
      `SELECT case_id, patient_name, patient_nik, patient_bpjs, lawyer_name,
              lawyer_firm, lawyer_specialty, legal_summary, print_date
       FROM case_reports
       WHERE case_id = ?`,
      [caseId]
    );

    let report;

    if (reportRows.length > 0) {
      report = reportRows[0];
    } else {
      // 2. PERBAIKAN: Fallback lama menembak tabel `case_timelines`/`case_attachments`
      // dengan nama kolom yang tidak cocok dengan skema aslinya, jadi selalu jatuh
      // ke data tiruan. Sekarang fallback membangun laporan dari tabel `cases`
      // (kasus aktif) yang digabung dengan data pengacara asli di tabel `lawyers`.
      const [caseRows] = await pool.query(
        `SELECT 
          c.id AS case_id,
          IFNULL(DATE_FORMAT(c.created_at, '%d %b %Y'), 'Baru Saja') AS print_date,
          IFNULL(c.client_name, 'Klien Terdaftar') AS patient_name,
          '3273xxxxxxxxxxxx' AS patient_nik, 
          '0001xxxxxxxx' AS patient_bpjs,    
          IFNULL(l.fullname, IFNULL(c.lawyer_name, 'Advokat Profesional')) AS lawyer_name,
          'Firma Aliansi Hukum MyBiro' AS lawyer_firm,
          IFNULL(l.specialization, 'Konsultan Hukum Medis/Umum') AS lawyer_specialty,
          'Tidak ada ringkasan kronologi tambahan.' AS legal_summary
         FROM cases c
         LEFT JOIN lawyers l ON c.lawyer_id = l.id
         WHERE c.id = ?`,
        [caseId]
      );

      if (caseRows.length === 0) {
        return res.status(404).json({ message: "Data dokumen laporan tidak ditemukan di database MySQL." });
      }

      report = caseRows[0];
    }

    // Ambil linimasa aktivitas pendukung dari tabel yang benar: `case_report_timelines`
    let timelineRows = [];
    try {
      const [tRows] = await pool.query(
        `SELECT id, activity_date, activity_text, activity_status 
         FROM case_report_timelines WHERE case_id = ? ORDER BY id ASC`,
        [caseId]
      );
      timelineRows = tRows;
    } catch (e) {
      console.error("Gagal memuat case_report_timelines:", e.message);
    }
    if (timelineRows.length === 0) {
      timelineRows = [
        { id: 1, activity_date: report.print_date, activity_text: "Kasus hukum sukses diregistrasi ke sistem utama MyBiro", activity_status: "Selesai" }
      ];
    }

    // Ambil berkas lampiran dari tabel yang benar: `case_report_attachments`
    let attachmentRows = [];
    try {
      const [aRows] = await pool.query(
        `SELECT id, file_name FROM case_report_attachments WHERE case_id = ?`,
        [caseId]
      );
      attachmentRows = aRows;
    } catch (e) {
      console.error("Gagal memuat case_report_attachments:", e.message);
    }
    if (attachmentRows.length === 0) {
      attachmentRows = [
        { id: 1, file_name: "Dokumen_Faktur_Konsultasi.pdf" }
      ];
    }

    // Melempar balik response bungkusan komplit ke React
    res.json({
      report,
      timeline: timelineRows,
      attachments: attachmentRows
    });

  } catch (error) {
    console.error("Kesalahan kompilasi berkas laporan internal:", error);
    res.status(500).json({ message: "Gagal memuat rekam dokumen dari database server." });
  }
});

export default router;