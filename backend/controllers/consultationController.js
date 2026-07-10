import pool from "../db.js";

// Mengambil seluruh riwayat pesan untuk satu case tertentu
export const getMessages = async (req, res) => {
  try {
    const caseId = req.params.id;

    if (!caseId || caseId === "null" || caseId === "undefined") {
      return res.status(400).json({ message: "ID kasus tidak valid." });
    }

    const [rows] = await pool.query(
      `SELECT id, case_id, sender_role, message_text, created_at
       FROM case_messages
       WHERE case_id = ?
       ORDER BY created_at ASC, id ASC`,
      [caseId]
    );

    res.json(rows);
  } catch (error) {
    console.error("Gagal mengambil pesan konsultasi:", error);
    res.status(500).json({ message: "Gagal memuat pesan dari server." });
  }
};

// Mengirim pesan baru untuk satu case tertentu (dipakai oleh client & lawyer)
export const postMessage = async (req, res) => {
  try {
    const caseId = req.params.id;
    const { sender_role, message_text } = req.body;

    if (!caseId || caseId === "null" || caseId === "undefined") {
      return res.status(400).json({ message: "ID kasus tidak valid." });
    }

    if (!message_text || !message_text.trim()) {
      return res.status(400).json({ message: "Pesan tidak boleh kosong." });
    }

    if (!["client", "lawyer"].includes(sender_role)) {
      return res.status(400).json({ message: "sender_role harus 'client' atau 'lawyer'." });
    }

    const [result] = await pool.query(
      `INSERT INTO case_messages (case_id, sender_role, message_text) VALUES (?, ?, ?)`,
      [caseId, sender_role, message_text.trim()]
    );

    const [rows] = await pool.query(
      `SELECT id, case_id, sender_role, message_text, created_at FROM case_messages WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error("Gagal mengirim pesan konsultasi:", error);
    res.status(500).json({ message: "Gagal menyimpan pesan ke server." });
  }
};
