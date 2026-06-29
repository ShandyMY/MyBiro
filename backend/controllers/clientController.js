import pool from '../db.js';

// Logic 1: Mengambil list dokumen user dari MySQL
export const getClientDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, tindakan } = req.query;

    // Coba ambil dari DB terlebih dahulu
    const [rows] = await pool.query(
      `SELECT id, document_name, status, is_uploaded, file_name 
       FROM client_documents 
       WHERE user_id = ? AND claim_type = ? AND tindakan = ?`,
      [userId, type, tindakan]
    );

    // Jika user belum punya record data di DB, berikan fallback mockData untuk pertama kali
    if (rows.length === 0) {
      const defaultDocs = [
        ['Kartu Tanda Penduduk (KTP)', type, tindakan, userId, 'WAJIB'],
        ['Kartu Keluarga (KK)', type, tindakan, userId, 'WAJIB'],
        ['Surat Rujukan Faskes 1', type, tindakan, userId, 'WAJIB']
      ];
      
      // Opsional: langsung daftarkan template kosong ini ke database agar barisnya tercipta
      for (let doc of defaultDocs) {
        await pool.query(
          `INSERT INTO client_documents (document_name, claim_type, tindakan, user_id, status) VALUES (?, ?, ?, ?, ?)`,
          doc
        );
      }

      // Ambil ulang setelah diinsert
      const [newRows] = await pool.query(
        `SELECT id, document_name, status, is_uploaded, file_name FROM client_documents WHERE user_id = ? AND claim_type = ? AND tindakan = ?`,
        [userId, type, tindakan]
      );
      return res.json(newRows);
    }

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memuat dokumen dari database" });
  }
};

// Logic 2: Menyimpan / Update nama file jika di-upload atau diganti
export const uploadClientDocument = async (req, res) => {
  try {
    const userId = req.user.id;
    const { document_id } = req.body;
    const fileName = req.file ? req.file.originalname : null;

    if (!fileName) {
      return res.status(400).json({ message: "File tidak terdeteksi" });
    }

    // Update status upload dan simpan nama file asli ke MySQL berdasarkan id dokumen milik user tersebut
    await pool.query(
      `UPDATE client_documents 
       SET is_uploaded = 1, file_name = ? 
       WHERE id = ? AND user_id = ?`,
      [fileName, document_id, userId]
    );

    res.json({ success: true, message: "Berkas berhasil disimpan permanen ke MySQL!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menyimpan berkas ke database" });
  }
};